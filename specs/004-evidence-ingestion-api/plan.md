# Implementation Plan: CORE-EVIDENCE-INGESTION-API

**Branch**: `004-evidence-ingestion-api` | **Date**: 2026-06-25 | **Spec**: [spec.md](file:///d:/LabLex/specs/004-evidence-ingestion-api/spec.md)

## Summary
Implement a manual evidence ingestion API endpoint for runs created in `manual_external` mode that are currently in `PENDING_EVIDENCE`.

## Technical Context
- **Language/Version**: Python 3.11
- **Primary Dependencies**: FastAPI, Pydantic, SQLAlchemy
- **Storage**: SQLite/PostgreSQL (DB models `RawResult`, `NormalizedResult`, `NormalizedSample`, `ToolRun`, `AuditEvent`)
- **Testing**: pytest

## Project Structure
```text
backend/
├── src/
│   ├── api/
│   │   └── runs.py
│   └── models/
│       └── evaluation.py
└── tests/
    └── test_ui_remediation_p0.py
```

## Detailed Plan
1. **Pydantic Schemas**: Define `EvidenceSubmissionMetadata`, `SampleEvidence`, and `EvidenceSubmissionRequest` in `backend/src/api/runs.py` to strongly validate incoming JSON payload structure.
   - `EvidenceSubmissionMetadata` will be stored separately and NOT merged/serialized into `metrics_summary`.
2. **Post Endpoint `POST /runs/{id}/evidence`**:
   - Authenticate client tenant access scope.
   - Assert run exists, belongs to caller's tenant, and run's benchmark manifest has `execution_mode == "manual_external"`.
   - Assert run status is `PENDING_EVIDENCE`.
   - Upload raw evidence package (containing `metrics_summary`, `submission_metadata`, and `samples`) to MinIO or local filesystem using `upload_raw_to_minio` to get a `storage_path`.
   - Create and persist `RawResult` record with `source_type="manual"` and `storage_path`.
   - Create and persist `NormalizedResult` record linked to `RawResult` containing ONLY the comparable numeric metric values in `metrics_summary`.
   - If `samples` is provided, create and persist `NormalizedSample` records.
   - Transition `run.status` to `"completed"`.
   - Publish a progress event using `publish_progress(run.id, "completed", 100, ...)`.
   - Log audit event using `log_audit_event`. Do not write raw storage paths or absolute local paths to `AuditEvent.details`.
3. **Backend Integration Tests**:
   - Verify success flow, status transitions, and DB writes.
   - Verify rejection cases (unauthorized tenant, invalid status, automated adapter run).
4. **Comparison Engine Stability**:
   - Catch `TypeError` in addition to `ValueError` in `calculate_comparison` inside `backend/src/core/comparison_engine.py` to ensure robust handling of nested structures or non-float values.

