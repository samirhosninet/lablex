# LabLex

External-First AI Evaluation & Reliability Control Plane.

## What LabLex is

A control-plane dashboard and governance layer for external AI evaluation and reliability workflows.

## External-First Boundary

LabLex coordinates, records, validates, imports evidence, normalizes results, compares runs, reports, and logs governance events.

LabLex does **not**:

- execute model inference,
- run benchmarks internally,
- score evaluations internally,
- act as an agent runtime.

## Current Hackathon Readiness State

This repository is being prepared for TestSprite Hackathon S3 readiness.

## Live URL

Live URL: TBD

## Repository

Public repository: TBD

## TestSprite Loop Plan

The real TestSprite loop will later cover:

1. agent / code change
2. TestSprite CLI validation against the live app
3. fix cycle
4. re-run validation
5. agent-written `LOOP.md` **during the real loop only**

LabLex does not include an internal TestSprite runner, connector, adapter, or execution engine. TestSprite is used externally during the real validation loop.

## No-Fake-Claims Statement

- TestSprite has **not** been run yet for the final loop.
- `LOOP.md` will be created **only** during the real TestSprite loop.

## Local Run

These commands were verified against the package files currently in this repository (`backend/requirements.txt`, `frontend/package.json`, `docker-compose.yml`, `pytest.ini`).

### Option A — Full stack via Docker Compose

```bash
docker compose up --build
```

Services exposed:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- Postgres: `localhost:5432`
- Redis: `localhost:6379`
- MinIO: `http://localhost:9000` (console `http://localhost:9001`)

### Option B — Backend alone (Python)

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
```

Backend entrypoint (Uvicorn / FastAPI, per `backend/requirements.txt`):

```bash
uvicorn src.main:app --reload --port 8000
```

### Option C — Frontend alone (Node)

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Other available frontend scripts (per `frontend/package.json`):

```bash
npm run build
npm run start
npm run lint
```

### Running existing tests

Backend (pytest, configured by `pytest.ini`):

```bash
pytest
```

Frontend:

```bash
cd frontend
npm test
```

> Note: test execution above is documented as available commands, not as a claim that the latest harness is currently green. Any pass/fail status must be verified at run time.

## License

LabLex is **source-available** for non-commercial evaluation and hackathon review under the `LICENSE` file in this repository.

LabLex is **not** open source and is **not** released under MIT, Apache, or GPL.
