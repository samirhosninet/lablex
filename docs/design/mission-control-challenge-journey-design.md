# LabLex Mission Control / Challenge Journey

Source of truth: `docs/ux-reference/mission-control-challenge-journey-wireflow-microfix-01.png`

## 1. Title

LabLex Mission Control / Challenge Journey

## 2. Purpose

LabLex Mission Control / Challenge Journey turns LabLex into a guided mission-style control plane for external AI evaluation workflows. The experience helps users choose a challenge, understand the mission brief, run the work outside LabLex, return with evidence, record supplied outcomes, compare attempts, generate an evidence-bound debrief, and preserve a governance trail.

The product promise is:

- Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex.
- LabLex records; it does not score.
- Recorded, not judged.
- Reports are evidence-bound, not official.

## 3. Non-Negotiable Boundary

- LabLex does not run challenges.
- LabLex does not execute agents.
- LabLex does not run models.
- LabLex does not submit to platforms.
- LabLex does not score officially.
- LabLex does not judge.
- LabLex does not certify.
- LabLex records, organizes, compares, reports, and governs supplied evidence.

This boundary must be visible before users interpret the journey as an automated benchmark runner, platform integration, model evaluator, official verifier, scoring service, ranking system, or certification body.

## 4. User Journey

| Step | User goal | What the screen shows | Allowed actions | Boundary warning if needed | Forbidden interpretation | Primary CTA | Empty state if applicable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Choose Your Challenge | Select the kind of external challenge to work on. | Challenge tabs, challenge cards, manual challenge draft option. | Filter challenge types, select a challenge, start a manual draft. | Challenge selection does not start external work. | LabLex is not running or hosting the challenge. | Select Challenge | No challenges yet: create a manual challenge draft. |
| 2. Mission Brief | Understand the challenge context and outcome handling. | Brief summary, external-first copy, expected evidence, outcome handling. | Review brief, confirm readiness to work externally. | LabLex does not run your challenge. You run it in your environment. | Brief is not an official scoring rubric or platform submission. | Continue to External Attempt | Missing brief: add enough context to proceed manually. |
| 3. Try Outside LabLex | Leave LabLex to perform the attempt in the user's environment. | External attempt instructions, evidence reminder, return path. | Open external reference, mark that the user is leaving LabLex, return later. | Execution outside LabLex. | LabLex is not executing agents, models, scripts, or platform actions. | I Will Try Outside LabLex | No external context: show boundary copy and return option. |
| 4. Return With Evidence | Bring evidence back into LabLex after the external attempt. | Evidence checklist, reference fields, limitation notes. | Add supplied evidence references, describe context, note limitations. | Evidence returns to LabLex. | Evidence entry is not automated ingestion, verification, or platform sync. | Add Evidence | No evidence yet: prompt for user-supplied notes or references. |
| 5. Attempt Theater | Organize the attempt narrative and working notes. | Attempt notes, context, barriers, descriptive timeline. | Record notes, add barrier context, link evidence. | Attempt Theater is descriptive only. | Notes are not judgments, rankings, scores, or official results. | Record Attempt Notes | No notes yet: show a blank descriptive note area. |
| 6. Evidence Backpack | Collect and organize evidence references. | Evidence cards, source labels, limitations, related recorded result link. | Add references, edit descriptions, attach limitation notes. | Supplied artifacts remain user-provided evidence. | Evidence is not certified, verified, or platform-confirmed by LabLex. | Review Evidence | No evidence: show "No supplied evidence recorded yet." |
| 7. Recorded Result | Record supplied values and evidence-linked outcomes. | Recorded value fields, source evidence reference, neutral status options. | Record supplied values, choose neutral status, add limitations. | Recorded, not judged. LabLex records supplied values and evidence only. | Recorded result is not pass/fail judgment, official score, or winning result. | Save Recorded Result | No result: show "No supplied outcome recorded yet." |
| 8. Compare Attempts | Compare supplied attempt records side by side. | Evidence-based comparison table, limitations, not-comparable states. | Select attempts, compare fields, review caveats. | Comparison is non-ranking and non-authoritative. | Comparison does not select the best model or declare winners. | Compare Attempts | Fewer than two attempts: show "Add another attempt to compare." |
| 9. Mission Debrief | Produce an evidence-bound narrative report. | Evidence-bound report badge, unofficial disclaimer, observations, limitations. | Generate or view debrief from supplied evidence, export only if allowed by future scope. | Evidence-bound report. Not official. Not certified. | Debrief is not a certified report or official result. | View Mission Debrief | No debrief: show "Evidence and recorded outcomes are needed first." |
| 10. Governance Trail | Preserve audit context for evidence and result changes. | Who recorded what, when evidence was added, when result was recorded, when report was generated. | Review history, inspect source references, view changes. | Governance trail exposes only safe audit context. | Trail is not a credential dump, raw JSON viewer, or internal ID surface. | View Governance Trail | No events: show "No governance events recorded yet." |
| 11. Try Again / New Challenge | Continue with another attempt or start a new challenge. | Retry option, new challenge option, carry-forward context. | Start another external attempt, choose a new challenge, reuse safe context. | New attempts remain external-first. | Retry is not a ranking loop, game streak, or leaderboard mechanic. | Try Again | No prior attempt: route back to Choose Your Challenge. |

