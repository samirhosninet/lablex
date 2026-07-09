# HACKATHON_PLAN.md — Hackathon Master Plan & Submission Architecture Boundary

**H-002: Hackathon Master Plan + Submission Architecture Boundary**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

Does this preserve LabLex as an External-First Control Plane?
YES. This document codifies the External-First boundary as a non-negotiable invariant:
- LabLex is the control plane (governs, records, normalizes, compares, reports, logs evaluation/reliability activity)
- TestSprite is the external checker (verifies deployed live app)
- No TestSprite runner, connector, backend route, credential flow, internal checker, eval engine, or benchmark runner inside LabLex core
- LabLex core frozen at K-006; evidence flows one-way: TestSprite → LabLex display

---

## Win Guard

Does this improve TestSprite scoring, loop evidence, submission quality, or engagement upside?
YES. Master plan provides complete score map (105 measurable + ∞ Engagement Bonus), loop protocol, submission gate, and architecture boundary preventing misimplementation that would reduce score.

---

## Official TestSprite Hackathon S3 Requirements (All 17 Rules)

1. **Season 3: CLI Launch & Loop Engineering** — Hackathon focuses on the loop, not polish or pitch
2. **Required Loop:** Agent writes code → TestSprite CLI verifies live app (cloud) → Agent fixes root cause → TestSprite CLI reruns → repeat until clean
3. **Judged on the Loop** — Project awards judged on loop quality, not polish or pitch
4. **TestSprite CLI Required** — Must be used for verification; no alternative verification accepted
5. **Public URL Required** — Live cloud deployment; localhost not sufficient
6. **Cloud Testing** — CLI tests in the cloud; localhost-only submission invalid
7. **Public Repo Required** — Public GitHub repository
8. **Commit History as Proof** — Commit history proves the loop ran
9. **LOOP.md Required** — Must be agent-written as the loop runs
10. **LOOP.md Agent-Written** — Written by agent DURING loop iterations, not post-hoc
11. **No Log = Invalid** — No LOOP.md = invalid submission
12. **README Required** — Must include app description, live URL, what the loop covered
13. **Discord Submission** — Must include live URL, public repo link, TestSprite account
14. **Demo Video Optional** — Encouraged but not required
15. **Judging Criteria:** 40 Project Quality / 40 Loop Quality / 20 Innovation / +5 CI/CD checker wiring
16. **Deadline:** July 7, 2026 at 4:59 PM PDT
17. **Source:** https://www.testsprite.com/hackathon-s3

---

## Score Target

**Target: 105 measurable points + Engagement Bonus upside**

| Category | Points | Type |
|----------|--------|------|
| Project Quality | 40 | Measurable |
| Loop Quality | 40 | Measurable |
| Innovation | 20 | Measurable |
| **Measurable Total** | **105** | **Measurable** |
| **Engagement Bonus** | **∞ (upside)** | **Unlimited** |
| CI/CD Checker Wiring | +5 | Optional Bonus |

**NOT "105/105"** — Engagement Bonus is unlimited upside, not a cap.

---

## LabLex / TestSprite Boundary (Submission Architecture)

> **LabLex governs the loop; TestSprite verifies the live app.**

### What LabLex Does (Control Plane)
- Governs the loop: agent writes → TestSprite verifies → agent fixes → TestSprite reruns
- Manages context state: Registry, Selection, Config, Evidence, Result, Comparison, Report, Governance
- Provides UI primitives and layout for evidence display
- Enforces External-First principle: no platform names, no credentials, no backend logic in core
- LabLex core is **frozen at K-006** — no modifications after H-001

### What TestSprite Does (External Checker)
- Verifies the live deployed app (cloud-based, not localhost)
- Produces real evidence: trace.json, verdict.json, failure bundles, timestamps
- Returns verification results to agent for root-cause fixing

### What Neither Does
- LabLex does NOT run TestSprite
- LabLex does NOT generate fake TestSprite evidence
- TestSprite does NOT govern LabLex loop logic
- TestSprite does NOT modify LabLex source code

### Submission Artifact Ownership

| Artifact | Produced By | When |
|----------|-------------|------|
| LOOP.md | Agent (during real loop) | During loop iterations |
| trace.json | TestSprite CLI | Each cloud verification run |
| verdict.json | TestSprite CLI | Each cloud verification run |
| failure bundles | TestSprite CLI | On failures |
| timestamps | TestSprite CLI | Each run |
| README.md | Agent (from H-003 contract) | Before submission |
| Demo video | Human/agent | Optional, before deadline |
| Commit history | Git | Throughout loop |

---

## Primary UI/UX Flow (Hackathon Test Path)

