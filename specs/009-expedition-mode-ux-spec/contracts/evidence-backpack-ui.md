# UI Contract: Expedition Mode Evidence Backpack

## Route

`GET /expeditions/evidence-backpack`

Frontend-only Next.js page. No backend endpoint is added.

## Data source

Existing frontend API client function:

- `listEvidenceRecords({ limit: 100 })`

No new API client wrapper is required.

## Required visible copy

- `Evidence Backpack`
- `External execution remains outside LabLex.`
- `Your Evidence Backpack keeps user-supplied references, notes, observations, barrier notes, and recorded evidence states for this Expedition.`
- `Evidence is added by the user or organization.`
- `LabLex records supplied evidence references and states only.`
- `Storage details are hidden.`
- `You can continue when ready.`
- `This mission is blocked until you add evidence.`
- `Progress saved.`
- `Loading Evidence Backpack.`
- `No evidence references yet. Add user-supplied evidence when available.`
- `Evidence Backpack could not be loaded. No external execution was started.`

## Required labels

- `Evidence available`
- `Evidence missing`
- `Evidence masked`
- `Evidence archived`
- `Source evidence reference`
- `User-attested observation`
- `Barrier note`
- `Retention status`
- `Sensitivity label`

## Required safe card fields

- display label
- evidence type
- quality state
- masking status
- sensitivity label
- retention status
- storage status
- source note preview
- user note preview
- user-attested flag
- safe reference label if available

## Forbidden UI elements and copy

- File upload input.
- Ingestion or parsing controls.
- Platform sync, verification, official evidence, official score, winner, best model, submission confirmation, or platform confirmation copy.
- Tenant ID, raw local path, object storage URI, storage URI, credentials, API token, endpoint config, webhook URL, connector config, adapter config, runner config, or platform automation state.
- Points, XP, streaks, badges, leaderboards, loot boxes, gambling-like mechanics.

## Existing safe route links

- `/expeditions/mission-map`
- `/evidence`
