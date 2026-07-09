# LabLex Mission Control — Journey Phase Framing & Momentum Spec v1.1.4

**Document type:** Focused Journey Experience Specification  
**Product frame:** LabLex Mission Control  
**Version:** 1.1.4  
**Scope:** Phase framing and journey momentum only  
**Status:** Accepted reference for future Mission Control UX cards  
**Relationship to prior references:** v1.1 remains the execution/governance source of truth. v1.1.1 remains the experience copy and wireframe source. v1.1.2 and v1.1.3 remain focused high-impact UX references. This document adds phase framing and journey momentum only.

---

## 1. Purpose

Transform the 11-step Mission Control journey from a long checklist into a clear five-phase professional mission journey.

The goal is to give the user a stronger sense of movement, orientation, and serious expedition momentum without gamification and without weakening any External-First boundary.

This document does not approve backend work, scoring, judging, ranking, certification, execution, replay, telemetry, upload behavior, platform sync, persistence, connectors, or model/agent runtime behavior.

---

## 2. Relationship to Previous Specs

This specification must comply with:

- LabLex Mission Control — Full Execution-Grade UX Specification v1.1
- LabLex Mission Control — Experience Copy & Emotional UX Addendum v1.1.1
- LabLex Mission Control — Wireframe Reference Specification v1.1.1
- LabLex Mission Control — High-Impact Experience Upgrade v1.1.2
- LabLex Mission Control — Attempt Theater Detailed UX Spec v1.1.3

If there is any conflict, v1.1 wins.

This document does not modify any architectural rule, governance rule, evidence boundary, or implementation constraint.

---

## 3. Problem Being Solved

The Mission Control journey currently contains 11 steps. Without phase framing, the flow can feel like a long task list rather than a serious professional mission journey.

Problem:

> 11 isolated steps can feel long, dry, and checklist-like.

Solution:

> Group the 11 steps into five clear mission phases with safe momentum, clear orientation, and strong professional purpose.

The phase framing should help the user understand:

- where they are
- why the current step matters
- what phase they are in
- what is coming next
- how evidence moves through the journey

---

## 4. Five Mission Phases

### Phase 1 — Brief the Mission

Steps:

- Step 1 — Choose Your Challenge
- Step 2 — Mission Brief

Purpose:

Prepare the user to understand the external challenge path, expected evidence, and external-first boundary before leaving Mission Control.

---

### Phase 2 — Go to the Field

Steps:

- Step 3 — Try Outside LabLex
- Step 4 — Return With Evidence

Purpose:

Move the user from Mission Control into their own external environment, then return with supplied evidence.

---

### Phase 3 — Reconstruct the Attempt

Steps:

- Step 5 — Attempt Theater
- Step 6 — Evidence Backpack

Purpose:

Help the user review what happened externally and organize returned evidence into a structured inventory.

This is the highest-impact phase for the product experience.

---

### Phase 4 — Record and Compare

Steps:

- Step 7 — Recorded Result
- Step 8 — Compare Attempts

Purpose:

Record supplied result values neutrally and compare attempts without ranking, judging, or declaring winners.

---

### Phase 5 — Debrief and Continue

Steps:

- Step 9 — Mission Debrief
- Step 10 — Governance Trail
- Step 11 — Try Again / New Challenge

Purpose:

Assemble an evidence-bound debrief, show traceability, and give the user safe next actions.

---

## 5. Phase-by-Phase User Feeling

### Phase 1 — Brief the Mission

User feeling:

> I am choosing the mission and understanding it before I step outside LabLex.

Experience intent:

Preparation, clarity, and mission orientation.

---

### Phase 2 — Go to the Field

User feeling:

> I am leaving Mission Control to attempt the challenge in my own environment and return with evidence.

Experience intent:

Commitment, external action, and safe return.

---

### Phase 3 — Reconstruct the Attempt

User feeling:

> I am reviewing what happened externally using the evidence I brought back.

Experience intent:

Analytical focus, evidence discovery, and professional reconstruction.

---

### Phase 4 — Record and Compare

User feeling:

> I am recording supplied outcomes and comparing attempts in a structured, evidence-bound way.

Experience intent:

Clarity, neutrality, and comparison without ranking.

---

### Phase 5 — Debrief and Continue

User feeling:

> I am reaching the debrief stage with a professional evidence-bound record and a clear next move.

Experience intent:

Professional payoff, traceability, and controlled continuation.

---

## 6. Phase Transition Copy

Safe transition copy may appear between phases or inside the journey map.

Approved examples:

- After Phase 1: Mission briefed. Ready to step into the field.
- After Phase 2: Evidence returned. Moving to reconstruction.
- After Phase 3: Attempt reviewed. Moving to recording.
- After Phase 4: Comparison view ready. Moving to final debrief.
- After Phase 5: Mission record assembled. Ready for the next expedition.