```
Homepage
  → Registry / Selection
  → Run Configuration Lock
  → Evidence
  → Normalized Results
  → Comparison / Report
  → Governance Log
```

Each step maps to LabLex context state:
- **Registry / Selection** → RegistryContext + SelectionContext
- **Run Configuration Lock** → ConfigContext (immutable run config per iteration)
- **Evidence** → EvidenceContext (raw TestSprite artifacts)
- **Normalized Results** → ResultContext (normalized TestSprite verdicts)
- **Comparison / Report** → ComparisonContext + ReportContext (iteration-over-iteration)
- **Governance Log** → GovernanceContext (immutable audit trail)

---

## UI/UX Scoring Axes

| Axis | Description | LabLex Context |
|------|-------------|----------------|
| **Clarity** | User understands current state and next action at every step | All contexts expose clear state |
| **Next Action** | Obvious what the agent/user should do next | Registry → Selection → Config → Evidence flow |
| **External-First Boundary** | Clear separation: LabLex governs, TestSprite verifies | BOUNDARY.md enforced in UI |
| **State Feedback** | Real-time evidence/result display | Evidence + Result contexts |
| **Traceability** | Every result linked to source evidence | Comparison + Governance contexts |
| **Visual Usability** | Clean, accessible UI primitives | K-004 UI primitives + K-005 layouts |

---

## Loop Pattern

### 1. UI/UX Score Loop
Each iteration targets one UI/UX flow step for measurable improvement:
- Homepage → Registry → Config Lock → Evidence → Results → Comparison → Governance

### 2. Quality Streak Loop
Target **3 clean passes** if feasible:
- Pass 1: Initial implementation
- Pass 2: Root-cause fix
- Pass 3: Regression verification

### 3. Promise-to-Proof
Remove unsupported or misleading claims from README, submission, demo:
- Every claim backed by commit history + TestSprite evidence
- No "AI-powered" without evidence
- No "real-time" without timestamps

### 4. Completion-Contract
Every result must have evidence:
- No verdict without trace.json + verdict.json
- No comparison without normalized results
- No governance entry without immutable log

---

## Push / Deploy Gate

**NO PUSH / NO DEPLOY until:**
- [ ] Public live URL exists (cloud deployment)
- [ ] TestSprite CLI installed and authenticated
- [ ] Public GitHub repo initialized
- [ ] TestSprite account linked
- [ ] H-002 through H-009 planning complete
- [ ] Owner authorization for implementation phase

---

## TestSprite Iteration Protocol

Per iteration (agent-written during loop):
1. **Agent writes code / applies fix** → Commit
2. **TestSprite CLI runs against live URL** → Produces trace.json, verdict.json, failure bundles, timestamps
3. **If fail:** Agent analyzes evidence, fixes root cause
4. **Agent writes LOOP.md entry** for this iteration (timestamp, action, CLI command, result, evidence paths, fix)
5. **TestSprite CLI reruns** → Repeat until clean

**LOOP.md must be agent-written DURING the loop** — no post-hoc reconstruction.

---

## Final Submission Package

**Mandatory (Discord submission):**
- [ ] Live URL (cloud deployment)
- [ ] Public repo link
- [ ] TestSprite account
- [ ] README.md (populated from H-003 contract)
- [ ] LOOP.md (agent-written during real loop)
- [ ] Commit history showing loop iterations

**Optional (Engagement Bonus + CI/CD):**
- [ ] Demo video
- [ ] CI/CD checker wiring (+5)
- [ ] Engagement write-up/share strategy
- [ ] Discord polls/participation
- [ ] Long-form write-up about the loop

---

## Global Invariant

**Experience inside LabLex. Execution outside LabLex. TestSprite verifies externally. LabLex governs and reports.**

---

## Validation

- File exists: docs/hackathon-s3/HACKATHON_PLAN.md
- Contains "105 measurable points + Engagement Bonus upside"
- Contains "LabLex governs the loop; TestSprite verifies the live app."
- Contains Identity Guard + Win Guard sections
- Contains all 17 official requirements
- Contains primary UI/UX flow (7 steps)
- Contains 6 UI/UX scoring axes
- Contains 4 loop patterns
- Contains push/deploy gate
- Contains TestSprite iteration protocol
- Contains final submission package
- Contains global invariant statement
- No src/ modifications
- No package.json/tsconfig.json/next.config.js changes
- No .github/ changes
- No LOOP.md creation
- No .testsprite/ directory
- No trace.json/verdict.json/failure artifacts
- No TestSprite CLI execution
- No GitHub push
- No deploy
- K-007 through K-016 remain blocked