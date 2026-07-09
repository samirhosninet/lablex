# CICD_CHECKER_PLAN.md — CI/CD Checker Wiring Plan

**H-007-P: CI/CD Checker Wiring Plan**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This plan enforces the External-First boundary by:

- **CI/CD invokes TestSprite externally** — GitHub Actions runs TestSprite CLI as an external step against the live URL; LabLex core never invokes TestSprite
- **LabLex does not run TestSprite internally** — No TestSprite runner, connector, backend route, or credential flow exists in LabLex core
- **LabLex does not store TestSprite credentials** — Secrets live only in GitHub Actions encrypted secrets, never in LabLex source code or docs
- **GitHub Actions would hold the secret later, not LabLex core** — The secret is configured in repository settings at implementation time, not during planning
- **LabLex remains the governance/control-plane demo** — CI/CD is an automation wrapper; LabLex continues to govern, record, normalize, compare, report, and log
- **TestSprite remains the external checker** — TestSprite verifies the live app; LabLex displays the evidence

---

## Win Guard

**Does this support +5 Innovation, Loop Quality, repeatable verification, submission trust, and post-submission credibility?**
YES. This plan maps directly to scoring dimensions:

- **+5 Innovation:** Optional CI/CD checker wiring earns the hackathon +5 bonus; plan defines the exact concept for implementation
- **Loop Quality (40pts):** Automated verification on every push/PR demonstrates continuous loop quality; failure → fix → rerun is the same pattern as the manual loop
- **Repeatable verification:** CI/CD ensures every change is verified by TestSprite, not just the manual submission runs
- **Submission trust:** Green CI badge in README proves the loop runs continuously; judges see automated verification
- **Post-submission credibility:** After the hackathon, CI/CD continues to protect the codebase; the project remains verifiable

---

## Boundary Statement

> **LabLex governs the loop; TestSprite verifies the live app.**

---

## Target Score

**Target: 105 measurable points + Engagement Bonus upside**

---

## CI/CD Timing Rule

**CI/CD wiring must NOT be implemented until ALL conditions are met:**

- [ ] Public repo exists (GitHub, public)
- [ ] Live URL exists (cloud deployment, not localhost)
- [ ] TestSprite project/run setup exists (TestSprite account linked, test configured)
- [ ] A real GitHub secret can be configured safely (repository settings → Secrets and variables → Actions)
- [ ] First manual TestSprite loop has been understood (agent has run at least one manual loop and understands the evidence flow)

**Do not implement CI/CD before these conditions.** Premature implementation risks broken workflows, exposed secrets, and wasted effort.

---

## Planned GitHub Actions Concept

**Concept only — no workflow file created during planning.**

| Element | Description |
|---------|-------------|
| **Trigger** | `pull_request` and `push` to main/default branch |
| **Environment** | Ubuntu-latest runner |
| **Steps** | 1. Checkout repository<br>2. Install Node.js / Python as needed<br>3. Install TestSprite CLI (`npm install -g @testsprite/cli` or equivalent)<br>4. Authenticate TestSprite CLI using secret<br>5. Run TestSprite checker against configured project/test<br>6. Fail workflow on non-zero exit code |
| **Failure handling** | Workflow fails → agent reads CI failure → fix committed → rerun triggered automatically |
| **Evidence linkage** | CI run URL linked in LOOP.md iteration entry (during real loop) and final README (after real run) |

---

## Secret Handling

**Placeholders only — NO REAL VALUES in this plan, in docs, or in repo.**

| Placeholder | Purpose | Where Configured |
|-------------|---------|------------------|
| `TESTSPRITE_API_KEY_PLACEHOLDER` | TestSprite API key for CLI auth | GitHub Actions encrypted secret: `TESTSPRITE_API_KEY` |
| `TESTSPRITE_PROJECT_ID_PLACEHOLDER` | TestSprite project identifier | GitHub Actions encrypted secret: `TESTSPRITE_PROJECT_ID` |
| `TESTSPRITE_TEST_ID_PLACEHOLDER` | Frontend test ID (if needed) | GitHub Actions encrypted secret: `TESTSPRITE_TEST_ID` |
| `LIVE_URL_PLACEHOLDER` | Public live URL for TestSprite to test | GitHub Actions encrypted secret: `LIVE_URL` |

### Rules:

- **No real secret in repo** — Ever
- **No real API key in docs** — This plan uses placeholders only
- **No real project ID unless public/safe** — Only if explicitly approved later
- **No credentials inside LabLex src/** — LabLex core never sees secrets
- **No credentials inside README before final safety audit** — README placeholders only; real values never committed

---

## Optionality Rule

**CI/CD checker wiring is OPTIONAL +5 Innovation.**

It **MUST NOT BLOCK**:

- [ ] Public push (repo can be pushed without CI/CD)
- [ ] Deploy (live URL can exist without CI/CD)
- [ ] First manual TestSprite run (manual loop is the primary evidence)
- [ ] Core UI/UX loop (the 7-step flow is the hackathon submission)

**Priority order:** Manual loop evidence → CI/CD automation. If time is short, skip CI/CD.

---

## Failure Behavior (Intended Future Behavior)

If/when implemented, the CI/CD workflow behaves as follows:

1. **If TestSprite fails in CI** — Workflow fails (non-zero exit code)
2. **Agent reads failure** — CI logs show TestSprite output (trace, verdict, failure bundle reference)
3. **Fix is committed** — Agent commits fix with message matching LOOP.md "what was fixed"
4. **Rerun occurs** — Push triggers CI again; TestSprite reruns
5. **LOOP.md records the iteration during real loop** — Agent writes LOOP.md entry with CI run URL, commit, evidence refs
6. **README/final audit references CI only after it exists** — No fake badges, no pre-emptive claims

---

## Forbidden Actions

**During this planning card and until explicit authorization:**

- ❌ No `.github` directory creation
- ❌ No workflow file creation (`.github/workflows/*.yml`)
- ❌ No secrets added (real or placeholder in repo)
- ❌ No real TestSprite API key anywhere
- ❌ No real Project ID unless explicitly approved later
- ❌ No TestSprite CLI execution
- ❌ No fake CI pass (no fake green badge, no fake "all checks passed")
- ❌ No fake CI badge in README
- ❌ No fake TestSprite run
- ❌ No LOOP.md creation
- ❌ No internal LabLex runner for TestSprite
- ❌ No backend route for TestSprite
- ❌ No adapter/connector for TestSprite
- ❌ No LabLex code that calls TestSprite API

---

## Fallback Rule

**If time is short:**

- **Skip CI/CD implementation entirely** — The +5 is optional
- **Preserve manual TestSprite loop evidence** — Real manual runs with LOOP.md, commit history, and raw evidence are the primary submission
- **Prioritize Project Quality + Loop Quality + Innovation core** — The 105 measurable points come from the manual loop
- **Do not risk breaking the repo for optional +5** — A broken CI/CD pipeline is worse than no CI/CD pipeline

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/CICD_CHECKER_PLAN.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains CI/CD Timing Rule (5 conditions)
- [ ] Contains Planned GitHub Actions Concept
- [ ] Contains Secret Handling (4 placeholders + 5 rules)
- [ ] Contains Optionality Rule (must not block list)
- [ ] Contains Failure Behavior (6 steps)
- [ ] Contains Forbidden Actions (16 items)
- [ ] Contains Fallback Rule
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