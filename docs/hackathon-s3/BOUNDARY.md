# LabLex ↔ TestSprite Boundary Definition

**Canonical Boundary Statement:**

> LabLex governs the loop; TestSprite verifies the live app.

---

## Boundary Principles

1. **LabLex Core** — The external-first control plane demo. Governs the loop logic, context providers, context state, UI primitives, and layout. Sealed at K-006.

2. **TestSprite CLI** — External verification tool. Runs in the cloud against a live public URL. Not part of LabLex core. Not bundled. Not invoked by LabLex code.

3. **Evidence Flow** — Real TestSprite evidence (trace.json, verdict.json, failure bundles, timestamps) may be **displayed** in LabLex UI *only after* a real external loop run produces them. No synthetic evidence.

4. **LOOP.md** — Must be agent-written **during the real loop**. H-001 creates only a protocol/template (`LOOP_PROTOCOL.md`). No final `LOOP.md` is created in H-001.

5. **Submission Artifacts** — Real TestSprite artifacts (trace.json, verdict.json, failure bundles, timestamps) are produced **exclusively** by TestSprite CLI during a real cloud run. Never fabricated.

---

## What LabLex Does

- Governs the loop: agent writes → TestSprite verifies → agent fixes → TestSprite reruns
- Manages context state (Registry, Selection, Config, Evidence, Result, Comparison, Report, Governance)
- Provides UI primitives and layout for evidence display
- Enforces External-First principle: no platform names, no credentials, no backend logic in core

## What TestSprite Does

- Verifies the live deployed app (cloud-based, not localhost)
- Produces real evidence: trace.json, verdict.json, failure bundles, timestamps
- Returns verification results to the agent for root-cause fixing

## What Neither Does

- LabLex does **not** run TestSprite
- LabLex does **not** generate fake TestSprite evidence
- TestSprite does **not** govern LabLex loop logic
- TestSprite does **not** modify LabLex source code

---

## Submission Boundary

| Artifact | Produced By | When |
|----------|-------------|------|
| LOOP.md | Agent (during real loop) | During loop iterations |
| trace.json | TestSprite CLI | Each cloud verification run |
| verdict.json | TestSprite CLI | Each cloud verification run |
| failure bundles | TestSprite CLI | On failures |
| timestamps | TestSprite CLI | Each run |
| README.md | Agent (template from H-001) | Before submission |
| Demo video | Human/agent | Optional, before deadline |
| Commit history | Git | Throughout loop |

---

## Enforcement

- **H-001 creates NO evidence artifacts** — only protocol/template docs
- **H-001 creates NO LOOP.md** — only `LOOP_PROTOCOL.md` template
- **H-001 modifies NO src/** — LabLex core frozen at K-006
- **H-001 runs NO TestSprite CLI** — external tool only
- **H-001 pushes NO code** — docs/planning only
- **H-001 deploys NO app** — cloud deployment is post-H-001