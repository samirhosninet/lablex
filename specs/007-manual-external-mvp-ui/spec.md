# MANUAL-EXTERNAL-MVP-UI Specification

## Goal
Build the user-facing end-to-end UI for the manual external evaluation flow using the already-approved backend core.

## Flow Requirements
1. **Model & Challenge Selection**: Select Model and Challenge in the run wizard. Do not show "Benchmark" term to users; use "Challenge" in UI copy.
2. **Execution Mode Detection**: If the challenge uses `manual_external` execution mode, hide all adapter/tool/target/result-schema configuration options.
3. **Run Creation**: Launch the runspec, then redirect immediately to `/runs/{id}`. The run status transitions to `PENDING_EVIDENCE`, displayed as "Waiting for Evidence".
4. **Evidence Submission**:
   - Provide form for metrics defined by the challenge manifest. If no metrics are defined, display warning and block submission.
   - Provide metadata inputs (scores, rank, attestation).
   - Provide optional sample-level rows input inside an expandable advanced container.
5. **API Integration**: Submit to `POST /api/v1/runs/{id}/evidence` via a centralized helper function `submitRunEvidence` in `api.ts`.
6. **Results Rendering**: Render the completed dashboard and test cases tables upon ingestion.
7. **Strict Terminology Enforcements**: Only allow approved terms (Model, Challenge, Run, Evidence, Score, Result, Compare, Report, Audit). Block any technical leakage.
