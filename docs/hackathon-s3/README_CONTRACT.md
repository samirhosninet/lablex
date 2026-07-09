# README_CONTRACT.md — Public README + Live URL Contract

**H-003: Public README + Live URL Contract**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This README contract enforces External-First identity by:
- Explicitly stating the LabLex/TestSprite boundary: LabLex governs, TestSprite verifies
- Prohibiting claims that LabLex runs TestSprite internally or executes evaluations
- Requiring all claims to be verifiable by commit history and TestSprite evidence
- Defining placeholders (not real values) until actual deployment and loop execution
- Preventing fake results, fake live URL, fake LOOP.md, fake test runs
- Ensuring the README reflects LabLex as a control plane that displays evidence, not generates it

---

## Win Guard

**Does this improve TestSprite scoring, loop evidence, submission quality, or engagement upside?**
YES. This contract directly maps to hackathon scoring dimensions:
- **Project Quality (40pts):** Clear app description, live URL, loop coverage, External-First boundary
- **Loop Quality (40pts):** Loop coverage table structure, What Failed/Fixed/Improved sections require real TestSprite evidence
- **Innovation (20pts):** Innovation proof points section maps to LabLex control plane contexts
- **Engagement Bonus (∞):** Placeholders for demo video, story links, Discord/X engagement
- **CI/CD (+5):** Placeholder for CI/CD wiring status
- **Submission Quality:** Enforces no fake results, no fake URL, no misleading claims — eliminates disqualification risks

---

## Required README Sections

### 1. Project Name
**[PROJECT_NAME_PLACEHOLDER]** — LabLex: AI Evaluation & Reliability Control Plane

### 2. Short Product Description
**Placeholder:** [Brief description of what the app does. One paragraph. External-First: no platform names, no credentials, no real companies.]

### 3. External-First Boundary
> **LabLex governs the loop; TestSprite verifies the live app.**

This is the canonical boundary statement. LabLex is the control plane that:
- Governs the evaluation loop (agent writes → TestSprite verifies → agent fixes → TestSprite reruns)
- Manages context state: Registry, Selection, Config, Evidence, Result, Comparison, Report, Governance
- Provides UI for evidence display
- Does NOT run TestSprite, does NOT generate fake evidence, does NOT contain backend logic

TestSprite CLI runs externally in the cloud against the live public URL and produces real evidence.

