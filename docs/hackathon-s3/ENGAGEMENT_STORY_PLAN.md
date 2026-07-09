# ENGAGEMENT_STORY_PLAN.md — Engagement Bonus + Submission Story Plan

**H-009: Engagement Bonus + Submission Story Plan**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This plan enforces the External-First boundary by:

- **LabLex remains a control plane** — The story describes LabLex as the governance layer that records, normalizes, compares, reports, and logs; it does not execute or invoke
- **TestSprite remains the external checker** — The story positions TestSprite as the independent verifier of the live app; no internal TestSprite execution is implied
- **The story must not imply LabLex runs TestSprite internally** — Explicitly prohibited in engagement guardrails; all claims backed by real external verification evidence
- **The story must not imply LabLex executes evaluations internally** — Prohibited; LabLex displays evidence, TestSprite produces it
- **Claims must be backed by real evidence after the loop** — Every engagement claim (Discord, X, long-form, demo video) references commit history, TestSprite run IDs, LOOP.md entries, and governance log entries

---

## Win Guard

**Does this improve Engagement Bonus upside, submission clarity, judge comprehension, project differentiation, and trust in the real loop?**
YES. This plan directly maps to scoring dimensions:

- **Engagement Bonus (∞ upside):** Structured honest engagement across Discord, X, long-form, demo video — each mapped to verifiable evidence
- **Submission clarity:** Clear story thesis and points prevent judge confusion about what LabLex is and isn't
- **Judge comprehension:** Explicit mapping of External-First control plane + TestSprite external checker + real loop evidence
- **Project differentiation:** Differentiates from internal eval engines, TestSprite wrappers, and fake-loop submissions
- **Trust in the real loop:** Engagement guardrails (no fake engagement, no spam, no misleading claims) build judge confidence that the loop was real

---

## Boundary Statement

> **LabLex governs the loop; TestSprite verifies the live app.**

---

## Target Score

**Target: 105 measurable points + Engagement Bonus upside**

---

## Engagement Channels

Plan honest use of each channel:

| Channel | Purpose | Honesty Requirement |
|---------|---------|---------------------|
| **Discord submission quality** | Primary submission; clear, complete, evidence-linked | Every claim backed by commit/TestSprite evidence |
| **Discord polls/participation** | Community engagement where appropriate | Only if genuine community exists; no manufactured participation |
| **X/share strategy** | Social amplification if available | Only share real loop results, real commits, real evidence |
| **Long-form write-up about the loop** | Technical deep-dive showing loop mastery | Backed by LOOP.md, commits, TestSprite run history |
| **Optional demo video** | Visual demonstration of the loop in action | Shows real live app, real UI/UX flow, real LOOP.md after run |
| **Final README story links** | Cross-reference engagement content in README | Links to Discord post, X thread, long-form, demo video |

---

## Submission Story Thesis

**LabLex wins by proving an External-First AI Evaluation & Reliability Control Plane through a real TestSprite live-app UI/UX loop.**

This thesis drives all engagement content. Every channel reinforces:
- LabLex = control plane (governs, records, normalizes, compares, reports, logs)
- TestSprite = external checker (verifies live app)
- Loop = real (agent writes → TestSprite verifies → agent fixes → TestSprite reruns)
- Evidence = real (trace.json, verdict.json, failure bundles, commits, LOOP.md, governance)

---

## Required Story Points

All engagement content must cover these points:

| # | Story Point | Evidence Anchor |
|---|-------------|-----------------|
| 1 | **What LabLex is** | External-First AI Evaluation & Reliability Control Plane |
| 2 | **Why External-First matters** | Prevents vendor lock-in, enables independent verification, ensures evidence integrity |
| 3 | **What TestSprite tested** | 7-step UI/UX flow: Homepage → Registry/Selection → Run Config Lock → Evidence → Normalized Results → Comparison/Report → Governance Log |
| 4 | **What failed** | Real TestSprite failures per iteration (from trace.json/verdict.json/failure bundles) |
| 5 | **What was fixed** | Agent fixes per iteration (commit SHAs, code changes, config updates) |
| 6 | **What improved** | Measurable improvements: pass rates, latency, coverage, stability |
| 7 | **How LOOP.md proves the loop** | Agent-written during real loop; one entry per iteration; maker/checker/what ran/failed/fixed/rerun |
| 8 | **How commit history supports the loop** | Git commits match LOOP.md entries; fix messages reference iteration |
| 9 | **How LabLex displays evidence/results/report/governance** | EvidenceContext, ResultContext, ComparisonContext, ReportContext, GovernanceContext |
| 10 | **Why this is not an internal eval engine** | LabLex never runs TestSprite; never stores credentials; never fabricates evidence; TestSprite runs externally |

---

## Engagement Guardrails

**Strictly prohibited in all engagement content:**

- ❌ **No fake engagement** — No bot-generated likes, no purchased followers, no manufactured Discord activity
- ❌ **No spam** — No mass posting, no automated spam behavior, no unsolicited DMs
- ❌ **No misleading claims** — No "we beat X benchmark" without evidence, no "100% pass rate" without real runs
- ❌ **No fake screenshots** — Every screenshot shows real app state from real run
- ❌ **No fake demo video** — No simulated footage, no post-hoc reconstruction, no actor pretending
- ❌ **No fake TestSprite run** — No invented run IDs, no fabricated verdict.json, no manual trace.json
- ❌ **No fake leaderboard/ranking claim** — No "we're #1" or "top 3" before results published
- ❌ **No invented user metrics** — No "1000 users tested this" unless verifiable
- ❌ **No claim of winning before results** — No premature victory declarations
- ❌ **No unsupported benchmark/eval claims** — No "evaluates any model" without evidence

