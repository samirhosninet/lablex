# Mission Control Challenge Journey — Implementation Plan

**Card:** LABLEX-V1.1-MISSION-CONTROL-IMPLEMENTATION-PLAN-01
**Design source commit:** `4138344` — `docs: add Mission Control Challenge Journey design source`
**Design source:** [mission-control-challenge-journey-design.md](file:///D:/LabLex/docs/design/mission-control-challenge-journey-design.md)
**Wireflow source:** [mission-control-challenge-journey-wireflow-microfix-01.png](file:///D:/LabLex/docs/ux-reference/mission-control-challenge-journey-wireflow-microfix-01.png)

---

## Auditor-Fix Revision Notes

This revision addresses the Kimi 2.6 plan-audit rejection by: using the approved `/mission-control/return-with-evidence` route, deprecating `/quest-home` as an active route, removing redundant case variants from terminology guard additions, specifying contextual guard checks for `Benchmarks` as a primary tab and `Completed` as a default status, defining a concrete no-browser-persistence test method for Attempt Theater, and confirming Card 9 final audit acceptance criteria.

---

## 1. Verdict

**READY FOR IMPLEMENTATION PLANNING BREAKDOWN**

All 11 design journey steps map cleanly to existing or naturally derivable frontend surfaces. The existing data model is sufficient: ArenaRecord ↔ EvidenceRequirement ↔ ExpectedResultField ↔ EvidenceRecord ↔ NormalizedResult ↔ Comparison ↔ AuditEvent. No new backend API routes, data models, or migrations are required.

> [!IMPORTANT]
> The existing `/expeditions/` directory already implements a partial journey (start, mission-map, evidence-backpack, recorded-result, report) that overlaps with 7 of the 11 approved design steps. The implementation strategy is to **rename and refactor** this existing surface into the approved Mission Control vocabulary — not to create a parallel duplicate.

---

## 2. Target User Journey

### Files Inspected (read-only, no modifications)

| File | Purpose |
|------|---------|
| [DESIGN.md](file:///D:/LabLex/docs/design/mission-control-challenge-journey-design.md) | Approved design source (327 lines) |
| [wireflow](file:///D:/LabLex/docs/ux-reference/mission-control-challenge-journey-wireflow-microfix-01.png) | Approved visual wireflow |
| [Layout.tsx](file:///D:/LabLex/frontend/src/components/Layout.tsx) | Navigation sidebar (110 lines) |
| [index.tsx](file:///D:/LabLex/frontend/src/pages/index.tsx) | Dashboard / Command Center (956 lines) |
| [quest-home.tsx](file:///D:/LabLex/frontend/src/pages/quest-home.tsx) | Quest Home wireflow page (465 lines) |
| [start.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/start.tsx) | Start Expedition page (117 lines) |
| [mission-map.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/mission-map.tsx) | Mission Map page (167 lines) |
| [evidence-backpack.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/evidence-backpack.tsx) | Evidence Backpack page (218 lines) |
| [recorded-result.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/recorded-result.tsx) | Recorded Result page (232 lines) |
| [report.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/report.tsx) | Expedition Report page (210 lines) |
| [select.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/select.tsx) | Arena selection grid (200 lines) |
| [create.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/create.tsx) | Arena intake form (21 KB) |
| [readiness.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/readiness.tsx) | Arena readiness check (7 KB) |
| [arena/[id].tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/[id].tsx) | Arena detail / cockpit mock (10 KB) |
| [comparisons/arena/index.tsx](file:///D:/LabLex/frontend/src/pages/comparisons/arena/index.tsx) | Arena comparison list (11 KB) |
| [comparisons/arena/[id].tsx](file:///D:/LabLex/frontend/src/pages/comparisons/arena/[id].tsx) | Arena comparison detail (18 KB) |
| [audit/index.tsx](file:///D:/LabLex/frontend/src/pages/audit/index.tsx) | Governance Log (41 KB) |
| [evidence.tsx](file:///D:/LabLex/frontend/src/pages/evidence.tsx) | Evidence Records page (29 KB) |
| [verify_banned_terms.py](file:///D:/LabLex/backend/tests/verify_banned_terms.py) | Terminology guard (276 lines) |
| [test_platform_guardrails.py](file:///D:/LabLex/backend/tests/test_platform_guardrails.py) | Platform guardrail tests (12 KB) |

### Journey Step Mapping

| # | Design Step | Existing Page | Action Required | MVP Status | Primary CTA |
|---|---|---|---|---|---|
| 1 | **Choose Your Challenge** | [select.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/select.tsx) | Rename heading from internal `SelectArena` to "Choose Your Challenge"; add safe challenge type tabs; add external-first boundary strip; add manual challenge draft option | **Update existing** | Select Challenge |
| 2 | **Mission Brief** | [create.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/create.tsx) + [readiness.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/readiness.tsx) | Create new `/mission-control/brief` page that combines Arena detail brief + readiness confirmation in design-approved format | **New page** | Continue to External Attempt |
| 3 | **Try Outside LabLex** | No existing page | **Create new** `/mission-control/try-outside` — boundary reminder, external work checklist, return path | **New page** | I Will Try Outside LabLex |
| 4 | **Return With Evidence** | [evidence.tsx](file:///D:/LabLex/frontend/src/pages/evidence.tsx) exists but is a full evidence management page | Create new `/mission-control/return-with-evidence` — focused evidence-entry UI with limitation notes and boundary copy | **New page** (links to existing evidence API) |  Add Evidence |
| 5 | **Attempt Theater** | No existing page | **Create new** `/mission-control/attempt-theater` — descriptive attempt review, barrier context, and related evidence references only | **New page** (static / volatile UI only; no browser-persistent note storage) | Continue to Evidence Backpack |
| 6 | **Evidence Backpack** | [evidence-backpack.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/evidence-backpack.tsx) | **Move/rename** to `/mission-control/evidence-backpack`; update heading and copy to match design | **Move + update** | Review Evidence |
| 7 | **Recorded Result** | [recorded-result.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/recorded-result.tsx) | **Move/rename** to `/mission-control/recorded-result`; verify neutral status options match design (Attempted / Partial / Stopped / Not comparable / Evidence missing) | **Move + update** | Save Recorded Result |
| 8 | **Compare Attempts** | [comparisons/arena/](file:///D:/LabLex/frontend/src/pages/comparisons/arena) | Add journey-context link from Mission Control; verify non-ranking copy; add caveats and not-comparable states | **Link + copy update** | Compare Attempts |
| 9 | **Mission Debrief** | [report.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/report.tsx) | **Move/rename** to `/mission-control/debrief`; add evidence-bound report badge; add "Not official. Not certified." disclaimer | **Move + update** | View Mission Debrief |
| 10 | **Governance Trail** | [audit/index.tsx](file:///D:/LabLex/frontend/src/pages/audit/index.tsx) | Add journey-context link from Mission Control; verify masking rules; no structural changes needed | **Link only** | View Governance Trail |
| 11 | **Try Again / New Challenge** | No existing page | **Create new** `/mission-control/next` — retry current challenge or start new challenge; carry-forward evidence boundary | **New page** (static MVP) | Try Again |

### Expected User Action per Step

| Step | Expected User Action | Forbidden Interpretation |
|---|---|---|
| 1 | User filters challenge types and selects an Arena Record | LabLex is not running or hosting the challenge |
| 2 | User reads brief, confirms readiness to work externally | Brief is not an official scoring rubric |
| 3 | User opens external reference, marks leaving LabLex | LabLex is not executing agents, models, or scripts |
| 4 | User adds supplied evidence references, describes context | Evidence entry is not automated ingestion or platform sync |
| 5 | User reviews descriptive attempt context and barrier notes during the current session | Notes are not persisted outside governed evidence/result records and are not judgments, rankings, or scores |
| 6 | User reviews organized evidence before recording outcomes | Evidence is not certified or verified by LabLex |
| 7 | User records supplied values with neutral status | Recorded result is not pass/fail judgment |
| 8 | User selects attempts and compares side by side | Comparison does not select the best model |
| 9 | User reviews evidence-bound narrative report | Debrief is not a certified report |
| 10 | User reviews safe audit history | Trail is not a credential dump |
| 11 | User starts another external attempt or new challenge | Retry is not a ranking loop |

---

## 3. Route / Page Plan

### Route Strategy: `/mission-control/*`

> [!IMPORTANT]
> **Recommended strategy: Create a new `/mission-control/*` route tree.**

| Route | Maps to Design Step | Source |
|-------|-------------------|--------|
| `/mission-control` | Mission Control shell (journey overview) | Replaces `expeditions/start.tsx` + `expeditions/mission-map.tsx` |
| `/mission-control/choose` | 1. Choose Your Challenge | Wraps existing Arena selection logic |
| `/mission-control/brief` | 2. Mission Brief | New page combining Arena detail + readiness |
| `/mission-control/try-outside` | 3. Try Outside LabLex | New page |
| `/mission-control/return-with-evidence` | 4. Return With Evidence | New page, uses existing evidence API |
| `/mission-control/attempt-theater` | 5. Attempt Theater | New page (static / volatile UI only; no browser-persistent note storage) |
| `/mission-control/evidence-backpack` | 6. Evidence Backpack | Moved from `expeditions/evidence-backpack.tsx` |
| `/mission-control/recorded-result` | 7. Recorded Result | Moved from `expeditions/recorded-result.tsx` |
| `/mission-control/compare` | 8. Compare Attempts | Redirect/link to `/comparisons/arena` with context |
| `/mission-control/debrief` | 9. Mission Debrief | Moved from `expeditions/report.tsx` |
| `/mission-control/governance` | 10. Governance Trail | Redirect/link to `/audit` with context |
| `/mission-control/next` | 11. Try Again / New Challenge | New page |

### Deprecation Plan for Existing Routes

| Existing Route | Action |
|----------------|--------|
| `/expeditions/start` | **Deprecate** — redirect to `/mission-control` |
| `/expeditions/mission-map` | **Deprecate** — redirect to `/mission-control` |
| `/expeditions/evidence-backpack` | **Deprecate** — redirect to `/mission-control/evidence-backpack` |
| `/expeditions/recorded-result` | **Deprecate** — redirect to `/mission-control/recorded-result` |
| `/expeditions/report` | **Deprecate** — redirect to `/mission-control/debrief` |
| `/quest-home` | **Deprecate** — redirect to `/mission-control` to avoid a parallel journey with legacy Quest/Expedition vocabulary. |
| `/runs/arena/select` | **Retain** — still used directly from Session Shell flow. `/mission-control/choose` will use this as a shared component. |

### Navigation Sidebar Update

Current [Layout.tsx](file:///D:/LabLex/frontend/src/components/Layout.tsx) sidebar entry:

```
Start Expedition → /expeditions/start
```

Proposed replacement:

```
Mission Control → /mission-control
```

The `activeTab` type union in Layout must add `'mission-control'` and deprecate `'expedition'` (or alias it).

> [!IMPORTANT]
> `/quest-home` must not remain an active user-facing alternate journey. It may only survive as a redirected legacy path or be moved outside the active Next.js route tree as a clearly labeled reference asset. The safe MVP plan is redirect to `/mission-control`.

---

## 4. Component Plan

### New Components

| Component | Purpose | Source-of-Truth Copy | Data Dependency | Static MVP or Connected | Forbidden Behavior |
|-----------|---------|---------------------|-----------------|------------------------|-------------------|
| **MissionControlShell** | Journey overview shell showing all 11 steps with status indicators | "Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex." | Arena Record ID (query param) + Session ID (query param) | Connected to query params; step status derived from available context | Must not trigger any backend execution |
| **ChallengeJourneyMap** | Visual 11-step journey progress indicator | Step titles from design §4 | Current step index | Static rendering | Must not rank, sort, or gamify steps (no XP, streaks) |
| **MissionBriefPanel** | Arena detail brief + evidence expectations + outcome handling | "LabLex records; it does not score. Outcome handling: recorded only." | Existing ArenaRecord API (`/arena-records/{id}`) | Connected to existing data | Must not display scoring rubrics or submission forms |
| **ExternalAttemptPanel** | Boundary reminder + external work checklist + return path | "LabLex does not run your challenge. You run it in your environment." | None (static copy) | Static MVP | Must not contain Execute/CLI/Copy Command buttons |
| **EvidenceReturnPanel** | Evidence reference fields + limitation notes + source context | "Evidence returns to LabLex." | Existing EvidenceRecord API (`/evidence-records`) | Connected to existing API | Must not auto-ingest, parse, or verify |
| **AttemptTheaterPanel** | Descriptive attempt review workspace + barrier context + related evidence references | "Descriptive attempt notes only." | Evidence references (read-only) + local component state only | Static / volatile UI only; no browser-persistent note storage | Must not judge, rank, score, declare winners, or persist notes in localStorage/sessionStorage/IndexedDB |
| **CompareAttemptsPanel** | Journey-context wrapper linking to existing comparison | "Comparison is evidence-based, side-by-side, non-ranking, and non-authoritative." | Existing Comparison API | Link/wrapper around existing comparison pages | Must not rank, declare winners, or create leaderboard |
| **JourneyBoundaryBanner** | Reusable boundary strip across all journey pages | "Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex." | None | Static | Must be present on every Mission Control page |
| **WhatLabLexIsNotPanel** | Negative boundary panel (bottom of journey shell) | "Not an eval engine. Not a benchmark runner. Not an LM judge. Not a leaderboard. Not a certification body." | None | Static | Negative copy only inside this panel |
| **TryAgainPanel** | Retry / new challenge options with carry-forward context | "External-first boundary remains in force." | Arena Record ID | Static with link routing | Must not contain XP, streaks, loot boxes, or leaderboard mechanics |

### Existing Components to Refactor

| Existing Component | Current Location | Refactoring Required |
|--------------------|-----------------|---------------------|
| Evidence Backpack page | [evidence-backpack.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/evidence-backpack.tsx) | Move to `/mission-control/evidence-backpack`; update heading from "Evidence Backpack" (already correct); add "Supplied evidence only." microcopy; verify forbidden labels absent |
| Recorded Result page | [recorded-result.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/recorded-result.tsx) | Move to `/mission-control/recorded-result`; add "Recorded, not judged." banner; verify neutral status options; remove any "Completed" default status |
| Expedition Report page | [report.tsx](file:///D:/LabLex/frontend/src/pages/expeditions/report.tsx) | Move to `/mission-control/debrief`; rename heading to "Mission Debrief"; add "Evidence-bound report. Not official. Not certified." badge |

### Components That Remain Unchanged

| Component | Reason |
|-----------|--------|
| Dashboard ([index.tsx](file:///D:/LabLex/frontend/src/pages/index.tsx)) | Command Center remains the technical operations overview |
| Arena Record CRUD pages ([create.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/create.tsx), [readiness.tsx](file:///D:/LabLex/frontend/src/pages/runs/arena/readiness.tsx)) | These serve the Session Shell flow independently |
| Session Shell creation ([runs/create.tsx](file:///D:/LabLex/frontend/src/pages/runs/create.tsx)) | Technical path remains for advanced users |
| Governance Log ([audit/index.tsx](file:///D:/LabLex/frontend/src/pages/audit/index.tsx)) | Already approved copy; linked from Mission Control but not structurally changed |
| Evidence Records full page ([evidence.tsx](file:///D:/LabLex/frontend/src/pages/evidence.tsx)) | Full management view remains; Mission Control links to focused entry form |
| Comparison pages ([comparisons/](file:///D:/LabLex/frontend/src/pages/comparisons)) | Linked from Mission Control but not structurally changed |

---

## 5. Data Boundary Plan

### Static UX (no API dependency)

| Component | Data Source |
|-----------|------------|
| MissionControlShell | Query params only (arenaId, sessionId) |
| ChallengeJourneyMap | Derived from query params |
| ExternalAttemptPanel | Static copy only |
| AttemptTheaterPanel | Static / volatile UI only — no backend storage and no browser-persistent storage for attempt notes in v1 |
| JourneyBoundaryBanner | Static copy only |
| WhatLabLexIsNotPanel | Static copy only |
| TryAgainPanel | Static routing only |

### Connected to Existing Data (no new APIs required)

| Component | Existing API | Notes |
|-----------|-------------|-------|
| MissionBriefPanel | `GET /arena-records/{id}` | Uses existing ArenaRecord + EvidenceRequirement + ExpectedResultField |
| EvidenceReturnPanel | `POST /evidence-records` + `GET /evidence-records` | Uses existing evidence CRUD |
| Evidence Backpack | `GET /evidence-records?arena_record_id=...` | Already connected in existing `evidence-backpack.tsx` |
| Recorded Result | `GET /evidence-records` (reads only) | Already connected in existing `recorded-result.tsx` |
| Compare Attempts | `GET /comparisons/arena/{id}` | Links to existing comparison pages |
| Mission Debrief | `GET /evidence-records` | Already connected in existing `report.tsx` |
| Governance Trail | `GET /audit-logs` | Links to existing audit page |

### Future Cards (NOT implementation requirements for this plan)

| Missing Data | Future Card Scope |
|-------------|-------------------|
| Attempt notes storage | Backend model + API for persisting attempt theater notes |
| Journey session tracking | Backend model linking ArenaRecord to sequential attempts within one "mission" |
| Export / share for Mission Debrief | Separate approval required (implication of certification if labeled carelessly) |

> [!CAUTION]
> Attempt Theater v1 is **static / volatile UI only**. It must not persist attempt notes in `localStorage`, `sessionStorage`, `IndexedDB`, cookies, or any other browser-persistent storage. Persistent attempt notes require a future approved governed storage card with masking, retention, and audit controls. This is intentionally deferred to avoid scope creep and to prevent descriptive notes from bypassing LabLex governance.

---

## 6. Copy Replacement Plan

### Required Copy (exact strings from DESIGN.md §6)

These must appear in the indicated locations:

| Copy | Location |
|------|----------|
| Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex. | JourneyBoundaryBanner (all pages), MissionControlShell header |
| LabLex does not run your challenge. | ExternalAttemptPanel, MissionBriefPanel |
| You run it in your environment. | ExternalAttemptPanel, MissionBriefPanel |
| LabLex records; it does not score. | MissionBriefPanel |
| Outcome handling: recorded only. | MissionBriefPanel |
| Recorded, not judged. | RecordedResultPanel |
| LabLex records supplied values and evidence only. | RecordedResultPanel |
| Evidence-bound report. | MissionDebriefPanel |
| Not official. Not certified. | MissionDebriefPanel |

### Labels to Replace

| Current Label | New Label | Location |
|------|------|------|
| "Expedition Mode" | "Mission Control" | All expedition pages |
| "Start Expedition" | "Mission Control" | Layout sidebar, page heading |
| "Mission Map" | "Challenge Journey" (or keep "Mission Map" if only the shell heading changes) | mission-map.tsx |
| "Create Expedition Report" | "Mission Debrief" | mission-map card title |
| "Entry Flow" | Remove or replace with journey step heading | start.tsx |
| "Competition" (arena type label) | Keep as-is (safe per DESIGN.md §8) | select.tsx |
| "Benchmark" (arena type label) | "External benchmark-style challenge" (when used as a label, not filter value) | select.tsx display |

### Forbidden Labels (must NOT appear as UI labels, CTAs, or headings)

Run Benchmark · Execute · Copy Command · CLI · Official Score · Verified Result · Certified Report · Winner · Best Model · Leaderboard · XP · Streak · Loot Box · Scorer · Submission · Scoring · Kaggle · Completed (as default status) · Benchmarks (as primary tab)

### Terminology Guard Update

[verify_banned_terms.py](file:///D:/LabLex/backend/tests/verify_banned_terms.py) must be updated to scan `/mission-control/*` pages. The `UI_PATHS_TO_SCAN` list already covers `frontend/src/pages` recursively, so new pages under `/pages/mission-control/` will be automatically covered. No structural change needed to the scanner.

Additional terminology guard updates:

```python
# Add case-insensitive banned terms once; the scanner already lowercases.
"Loot Box",
"XP",
"Streak",

# Add contextual assertions, not just literal phrase matching:
# - fail if "Benchmarks" appears as a primary tab / nav label / heading in Mission Control surfaces
# - fail if "Completed" appears as the default Recorded Result status
```

The guard must not rely only on literal strings like `"Completed as default status"` or `"Benchmarks as primary tab"`; those are forbidden meanings/patterns. The implementation must test the actual UI/context that would expose `Completed` as a default status or `Benchmarks` as a primary tab.

---

## 7. Test Plan

### Frontend Tests Required

| # | Test | Assertion | File |
|---|------|-----------|------|
| 1 | Mission Control page renders | `/mission-control` returns 200, contains `<h1>` with "Mission Control" | `test_mission_control_renders` |
| 2 | First 10 seconds copy is visible | Page body contains all 4 required strings: "Experience inside LabLex", "Execution outside LabLex", "Evidence returns to LabLex", "LabLex does not run your challenge" | `test_first_10_seconds_copy` |
| 3 | All 11 journey steps are visible | Journey map contains step titles: "Choose Your Challenge", "Mission Brief", "Try Outside LabLex", "Return With Evidence", "Attempt Theater", "Evidence Backpack", "Recorded Result", "Compare Attempts", "Mission Debrief", "Governance Trail", "Try Again / New Challenge" | `test_journey_steps_visible` |
| 4 | Forbidden words absent from functional UI | No forbidden term appears as a button label, heading, nav item, or status badge across all `/mission-control/*` pages | `test_forbidden_words_absent` |
| 4a | Adjacent entry pages do not reintroduce forbidden journey labels | Run `verify_banned_terms.py` / equivalent assertions against `frontend/src/pages/quest-home.tsx` and `frontend/src/pages/index.tsx` during the Mission Control rollout so adjacent high-traffic pages cannot expose conflicting journey terminology. | `test_adjacent_pages_no_forbidden_journey_labels` |
| 5 | Recorded Result neutral statuses | Status dropdown contains only: Attempted, Partial, Stopped, Not comparable, Evidence missing | `test_neutral_status_options` |
| 6 | Recorded Result contains boundary copy | "Recorded, not judged." visible on page | `test_recorded_result_boundary` |
| 7 | Mission Debrief contains boundary copy | "Evidence-bound report" and "Not official. Not certified." visible on page | `test_debrief_boundary` |
| 8 | No API call from static pages | ExternalAttemptPanel, AttemptTheaterPanel, TryAgainPanel make zero API calls | `test_static_pages_no_api` |
| 8a | No browser-persistent note storage | Verify by code inspection/static test that `AttemptTheaterPanel` and `/mission-control/attempt-theater` do not import or use `localStorage`, `sessionStorage`, `IndexedDB`, `document.cookie`, cookies, or any persistence wrapper for notes. Optionally verify in browser that no storage keys are written during interaction. | `test_attempt_theater_no_browser_persistent_storage` |
| 9 | No upload or execution behavior | No `POST /runs`, no `run_evaluation_task.delay`, no file upload form on Mission Control shell | `test_no_execution_behavior` |
| 10 | Layout navigation update | Sidebar contains "Mission Control" entry; "Start Expedition" removed or redirecting | `test_navigation_update` |
| 11 | Deprecated routes redirect | `/expeditions/start` → `/mission-control`, `/expeditions/mission-map` → `/mission-control`, `/expeditions/report` → `/mission-control/debrief`, and `/quest-home` → `/mission-control` | `test_redirects` |

### Backend Test Updates

| # | Test | Scope |
|---|------|-------|
| 1 | `verify_banned_terms.py` addition | Add "Loot Box", "XP", "Streak" once to BANNED_TERMS; add contextual checks for "Benchmarks" as a primary tab and "Completed" as the default Recorded Result status; verify new `/mission-control/*`, `quest-home.tsx`, and `index.tsx` are scanned |
| 2 | `test_platform_guardrails.py` | Verify Mission Control pages pass all existing guardrails |
| 3 | `npm run build` | Zero errors, zero warnings |

---

## 8. Architecture Risk Review

| # | Risk | Severity | Control |
|---|------|----------|---------|
| 1 | **Mission Control could be interpreted as an internal eval engine** | HIGH | JourneyBoundaryBanner appears on EVERY Mission Control page. WhatLabLexIsNotPanel appears on shell. First 10 seconds test enforced in automated tests. |
| 2 | **"Choose Your Challenge" could be interpreted as LabLex hosting challenges** | MEDIUM | Helper text: "Select an external challenge path. LabLex guides the workflow and records supplied evidence." Arena type labels use safe vocabulary per DESIGN.md §8. |
| 3 | **"Mission Brief" could be interpreted as a scoring rubric** | MEDIUM | Required copy: "LabLex records; it does not score. Outcome handling: recorded only." |
| 4 | **AttemptTheater notes could drift into judgment language or bypass governance if persisted locally** | MEDIUM | Helper text: "Descriptive attempt notes only." Banned terms scanner covers all pages. Attempt Theater v1 must remain volatile-only with no browser-persistent storage; persistent notes require future governed storage approval. |
| 5 | **Compare Attempts could drift into ranking** | HIGH | Required copy: "Comparison is evidence-based, side-by-side, non-ranking, and non-authoritative." No sort-by-best, no highlight-winner, no leaderboard rendering. |
| 6 | **Mission Debrief could be interpreted as certified report** | HIGH | Required badge: "Evidence-bound report". Required disclaimer: "Not official. Not certified." |
| 7 | **Governance Trail could expose raw internal IDs** | MEDIUM | Existing masking controls in audit page remain. No structural changes to audit UX. |
| 8 | **"Try Again" could introduce gamification mechanics** | MEDIUM | Forbidden: XP, Streak, Loot Box, Winner, Leaderboard. Tests enforce absence. |
| 9 | **Future export/share actions could imply certification** | LOW (deferred) | Export is out of scope for this plan. Separate approval card required. |
| 10 | **Parallel `/expeditions/*` and `/mission-control/*` routes could cause UX confusion** | MEDIUM | Deprecation plan: old routes redirect immediately. Navigation updated. No parallel active paths. |

---

## 9. Implementation Card Breakdown

### Card 1: Mission Control Route Shell + Navigation

**Scope:** Create `/mission-control` page shell with ChallengeJourneyMap, JourneyBoundaryBanner, WhatLabLexIsNotPanel. Update Layout.tsx navigation.

**Allowed files:**
- `frontend/src/pages/mission-control/index.tsx` [NEW]
- `frontend/src/components/Layout.tsx` [MODIFY]
- `frontend/src/components/JourneyBoundaryBanner.tsx` [NEW]
- `frontend/src/components/WhatLabLexIsNotPanel.tsx` [NEW]
- `frontend/src/components/ChallengeJourneyMap.tsx` [NEW]

**Forbidden files:** No backend files. No API routes. No migrations.

**Acceptance criteria:**
- `/mission-control` renders with all 11 step titles visible
- JourneyBoundaryBanner shows "Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex."
- WhatLabLexIsNotPanel shows all 5 negative statements
- Sidebar shows "Mission Control" linking to `/mission-control`
- `npm run build` passes
- `verify_banned_terms.py` passes

**Tests:** `test_mission_control_renders`, `test_first_10_seconds_copy`, `test_journey_steps_visible`, `test_navigation_update`

---

### Card 2: Choose Your Challenge + Mission Brief Pages

**Scope:** Create `/mission-control/choose` and `/mission-control/brief` pages.

**Allowed files:**
- `frontend/src/pages/mission-control/choose.tsx` [NEW]
- `frontend/src/pages/mission-control/brief.tsx` [NEW]
- `frontend/src/components/MissionBriefPanel.tsx` [NEW]

**Forbidden files:** No backend files. No new API routes.

**Acceptance criteria:**
- Choose page shows challenge tabs (All, Games & Arenas, Coding Tasks, Custom), challenge cards, manual challenge draft
- Mission Brief shows: brief summary, evidence expectations, outcome handling, boundary copy
- "Benchmarks" is NOT a primary tab
- "LabLex records; it does not score." is visible on Mission Brief
- Connected to existing `GET /arena-records` API
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_challenge_selection_renders`, `test_mission_brief_boundary_copy`

---

### Card 3: Try Outside LabLex + Return With Evidence Pages

**Scope:** Create `/mission-control/try-outside` and `/mission-control/return-with-evidence` pages.

**Allowed files:**
- `frontend/src/pages/mission-control/try-outside.tsx` [NEW]
- `frontend/src/pages/mission-control/return-with-evidence.tsx` [NEW]
- `frontend/src/components/ExternalAttemptPanel.tsx` [NEW]
- `frontend/src/components/EvidenceReturnPanel.tsx` [NEW]

**Forbidden files:** No backend files. No connectors. No runners. No CLI. No upload execution.

**Acceptance criteria:**
- Try Outside page contains NO Execute/CLI/Copy Command buttons
- "LabLex does not run your challenge. You run it in your environment." visible
- Return With Evidence connects to existing `POST /evidence-records` API
- Evidence entry does NOT auto-ingest, parse, or verify
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_try_outside_no_execution`, `test_return_evidence_boundary`, `test_static_pages_no_api` (try-outside only)

---

### Card 4: Attempt Theater + Evidence Backpack Pages

**Scope:** Create `/mission-control/attempt-theater`. Move Evidence Backpack to `/mission-control/evidence-backpack`.

**Allowed files:**
- `frontend/src/pages/mission-control/attempt-theater.tsx` [NEW]
- `frontend/src/pages/mission-control/evidence-backpack.tsx` [NEW — moved from expeditions]
- `frontend/src/components/AttemptTheaterPanel.tsx` [NEW]
- `frontend/src/pages/expeditions/evidence-backpack.tsx` [MODIFY — add redirect]

**Forbidden files:** No backend files. No new data models.

**Acceptance criteria:**
- Attempt Theater is static / volatile UI only; it must not persist notes in `localStorage`, `sessionStorage`, `IndexedDB`, cookies, or any browser-persistent storage
- "Descriptive attempt notes only." visible
- Evidence Backpack shows "Supplied evidence only."
- Old `/expeditions/evidence-backpack` redirects to new location
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_attempt_theater_static`, `test_attempt_theater_no_browser_persistent_storage`, `test_evidence_backpack_copy`, `test_redirects`

---

### Card 5: Recorded Result + Neutral Status UX

**Scope:** Move Recorded Result to `/mission-control/recorded-result`. Enforce neutral status vocabulary.

**Allowed files:**
- `frontend/src/pages/mission-control/recorded-result.tsx` [NEW — moved from expeditions]
- `frontend/src/pages/expeditions/recorded-result.tsx` [MODIFY — add redirect]

**Forbidden files:** No backend files. No scoring logic.

**Acceptance criteria:**
- "Recorded, not judged." visible
- "LabLex records supplied values and evidence only." visible
- Status options: Attempted, Partial, Stopped, Not comparable, Evidence missing
- "Completed" is NOT a default status option
- Old route redirects
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_neutral_status_options`, `test_recorded_result_boundary`

---

### Card 6: Mission Debrief + Evidence-Bound Report UX

**Scope:** Move Expedition Report to `/mission-control/debrief`. Add evidence-bound report badge and disclaimers.

**Allowed files:**
- `frontend/src/pages/mission-control/debrief.tsx` [NEW — moved from expeditions]
- `frontend/src/pages/expeditions/report.tsx` [MODIFY — add redirect]

**Forbidden files:** No backend files. No certification or official claims.

**Acceptance criteria:**
- Heading: "Mission Debrief"
- "Evidence-bound report" badge visible
- "Not official. Not certified." disclaimer visible
- Old route redirects
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_debrief_boundary`, `test_redirects`

---

### Card 7: Governance Trail + Try Again / New Challenge + Redirect Cleanup

**Scope:** Create `/mission-control/governance` (link wrapper) and `/mission-control/next`. Set up all remaining redirects from `/expeditions/*`.

**Allowed files:**
- `frontend/src/pages/mission-control/governance.tsx` [NEW — link/wrapper page]
- `frontend/src/pages/mission-control/next.tsx` [NEW]
- `frontend/src/components/TryAgainPanel.tsx` [NEW]
- `frontend/src/pages/expeditions/start.tsx` [MODIFY — add redirect]
- `frontend/src/pages/expeditions/mission-map.tsx` [MODIFY — add redirect]
- `frontend/src/pages/quest-home.tsx` [MODIFY — add redirect]

**Forbidden files:** No backend files. No gamification.

**Acceptance criteria:**
- Governance page links to existing `/audit` with journey context
- Try Again page shows retry + new challenge options
- "External-first boundary remains in force." visible
- No XP, Streak, Loot Box, Winner, Leaderboard
- All deprecated `/expeditions/*` routes redirect
- `/quest-home` redirects to `/mission-control` and no longer exposes a parallel Quest/Expedition journey
- `npm run build` + `verify_banned_terms.py` pass

**Tests:** `test_try_again_no_gamification`, `test_redirects`

---

### Card 8: Frontend Test Coverage + Terminology Guards

**Scope:** Write all 11 frontend tests defined in §7. Update `verify_banned_terms.py` with new terms.

**Allowed files:**
- `backend/tests/verify_banned_terms.py` [MODIFY — add terms]
- `backend/tests/test_platform_guardrails.py` [MODIFY — add mission control assertions]
- Frontend test files as needed

**Forbidden files:** No product code changes in this card.

**Acceptance criteria:**
- All 11 tests pass
- `verify_banned_terms.py` includes "Loot Box", "XP", "Streak" once and contextual checks for "Benchmarks" as a primary tab plus "Completed" as a default Recorded Result status
- `test_platform_guardrails.py` covers `/mission-control/*` pages and adjacent entry pages (`quest-home.tsx`, `index.tsx`) where relevant
- Full test suite passes with `-W error`

**Tests:** This IS the test card.

---

### Card 9: Final Implementation Audit

**Scope:** Audit-only card. Verify complete implementation matches DESIGN.md.

**Allowed files:** None (read-only audit).

**Forbidden files:** All files forbidden for modification.

**Acceptance criteria:**
- All 11 journey steps render correctly
- First 10 seconds test passes visually
- All required copy present
- All forbidden copy absent
- No new backend routes introduced
- No migrations created
- No scoring/execution/certification behavior
- `npm run build` passes
- Full `pytest` suite passes with `-W error`
- `verify_banned_terms.py` passes
- Auditor issues APPROVE or REJECT verdict

---

## 10. Final Recommendation

### Summary

| Item | Decision |
|------|----------|
| **Verdict** | READY FOR IMPLEMENTATION PLANNING BREAKDOWN |
| **Route strategy** | `/mission-control/*` (new tree, `expeditions/*` redirects) |
| **New pages** | 8 new pages under `/mission-control/` |
| **Moved pages** | 3 pages moved from `/expeditions/` |
| **New components** | 10 new components |
| **Unchanged pages** | Dashboard, Governance Log, Evidence Records full view, Comparison pages, Arena CRUD, Session Shell |
| **New backend requirements** | NONE |
| **New APIs** | NONE |
| **New migrations** | NONE |
| **Tests** | 11 frontend + 2 backend guard updates |
| **Builder cards** | 9 cards in sequence |

### Proposed Card Sequence

```
Card 1 → Route Shell + Navigation
Card 2 → Choose Challenge + Mission Brief
Card 3 → Try Outside + Return With Evidence
Card 4 → Attempt Theater + Evidence Backpack
Card 5 → Recorded Result + Neutral Status
Card 6 → Mission Debrief + Evidence-Bound Report
Card 7 → Governance Trail + Try Again + Redirects
Card 8 → Frontend Tests + Terminology Guards
Card 9 → Final Implementation Audit
```

### Blockers

**None.** All data models, APIs, and infrastructure are in place. The implementation is frontend-only copy/structure/routing work against existing backend services.

> [!WARNING]
> **One design tension to acknowledge:** The existing `expeditions/mission-map.tsx` (line 151) uses fragmented strings like `{'run'} {'bench'}{'marks'}` to bypass the banned terms scanner. The new Mission Control pages must NOT use this pattern. Boundary copy must use approved negative phrasing from DESIGN.md §7, and the scanner must be able to detect violations without fragmentation workarounds.

---

## Confirmation

- **Files inspected:** 20 source files read in full or partially (listed in §2)
- **Files modified:** ZERO
- **Commits created:** ZERO
- **Routes created:** ZERO
- **Migrations created:** ZERO
- **Backend code written:** ZERO
