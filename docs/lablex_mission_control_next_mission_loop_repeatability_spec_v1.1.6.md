# LabLex Mission Control — Next Mission Loop & Repeatability Spec v1.1.6

**Document type:** Focused Journey Loop Specification  
**Product frame:** LabLex Mission Control  
**Version:** 1.1.6  
**Scope:** Step 11 + repeatability model only  
**Status:** Accepted reference for future Mission Control UX cards  
**Relationship to prior references:** v1.1 remains the execution/governance source of truth. v1.1.1, v1.1.2, v1.1.3, v1.1.4, and v1.1.5 remain focused UX references. This document adds a safe repeatability model for Step 11 only.

---

## 1. Purpose

Transform Step 11 from a simple “start again” action into a **professional, evidence-bound repeatability model**.

The goal is to make the Mission Control journey feel like an ongoing professional evaluation expedition while preserving every External-First constraint.

The next mission should emerge from:

> supplied evidence → recorded limitations → unresolved evaluation question → user-directed next mission

This document does not approve backend work, persistence, automation, scheduled reminders, scoring, ranking, certification, execution, replay, telemetry, upload behavior, platform sync, connectors, or model/agent runtime behavior.

---

## 2. Relationship to Previous Specs

This specification must comply with:

- LabLex Mission Control — Full Execution-Grade UX Specification v1.1
- LabLex Mission Control — Experience Copy & Emotional UX Addendum v1.1.1
- LabLex Mission Control — Wireframe Reference Specification v1.1.1
- LabLex Mission Control — High-Impact Experience Upgrade v1.1.2
- LabLex Mission Control — Attempt Theater Detailed UX Spec v1.1.3
- LabLex Mission Control — Journey Phase Framing & Momentum Spec v1.1.4
- LabLex Mission Control — Mission Debrief Detailed UX Spec v1.1.5

If there is any conflict, v1.1 wins.

This document builds on Phase 5 — Debrief and Continue.

---

## 3. Problem Being Solved

Without a clear Step 11 repeatability model, the journey can feel like:

> Mission → Evidence → Debrief → End

The target experience is:

> Mission → Evidence → Debrief → New Evidence Question → Next Mission

The user should feel that the debrief naturally opens a new evaluation question, without gamification, pressure, scoring, ranking, or addictive mechanics.

---

## 4. Product Role of Step 11

Step 11 is the bridge between the current evidence-bound mission record and a possible next external evaluation mission.

It should help the user decide:

1. What did the supplied evidence show?
2. What remains unclear?
3. Which limitation or evidence gap matters most?
4. What question should guide the next external attempt?
5. Should the user continue, review, compare, or stop?

Step 11 must remain user-directed. LabLex may present structured options and static prompts, but it must not automatically decide the next mission or generate recommendations.

---

## 5. Safe Repeatability Model

The repeatability model must be:

- user-directed
- evidence-bound
- non-judgmental
- non-scoring
- non-addictive
- non-ranking
- optional
- transparent

Safe flow:

1. Review current mission record.
2. Review visible evidence gaps and limitations.
3. Choose a next direction.
4. Start a new mission path or stop.
5. Keep the previous record available for later comparison.

Forbidden implications:

- LabLex chooses the next mission.
- LabLex recommends the best next action.
- LabLex knows the attempt succeeded or failed.
- LabLex is trying to improve a score.
- LabLex is creating an addictive loop.

---

## 6. Next Mission Decision Types

Allowed decision types:

### Continue With Same Challenge

Purpose:

Use the same external challenge path with better context or more evidence.

Safe copy:

> Continue with the same challenge using a clearer evidence focus.

Forbidden:

- improve score
- beat previous attempt
- retry to win

---

### Open a Follow-Up Mission

Purpose:

Use the current debrief to define a new angle or evidence question.

Safe copy:

> Open a follow-up mission from a visible evidence gap.

Forbidden:

- LabLex recommended this
- best next mission
- optimized next attempt

---

### Start a New Challenge

Purpose:

Begin a separate external challenge path.

Safe copy:

> Start a new mission path.

Forbidden:

- level up
- unlock next challenge
- next stage reward

---

### Review Before Deciding

Purpose:

Return to evidence, comparison, or debrief before choosing the next move.

Safe copy:

> Review the record before choosing your next mission.

Forbidden:

- complete the journey first
- finish required steps
- readiness gate

---

## 7. Evidence-Gap Driven Loop

Evidence gaps may guide the next mission only as neutral, user-directed prompts.

Allowed:

- show visible gaps from the debrief
- show limitation labels
- show missing context notes
- show neutral static prompts
- let the user choose the next direction

