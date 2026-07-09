# Tasks: Expedition Mode Report UX

**Input**: Design documents from `/specs/009-expedition-mode-ux-spec/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/expedition-report-ui.md, quickstart.md

## Phase 5.1: Setup and Scope Verification

- [x] T001 Verify current repository status with `git status --porcelain` before editing.
- [x] T002 Confirm SpecKit artifacts define P5 Expedition Report UX plan, task breakdown, file scope, acceptance criteria, validation plan, and forbidden scope.
- [x] T003 Confirm no backend source, API route, model, migration, upload, ingestion, parsing, connector, adapter, runner, platform automation, scoring, judging, formula engine, model invocation, certification, official verification, ranking, points, XP, streaks, badges, leaderboard, or addictive engagement mechanic is in scope.

## Phase 5.2: Required Context Inspection

- [x] T004 Inspect approved Expedition Mode spec and requirements checklist.
- [x] T005 Inspect P1 Entry Flow in `frontend/src/pages/expeditions/start.tsx`.
- [x] T006 Inspect P2 Mission Map in `frontend/src/pages/expeditions/mission-map.tsx`.
- [x] T007 Inspect P3 Evidence Backpack in `frontend/src/pages/expeditions/evidence-backpack.tsx`.
- [x] T008 Inspect P4 Recorded Result in `frontend/src/pages/expeditions/recorded-result.tsx`.
- [x] T009 Inspect existing evidence-bound report and comparison UX for safe report labels and authority-boundary patterns.

## Phase 5.3: Expedition Report UX Implementation

- [x] T010 Add `frontend/src/pages/expeditions/report.tsx` as a frontend-only Expedition Report page.
- [x] T011 Reuse existing Evidence Records list client pattern without adding a backend endpoint or new API wrapper.
- [x] T012 Add required report labels, boundary copy, disclaimer, safe report copy, and safe loading/empty/error copy.
- [x] T013 Render sections for Expedition context, Evidence summary, Recorded values, Comparison status, Limitations, Barrier notes, Governance trail, and External-first disclaimer.
- [x] T014 Render evidence-bound report cards using supplied evidence, recorded value, user-attested value, source evidence reference, limitation note, normalization warning, not comparable, and governance event language.
- [x] T015 Avoid certified report, verified report, official result, platform-confirmed result, official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, and best model fields by omission.
- [x] T016 Update Mission Map Create Expedition Report link to route safely to `/expeditions/report` while keeping Capture Evidence and Record What Happened links unchanged.

## Phase 5.4: Static UX Tests

- [x] T017 Extend `frontend/tests/evidence-records-ux.test.mjs` to load the Expedition Report page.
- [x] T018 Add assertions for the Expedition Report route, required safe labels, boundary copy, required disclaimer, report sections, safe card labels, loading/empty/error copy, and safe Mission Map link.
- [x] T019 Add assertions that Expedition Report contains no forbidden scoring, judging, verification, platform, certification, upload, ingestion, parsing, internal storage, credential, or gamification UI terms.
- [x] T020 Confirm Entry Flow, Mission Map, Evidence Backpack, Recorded Result, existing Evidence Records, and Evidence/Results UX static checks remain covered.

## Phase 5.5: Validation

- [x] T021 Run `git diff --check`.
- [x] T022 Run `python backend/tests/verify_banned_terms.py`.
- [x] T023 Run targeted backend guardrail/regression tests with `-W error`.
- [x] T024 Run frontend static tests with `npm test -- --run`.
- [x] T025 Run frontend build with `npm run build`.
- [x] T026 Run full backend tests with `python -m pytest backend/tests -v -W error`.
- [x] T027 Run required targeted searches and classify expected pre-existing test/source guardrail matches versus P5 source scope.

## Phase 5.6: Commit and Final State

- [x] T028 Confirm no backend API/model/migration/source changes were added.
- [x] T029 Commit with message `feat: add expedition report UX`.
- [x] T030 Confirm clean working tree with `git status --porcelain` and capture commit hash.