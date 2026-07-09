import hmac
import hashlib
import base64
import logging
import time
import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, Request, status, Header
from sqlalchemy.orm import Session
from typing import Dict, Any

from src.core.database import get_db
from src.core.errors import LabLexException
from src.models.evaluation import ToolRun, SecretRef, IdempotencyKey
from src.core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/webhooks", tags=["webhooks"])

def decrypt_secret(encrypted_val: str) -> str:
    """
    Utility to decrypt stored tenant secrets.
    """
    try:
        from cryptography.fernet import Fernet
        key_bytes = settings.ENCRYPTION_KEY.encode()
        fernet_key = base64.urlsafe_b64encode(hashlib.sha256(key_bytes).digest())
        cipher_suite = Fernet(fernet_key)
        return cipher_suite.decrypt(encrypted_val.encode()).decode()
    except Exception as e:
        is_dev_test = settings.ENVIRONMENT in ("development", "test")
        allow_plaintext = getattr(settings, "ALLOW_PLAINTEXT_SECRETS_IN_DEV", False)
        if is_dev_test and allow_plaintext:
            try:
                return base64.b64decode(encrypted_val.encode()).decode()
            except Exception:
                return encrypted_val
        logger.error(f"Secret decryption failed: {e}")
        raise LabLexException(
            code="DECRYPTION_ERROR",
            message="Failed to decrypt secure credential.",
            status_code=500
        )

@router.post("/{webhook_token}", status_code=status.HTTP_202_ACCEPTED)
async def receive_run_webhook(
    webhook_token: str,
    request: Request,
    db: Session = Depends(get_db),
    x_lablex_signature: str = Header(None, alias="X-LabLex-Signature"),
    x_lablex_timestamp: str = Header(None, alias="X-LabLex-Timestamp"),
    x_lablex_idempotency_key: str = Header(None, alias="X-LabLex-Idempotency-Key")
):
    """
    Inbound webhook endpoint to receive asynchronous execution results.
    Enforces signature validation, replay window verification, size ceilings,
    and idempotency.
    """
    # 1. Require Idempotency Key header
    if not x_lablex_idempotency_key:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Missing required header 'X-LabLex-Idempotency-Key'.",
            status_code=400
        )

    # 2. Look up ToolRun directly using the opaque webhook_token
    run = db.query(ToolRun).filter(ToolRun.webhook_token == webhook_token).first()
    if not run:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Invalid or expired webhook token.",
            status_code=401
        )
    run_id = run.id

    # 3. Enforce payload size limit (max 1MB)
    content_length = request.headers.get("Content-Length")
    MAX_SIZE = 1024 * 1024 # 1MB
    if content_length and int(content_length) > MAX_SIZE:
        raise LabLexException(
            code="PAYLOAD_TOO_LARGE",
            message="Request payload exceeds maximum size of 1MB.",
            status_code=413
        )

    # Read body in chunks to prevent memory exhaustion
    body_bytes = bytearray()
    async for chunk in request.stream():
        body_bytes.extend(chunk)
        if len(body_bytes) > MAX_SIZE:
            raise LabLexException(
                code="PAYLOAD_TOO_LARGE",
                message="Request payload body size exceeds maximum size of 1MB.",
                status_code=413
            )

    # 4. Enforce 5-minute replay protection
    if not x_lablex_timestamp:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Missing required header 'X-LabLex-Timestamp'.",
            status_code=401
        )
    try:
        timestamp_val = float(x_lablex_timestamp)
    except ValueError:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Invalid format for 'X-LabLex-Timestamp'.",
            status_code=400
        )

    current_time = time.time()
    if abs(current_time - timestamp_val) > 300.0:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Webhook request rejected: timestamp is outside of the 5-minute validity window.",
            status_code=401
        )

    # 5. Verify HMAC-SHA256 signature over timestamp + "." + raw_request_body
    if not x_lablex_signature:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Missing required header 'X-LabLex-Signature'.",
            status_code=401
        )

    secret_ref = db.query(SecretRef).filter(
        SecretRef.tenant_id == run.tenant_id,
        SecretRef.name == "webhook_secret"
    ).first()
    if not secret_ref:
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Webhook secret is not configured for this tenant.",
            status_code=401
        )
    secret = decrypt_secret(secret_ref.encrypted_value)

    # Construct verification data
    sig_data = f"{x_lablex_timestamp}.".encode("utf-8") + body_bytes
    computed_signature = hmac.new(
        secret.encode("utf-8"),
        sig_data,
        hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(computed_signature, x_lablex_signature):
        raise LabLexException(
            code="UNAUTHORIZED",
            message="Invalid webhook signature.",
            status_code=401
        )

    # 6. Parse body and discard unknown event types
    try:
        payload = json.loads(body_bytes.decode("utf-8"))
    except Exception:
        raise LabLexException(
            code="VALIDATION_ERROR",
            message="Request body is not valid JSON.",
            status_code=400
        )

    event_type = payload.get("event") or payload.get("event_type")
    if event_type not in ("run.completed", "run.failed"):
        raise LabLexException(
            code="VALIDATION_ERROR",
            message=f"Webhook received but discarded: unknown event type '{event_type}'.",
            status_code=400
        )

    # 7. Check / Insert idempotency key atomic processing AFTER successful validation
    try:
        new_key = IdempotencyKey(
            key=x_lablex_idempotency_key,
            tenant_id=run.tenant_id,
            expires_at=datetime.utcnow() + timedelta(days=1),
            response_body=None, # None indicates IN PROGRESS
            status_code=None
        )
        db.add(new_key)
        db.commit()
    except Exception:
        db.rollback()
        # Key already exists or concurrent insert failed
        existing_key = db.query(IdempotencyKey).filter(
            IdempotencyKey.key == x_lablex_idempotency_key,
            IdempotencyKey.tenant_id == run.tenant_id
        ).first()
        if existing_key:
            if existing_key.response_body is not None:
                from fastapi.responses import JSONResponse
                return JSONResponse(
                    content=existing_key.response_body,
                    status_code=existing_key.status_code or 202,
                    headers={"X-Cache-Idempotency": "HIT"}
                )
            else:
                raise LabLexException(
                    code="IDEMPOTENCY_IN_PROGRESS",
                    message="A webhook request with this idempotency key is already in progress.",
                    status_code=409
                )
        raise LabLexException(
            code="IDEMPOTENCY_ERROR",
            message="Could not process idempotency key.",
            status_code=500
        )

    # Save idempotency key response for accepted payload
    response_payload = {
        "status": "accepted",
        "message": "Webhook payload received and queued for processing."
    }
    key_record = db.query(IdempotencyKey).filter(
        IdempotencyKey.key == x_lablex_idempotency_key,
        IdempotencyKey.tenant_id == run.tenant_id
    ).first()
    if key_record:
        key_record.response_body = response_payload
        key_record.status_code = 202
        db.commit()

    # 8. Queue Celery task to process the result
    from src.core.tasks import process_webhook_result_task
    process_webhook_result_task.delay(run_id, payload)

    return response_payload

