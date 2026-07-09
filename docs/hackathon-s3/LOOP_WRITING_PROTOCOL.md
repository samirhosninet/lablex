# LOOP_WRITING_PROTOCOL.md — Agent-Written LOOP.md Protocol

**H-004: Agent-Written LOOP.md Protocol**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This protocol enforces the External-First boundary by:
- **LabLex governs and records the loop** — LOOP.md is written by the LabLex agent as the control plane's record of the external verification loop
- **TestSprite verifies the live app externally** — TestSprite CLI runs against the live cloud URL; LabLex never invokes TestSprite internally
- **LabLex does not run TestSprite internally** — No TestSprite runner, connector, backend route, or credential flow exists in LabLex core
- **LOOP.md records the external verification loop** — It is NOT an internal LabLex execution log; it documents the agent's actions, the external checker's results, and the fix/rerun cycle
- **Evidence flows one-way** — TestSprite → LabLex display; LabLex never generates TestSprite artifacts

---

## Win Guard

**Does this protocol improve TestSprite Loop Quality, submission trust, and evidence readability?**
YES. This protocol directly improves the hackathon Loop Quality score (40pts) and submission trust by:

- **Judges read LOOP.md first** — A well-structured LOOP.md demonstrates Loop Quality immediately; judges evaluate the loop, not polish
- **Commit history supports the loop** — Each LOOP.md entry references a commit; the commit chain proves the loop ran
- **Platform run history supports the loop** — TestSprite platform records each run; LOOP.md entries cross-reference platform run IDs/timestamps
- **Every iteration connects maker action, checker result, fix, and rerun** — The schema enforces the complete Write → Verify → Fix → Verify Again cycle per iteration
- **No fake entries** — Prohibitions prevent fabricated passes, fake failures, fake TestSprite runs, fake live URLs, fake commits, fake verdicts, or fake failure bundles
- **Completion Contract** — Every entry must be backed by commit history, platform run history, CLI output, failure bundle, or rerun result

---

## Boundary Statement

> **LabLex governs the loop; TestSprite verifies the live app.**

---

## Target Score

**Target: 105 measurable points + Engagement Bonus upside**

---

## No Log Rule

**No log = invalid submission.**

Without a real LOOP.md written during the real loop, the submission is invalid. No exceptions.

---

## Timing Rule

**LOOP.md must not exist before the first real TestSprite loop run.**

- No placeholder LOOP.md
- No pre-written LOOP.md
- No empty LOOP.md created "for later"
- LOOP.md is created at the moment of the first iteration and appended with each subsequent iteration

---

## Authorship Rule

**The coding agent must write LOOP.md as the real loop runs.**

- No hand-written fake loop
- No retroactive fabricated entries
- No placeholder LOOP.md
- No post-hoc reconstruction of loop history
- Each entry written concurrently with its iteration

---

## Required LOOP.md Line Schema

Each iteration entry must include ALL of the following fields:

| Field | Description | Example |
|-------|-------------|---------|
| **iteration number** | Sequential iteration count starting at 1 | `Iteration 1` |
| **maker agent** | Which agent wrote/fixed code | `LabLex Agent (Prime)` |
| **checker: TestSprite CLI** | Explicit checker identification | `Checker: TestSprite CLI v1.2.3` |
| **live URL tested** | The cloud deployment URL verified | `Live URL: https://lablex-demo.vercel.app` |
| **primary UI/UX flow or step tested** | Which flow step was targeted | `Step: Registry / Selection` |
| **what ran** | TestSprite command / test scope | `TestSprite run: homepage navigation + registry selection` |
| **what failed or passed** | Verdict + key metrics | `Result: FAIL — element not found: #registry-button` |
| **root cause or finding** | Analysis from trace.json/verdict.json | `Root cause: Selector mismatch — button ID changed to #registry-select` |
| **what was fixed** | Code change description | `Fixed: Updated selector in RegistryPage.tsx line 42` |
| **commit reference** | Git commit SHA or link | `Commit: a1b2c3d — "Fix registry selector"` |
| **rerun result** | Result after fix | `Rerun: PASS — 47ms` |
| **evidence reference, if available** | Paths to trace.json/verdict.json/failure bundle | `Evidence: trace.json, verdict.json, failure_bundle_001.json` |