---

## Discord Submission Draft Contract

**Placeholders only — DO NOT CREATE FINAL POST YET.**

| Placeholder | Description |
|-------------|-------------|
| `LIVE_URL_PLACEHOLDER` | Cloud deployment URL (e.g., `https://lablex-demo.vercel.app`) |
| `PUBLIC_REPO_PLACEHOLDER` | Public GitHub repo (e.g., `https://github.com/your-org/lablex`) |
| `TESTSPRITE_ACCOUNT_PLACEHOLDER` | TestSprite account name |
| `LOOP_MD_PLACEHOLDER` | Link to LOOP.md in repo (after real run) |
| `DEMO_VIDEO_PLACEHOLDER` | Link to demo video (if created) |
| `WRITEUP_LINK_PLACEHOLDER` | Link to long-form write-up (if created) |

**Draft structure (to be populated after all conditions met):**

```
Submission: LabLex — External-First AI Evaluation & Reliability Control Plane

Live URL: LIVE_URL_PLACEHOLDER
Repo: PUBLIC_REPO_PLACEHOLDER
TestSprite Account: TESTSPRITE_ACCOUNT_PLACEHOLDER
LOOP.md: LOOP_MD_PLACEHOLDER

Loop: Agent writes → TestSprite verifies live app → Agent fixes → TestSprite reruns
Iterations: N (see LOOP_MD_PLACEHOLDER)

UI/UX Flow Tested:
Homepage → Registry/Selection → Run Config Lock → Evidence → Normalized Results → Comparison/Report → Governance Log

Engagement:
Demo video: DEMO_VIDEO_PLACEHOLDER
Long-form write-up: WRITEUP_LINK_PLACEHOLDER

No fake engagement. No spam. No misleading claims.
All claims verifiable by commit history and TestSprite evidence.
```

---

## Long-Form Write-Up Outline

**To be written only after real loop completes.**

| Section | Content | Evidence Source |
|---------|---------|-----------------|
| **Problem** | AI eval workflows are fragmented; internal eval engines lack independent verification | — |
| **LabLex Solution** | External-First control plane: governs loop, records evidence, normalizes results, compares, reports, logs | BOUNDARY.md, HACKATHON_PLAN.md |
| **TestSprite Role** | External live-app checker; runs independently against cloud URL | TestSprite run history |
| **Loop** | Write → Verify → Fix → Verify Again (per iteration) | LOOP.md entries |
| **UI/UX Flow Tested** | 7-step flow with step-by-step TestSprite results | README loop coverage table |
| **Failures Found** | Root causes per iteration (selector mismatch, config lock, evidence linkage, etc.) | trace.json/verdict.json/failure bundles |
| **Fixes Made** | Code changes per iteration with commit SHAs | Git commit history |
| **Evidence & Governance** | Raw refs → normalized → compared → reported → governed | LabLex context chain |
| **What Improved** | Measurable: pass rate from X% → Y%, latency from Ams → Bms, coverage +Z% | Normalized results, comparison |
| **Future Work** | CI/CD +5, more flow steps, multi-model eval, team governance features | H-007-P, roadmap |

---

## Demo Video Plan (Optional)

**To be created only after real loop completes.**

| Requirement | Detail |
|-------------|--------|
| **Length** | 60–120 seconds target |
| **Show live app** | Navigate deployed URL in browser |
| **Show primary UI/UX flow** | Homepage → Registry/Selection → Run Config Lock → Evidence → Normalized Results → Comparison/Report → Governance Log |
| **Show External-First boundary** | Visible "LabLex governs the loop; TestSprite verifies the live app." copy |
| **Show LOOP.md after real run** | Open repo, show LOOP.md with real entries |
| **Show report/governance** | Demonstrate Comparison/Report and Governance Log views |
| **No fake run footage** | Every interaction is real; no post-hoc reconstruction |
| **No fake claims** | Narrator states only what is visible and verifiable |

---

## Final Timing Rule

**Engagement content becomes publishable ONLY after ALL conditions are met:**

- [ ] Public repo exists (GitHub, public)
- [ ] Live URL exists (cloud deployment, not localhost)
- [ ] Real TestSprite run exists (at least one CLI run against live URL)
- [ ] Real LOOP.md exists (agent-written during loop, not placeholder)
- [ ] README is finalized (all placeholders replaced with real values)
- [ ] Final submission audit passes (H-008 audit checklist complete)

**Do not publish any engagement content before these conditions.** Premature publishing risks fake engagement claims, fake live URL claims, and disqualification.

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/ENGAGEMENT_STORY_PLAN.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains Engagement Channels (6 channels)
- [ ] Contains Submission Story Thesis
- [ ] Contains Required Story Points (10 points)
- [ ] Contains Engagement Guardrails (10 prohibitions)
- [ ] Contains Discord Submission Draft Contract (6 placeholders)
- [ ] Contains Long-Form Write-Up Outline (10 sections)
- [ ] Contains Demo Video Plan (7 requirements)
- [ ] Contains Final Timing Rule (6 conditions)
- [ ] No src/ modifications
- [ ] No package.json/tsconfig.json/next.config.js changes
- [ ] No .github/ changes
- [ ] No LOOP.md creation
- [ ] No .testsprite/ directory
- [ ] No trace.json/verdict.json/failure artifacts
- [ ] No TestSprite CLI execution
- [ ] No GitHub push
- [ ] No deploy
- [ ] H-010 remains blocked
- [ ] K-007 through K-016 remain blocked