# Tasks: CORE-EVIDENCE-INGESTION-API

**Input**: Design documents from `/specs/004-evidence-ingestion-api/`

**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Define Pydantic request models (EvidenceSubmissionMetadata, SampleEvidence, EvidenceSubmissionRequest) in backend/src/api/runs.py

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Implement authorization, tenant, execution mode and status validations for POST /runs/{id}/evidence in backend/src/api/runs.py
- [x] T003 Persist RawResult (source_type="manual", with submission_metadata stored in the raw payload file referenced by storage_path) and NormalizedResult (linked to RawResult, storing metrics_summary only) in backend/src/api/runs.py
- [x] T004 Iterate and persist NormalizedSample records for each sample provided in backend/src/api/runs.py
- [x] T005 Update ToolRun status to completed, publish completed progress event, and log AuditEvent in backend/src/api/runs.py

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Submit External Run Evidence (Priority: P1) 🎯 MVP

**Goal**: Allow tenant users running manual external evaluations to submit a structured evidence package to transition a pending run to completed and persist results.

**Independent Test**: Use a TestClient to submit valid run-level evidence to a PENDING_EVIDENCE manual run and verify the status transitions to completed, database records are written, and audit logs are recorded.

### Tests for User Story 1 (REQUIRED) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T006 [P] [US1] Write test_manual_evidence_ingestion_success_no_samples to verify run-level ingestion in backend/tests/test_ui_remediation_p0.py
- [x] T007 [P] [US1] Write test_manual_evidence_ingestion_success_with_samples to verify sample-level ingestion in backend/tests/test_ui_remediation_p0.py
- [x] T008 [US1] Write test_manual_evidence_ingestion_rejections to verify validation and security errors in backend/tests/test_ui_remediation_p0.py

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T009 Catch TypeError alongside ValueError for metrics comparison to support nested metadata in backend/src/core/comparison_engine.py
- [x] T010 Run pytest to verify all test cases pass in backend/tests/test_ui_remediation_p0.py

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Within Each User Story

- Models/validations before endpoints
- Core implementation before integration
- Story complete before moving to next priority

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
