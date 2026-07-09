# Feature Specification: manual-evidence-ingestion-api

**Feature Branch**: `004-evidence-ingestion-api`

**Created**: 2026-06-25

**Status**: Draft

---

## User Scenarios & Testing

### User Story 1 - Submit External Run Evidence (Priority: P1)
As a tenant user running manual external evaluations (e.g. third-party submissions or offline model scoring), I want to submit a structured evidence package to my pending run. The package should update the run status to `completed`, save the scores, and allow optional proof attachments (file or screenshot URLs) and optional sample-level metrics.

**Why this priority**: Without this API, manual external runs remain stuck in `PENDING_EVIDENCE` forever, preventing comparison and reporting.

**Independent Test**:
1. Compose, validate, lock, and launch a `manual_external` run spec (which starts in `PENDING_EVIDENCE`).
2. Send a `POST /api/v1/runs/{id}/evidence` with structured scores and metadata.
3. Verify that the run status changes to `completed`, a `RawResult` is created, a `NormalizedResult` contains the scores, and the Event Stream publishes the completed status.

---

## Functional Requirements

- **FR-401 (Ingestion Validation)**: The endpoint `POST /api/v1/runs/{run_id}/evidence` must validate that:
  - The run exists and belongs to the authenticated tenant.
  - The run has `execution_mode == "manual_external"`.
  - The run status is currently `PENDING_EVIDENCE`.
- **FR-402 (Structured Evidence Payload)**: The request body must accept:
  - `metrics_summary`: Dict mapping metric name (string) to value (float).
  - `submission_metadata` (optional): `public_score`, `private_score`, `leaderboard_rank`, `submission_id`, `submitted_at`, `notes`, `file_references`, and `screenshot_references`.
  - `samples` (optional): list of per-sample evidence.
- **FR-403 (Database Records Persistence)**:
  - Create a `RawResult` with `source_type="manual"`.
  - Create a `NormalizedResult` linked to the `RawResult` containing the `metrics_summary`.
  - Create `NormalizedSample` records only if `samples` array is explicitly provided.
- **FR-404 (Lifecycle Status Update)**: Transition `run.status` to `"completed"` and publish a progress event (`"completed"`, 100%) to Redis and the database.
- **FR-405 (Audit Logging)**: Emit a database `AuditEvent` documenting the manual evidence submission.

---

## Success Criteria

- **SC-401**: Rejects evidence submission for automated runs or already completed runs with `HTTP 400 Bad Request`.
- **SC-402**: Accepts valid submissions, saves data, and updates status to `completed` in under 100ms.
