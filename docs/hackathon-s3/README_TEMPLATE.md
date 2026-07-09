# [Project Name] — TestSprite Hackathon S3 Submission

**Season:** S3 — CLI Launch & Loop Engineering
**Live URL:** [https://your-live-url.com]
**TestSprite Account:** [Your TestSprite Account]
**Repository:** [https://github.com/your-username/your-repo]

---

## Application Overview

[App or Project Name**

[Brief description of what the app does. One paragraph. External-first: no platform names, no credentials, no real companies.]

---

## The Loop

This project was built using the **TestSprite Hackathon S3** required loop:

1. **Agent writes code** — Implementation or fix
2. **TestSprite CLI verifies the live app** — Cloud-based verification against the live URL
3. **Agent fixes the root cause** — Based on TestSprite evidence (trace.json, verdict.json, failure bundles)
4. **TestSprite CLI reruns** — Iteration continues until clean

The loop ran for **N iterations** over **[time period]**.

**LOOP.md:** [Link to LOOP.md in this repo] — Agent-written during the loop.

---

## TestSprite Verification

- **TestSprite Account:** [Your TestSprite Account]
- **Live URL Tested:** [https://your-live-url.com]
- **Total Iterations:** N
- **Final Verdict:** [Pass/Clean]

Each iteration produced real TestSprite artifacts:
- `trace.json` — Execution trace
- `verdict.json` — Pass/fail verdict with details
- `failure bundles` — On failures (root cause data)
- `timestamps` — Real ISO 8601 timestamps per iteration

All artifacts are stored in this repository and referenced in **LOOP.md**.

---

## Boundary: LabLex ↔ TestSprite

> **LabLex governs the loop; TestSprite verifies the live app.**

- **LabLex** (this repo's core) governs the loop logic, context state, UI primitives, and evidence display. It does not run TestSprite, does not generate fake evidence, and does not contain backend logic.
- **TestSprite CLI** runs externally in the cloud against the live public URL. It produces real evidence (trace.json, verdict.json, failure bundles, timestamps) that the agent uses to fix root causes.

See `docs/hackathon-s3/BOUNDARY.md` for the full boundary definition.

---

## Loop Coverage

| Iteration | Date | Agent Action | TestSprite Result | Evidence |
|-----------|------|--------------|-------------------|----------|
| 1 | [ISO timestamp] | [Action] | [Pass/Fail] | trace.json, verdict.json |
| 2 | [ISO timestamp] | [Action] | [Pass/Fail] | trace.json, verdict.json |
| ... | ... | ... | ... | ... |
| N | [ISO timestamp] | [Final fix] | **Pass** | trace.json, verdict.json |

**Total Iterations:** N
**Time Span:** [Start date] → [End date (before deadline)]
**Final Verdict:** Clean / Pass

---

## What Failed

[Describe what TestSprite found that failed — root causes, failure patterns, specific test failures]

---

## What Was Fixed

[Describe the fixes applied per iteration — root cause corrections, code changes, configuration adjustments]

---

## What Improved

[Describe measurable improvements per iteration — test pass rates, performance gains, coverage increases, stability gains]

---

## Project Quality Highlights

- [Key feature 1]
- [Key feature 2]
- [Technical challenge overcome]
- [External-First compliance: no platform names, no credentials, no backend logic in core]

---

## Innovation

LabLex as **External-First control plane** around real TestSprite verification loops.

**Innovation proof points (mapped to LabLex core):**
- **Run Configuration lock** — Immutable run config captured per iteration (K-006 Registry/Config contexts)
- **Evidence integrity** — Real TestSprite artifacts only (trace.json, verdict.json, failure bundles); no synthetic evidence (K-005 Evidence context + C5 Evidence Integrity)
- **Normalized results** — TestSprite verdicts normalized to LabLex Result schema for comparison (K-006 Result context)
- **Comparison/reporting** — Iteration-over-iteration comparison with governance trail (K-006 Comparison + Report contexts)
- **Governance log** — Immutable audit trail of every loop decision (K-006 Governance context)

[What makes this approach novel? Creative use of TestSprite? Unique problem solved?]

---

## CI/CD Integration (Optional Bonus)

- [ ] TestSprite CLI wired into CI/CD
- [ ] Automated run on push/PR
- [ ] Status badges / reporting

---

## Demo Video (Optional)

[Link to demo video — encouraged but not required]

---

## Submission Checklist

- [ ] Live URL: [https://your-live-url.com]
- [ ] Public Repo: [https://github.com/...]
- [ ] TestSprite Account: [Your account]
- [ ] LOOP.md exists (agent-written during loop)
- [ ] README.md includes app, live URL, loop coverage
- [ ] Commit history shows loop iterations
- [ ] No localhost-only verification
- [ ] Deadline met: July 7, 2026 4:59 PM PDT

---

## External-First Compliance

- [ ] No platform names (TestSprite, OpenAI, Anthropic, etc.) in LabLex core source
- [ ] No real users/companies/providers/benchmarks in core
- [ ] No external URLs in core source
- [ ] No credentials/secrets in core
- [ ] No backend/API/database/auth code in core
- [ ] Evidence display only — no generation in core

---

*Generated from `docs/hackathon-s3/README_TEMPLATE.md` — H-001 Template*