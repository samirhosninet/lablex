# UI Contract: Expedition Mode Barrier Notes and Recorded Result

## Route

`GET /expeditions/recorded-result`

Frontend-only Next.js page. No backend endpoint is added.

## Data source

Existing frontend API client function:

- `listEvidenceRecords({ limit: 100 })`

No new API client wrapper is required.

## Required visible copy

- `Barrier Notes`
- `Recorded Result`
- `Recorded value`
- `User-attested value`
- `Source evidence reference`
- `Normalization warning`
- `Limitation note`
- `Not comparable`
- `External execution remains outside LabLex.`
- `Barrier Notes and Recorded Results help document what happened during an external attempt. LabLex records supplied notes, references, values, limitations, and comparison context only.`
- `Missing evidence`
- `Unclear instruction`
- `External access unavailable`
- `User could not complete attempt`
- `Result not comparable`
- `This mission is blocked until you add evidence.`
- `You can continue when ready.`
- `Progress saved.`
- `Record the value as supplied or evidence-bound.`
- `This value is user-attested unless linked to source evidence.`
- `This step uses recorded values only.`
- `Missing evidence prevents comparison for this field.`
- `This field is not comparable with the selected records.`
- `LabLex does not determine winners or official rankings.`
- `Loading recorded result context.`
- `No recorded results yet.`
- `No barrier notes yet.`
- `Recorded Result could not be loaded. No external execution was started.`
- `Barrier Notes could not be loaded. No external execution was started.`

## Barrier Note card fields

- note type
- user-attested status
- related evidence state
- related mission step
- limitation note
- safe next action

## Recorded Result card fields

- recorded value
- recorded label
- value type
- unit
- direction
- comparability group
- source evidence reference
- user-attested flag
- normalization warning
- limitation note
- not comparable state

## Forbidden UI elements and copy

- File upload input.
- Ingestion or parsing controls.
- Scoring, judging, verification, benchmark execution, platform submission, platform sync, or platform confirmation copy.
- Official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, or best model.
- Tenant ID, raw local path, object storage URI, storage URI, credentials, API token, endpoint config, webhook URL, connector config, adapter config, runner config, or platform automation state.
- Points, XP, streaks, badges, leaderboards, loot boxes, gambling-like mechanics.

## Existing safe route links

- `/expeditions/mission-map`
- `/expeditions/evidence-backpack`
- `/evidence`
- `/comparisons/arena`