### 4. Live URL Placeholder
**LIVE_URL_PLACEHOLDER** — [https://your-live-url.com]
**Constraint:** Must be cloud deployment (Vercel/Netlify/equivalent). Localhost is NOT sufficient. TestSprite CLI tests against this URL.

### 5. Public Repository Placeholder
**PUBLIC_REPO_PLACEHOLDER** — [https://github.com/your-username/your-repo]
**Constraint:** Public GitHub repository. Commit history must prove loop iterations ran.

### 6. TestSprite Loop Coverage
**TESTSPRITE_RUN_HISTORY_PLACEHOLDER** — Loop iterations will be documented here after real TestSprite runs.

| Iteration | Date | Agent Action | TestSprite Result | Evidence |
|-----------|------|--------------|-------------------|----------|
| 1 | [ISO timestamp] | [Action] | [Pass/Fail] | trace.json, verdict.json |
| 2 | [ISO timestamp] | [Action] | [Pass/Fail] | trace.json, verdict.json |
| ... | ... | ... | ... | ... |
| N | [ISO timestamp] | [Final fix] | **Pass** | trace.json, verdict.json |

**Total Iterations:** N
**Time Span:** [Start date] → [End date (before deadline)]
**Final Verdict:** Clean / Pass

### 7. Primary UI/UX Flow Tested
The hackathon submission tests this complete user journey through the LabLex control plane:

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
- **Homepage** → RegistryContext (entry point, app overview)
- **Registry / Selection** → SelectionContext (choose evaluation target)
- **Run Configuration Lock** → ConfigContext (immutable run config per iteration)
- **Evidence** → EvidenceContext (raw TestSprite artifacts: trace.json, verdict.json, failure bundles)
- **Normalized Results** → ResultContext (TestSprite verdicts normalized to LabLex schema)
- **Comparison / Report** → ComparisonContext + ReportContext (iteration-over-iteration)
- **Governance Log** → GovernanceContext (immutable audit trail of every loop decision)

### 8. What Failed
[Describe what TestSprite found that failed — root causes, failure patterns, specific test failures. Each entry must reference real trace.json/verdict.json evidence.]

### 9. What Was Fixed
[Describe the fixes applied per iteration — root cause corrections, code changes, configuration adjustments. Each fix must be traceable to a commit and TestSprite evidence.]

### 10. What Improved
[Describe measurable improvements per iteration — test pass rates, performance gains, coverage increases, stability gains. Each improvement must have supporting TestSprite evidence.]

### 11. How to Read LOOP.md
**LOOP_MD_PLACEHOLDER** — The LOOP.md file will be created during the real loop execution (agent-written, not post-hoc). Each iteration entry contains:
- Exact ISO 8601 timestamp
- Agent action (what code was written/changed)
- TestSprite CLI command executed
- Pass/Fail result with key metrics
- Paths to real TestSprite artifacts (trace.json, verdict.json, failure bundles)
- Root cause analysis and fix applied

### 12. How Evidence Maps into LabLex
Real TestSprite evidence flows one-way into LabLex display:
- `trace.json` → EvidenceContext (raw execution trace)
- `verdict.json` → ResultContext (normalized pass/fail + metrics)
- `failure bundles` → EvidenceContext (root cause data for failed iterations)
- `timestamps` → GovernanceContext (immutable iteration timestamps)
- Iteration comparison → ComparisonContext (N vs N-1)
- Report generation → ReportContext (summary for submission)

### 13. Innovation Proof Points
LabLex demonstrates Innovation (20pts) through External-First control plane architecture:

| Proof Point | LabLex Context | Evidence |
|-------------|----------------|----------|
| **Run Configuration Lock** | ConfigContext | Immutable run config captured per iteration |
| **Evidence Integrity** | EvidenceContext | Real TestSprite artifacts only; no synthetic evidence |
| **Normalized Results** | ResultContext | TestSprite verdicts normalized to LabLex schema |
| **Comparison/Reporting** | Comparison + Report Contexts | Iteration-over-iteration comparison with governance trail |
| **Governance Log** | GovernanceContext | Immutable audit trail of every loop decision |
| **External-First Control Plane** | All contexts | LabLex governs loop; TestSprite verifies live app |

### 14. Engagement / Story Links Placeholder
**DEMO_VIDEO_PLACEHOLDER** — [Link to demo video — optional for Engagement Bonus]
**ENGAGEMENT_WRITEUP_PLACEHOLDER** — [Long-form write-up about the loop — optional]
**DISCORD_POLLS_PLACEHOLDER** — [Discord polls/participation links — if appropriate]
**X_SHARE_PLACEHOLDER** — [X/share strategy links — if available]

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

---

## Prohibitions (No Fake Results / No Misleading Claims)

- ❌ Do NOT claim TestSprite has already run.
- ❌ Do NOT claim LOOP.md exists.
- ❌ Do NOT claim a live URL exists.
- ❌ Do NOT claim public repo exists.
- ❌ Do NOT claim CI/CD is wired.
- ❌ Do NOT claim all tests pass.
- ❌ Do NOT claim LabLex runs TestSprite internally.
- ❌ Do NOT claim LabLex executes evaluations internally.
- ❌ No synthetic TestSprite artifacts (trace.json, verdict.json, failure bundles, timestamps)
- ❌ No fake timestamps — must be real iteration timestamps
- ❌ No fabricated TestSprite CLI output
- ❌ No post-hoc reconstruction of loop history
- ❌ No hand-written final LOOP.md — must be agent-written during loop
- ❌ No fake live URL — must be real cloud deployment at submission time
- ❌ No unsupported claims — every claim must be verifiable by commit history and TestSprite evidence

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/README_CONTRACT.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains all 7 Primary UI/UX flow steps
- [ ] Contains LIVE_URL_PLACEHOLDER
- [ ] Contains PUBLIC_REPO_PLACEHOLDER
- [ ] Contains LOOP_MD_PLACEHOLDER
- [ ] Contains TESTSPRITE_RUN_HISTORY_PLACEHOLDER
- [ ] Contains DEMO_VIDEO_PLACEHOLDER
- [ ] Contains What Failed / What Was Fixed / What Improved sections
- [ ] Contains Innovation proof points table
- [ ] Contains Prohibitions list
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