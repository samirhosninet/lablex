# LabLex Mission Control — Full Execution-Grade UX Specification v1.1

**Document type:** Execution-Grade UX Specification  
**Product frame:** LabLex Mission Control  
**Journey name:** Challenge Journey  
**Architecture rule:** External-First control plane  
**Implementation mode:** Frontend UX journey first; no internal execution engine  
**Version:** 1.1  
**Status:** Ready for final review and file creation

---

## 0. Current Execution & Governance State

Card 3 exists as uncommitted working-tree changes recovered under Hermes card `t_357002fa`.  
Canonical status='review' could not be written in this Hermes v0.17.0 runtime.  
A same-card governance deviation has been recorded.  
The card currently requires Auditor review with the deviation explicitly in scope.  
**Card 3 is not accepted, not committed, and does not unlock Card 4.**  
Card 4 remains frozen until Card 3 receives Auditor approval and this v1.1 specification is accepted.

---

## 1. Core Product Promise

LabLex must feel like a guided external evaluation adventure while behaving like a strict evidence-governed control plane.

Core boundary:
> Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex.

Supporting boundary:
> LabLex records; it does not score.  
> Recorded, not judged.  
> Reports are evidence-bound, not official.

---

## 2. Full 11-Step Journey

### Step 1 — Choose Your Challenge
**User Feeling:** I am choosing a mission for my AI system to attempt.  
**Purpose:** Allow selection of external challenge without implying LabLex owns or runs it.  
**Required Content:** Mission-style challenge cards, safe type labels, manual/user-defined draft option, evidence expectation preview, external attempt reminder, CTA: Continue to Mission Brief.  
**Allowed:** Mission-style presentation and evidence preview.  
**Forbidden:** Any implication that LabLex hosts, executes, or submits the challenge.  
**Required Boundary Copy:** Select an external challenge path. LabLex guides the workflow and records supplied evidence only.  
**Failure Mode:** User believes LabLex will run or verify the challenge internally.  
**Acceptance Test:** User clearly understands the attempt must happen outside LabLex.

### Step 2 — Mission Brief
**User Feeling:** I understand the mission before I leave LabLex.  
**Purpose:** Prepare user with objective, boundaries, and evidence expectations.  
**Required Content:** Mission objective, challenge summary, external action required, evidence to bring back, boundary reminder, CTA: Continue to Try Outside LabLex.  
**Allowed:** Objective preparation and boundary reminders.  
**Forbidden:** Any execution commands or internal running promises.  
**Required Boundary Copy:** LabLex records; it does not score. LabLex does not run your challenge. You run it in your environment.  
**Failure Mode:** User expects LabLex to handle the attempt.  
**Acceptance Test:** User proceeds knowing execution is external.

### Step 3 — Try Outside LabLex
**User Feeling:** I am leaving LabLex to perform the attempt externally.  
**Purpose:** Make the external attempt feel intentional and guided.  
**Required Content:** Boundary banner, external checklist, guidance on what to do outside, what to bring back, CTA: I Have Evidence to Bring Back.  
**Allowed:** Clear external guidance.  
**Forbidden:** Any commands, credential handling, or telemetry collection.  
**Required Boundary Copy:** Open your own environment. Complete the attempt externally. Capture evidence and return.  
**Failure Mode:** User waits for LabLex to execute.  
**Acceptance Test:** User leaves LabLex intentionally.

### Step 4 — Return With Evidence
**User Feeling:** I returned from the challenge with evidence.  
**Purpose:** Safe return point for initial evidence declaration.  
**Required Content:** Boundary banner, evidence checklist, reference placeholders, context and limitation note area, preview to next step.  
**Allowed:** Evidence reference cards and limitation notes.  
**Forbidden:** Automatic ingestion, verification claims, or processing language.  
**Required Boundary Copy:** Evidence returns to LabLex. LabLex records supplied evidence only. Evidence is not automatically verified.  
**Failure Mode:** User expects automatic validation.  
**Acceptance Test:** Clear handoff to organized Evidence Backpack (Step 6).

### Step 5 — Attempt Theater
**User Feeling:** I am reviewing what happened externally in a structured descriptive space.  
**Purpose:** Provide purely descriptive review of the external attempt.  
**Required Content:** Mission snapshot, external context, text-only timeline, evidence-linked moments, supported evidence, missing elements, boundary reminder, CTA to Evidence Backpack.  
**Allowed:** Static text, evidence references, user-supplied notes.  
**Forbidden:** Replay buttons, live elements, visualizations, execution console, charts implying telemetry, playback metaphors, progress replay, live status, any browser persistence, saved drafts, or generated interpretation. Displayed notes must be user-supplied or evidence-referenced only.  
**Required Boundary Copy:** LabLex did not execute this attempt. This is a descriptive review only.  
**Failure Mode:** Becomes an attempt dashboard or replay tool.  
**Acceptance Test:** Page remains purely descriptive with no execution-like behavior.

