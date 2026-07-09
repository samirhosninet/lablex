# LabLex Mission Control — UX Master Reference & Document Index v1.1.7

**Document type:** Master Reference Index  
**Product frame:** LabLex Mission Control  
**Version:** 1.1.7  
**Status:** Accepted reference index before Card 4  
**Scope:** Index and routing only. This document does not create new UX rules and does not override any prior source-of-truth document.

---

## 1. Purpose

This document is a central index for the LabLex Mission Control v1.1-series UX references.

It exists to:

- prevent confusion between the different UX reference documents
- define which document governs which product area
- clarify the reference stack for Card 4 and later cards
- preserve the External-First boundary before implementation resumes

This document does **not** replace, modify, weaken, or override any prior specification.

Core rule:

> This document indexes and routes the v1.1-series UX references. It does not override v1.1.

---

## 2. Source-of-Truth Hierarchy

The hierarchy is strict.

### Highest Priority

**v1.1 — Full Execution-Grade UX Specification**

Purpose:

- architecture boundaries
- External-First rules
- evidence model
- governance expectations
- forbidden behaviors
- implementation safety constraints

Rule:

> If any other document conflicts with v1.1, v1.1 wins.

---

### Supporting UX References

**v1.1.1 — Experience Copy & Emotional UX Addendum**

Purpose:

- serious mission adventure tone
- microcopy
- empty states
- emotional UX layer

**v1.1.1 — Wireframe Reference Specification**

Purpose:

- global layout
- persistent components
- step-level wireframe structure
- boundary banner placement
- forbidden UI patterns
- Card 4 structural guidance

**v1.1.2 — High-Impact Experience Upgrade**

Purpose:

- Attempt Theater experience depth
- Mission Debrief payoff
- phase framing emphasis
- safe milestone language
- micro-interaction guidance

**v1.1.3 — Attempt Theater Detailed UX Spec**

Purpose:

- Step 5 detailed UX
- read-only professional review room
- evidence-linked review zones
- missing / unclear evidence zone
- no replay, no editing, no persistence

**v1.1.4 — Journey Phase Framing & Momentum Spec**

Purpose:

- five-phase journey framing
- visual momentum
- journey map behavior
- safe milestone copy
- reduced perceived journey length

**v1.1.5 — Mission Debrief Detailed UX Spec**

Purpose:

- Step 9 detailed UX
- evidence-bound professional record
- limitations and context
- comparison readiness boundaries

**v1.1.6 — Next Mission Loop & Repeatability Spec**

Purpose:

- Step 11 repeatability model
- evidence-gap driven next mission
- user-directed next move
- no replay, no score improvement, no addictive loop

**v1.1.7 — UX Master Reference & Document Index**

Purpose:

- index only
- document routing
- implementation reference stack
- does not override v1.1

---

## 3. Document Map

| Document | Version | Primary Purpose | Priority |
|---|---:|---|---|
| Full Execution-Grade UX Specification | v1.1 | Execution, governance, architecture, forbidden behavior | Highest |
| Experience Copy & Emotional UX Addendum | v1.1.1 | Microcopy, tone, emotional UX layer, empty states | Supporting |
| Wireframe Reference Specification | v1.1.1 | Layout, persistent UI structure, step wireframes, UI pattern constraints | Supporting |
| High-Impact Experience Upgrade | v1.1.2 | Product-moment depth, debrief payoff, phase emphasis | Supporting |
| Attempt Theater Detailed UX Spec | v1.1.3 | Step 5 detailed UX | High for Card 4 |
| Journey Phase Framing & Momentum Spec | v1.1.4 | Five-phase journey and visual momentum | Supporting |
| Mission Debrief Detailed UX Spec | v1.1.5 | Step 9 detailed UX | High for later cards |
| Next Mission Loop & Repeatability Spec | v1.1.6 | Step 11 repeatability and next mission loop | High for later cards |
| UX Master Reference & Document Index | v1.1.7 | Routing and reference index only | Index only |

---

## 4. Which Document Governs Which Area

### Architecture and Governance

Governed by:

- v1.1

Includes:

- External-First boundary
- no internal eval engine
- no runner
- no scorer
- no judge
- no replay
- no telemetry
- no platform sync
- no certification
- evidence-bound records
- governance trail expectations

---

### Copy, Tone, and Emotional UX

Governed by:

- v1.1.1 Experience Copy & Emotional UX Addendum
- v1.1.2 High-Impact Experience Upgrade

Bounded by:

- v1.1

---

### Wireframe and Layout

Governed by:

- v1.1.1 Wireframe Reference Specification
- v1.1.4 Journey Phase Framing & Momentum Spec

Bounded by:

- v1.1

---

### Attempt Theater / Step 5

Governed by:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.2 High-Impact Experience Upgrade
- v1.1.3 Attempt Theater Detailed UX Spec
- v1.1.4 Phase Framing

---

### Evidence Backpack / Step 6

Governed by:

- v1.1
- v1.1.1 Wireframe Reference Specification
- v1.1.1 Experience Copy Addendum
- v1.1.2 High-Impact Experience Upgrade
- v1.1.4 Phase Framing

Note:

> There is no separate Evidence Backpack detailed UX spec yet. Card 4 must implement Evidence Backpack only within the boundaries already defined in v1.1 and the wireframe reference.

---

### Mission Debrief / Step 9

Governed by:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.2 High-Impact Experience Upgrade
- v1.1.4 Phase Framing
- v1.1.5 Mission Debrief Detailed UX Spec

