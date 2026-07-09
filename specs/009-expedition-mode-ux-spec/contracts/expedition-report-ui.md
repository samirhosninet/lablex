# UI Contract: Expedition Mode Report

## Route

`GET /expeditions/report`

Frontend-only Next.js page. No backend endpoint is added.

## Data source

Existing frontend API client function:

- `listEvidenceRecords({ limit: 100 })`

No new API client wrapper is required.

## Required visible copy

- `Expedition Report`
- `Expedition context`
- `Evidence summary`
- `Recorded values`
- `Comparison status`
- `Limitations`
- `Barrier notes`
- `Governance trail`
- `External-first disclaimer`
- `External execution remains outside LabLex.`
- `External execution remains outside LabLex. Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history.`
- `This report is evidence-bound.`
- `LabLex summarizes supplied evidence and recorded values only.`
- `Missing evidence limits what can be compared.`
- `Not comparable fields remain visible with limitation notes.`
- `Governance history shows LabLex-side events only.`
- `This report does not certify results.`
- `LabLex does not determine winners or official rankings.`
- `Loading Expedition Report.`
- `No Expedition Report data yet.`
- `Expedition Report could not be loaded. No external execution was started.`
- `Missing evidence limits this report.`
- `You can continue when ready.`
- `Progress saved.`

## Report section fields

- supplied evidence
- recorded value
- user-attested value
- source evidence reference
- limitation note
- normalization warning
- not comparable
- governance event

## Forbidden UI elements and copy

- File upload input.
- Ingestion or parsing controls.
- Scoring, judging, verification, benchmark execution, platform submission, platform sync, platform confirmation, certification, or official reporting copy.
- Certified report, verified report, official result, platform-confirmed result, official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, or best model.
- Tenant ID, raw local path, object storage URI, storage URI, credentials, API token, endpoint config, webhook URL, connector config, adapter config, runner config, or platform automation state.
- Points, XP, streaks, badges, leaderboards, loot boxes, gambling-like mechanics.

## Existing safe route links

- `/expeditions/mission-map`
- `/expeditions/evidence-backpack`
- `/expeditions/recorded-result`
- `/comparisons/arena`
- `/audit`