Rules:

- Transition copy may indicate state and orientation.
- Transition copy must not imply success, official validation, completion quality, scoring, ranking, certification, or judgment.
- Transition copy must not hide or gate the next step based on completion logic.

---

## 7. Safe Milestone Language

Allowed:

- Phase briefed
- Evidence returned
- Attempt reviewed
- Evidence organized
- Review ready
- Outcome recorded
- Comparison view ready
- Debrief assembled
- Trail visible
- Journey ready for next move
- Mission record assembled

Forbidden:

- Mission completed
- Journey completed
- Success
- Victory
- Achievement
- Win
- Great job
- Well done
- Best result
- Top model
- Champion
- Certified
- Official
- Passed
- Failed as judgment

Rule:

Milestone copy may indicate journey state, but must not imply success, quality, official validation, scoring, ranking, certification, or completion quality.

---

## 8. Journey Map Behavior

The Journey Map should become the primary orientation device.

Required behavior:

- Vertical journey map in the left sidebar.
- Steps grouped inside five named phases.
- Current phase highlighted.
- Current step highlighted inside the phase.
- Previously visited steps may be visually marked as visited.
- Future steps remain visible but muted.
- Clickable navigation only for visited steps unless separately approved.
- Subtle phase labels: Phase 1, Phase 2, Phase 3, Phase 4, Phase 5.

Forbidden behavior:

- no completion percentages
- no success states
- no winner states
- no score indicators
- no trophy icons
- no badges
- no green done celebration visuals
- no lock/unlock mechanics unless separately approved

The Journey Map should answer:

- Where am I?
- Which phase am I in?
- What is this phase about?
- What comes next?

---

## 9. Visual Momentum Guidance

Allowed:

- Phase header at the top of each step.
- Subtle phase rail showing the current phase among five phases, without percentage, completion, or success indicators.
- Current phase emphasis through layout, spacing, and hierarchy.
- Neutral evidence reference count as inventory only.
- Calm visual transition between phases.
- Slight background tint per phase, only if subtle and non-celebratory.

Evidence reference count rule:

> Evidence reference count may appear as a neutral inventory count only. It must not imply quality, completeness, official validation, or score.

Forbidden:

- progress bars implying completion
- percentage completion
- bright green done visuals
- celebration animation
- confetti
- badge unlocks
- level indicators
- achievement effects
- score-like counters

---

## 10. Forbidden Progress Patterns

Do not use:

- completed
- success
- victory
- achieved
- winner
- best
- score
- rank
- certified
- official
- passed
- failed as judgment
- badges
- rewards
- streaks
- levels
- XP
- percentage completion
- green done celebration visuals
- progress rings implying pass/fail or completion quality
- gating based on hidden readiness or completion logic

---

## 11. How to Reduce Perceived Journey Length

Use:

- Five-phase grouping instead of presenting the journey as 11 isolated steps.
- Phase context at the top of every step.
- Strong but safe transition copy.
- Current phase goal in every step.
- High-impact treatment for Steps 3, 5, and 9.
- Persistent Journey Map orientation.
- Right Sidebar context that explains why the current step matters.
- Clear primary CTA with no competing actions.

Avoid:

- showing the 11 steps as a flat checklist only
- cluttered navigation
- too many equal-weight CTAs
- long forms without mission framing
- boundary copy that visually overwhelms the journey
- gamified shortcuts or reward mechanics

---

## 12. Acceptance Criteria

This specification is acceptable only if:

1. The user feels they are moving through five clear mission phases, not 11 disconnected steps.
2. The journey feels shorter, clearer, and more cohesive.
3. Each phase has a distinct professional purpose.
4. The phase framing adds momentum without gamification.
5. Journey Map behavior supports orientation without success, scoring, ranking, or completion quality language.
6. Visual momentum does not imply official progress, success, completion, or quality.
7. Evidence reference counts remain neutral inventory counts.
8. No phase transition copy implies LabLex executes, scores, judges, verifies, certifies, submits, syncs, or owns the external attempt.
9. v1.1 External-First constraints remain intact.
10. This phase framing can safely inform Card 4 and later cards without changing the architecture.

---

## 13. Auditor Rejection Triggers

Reject if any of the following appears:

- success language
- completed / complete language
- victory language
- achievement language
- winner language
- best / top ranking language
- score / rank language
- visual rewards
- badges
- XP
- streaks
- levels
- percentage completion
- green done celebration visuals
- gating based on hidden readiness or completion logic
- progress indicators implying official state or quality
- evidence count implying completeness, quality, or score
- any weakening of v1.1 boundaries
- any implication that LabLex executes, scores, judges, verifies, certifies, submits, syncs, or owns the external attempt
