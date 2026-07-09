import os
import logging
from datetime import datetime, timedelta
import boto3
from botocore.client import Config
from sqlalchemy.orm import Session

from src.core.config import settings
from src.models.evaluation import ToolRun, RawResult, RunEvent, TenantRetentionConfig, AuditEvent

logger = logging.getLogger(__name__)

def delete_from_storage(storage_path: str) -> bool:
    """
    Deletes the raw result object from MinIO or local filesystem.
    Returns True if deletion succeeded or file was already absent, False otherwise.
    """
    if storage_path.startswith("minio://"):
        try:
            # Format: minio://bucket/key
            parts = storage_path[8:].split("/", 1)
            if len(parts) == 2:
                bucket, key = parts
                s3 = boto3.client(
                    "s3",
                    endpoint_url=f"http://{settings.MINIO_ENDPOINT}",
                    aws_access_key_id=settings.MINIO_ACCESS_KEY,
                    aws_secret_access_key=settings.MINIO_SECRET_KEY,
                    config=Config(signature_version="s3v4"),
                    region_name="us-east-1"
                )
                s3.delete_object(Bucket=bucket, Key=key)
                logger.info(f"Deleted S3 object: {storage_path}")
                return True
            return False
        except Exception as e:
            logger.error(f"Failed to delete object from MinIO ({storage_path}): {e}")
            return False
            
    elif storage_path.startswith("local://"):
        try:
            # Format: local://path
            local_path = storage_path[8:]
            # Resolve realpath of the configured raw storage root
            raw_storage_dir = os.path.abspath(getattr(settings, "RAW_STORAGE_DIR", "backend/raw_storage"))
            real_storage_root = os.path.realpath(raw_storage_dir)
            
            # Resolve realpath of the target file
            abs_local_path = os.path.abspath(local_path)
            real_path = os.path.realpath(abs_local_path)
            
            # Restrict deletion to files within the allowed storage root
            # Disallow deleting the root itself and ensure path doesn't escape
            if not (real_path.startswith(real_storage_root + os.sep)):
                logger.error(f"Security Violation: Attempted deletion of file outside allowed storage root: {local_path}")
                return False
                
            if os.path.isdir(real_path):
                logger.error(f"Security Violation: Attempted deletion of directory instead of file: {local_path}")
                return False
                
            if os.path.exists(real_path):
                os.remove(real_path)
                logger.info(f"Deleted local file: {real_path}")
            else:
                logger.info(f"Local file already absent: {real_path}")
            return True
        except Exception as e:
            logger.error(f"Failed to delete local file ({local_path}): {e}")
            return False
    return False

def enforce_retention_policies(db: Session):
    """
    Enforces artifact and data retention policies for all tenants.
    """
    now = datetime.utcnow()

    # 1. Clean up run_events (7 days after run completes)
    cutoff_events = now - timedelta(days=7)
    old_runs = db.query(ToolRun).filter(
        ToolRun.status.in_(["completed", "failed", "normalization_failed"]),
        ToolRun.updated_at < cutoff_events
    ).all()
    
    old_run_ids = [r.id for r in old_runs]
    if old_run_ids:
        deleted_count = db.query(RunEvent).filter(
            RunEvent.run_id.in_(old_run_ids)
        ).delete(synchronize_session=False)
        db.commit()
        logger.info(f"Deleted {deleted_count} run_events for runs older than 7 days.")

    # 2. Clean up raw_results (Default 90 days, configurable per tenant)
    active_raws = db.query(RawResult).filter(RawResult.storage_status == "active").all()
    
    tenant_configs = {}
    expired_raw_count = 0
    processed_count = 0
    
    for raw in active_raws:
        tenant_id = raw.tenant_id
        if tenant_id not in tenant_configs:
            config = db.query(TenantRetentionConfig).filter(
                TenantRetentionConfig.tenant_id == tenant_id
            ).first()
            # Default to 90 days if config not found
            tenant_configs[tenant_id] = config.raw_results_retention_days if config else 90
            
        retention_days = tenant_configs[tenant_id]
        expiry_date = raw.created_at + timedelta(days=retention_days)
        
        if now > expiry_date:
            deleted = delete_from_storage(raw.storage_path)
            import uuid
            processed_count += 1
            
            if deleted:
                raw.storage_status = "expired"
                audit_evt = AuditEvent(
                    id=str(uuid.uuid4()),
                    tenant_id=raw.tenant_id,
                    actor_id="system_retention_worker",
                    action="expire_raw_result",
                    resource_type="raw_result",
                    resource_id=raw.id,
                    details={
                        "storage_path": raw.storage_path,
                        "reason": "Retention policy expired",
                        "retention_days": retention_days
                    }
                )
                db.add(audit_evt)
                expired_raw_count += 1
            else:
                raw.storage_status = "delete_failed"
                audit_evt = AuditEvent(
                    id=str(uuid.uuid4()),
                    tenant_id=raw.tenant_id,
                    actor_id="system_retention_worker",
                    action="expire_raw_result_failed",
                    resource_type="raw_result",
                    resource_id=raw.id,
                    details={
                        "storage_path": raw.storage_path,
                        "reason": "Physical deletion failed during retention execution",
                        "retention_days": retention_days
                    }
                )
                db.add(audit_evt)
            
    if processed_count > 0:
        db.commit()
        logger.info(f"Processed retention for {processed_count} raw results (expired and deleted: {expired_raw_count}).")