## 5. Screen Specifications

### 1. Choose Your Challenge

- Heading: Choose Your Challenge
- Helper text: Select an external challenge path. LabLex guides the workflow and records supplied evidence.
- Required UI blocks: tab row, challenge cards, manual challenge draft card, external-first boundary strip.
- Required microcopy: Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex.
- Safe labels: All, Games & Arenas, Coding Tasks, Custom, External data challenge, External benchmark-style challenge, Custom challenge, Manual challenge draft.
- Forbidden labels: Benchmarks as primary tab, Kaggle, Run Benchmark, Execute.
- Transition to next step: selected challenge opens Mission Brief.

### 2. Mission Brief

- Heading: Mission Brief
- Helper text: Review what will be attempted outside LabLex and what evidence should return.
- Required UI blocks: brief summary, evidence expectations, outcome handling, external execution boundary.
- Required microcopy: LabLex records; it does not score. Outcome handling: recorded only. LabLex does not run your challenge. You run it in your environment.
- Safe labels: Outcome handling, Evidence expected, External attempt context, Continue to External Attempt.
- Forbidden labels: Scoring, Official Score, Scorer, Submission.
- Transition to next step: continue to Try Outside LabLex.

### 3. Try Outside LabLex

- Heading: Try Outside LabLex
- Helper text: Complete the attempt in your own environment, then return with evidence.
- Required UI blocks: boundary reminder, external work checklist, return path.
- Required microcopy: LabLex does not run your challenge. You run it in your environment.
- Safe labels: Try in your environment, Return with evidence, External attempt notes.
- Forbidden labels: Execute, Copy Command, CLI, connector, runner, platform integration.
- Transition to next step: return path opens Return With Evidence.

### 4. Return With Evidence

- Heading: Return With Evidence
- Helper text: Record the evidence, context, and limitations supplied from the external attempt.
- Required UI blocks: evidence reference fields, limitation notes, source context.
- Required microcopy: Evidence returns to LabLex.
- Safe labels: Add Evidence, Source reference, Limitation note, Context note.
- Forbidden labels: Verified Result, platform sync, ingested, parsed, Submission.
- Transition to next step: saved evidence moves to Attempt Theater or Evidence Backpack.

### 5. Attempt Theater

- Heading: Attempt Theater
- Helper text: Document what happened during the external attempt.
- Required UI blocks: attempt notes, barrier notes, related evidence references.
- Required microcopy: Descriptive attempt notes only.
- Safe labels: Attempt notes, Barrier notes, External context, Related evidence.
- Forbidden labels: Judge, Scorer, Winner, Best Model, XP, Streak.
- Transition to next step: attempt notes connect to Evidence Backpack.

### 6. Evidence Backpack

- Heading: Evidence Backpack
- Helper text: Organize supplied evidence before recording outcomes.
- Required UI blocks: evidence cards, source labels, limitation warnings, related result link.
- Required microcopy: Supplied evidence only.
- Safe labels: Evidence reference, Source, Limitation, Related recorded result.
- Forbidden labels: Verified Result, Certified Report, official, credential, token.
- Transition to next step: evidence references support Recorded Result.

### 7. Recorded Result

- Heading: Recorded Result
- Helper text: Record supplied values and evidence-linked outcomes without judgment.
- Required UI blocks: recorded value fields, source evidence reference, neutral status dropdown, limitation note.
- Required microcopy: Recorded, not judged. LabLex records supplied values and evidence only.
- Safe labels: Recorded value, Source evidence reference, Limitation, Not comparable, Evidence missing.
- Forbidden labels: Completed as default status, Passed, Failed as judgment, Winner, Best result, Official score.
- Transition to next step: recorded values connect to Compare Attempts.

### 8. Compare Attempts

- Heading: Compare Attempts
- Helper text: Compare supplied attempts side by side with evidence and limitations.
- Required UI blocks: side-by-side comparison, evidence references, caveats, non-comparable state.
- Required microcopy: Comparison is evidence-based, side-by-side, non-ranking, and non-authoritative.
- Safe labels: Compare attempts, Evidence, Limitation, Not comparable, Observation.
- Forbidden labels: Winner, Best Model, Leaderboard, rank, official ranking, selected best.
- Transition to next step: comparison feeds Mission Debrief.

### 9. Mission Debrief

- Heading: Mission Debrief
- Helper text: Review an evidence-bound report assembled from supplied evidence and recorded outcomes.
- Required UI blocks: evidence-bound report badge, unofficial disclaimer, evidence collected, recorded outcomes, limitations, observations, comparisons, evidence-supported recommendations.
- Required microcopy: Evidence-bound report. Not official. Not certified.
- Safe labels: Evidence-bound report, Recorded outcomes, Limitations, Observations, Evidence-supported recommendations.
- Forbidden labels: Certified Report, Official Score, Verified Result, Winner, Best Model.
- Transition to next step: debrief writes safe events to Governance Trail.