---

## Required Real-Loop Wording

**Write → Verify → Fix → Verify Again**

This exact cycle must be visible in every iteration entry. No iteration may skip the Fix or Verify Again steps when the initial Verify fails.

---

## Primary UI/UX Flow Reference

Each iteration should target one or more steps of this flow:

```
Homepage
  → Registry / Selection
  → Run Configuration Lock
  → Evidence
  → Normalized Results
  → Comparison / Report
  → Governance Log
```

The LOOP.md entry should specify which step(s) were tested in that iteration.

---

## Forbidden Content

The following are STRICTLY PROHIBITED in LOOP.md:

- ❌ **fake pass** — Claiming a pass without real TestSprite verdict.json
- ❌ **fake failure** — Inventing failures that didn't occur
- ❌ **fake TestSprite run** — Fabricating CLI output or platform run IDs
- ❌ **fake live URL** — Using localhost or non-existent URL
- ❌ **fake commit reference** — Inventing commit SHAs that don't exist
- ❌ **fake verdict** — Writing verdict.json content manually
- ❌ **fake failure bundle** — Creating failure bundles manually
- ❌ **manually invented TestSprite evidence** — Any trace.json, verdict.json, failure bundle, or timestamp not produced by real TestSprite CLI
- ❌ **claim that LabLex runs TestSprite internally** — LabLex never invokes TestSprite
- ❌ **claim that LabLex executes evaluations internally** — LabLex displays evidence; TestSprite produces it

---

## Completion Contract

**A LOOP.md entry is valid ONLY if it can be backed by at least one of:**

- [ ] **Commit history** — Git commit SHA with message matching the entry's "what was fixed"
- [ ] **TestSprite platform run history** — Platform run ID, timestamp, or URL visible in TestSprite dashboard
- [ ] **TestSprite CLI output** — Raw CLI stdout/stderr showing the run command and result
- [ ] **Failure bundle** — Real failure bundle file produced by TestSprite on failure
- [ ] **Rerun result** — Subsequent iteration showing PASS after the fix

Entries without backing evidence are INVALID and disqualify the submission.

---

## Stop Condition

The loop should continue until the FIRST of these conditions is met:

1. **3 clean passes if feasible** — Three consecutive iterations with PASS verdicts on the full UI/UX flow
2. **No safe high-impact UI/UX improvement remains** — All flow steps pass; remaining issues are low-risk or require architecture changes
3. **Deadline/submission constraint requires final audit** — July 7, 2026 at 4:59 PM PDT hard deadline

**Do not stop early.** Do not continue past the deadline. Submit with whatever clean passes achieved.

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/LOOP_WRITING_PROTOCOL.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains "No log = invalid submission"
- [ ] Contains Timing Rule (no LOOP.md before first run)
- [ ] Contains Authorship Rule (agent writes during loop)
- [ ] Contains all 12 Required LOOP.md Line Schema fields
- [ ] Contains "Write → Verify → Fix → Verify Again"
- [ ] Contains Primary UI/UX Flow (7 steps)
- [ ] Contains all 10 Forbidden Content items
- [ ] Contains Completion Contract (5 backing evidence types)
- [ ] Contains Stop Condition (3 conditions)
- [ ] No src/ modifications
- [ ] No package.json/tsconfig.json/next.config.js changes
- [ ] No .github/ changes
- [ ] No LOOP.md creation
- [ ] No .testsprite/ directory
- [ ] No trace.json/verdict.json/failure artifacts
- [ ] No TestSprite CLI execution
- [ ] No GitHub push
- [ ] No deploy
- [ ] K-007 through K-016 remain blocked