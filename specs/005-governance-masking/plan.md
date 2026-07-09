# Implementation Plan - CORE-GOVERNANCE-MASKING
## Prevent Path and Infrastructure Reference Leakage in User-Facing Outputs

This plan outlines the design and implementation details for the `CORE-GOVERNANCE-MASKING` card. This card ensures that all internal storage paths, filesystem paths, object-storage URIs, and sensitive infrastructure references are masked from user-facing API responses (audit logs, runs, event logs) and frontend views for all roles, including admins.

No external platform work, Metric Direction, or manual external UI work is included in this scope.

---

## User Review Required

Documenting key design decisions for user feedback:
> [!IMPORTANT]
> - **Unified Masking Utility**: We will introduce a centralized utility `src.core.masking` containing robust regex search-and-replace patterns matching `local://...`, `minio://...`, absolute Windows drive paths (`C:\...`, `D:\...`), absolute Linux paths (`/tmp/...`, `/home/...`, `/mnt/...`, `/var/...`), and `backend/temp_storage/...`.
> - **Role-Agnostic Masking**: All user-facing API responses (including audit logs, run results, details, and SSE events) will mask raw paths for ALL roles (including admin). Raw paths are only preserved internally in the database or server-side logic where required for operations.
> - **Dictionary Key Masking**: The masking utility recursively masks both dictionary string keys and values if they contain path patterns, while preserving normal non-sensitive keys (like `run_id`, `status`, `message`, `file_count`).

---

## Open Questions

> [!NOTE]
> There are no outstanding open questions blocking implementation. All requirements are clear.

---

## Proposed Changes

### Central Utility

#### [NEW] [masking.py](file:///d:/LabLex/backend/src/core/masking.py)
* Create a recursive masking function `mask_value(val: Any) -> Any`:
  * If `val` is a string, match path patterns and replace with `[REDACTED_LOCAL_PATH]`, `[REDACTED_TEMP_PATH]`, or `[REDACTED_PATH]` depending on type.
  * If `val` is a dict, recursively mask both its string keys and values.
  * If `val` is a list/tuple/set, recursively mask its items.
  * Preserve other data types as-is.

---

### Component: Backend Run Control API

#### [MODIFY] [tasks.py](file:///d:/LabLex/backend/src/core/tasks.py)
* Refactor `sanitize_log_message` to use `mask_string` from `masking.py`, preserving the exact same behavior and replacements for existing regression tests.

#### [MODIFY] [runs.py](file:///d:/LabLex/backend/src/api/runs.py)
* **Modify `GET /api/v1/runs/{id}`**:
  * Run the `error_message` through `mask_value` for all roles (including admin).
* **Modify `GET /api/v1/runs/{id}/results`**:
  * Run `raw_result.storage_path` through `mask_value` (or return `"<masked>"`) for all roles (including admin).
  * Run `norm_res.warnings` and all sample-level `error_message` fields through `mask_value` for all roles (including admin).
* **Modify `sse_event_generator`**:
  * Apply recursive masking via `mask_value` to the entire event payload before sending it to clients.

#### [MODIFY] [audit.py](file:///d:/LabLex/backend/src/api/audit.py)
* **Modify `GET /api/v1/audit-logs`**:
  * Recursively mask all keys and values in `ev.details` using `mask_value` for all roles (including admin).

---

### Component: Backend Tests

#### [MODIFY] [test_ui_remediation_p0.py](file:///d:/LabLex/backend/tests/test_ui_remediation_p0.py)
* **Add unit tests**:
  * `test_masking_utility_basic_and_nested`: Verifies that `mask_value` correctly redacts Windows paths, Linux paths, MinIO paths, relative temp paths, and nested lists/dicts (including keys and values), while preserving normal string keys and values.
  * `test_audit_log_masking_for_member_and_admin`: Verifies that querying `/api/v1/audit-logs` returns fully redacted `details` (keys and values) for both member and admin roles, while the database records remain stored raw.
  * `test_run_details_and_results_masking`: Verifies that querying `/api/v1/runs/{id}` and `/api/v1/runs/{id}/results` masks error messages, warnings, and sample errors for both member and admin roles, and that the `storage_path` is always masked.

---

## Verification Plan

### Automated Tests
- Run focused tests:
  ```bash
  $env:PYTHONPATH="backend"; python -m pytest backend/tests/test_ui_remediation_p0.py -v
  ```
- Run full backend suite regression:
  ```bash
  $env:PYTHONPATH="backend"; python -m pytest backend/tests -v
  ```

### Manual Verification
- Verify that `git status --porcelain` is clean.
- Verify that search for banned terms returns zero matches.