Required copy:

> Use the evidence record to choose the next external evaluation question.

Allowed prompts:

- Which evidence gap should guide the next mission?
- Which limitation needs more context?
- Which supplied value should be checked with stronger evidence?
- Which external condition should be documented more clearly next time?
- Which comparison question remains unresolved?

Forbidden:

- AI-generated recommendations
- automatic next-mission suggestions
- best next action
- optimized mission
- score improvement prompt
- quality improvement prompt
- hidden ranking logic
- automated decision-making

Microfix rule:

Neutral prompts may be static or based on visible limitation labels only. They must not be AI-generated recommendations or autonomous interpretations.

---

## 8. Follow-Up Mission Copy

Approved copy:

- Open a follow-up mission.
- Return to the field with a clearer evidence focus.
- Start a new evidence question.
- Continue the journey.
- Choose the next external evaluation question.
- Use this record to guide the next mission.
- Review the evidence before the next move.

Avoid:

- Replay the mission.
- Start a new run.
- Try again to improve.
- Beat the previous result.
- Win next time.
- Improve your score.
- Level up.
- Unlock the next stage.

---

## 9. Safe CTAs

Approved primary CTAs:

- Start New Mission
- Open Follow-Up Challenge
- Review Evidence Before Next Move
- Continue the Journey
- Choose Next Evidence Question
- Review Debrief
- Compare Attempts

CTA rules:

- CTAs must remain optional and user-directed.
- CTAs must not imply pressure, obligation, score improvement, ranking, certification, or official readiness.
- CTAs must not trigger execution, submission, sync, scoring, ranking, recommendation generation, or automation.

Forbidden CTAs:

- Replay Mission
- New Run
- Improve Score
- Beat Previous
- Continue Streak
- Claim Result
- Unlock Next Level
- Optimize Next Attempt
- Run Again
- Execute Again

---

## 10. Forbidden Loop Patterns

Do not use:

- replay language
- new run language
- endless-loop language
- addictive loop mechanics
- streaks
- rewards
- levels
- XP
- achievements
- badges
- pressure copy
- fear-of-missing-out copy
- beat previous language
- score improvement language
- ranking improvement language
- winner framing
- best result framing
- automatic recommendations
- automatic next-mission creation
- scheduled nudges unless separately approved

The experience should feel repeatable, not addictive.

---

## 11. Visual Guidance

Allowed:

- Journey Map may show a connection from current mission record to next mission choice.
- Step 11 may show an option grid for next actions.
- Evidence gaps may be shown as neutral prompts.
- Previous mission record may be summarized as an evidence-bound reference.
- Next mission options may be grouped by user intent:
  - continue same challenge
  - follow up on evidence gap
  - start new challenge
  - review before deciding

Forbidden:

- loop animation implying addiction
- infinite path visual
- streak meter
- reward track
- level map
- score board
- ranking ladder
- glowing “next challenge” unlock
- green success path
- completion percentage

Evidence gap visual rule:

Evidence gap highlights must indicate missing or unclear context only. They must not imply failure, lower quality, score, or official incompleteness.

---

## 12. Acceptance Criteria

This specification is acceptable only if:

1. Step 11 feels like a natural next professional move, not an ending screen.
2. The repeatability model is driven by evidence gaps, limitations, and user choice.
3. The user feels continuity across missions without addictive mechanics.
4. No copy implies replay, score improvement, ranking improvement, winner status, success, or official validation.
5. No CTA triggers execution, scoring, automation, sync, submission, recommendation generation, or next-mission auto-creation.
6. Evidence-gap prompts are neutral, static, or based on visible limitation labels only.
7. The user can stop, review, compare, or start a new mission without pressure.
8. The journey feels ongoing because of professional inquiry, not gamification.
9. v1.1 External-First constraints remain intact.
10. Step 11 can guide later cards without introducing backend, persistence, connector, runner, or recommendation behavior.

---

## 13. Auditor Rejection Triggers

Reject if any of the following appears:

- replay language
- new run language
- improve score language
- beat previous language
- addictive loop mechanics
- streaks
- rewards
- levels
- XP
- achievements
- pressure copy
- fear-of-missing-out copy
- automatic recommendations
- automatic next-mission creation
- AI-generated next-mission suggestions
- hidden ranking logic
- hidden readiness gating
- score improvement prompts
- winner or best-result language
- visual reward track
- evidence gaps framed as failure or official incompleteness
- implication that LabLex executes, scores, judges, verifies, certifies, submits, syncs, recommends, or owns the external attempt