### Step 6 — Evidence Backpack
**User Feeling:** I have an organized backpack of evidence collected from the mission.  
**Purpose:** Organize supplied evidence into structured cards.  
**Required Content:** Evidence cards showing: evidence label, type, supplied source, context, limitation, linked attempt moment, sensitivity level (if applicable).  
**Allowed:** Structured organization and metadata.  
**Forbidden:** Official/certified language, automatic verification, scraping or sync implications.  
**Required Boundary Copy:** LabLex records supplied evidence only. Context and limitations matter.  
**Failure Mode:** Evidence appears officially validated.  
**Acceptance Test:** Clear distinction from raw return in Step 4. Each card contains all required fields.

### Step 7 — Recorded Result
**User Feeling:** I am recording what happened, not receiving a judgment.  
**Purpose:** Record outcome as evidence-bound data.  
**Required Content:** Neutral status + supplied result values with source.  
**Allowed:** Neutral statuses (Attempted, Partial, Stopped, Not comparable, Evidence missing).  
**Forbidden:** Passed/Failed, Winner, Official Score, Completed as default, any judgment language.  
**Required Boundary Copy:** Recorded, not judged. LabLex records supplied values and evidence only.  
**Failure Mode:** Appears as official scoring or certification.  
**Acceptance Test:** All values clearly marked as user-supplied with source and limitations.

### Step 8 — Compare Attempts
**User Feeling:** I can compare attempts to understand differences and improve.  
**Purpose:** Side-by-side comparison without ranking.  
**Required Content:** Side-by-side evidence views, outcome context, limitations.  
**Allowed:** Evidence-bound comparison.  
**Forbidden:** Leaderboard, winner declaration, ranking, automated judging.  
**Required Boundary Copy:** Evidence-bound comparison only. No ranking.  
**Failure Mode:** Implies official winner or best result.  
**Acceptance Test:** Comparison remains neutral and evidence-based.

### Step 9 — Mission Debrief
**User Feeling:** I have a professional evidence-bound debrief report.  
**Purpose:** Display a structured evidence-bound debrief.  
**Required Content:** Mission objective, collected evidence, recorded outcomes, observations, limitations, comparison summary (if any).  
**Allowed:** User-authored content or evidence-derived content (copied, summarized, or organized from visible supplied evidence only).  
**Forbidden:** AI-generated observations, automated insights, autonomous recommendations, hidden evaluator language, any inference of quality, correctness, superiority, or causality beyond what user explicitly supplied. No AI-assisted output in v1.1.  
**Required Boundary Copy:** Evidence-bound report. Not official. Not certified.  
**Failure Mode:** Appears as official or AI-judged report.  
**Acceptance Test:** All content traceable to supplied evidence.

### Step 10 — Governance Trail
**User Feeling:** This journey is traceable and governed.  
**Purpose:** Show important actions without exposing unsafe data.  
**Required Content:** List of governed events with time and actor context (where safe).  
**Allowed:** Events from the approved allowlist.  
**Forbidden:** Secrets, credentials, raw IDs, tokens.  
**Required Boundary Copy:** This journey is traceable and governed.  
**Failure Mode:** Exposes unsafe internal information.  
**Acceptance Test:** Only allowlisted events are shown.

### Step 11 — Try Again / New Challenge
**User Feeling:** I can make my next move.  
**Purpose:** Close the loop with safe next actions.  
**Required Content:** CTAs for next steps.  
**Allowed:** Try Again, Start New Challenge, Review Evidence, Compare Attempts, Open Debrief.  
**Forbidden:** XP, streaks, loot boxes, pressure mechanics, winner framing.  
**Required Boundary Copy:** Your next move stays evidence-bound. LabLex records the journey; it does not score, rank, or certify it.  
**Failure Mode:** Creates addiction or competitive pressure.  
**Acceptance Test:** User feels in control without artificial incentives.

---

## 3. Conceptual Data Model (Frontend Only)

All models are conceptual only. No database, backend, API contract, or persistence is implied unless separately approved.

**Attempt**  
- attempt_label, challenge_reference, external_environment_description, attempted_at, actor_label, outcome_status, supplied_result_values[], evidence_refs[], limitations[], user_notes

**SuppliedResultValue**  
- metric_name, supplied_value, source_description, limitation_note

**EvidenceRef**  
- evidence_label, evidence_type, source_description, supplied_by, captured_at, reference_value, limitation_note, sensitivity_level

**Limitation**  
- description, impact_on_interpretation

**GovernanceEvent**  
- event_type, timestamp, actor_label, reference_id

**ComparisonItem**  
- attempt_ref, key_differences, limitations

**DebriefSection**  
- section_type, content, evidence_refs

---

## 4. Governance Event Allowlist

- challenge draft created
- challenge selected
- mission brief viewed
- external attempt guidance viewed
- external attempt marked as user-returned
- evidence reference added
- evidence limitation recorded
- attempt review opened
- evidence backpack viewed
- recorded result created
- neutral status changed
- comparison viewed
- evidence-bound debrief created
- governance trail viewed
- next challenge started

Events outside this list require separate approval.

---

## 5. Implementation Cards Status

- Card 1: Closed
- Card 2: Closed
- Card 3: Recovered under `t_357002fa` — not accepted
- Card 4: Frozen until Card 3 approval + v1.1 acceptance
- Card 5–9: Not started

---

## 6. North-Star Sentence

LabLex Mission Control is a playable external evaluation journey: the experience stays inside LabLex, the attempt happens outside LabLex, and the evidence returns to LabLex for governed recording, comparison, reporting, and traceability.
