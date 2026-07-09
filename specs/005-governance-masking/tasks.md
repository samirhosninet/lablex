# Tasks - CORE-GOVERNANCE-MASKING

- [ ] T001 Implement unified masking utility in `backend/src/core/masking.py`
- [ ] T002 Refactor `sanitize_log_message` in `backend/src/core/tasks.py` to reuse `masking.py`
- [ ] T003 Mask `error_message` in `/api/v1/runs/{id}` response in `backend/src/api/runs.py`
- [ ] T004 Mask `storage_path`, `warnings`, and sample errors in `/api/v1/runs/{id}/results` response in `backend/src/api/runs.py`
- [ ] T005 Apply recursive payload masking in `sse_event_generator` in `backend/src/api/runs.py`
- [ ] T006 Mask keys and values in `/api/v1/audit-logs` response details in `backend/src/api/audit.py`
- [ ] T007 Add test cases covering masking utility and API endpoints for all roles in `backend/tests/test_ui_remediation_p0.py`
- [ ] T008 Run tests and verify zero regressions and zero banned term references
