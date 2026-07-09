# UI Contract: Expedition Mode Mission Map

## Route

`GET /expeditions/mission-map`

Frontend-only Next.js page. No backend endpoint is added.

## Optional query parameters

- `arenaId`: optional Arena Record reference used only to build existing readiness/session route links.
- `sessionId`: optional Session Shell reference used only to show context availability.
- `evidence`: optional string flag. When `available`, Capture Evidence may show a saved/available state.

## Required visible copy

- `Mission Map`
- `External execution remains outside LabLex.`
- `Mission Map guides your journey. It does not run benchmarks, submit to platforms, verify scores, judge models, or determine winners.`
- `Evidence is missing for this step.`
- `This mission is blocked until you add evidence.`
- `You can continue when ready.`
- `Progress saved.`
- `This step uses recorded values only.`
- `This step summarizes supplied evidence and governance history.`

## Required mission labels

- `Understand the Challenge`
- `Prepare Your Attempt`
- `Capture Evidence`
- `Record What Happened`
- `Compare Recorded Values`
- `Create Expedition Report`
- `Review Governance Trail`

## Required mission-to-object mapping

- `Understand the Challenge` -> `Arena Record`
- `Prepare Your Attempt` -> `Readiness Check + Session Shell`
- `Capture Evidence` -> `Evidence Records / Evidence Backpack`
- `Record What Happened` -> `Recorded Result / Normalized Results`
- `Compare Recorded Values` -> `Evidence-Bound Comparison`
- `Create Expedition Report` -> `Evidence-Bound Report`
- `Review Governance Trail` -> `Governance Log`

## Allowed statuses

- `ready`
- `blocked`
- `available`
- `future`
- `saved`

## Existing safe route links

- `/expeditions/start`
- `/runs/arena/select`
- `/runs/arena/readiness?arenaId=:arenaId` when `arenaId` exists.
- `/runs/create?arenaId=:arenaId` when `arenaId` exists.
- `/runs/create`
- `/evidence`
- `/comparisons/arena`
- `/audit`

## Forbidden UI elements

- Upload input or file input.
- File ingestion or parsing controls.
- Platform credential, token, webhook, endpoint, connector, adapter, runner, or automation controls.
- Scoring, judging, model invocation, official verification, winner, ranking, points, XP, streak, badge, or leaderboard UI.