### 10. Governance Trail

- Heading: Governance Trail
- Helper text: Review safe audit context for evidence, results, and reports.
- Required UI blocks: event timeline, actor display name or role, timestamps, source references, change summary.
- Required microcopy: Governance history for supplied evidence and recorded outcomes.
- Safe labels: Recorded by, Evidence added, Result recorded, Report generated, Source reference, Change summary.
- Forbidden labels: internal tenant IDs, raw internal IDs, unnecessary JSON, secret tokens, credentials.
- Transition to next step: user may try again or start a new challenge.

### 11. Try Again / New Challenge

- Heading: Try Again / New Challenge
- Helper text: Continue the journey with another external attempt or a new challenge.
- Required UI blocks: retry current challenge, start new challenge, carry-forward evidence boundary.
- Required microcopy: External-first boundary remains in force.
- Safe labels: Try Again, New Challenge, Reuse context, Start manual challenge draft.
- Forbidden labels: XP, Streak, Loot Box, Winner, Leaderboard.
- Transition to next step: retry routes to Mission Brief or new challenge routes to Choose Your Challenge.

## 6. Required Copy

The following phrases are exact required copy:

- Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex.
- LabLex does not run your challenge.
- You run it in your environment.
- LabLex records; it does not score.
- Outcome handling: recorded only.
- Recorded, not judged.
- LabLex records supplied values and evidence only.
- Evidence-bound report.
- Not official. Not certified.

## 7. Forbidden Language

Do not use the following as UI labels, CTAs, status values, card names, headings, report claims, or functional affordances:

- Run Benchmark
- Execute
- Copy Command
- CLI
- Official Score
- Verified Result
- Certified Report
- Winner
- Best Model
- Leaderboard
- XP
- Streak
- Loot Box
- Scorer
- Submission
- Scoring
- Kaggle
- Completed as default status
- Benchmarks as primary tab

Negative boundary copy such as "Not an LM judge" is allowed only inside "What LabLex Is NOT".

## 8. Safe Challenge Type Labels

Allowed challenge type labels:

- External data challenge
- External benchmark-style challenge
- Games & Arenas
- Coding Tasks
- Custom challenge
- Manual challenge draft

Do not use:

- Benchmarks as a primary tab
- Kaggle as a named product example
- Platform-specific implementation language

## 9. Recorded Result Rules

Status options must be neutral:

- Attempted
- Partial
- Stopped
- Not comparable
- Evidence missing

Do not use:

- Completed as default
- Passed
- Failed as judgment
- Winner
- Best result
- Official score

Recorded Result must always make clear:

- Recorded, not judged.
- LabLex records supplied values and evidence only.
- Values are user-supplied or evidence-bound.
- Limitations and comparability state remain visible.

## 10. Compare Attempts Rules

Comparison must be:

- evidence-based
- side-by-side
- non-ranking
- non-authoritative

It must not:

- declare winners
- rank models
- select best model
- create leaderboard
- imply certification

Comparison screens may show differences, observations, limitations, missing evidence, and non-comparable states when grounded in supplied evidence.

## 11. Mission Debrief Rules

Mission Debrief must include:

- evidence collected
- recorded outcomes
- limitations
- observations
- comparisons
- recommendations if evidence-supported

Mission Debrief must include:

- Evidence-bound report
- Not official. Not certified.

The debrief must read as an evidence-bound narrative report, not an official result, certification, external platform confirmation, ranking, or judgment.

## 12. Governance Trail Rules

Governance Trail must show:

- who recorded what
- when evidence was added
- when result was recorded
- when report was generated
- source references and changes

It must not expose:

- internal tenant IDs
- raw internal IDs
- unnecessary JSON
- secret tokens
- credentials

Use display names, roles, safe timestamps, source labels, and redacted references where needed. Raw identifiers and private infrastructure details are not reader-facing design content.

## 13. First 10 Seconds Test

The design passes the first 10 seconds test when a non-technical user immediately understands:

- start at Choose Your Challenge
- LabLex does not run the attempt
- user returns with evidence
- result is recorded, not judged
- report is evidence-bound, not official

Visible proof points:

- Step 1 begins with Choose Your Challenge.
- External-first copy is visible near the start of the journey.
- Step 3 is Try Outside LabLex.
- Step 4 is Return With Evidence.
- Step 7 says Recorded, not judged.
- Step 9 says Evidence-bound report and Not official. Not certified.

## Open UX Risks

- The words "execute" and "judge" appear in required negative-boundary statements, but must not appear as action labels, feature names, or authority claims outside the allowed boundary contexts.
- The term "benchmark" is allowed only in the safe phrase "External benchmark-style challenge" and the negative phrase "Not a benchmark runner"; it must not become a primary tab or imply LabLex runs benchmarks.
- Comparison language can drift into ranking if future UI adds sorting, highlighting, or summary recommendations without caveats.
- Governance Trail must remain useful without exposing raw internal IDs, tenant identifiers, credentials, or unnecessary JSON.
- Future export, share, or report actions need separate approval because they can imply certification or official status if labeled carelessly.