---

### Next Mission Loop / Step 11

Governed by:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.4 Phase Framing
- v1.1.6 Next Mission Loop & Repeatability Spec

---

## 5. Card 4 Reference Stack

Card 4 should cover:

- Step 5 — Attempt Theater
- Step 6 — Evidence Backpack

Card 4 must cite and follow:

1. v1.1 — Full Execution-Grade UX Specification
2. v1.1.1 — Experience Copy & Emotional UX Addendum
3. v1.1.1 — Wireframe Reference Specification
4. v1.1.2 — High-Impact Experience Upgrade
5. v1.1.3 — Attempt Theater Detailed UX Spec
6. v1.1.4 — Journey Phase Framing & Momentum Spec
7. v1.1.7 — UX Master Reference & Document Index

Card 4 must not cite v1.1.7 as a source that overrides v1.1. It is an index only.

Card 4 forbidden scope:

- backend changes
- API changes
- database migrations
- connectors
- runners
- telemetry
- replay
- scoring
- judging
- ranking
- certification
- upload behavior unless separately approved
- browser persistence
- AI-generated interpretation
- platform sync
- active export behavior

---

## 6. Card 5+ Reference Stack

The later card stack depends on the card scope.

### Recorded Result / Step 7

Primary references:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.4 Phase Framing
- v1.1.7 Index

### Compare Attempts / Step 8

Primary references:

- v1.1
- v1.1.1 Wireframe Reference Specification
- v1.1.4 Phase Framing
- v1.1.7 Index

### Mission Debrief / Step 9

Primary references:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.2 High-Impact Experience Upgrade
- v1.1.4 Phase Framing
- v1.1.5 Mission Debrief Detailed UX Spec
- v1.1.7 Index

### Governance Trail / Step 10

Primary references:

- v1.1
- v1.1.1 Wireframe Reference Specification
- v1.1.4 Phase Framing
- v1.1.7 Index

### Next Mission / Step 11

Primary references:

- v1.1
- v1.1.1 Experience Copy Addendum
- v1.1.1 Wireframe Reference Specification
- v1.1.4 Phase Framing
- v1.1.6 Next Mission Loop & Repeatability Spec
- v1.1.7 Index

---

## 7. Forbidden Interpretation

No document in the v1.1-series may be interpreted as permission to implement:

- internal execution
- benchmark running
- scoring
- judging
- ranking
- replay
- telemetry
- persistence
- certification
- platform sync
- platform submission
- credential handling
- connectors
- adapters
- automatic recommendations
- AI-generated observations
- gamification mechanics
- leaderboard behavior
- official validation

This document must not be used to justify any deviation from v1.1.

---

## 8. Implementation Readiness State

Current state:

- Card 1 — Route Shell: closed / approved
- Card 2 — Choose + Brief: closed / approved
- Card 3 — Try Outside + Return Evidence: implementation approved, scoped commit accepted
- v1.1 Execution Spec: accepted and committed separately
- v1.1-series supporting references: accepted as UX planning artifacts and must be committed cleanly before being cited in implementation cards
- Card 4 — frozen until reference commits and final entry checks are complete
- Card 5+ — not started

Card 4 must not begin until:

1. all relevant UX references are available in the repository or explicitly attached to the card,
2. the card body cites the correct reference stack,
3. forbidden scope is explicit,
4. Auditor can verify the card against v1.1-series references.

---

## 9. Commit / Repository Hygiene Note

Repository hygiene rules:

- Each accepted UX reference must be committed with its versioned filename.
- Do not mix UX reference docs with backend, frontend, or implementation code changes.
- Do not mix Card 4 implementation with reference document commits.
- Do not commit generated images with ambiguous names.
- Rename UX image assets to stable, lowercase, repo-safe filenames before committing.
- Any future update to a v1.1-series reference must update this index if the reference stack changes.
- Do not create v1.2 unless the project explicitly approves a new major UX source-of-truth revision.

Known hygiene concern:

- Backend working-tree files from another card must not be included in any UX reference commit.
- UX reference image assets should be committed separately from markdown specs.

---

## 10. Final Card 4 Entry Criteria

Card 4 may be drafted only when all of the following are true:

1. Card 3 scoped commit has been verified and accepted.
2. v1.1 Execution Spec is committed and verified.
3. v1.1.1+ supporting UX references required for Card 4 are committed or explicitly attached.
4. The Card 4 body cites:
   - v1.1
   - v1.1.1 Experience Copy Addendum
   - v1.1.1 Wireframe Reference Specification
   - v1.1.2
   - v1.1.3
   - v1.1.4
   - v1.1.7
5. Card 4 scope is limited to Step 5 Attempt Theater and Step 6 Evidence Backpack.
6. Card 4 explicitly forbids backend/API/migration/connector/runner/telemetry/replay/scoring/judging/ranking/certification/persistence/platform-sync behavior.
7. Card 4 contains clear acceptance criteria and auditor rejection triggers.
8. No unrelated backend files are staged or committed with Card 4.
9. Card 4 does not implement Debrief, Governance Trail, or Next Mission Loop.
10. Card 4 does not reinterpret v1.1.7 as a replacement source of truth.

---

## 11. Final Note

This document is an index, not a new product scope.

Correct interpretation:

> v1.1 governs. v1.1.1 through v1.1.6 specialize. v1.1.7 routes.

Incorrect interpretation:

> v1.1.7 replaces v1.1.

That interpretation is forbidden.
