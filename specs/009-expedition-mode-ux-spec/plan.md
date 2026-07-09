# Implementation Plan: Expedition Mode Report UX

**Branch**: `009-expedition-mode-ux-spec` | **Date**: 2026-06-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/009-expedition-mode-ux-spec/spec.md` and card `LABLEX-EXPEDITION-MODE-P5-EXPEDITION-REPORT-UX-01`

## Summary

Implement the P5 Expedition Report as a frontend-only evidence-bound report preview over existing LabLex foundations. The page must be reachable from Mission Map, summarize expedition context, supplied evidence, recorded values, comparison status, limitations, barrier notes, and governance trail, and preserve the boundary that external execution remains outside LabLex. It must not add backend behavior, endpoint routes, persistence, uploads, automatic ingestion, parsing, scraping, connectors, adapters, runners, platform automation, scoring, judging, certification, official verification, ranking, or addictive engagement mechanics.

## Technical Context

**Language/Version**: TypeScript, React 18, Next.js 14 frontend; Python backend tests used only for regression validation.

**Primary Dependencies**: Existing Next.js pages router, existing `Layout` component, existing P1 Entry Flow, P2 Mission Map, P3 Evidence Backpack, P4 Recorded Result, existing Evidence Records page, existing Evidence Records list API wrapper, and existing evidence-bound report/comparison terminology. No new dependency is authorized.

**Storage**: N/A. This card creates no new storage and introduces no migrations or backend models.

**Testing**: Existing Node static UX test under `frontend/tests/evidence-records-ux.test.mjs`, Next.js build, backend pytest guardrail/regression suites, banned terminology verifier, and targeted `rg` searches.

**Target Platform**: LabLex web frontend.

**Project Type**: Web application with `frontend/` and `backend/` directories.

**Performance Goals**: Reuse the existing Evidence Records list endpoint once on page load; no polling, heavy assets, or new API calls.

**Constraints**: UX-only; no backend routes, models, migrations, file uploads, automatic ingestion, parsing pipeline, scraping, connectors, adapters, runners, platform automation, scoring, judging, formula engine, certification, official verification, ranking, points, XP, streaks, badges, leaderboards, or addictive engagement mechanics.

**Scale/Scope**: One new frontend Expedition Report page, one Mission Map link update, and frontend/static tests. Existing Entry Flow, Mission Map, Evidence Backpack, Recorded Result, Evidence Records, and Evidence/Results paths must remain green.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- External-first control plane: PASS. The UX states external execution remains outside LabLex and summarizes supplied evidence, recorded values, limitations, and governance history only.
- Owned surfaces: PASS. The page maps Expedition Report to existing evidence-bound report concepts without creating execution foundations.
- Explicit non-ownership: PASS. Forbidden scope excludes platform automation, execution, credentials, scraping, connectors, adapters, scoring, judging, model invocation, certification, and official verification.
- Compatibility before run configuration: PASS. This page does not bypass Arena Record, Readiness Check, Session Shell, Evidence Backpack, or Recorded Result flows.
- Evidence, masking, and terminology: PASS. User-facing fields use safe labels and avoid raw internals, authority claims, and storage details.
- Test evidence required: PASS. Validation commands are listed in quickstart and tasks.

Post-design re-check: PASS. Research, data model, UI contract, quickstart, and task breakdown preserve the UX-only boundary.

## File Scope

Allowed source files:

- `frontend/src/pages/expeditions/report.tsx`
- `frontend/src/pages/expeditions/mission-map.tsx`
- `frontend/tests/evidence-records-ux.test.mjs`

Allowed SpecKit artifacts:

- `specs/009-expedition-mode-ux-spec/plan.md`
- `specs/009-expedition-mode-ux-spec/research.md`
- `specs/009-expedition-mode-ux-spec/data-model.md`
- `specs/009-expedition-mode-ux-spec/contracts/expedition-report-ui.md`
- `specs/009-expedition-mode-ux-spec/quickstart.md`
- `specs/009-expedition-mode-ux-spec/tasks.md`

Forbidden source changes:

- `backend/src/**`
- backend API routes
- backend models
- database migrations
- frontend API client changes unless wrapping existing endpoints is required; this card does not require them
- connector, adapter, runner, platform automation, scoring, judging, formula engine, model invocation, upload, ingestion, parsing, credential, certification, official verification, winner, or ranking code

## Acceptance Criteria

- Expedition Report UX exists at `/expeditions/report`.
- Expedition Report is evidence-bound only.
- Mission Map links Create Expedition Report safely to Expedition Report.
- Record What Happened remains linked to Recorded Result and Capture Evidence remains linked to Evidence Backpack.
- Required labels, boundary copy, disclaimer, safe report copy, report sections, and safe loading/empty/error copy appear.
- Report sections include Expedition context, Evidence summary, Recorded values, Comparison status, Limitations, Barrier notes, Governance trail, and External-first disclaimer.
- Report cards use supplied evidence, recorded value, user-attested value, source evidence reference, limitation note, normalization warning, not comparable, and governance event language.
- UI does not show certified report, verified report, official result, platform-confirmed result, official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, or best model.
- No file upload/input, ingestion/parsing UI, connector/adapter/runner/platform automation, scoring/judging/model invocation, certification, official verification/ranking, or addictive gamification mechanics are added.
- Entry Flow, Mission Map, Evidence Backpack, Recorded Result, Evidence Records, and Evidence/Results UX tests remain green.
- Frontend build passes.
- Backend guardrails and full backend tests pass with `-W error`.
- Working tree is clean after commit.

## Validation Plan

Required commands:

```text
git status --porcelain
git diff --check
python backend/tests/verify_banned_terms.py
python -m pytest backend/tests/test_platform_guardrails.py -v -W error
python -m pytest backend/tests/test_evidence_received_contract.py -v -W error
python -m pytest backend/tests/test_evidence_received_api.py -v -W error
python -m pytest backend/tests/test_normalized_results_contract.py -v -W error
python -m pytest backend/tests/test_evidence_result_governance_events.py -v -W error
cd frontend
npm test -- --run
npm run build
cd ..
python -m pytest backend/tests -v -W error
```

Process-local warning hygiene used during validation when needed:

```text
$env:npm_config_min_release_age=$null
$env:PYTEST_ADDOPTS='-o asyncio_default_fixture_loop_scope=function'
```

Required targeted searches:

```text
rg -n "Certified report|Verified report|Official result|Platform-confirmed result|Winner|Best model|Benchmark completed by LabLex|Official score|Verified score|LabLex score|Model rating|Judged result|Platform verified|Submission confirmed|Model judged|Judge output|scoring failed|judging failed|verification failed|platform sync failed|benchmark failed|submission failed|certification failed|XP|points|streak|badge|leaderboard|loot box|gambling|verified|certified|official|synced|ingested|parsed|submitted|passed|failed|won|ranked|scored" frontend/src backend/src backend/tests
rg -n "tenant_id|local_path|object_uri|storage_uri|api_token|credential|webhook_url|endpoint_url|connector_id|adapter_id|runner_id|platform_submission_id|official_score|official_ranking|winner|judge_prompt|scoring_formula|scoring_engine|model_invocation_config" frontend/src
```

## Project Structure

### Documentation (this feature)

```text
specs/009-expedition-mode-ux-spec/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── evidence-backpack-ui.md
│   ├── mission-map-ui.md
│   ├── recorded-result-ui.md
│   └── expedition-report-ui.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── pages/
│   │   ├── expeditions/
│   │   │   ├── start.tsx
│   │   │   ├── mission-map.tsx
│   │   │   ├── evidence-backpack.tsx
│   │   │   ├── recorded-result.tsx
│   │   │   └── report.tsx
│   │   ├── reports/
│   │   └── comparisons/
│   └── services/api.ts
└── tests/evidence-records-ux.test.mjs

backend/
├── src/
└── tests/
```

**Structure Decision**: Add one frontend page under `frontend/src/pages/expeditions/report.tsx`, update `frontend/src/pages/expeditions/mission-map.tsx` to link Create Expedition Report to it, and extend the existing static UX test file. No backend source files are in scope.

## Complexity Tracking

No constitution violations.