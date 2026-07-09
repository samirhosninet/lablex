# Feature Specification: CORE-GOVERNANCE-MASKING

**Feature Branch**: `005-governance-masking`

**Created**: 2026-06-26

**Status**: Draft

**Input**: User description: "Prevent internal storage paths, filesystem paths, object-storage URIs, and sensitive infrastructure references from leaking through user-facing API responses, audit logs, event logs, or frontend JSON/detail inspectors."

## User Scenarios & Testing

### User Story 1 - Mask Internal Paths in Audit Logs (Priority: P1)
As a tenant user inspecting the audit logs, I want to see actions performed on the control plane without exposing raw internal storage paths, filesystem paths, or MinIO bucket URIs, while admins still retain full access to unmasked trails if required.

**Why this priority**: Preventing security leaks from system internals to standard users.

**Independent Test**:
1. Execute an audit-logged action that contains internal paths (e.g. `submit_evidence` or database configuration updates).
2. Fetch `/api/v1/audit-logs` as a member. Verify that all paths in the details payload matching `minio://`, `local://`, `C:\`, `/tmp/`, etc. are masked with `[REDACTED_PATH]`.
3. Fetch as an admin. Verify that the paths are either fully visible or handled according to the defined admin policy.

---

### User Story 2 - Mask Internal Paths in Run Details & Raw Result References (Priority: P1)
As a tenant member viewing the details or raw results of a run, I want all internal database storage references and paths to be masked so that internal infrastructure remains hidden.

**Why this priority**: Run details and raw results are heavily accessed in the UI and can leak local development/production paths.

**Independent Test**:
1. Run a mock run or submit evidence to get a `RawResult` with a `storage_path` (e.g. `backend/temp_storage/...`).
2. Request `/api/v1/runs/{id}` and `/api/v1/runs/{id}/results` as a member.
3. Assert that the `storage_path` in `raw_result` serialization is masked (e.g. returning `"<masked>"` or `[REDACTED_PATH]`).
4. Prove that normal text/metadata remains intact.

---

### User Story 3 - Mask Event & Progress Logs Event Stream (Priority: P1)
As a tenant member watching live progress updates or fetching event histories for a run, I want all progress messages to be sanitized of internal paths (e.g. local Docker socket, temp workspaces, directory structures).

**Why this priority**: Ensure progress logs shown to the user are safe.

**Independent Test**:
1. Publish progress updates with messages containing `C:\Users\...\temp.json` or `/tmp/run_123`.
2. Inspect the SSE stream or database `RunEvent` record and assert the paths are masked as `[REDACTED_PATH]` or similar.

---

## Edge Cases

- **Windows vs. Linux Paths**: Masking must handle both Windows absolute paths (`C:\Users\seo\...`) and Linux/Unix absolute paths (`/tmp/...`, `/home/...`, `/var/run/...`).
- **Protocol URIs**: Masking must handle custom protocol schemes (`local://...`, `minio://...`).
- **No Path Leakage in Details**: Audit details must not leak paths inside nested dictionary values or lists.
- **Preservation of Non-Path Text**: Verification must ensure that a string like `accuracy: 0.85` or normal message words are NOT corrupted by the masking regex.

## Functional Requirements

- **FR-001 (Audit Log Masking)**: The GET `/api/v1/audit-logs` endpoint must recursively sanitize the `details` field of all returned AuditEvent records for non-admin roles, replacing any path-like string (matching `minio://`, `local://`, absolute Windows paths, or absolute Linux paths like `/tmp/`, `/home/`, `/mnt/`, `/var/`, or `backend/temp_storage/`) with `[REDACTED_PATH]`.
- **FR-002 (Run Result Masking)**: The GET `/api/v1/runs/{id}` and `/api/v1/runs/{id}/results` endpoints must enforce that the `storage_path` of `RawResult` is masked (e.g. returning `"<masked>"` or `[REDACTED_PATH]`) for non-admin roles.
- **FR-003 (Unified Masking Utility)**: A centralized masking helper/utility must be created or utilized to ensure consistency across audit logs, run results, and event logs.
- **FR-004 (Admin Access)**: Admin roles (`admin`) do not see unmasked paths in user-facing API responses.
- **FR-005 (Safe Path Preservation)**: Regular alphanumeric keys, scores, and UUIDs must never be masked or altered.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Running search for banned terms returns zero matches.
- **SC-002**: All 48 existing backend tests and new masking tests pass successfully.
- **SC-003**: 100% of internal paths (`minio://`, `local://`, absolute paths) are redacted in audit logs API and run detail API responses for members.

## Assumptions

- Admin users do not receive raw filesystem/object-storage paths via normal UI/API responses.
- The existing log sanitization regex in `publish_progress` can be centralized and reused/expanded.
