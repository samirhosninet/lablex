# UI Contract: Expedition Mode Entry Flow

## Route

`GET /expeditions/start`

Frontend-only Next.js page. No backend endpoint is added.

## Optional query parameters

- `arenaId`: optional Arena Record reference for display and route construction.
- `sessionId`: optional Session Shell context reference for display.
- `ready`: optional string flag. When `true`, the page may show the ready-to-create-session state.

## Required visible copy

- `Start Expedition`
- `External execution remains outside LabLex.`
- `Start an Expedition to organize an external challenge into a guided LabLex journey. LabLex helps you track context, evidence, recorded values, limitations, and governance history.`
- `Choose an existing Arena Record or continue through Readiness Check before creating a Journey Session.`
- `Choose Challenge Context`
- `Continue with Arena Record`
- `Check Readiness`
- `Create Journey Session`
- `Evidence Backpack`
- `Progress saved`
- `Evidence is missing for this step.`
- `This mission is blocked until required context is ready.`
- `You can continue when ready.`
- `Mission Map unlocks after readiness and session context are available.`

## Required state coverage

- No Arena Record selected.
- Arena Record selected.
- Readiness required.
- Ready to create journey session.
- Session context available.
- Blocked because evidence/context is missing.

## Forbidden UI elements

- Upload input or file input.
- File ingestion or parsing controls.
- Platform credential, token, webhook, endpoint, connector, adapter, runner, or automation controls.
- Scoring, judging, model invocation, official verification, winner, ranking, points, XP, streak, badge, or leaderboard UI.

## Existing route links

- `/runs/arena/select`
- `/runs/arena/create`
- `/runs/arena/readiness?arenaId=:arenaId` when `arenaId` exists.
- `/runs/create?arenaId=:arenaId` when `arenaId` exists.
- `/evidence`
