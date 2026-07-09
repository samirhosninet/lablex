# LabLex Neutral Review UX Override v1.1.8

**Document type:** Tone & Framing Override  
**Product frame:** LabLex  
**Version:** 1.1.8  
**Status:** Proposed for immediate application on Card 4 and all subsequent user-facing surfaces  
**Scope:** User-facing copy, headings, labels, CTAs, section titles, empty states, boundary banners, visual tone only.

---

## 1. Purpose

Remove all adventure, cinematic, mission, expedition, quest, field, command center, discovery, and journey metaphors from the user-facing UX.

The target experience is:

> I am using a neutral technical review console to examine supplied external evidence. Everything is limited, traceable, and not interpreted or judged by LabLex.

The target feeling is:

- neutral
- technical
- dry
- evidence-bound
- professional
- review-oriented

The product must not feel like:

- a game
- an adventure
- a mission journey
- an expedition
- a quest
- a cinematic command center
- a discovery experience
- a reward loop
- a success/failure system

---

## 2. Source-of-Truth Rule

- v1.1 remains the absolute source of truth for architecture, External-First boundaries, evidence model, and all forbidden behaviors.
- This override supersedes the emotional/cinematic/adventure tone in v1.1.1, v1.1.2, and v1.1.4 wherever they introduce mission, expedition, quest, journey, field, command center, discovery, cinematic, or adventure language.
- This override does not weaken any prohibition on replay, telemetry, scoring, judging, ranking, verification, certification, persistence, AI generation, gamification, or platform sync.

If there is conflict:

- v1.1 wins for architecture and governance.
- v1.1.8 wins for user-facing tone and framing.

---

## 3. Allowed Changes

Only these changes are allowed:

- user-facing headings
- subtitles
- CTA labels
- section names
- boundary banners
- empty states
- sidebar labels
- step labels where safe
- visual framing

Visual direction:

- flat technical console style
- clean layout
- high contrast
- minimal visual drama
- no cinematic depth
- no adventure framing
- no reward-like effects

---

## 4. Forbidden Changes

Do not change:

- backend
- APIs
- database models
- migrations
- connectors
- runners
- persistence
- upload behavior
- sync behavior
- replay behavior
- telemetry
- scoring
- judging
- ranking
- certification
- verification claims
- AI interpretation
- gamification mechanics
- internal route names if changing them creates implementation risk

Internal routes such as `/mission-control/*` may remain unchanged if route renaming creates risk. The priority is user-facing copy, not internal naming.

---

## 5. User-Facing Terminology

### Replace

| Old visible label | New visible label |
|---|---|
| Mission Control | Review Console |
| Mission | Review |
| Mission Brief | Challenge Brief |
| Try Outside LabLex | External Attempt |
| Return With Evidence | Evidence Return |
| Attempt Theater | Attempt Review |
| Evidence Backpack | Evidence Organization |
| Recorded Result | Recorded Outcome |
| Mission Debrief | Review Summary |
| Next Mission | Next Review |
| Journey Map | Review Steps |
| Expedition | remove / replace with Review |
| Quest | remove |
| Field | remove / replace with External Environment |
| Command Center | remove / replace with Review Console |
| Discovery | remove / replace with Review |
| Cinematic | remove |
| Adventure | remove |

### Use

- Attempt Review
- Evidence Organization
- Review Console
- Review Steps
- Supplied evidence
- External attempt
- External environment
- Limitations
- Context
- Gaps and Uncertainties
- Governance Trail
- Recorded Outcome
- Comparison
- Review Summary
- Next Review

---

## 6. Forbidden User-Facing Terms

Reject visible UI if it uses any of the following terms in headings, buttons, CTAs, nav labels, status badges, empty states, or primary explanatory copy:

- Mission Control
- Mission
- Mission Brief
- Mission Debrief
- Next Mission
- Expedition
- Quest
- Journey
- Journey Map
- Field
- Return from the Field
- Command Center
- Discovery
- Cinematic
- Adventure
- Attempt Theater
- Evidence Backpack
- Reconstruct
- Moment
- Replay
- Playback
- Run
- Execute
- Verify
- Certify
- Score
- Judge
- Rank
- Winner
- Best
- Success
- Failure
- Completed as a default state

Internal file names, route names, component names, test names, and comments are not blockers unless rendered to users.

---

## 7. Step Label Replacement

The user-facing review sequence should use these labels:

1. Challenge Selection
2. Challenge Brief
3. External Attempt
4. Evidence Return
5. Attempt Review
6. Evidence Organization
7. Recorded Outcome
8. Comparison
9. Review Summary
10. Governance Trail
11. Next Review

The sequence should be called:

> Review Steps

Do not call it:

- Journey Map
- Mission Journey
- Expedition Path
- Quest Flow
- Mission Control Steps

---

## 8. Attempt Review Page — Step 5 Final Spec

### Page Title

Attempt Review

### Subtitle

Review of supplied external attempt evidence

### Boundary Banner

> LabLex does not execute, verify, or judge external attempts. All content is user-supplied evidence only.

The boundary banner must always be visible.

---

### Main Zones

#### 1. Attempt Information

Required fields:

- Challenge name
- External environment description
- Actor
- Status

Allowed neutral statuses:

- Attempted
- Partial
- Stopped
- Not comparable
- Evidence missing

Forbidden statuses:

- Completed
- Success
- Failed
- Passed
- Winner
- Best
- Verified
- Certified
- Scored

---

#### 2. Event Sequence

Required behavior:

- Static numbered list of descriptive events.
- Each item may reference supplied evidence.
- Each item may include a limitation note.
- No theatrical language.
- No generated interpretation.
- No reconstruction claim.
- No replay implication.

Do not use:

- Reconstruction Timeline
- Moments
- Evidence-linked moments
- Replay
- Playback
- Run timeline
- Execution status
- Live trace
- Telemetry stream

---

#### 3. Linked Evidence

Read-only evidence cards only.

Each card may show:

- evidence label
- evidence type
- supplied source
- what it supports
- limitation
- linked event

Rules:

- Cards are read-only.
- Cards must not imply official verification.
- Cards must not imply certification.
- Cards must not imply platform sync.
- Cards must not imply automatic trust.

---

#### 4. Gaps and Uncertainties

This section is required and must be prominent.

Required prompt:

> What remains unclear or unsupported by the supplied evidence?

May include:

- unsupported event descriptions
- incomplete source descriptions
- unclear external environment context
- missing limitation notes
- supplied values requiring clearer source context

Rules:

- Do not frame gaps as failure.
- Do not recommend actions automatically.
- Do not generate AI observations.
- Do not imply LabLex resolved missing context.

---

#### 5. Review Questions

Use static neutral questions only:

- Which parts lack sufficient evidence?
- What limitations should be noted?
- What context is missing?

Forbidden questions:

- What went wrong?
- Did the attempt succeed?
- Which model is better?
- Who won?
- What should LabLex recommend?
- What is the official result?

---

### Right Sidebar

Title:

> Returned Evidence References

Rules:

- Read-only.
- Shows supplied references only.
- Does not pull from hidden inferred state.
- Does not imply verification, certification, sync, upload state, generated interpretation, or Evidence Organization completion.

---

### Primary CTA

> Continue to Evidence Organization

Rules:

- Always visible.
- No hidden gating.
- No readiness scoring.
- No completion check.
- No browser persistence.
- No save/draft/autosave behavior.

---

## 9. Evidence Organization Page — Step 6 Final Spec

### Page Title

Evidence Organization

Do not use:

- Evidence Backpack
- Field kit
- Evidence vault
- Certified repository
- Verified evidence store
- Platform-synced artifact store

### Purpose

Organize supplied evidence into a structured evidence inventory.

### Required Card Fields

Each evidence card must show:

- Evidence label
- Type
- Supplied source
- Context
- Limitation
- Linked event
- Sensitivity level, if applicable

### Boundary Copy

> LabLex records supplied evidence only. Context and limitations matter.

### Rules

- Evidence is recorded as supplied.
- Context and limitations must remain visible.
- Evidence organization must not imply verification, certification, sync, scraping, or automatic trust.
- The page must not feel like a backpack, field kit, vault, or official repository.

### Primary CTA

> Continue to Recorded Outcome

---

## 10. Recorded Outcome Page — Step 7 Direction

User-facing title:

> Recorded Outcome

Do not use:

- Recorded Result
- Score
- Official result
- Pass
- Fail
- Success
- Completed as a default status

Required boundary:

> Recorded, not judged. LabLex records supplied values and evidence only.

Allowed neutral statuses:

- Attempted
- Partial
- Stopped
- Not comparable
- Evidence missing

---

## 11. Review Summary Page — Step 9 Direction

User-facing title:

> Review Summary

Do not use:

- Mission Debrief
- Debrief payoff
- Expedition record
- Official report
- Certified report

Required framing:

> Evidence-bound summary based on supplied evidence only.

Required sections:

- Review Overview
- Evidence Summary
- Recorded Outcomes
- Observations from Supplied Evidence
- Limitations and Context
- Comparison Readiness

Rules:

- No AI-generated insights.
- No autonomous recommendations.
- No quality judgment.
- No official conclusion.
- No certification.

---

## 12. Next Review Page — Step 11 Direction

User-facing title:

> Next Review

Purpose:

Help the user choose another external review direction based on visible evidence gaps and limitations.

Allowed options:

- Continue with same external challenge
- Open a follow-up review
- Start a new challenge
- Review before deciding

Do not use:

- Next Mission
- Continue the expedition
- Return to the field
- Improve score
- Beat previous result
- Level up
- Unlock next stage
- Reward loop

Required copy:

> Use the evidence record to choose the next external review question.

---

## 13. Whole-Project UX Auditor Rule

Before applying large-scale UX changes, run a read-only UX Governance Audit across all user-facing surfaces.

The auditor must check:

- navigation labels
- page titles
- headings
- CTAs
- empty states
- status badges
- sidebars
- boundary banners
- comparison screens
- evidence screens
- governance screens
- deprecated routes still visible to users

The auditor must not modify files.

---

## 14. Severity Rules for Audit

### BLOCKER

Any visible or functional implication of:

- execution
- runner
- scorer
- judge
- replay
- telemetry
- certification
- verification
- platform sync
- unapproved upload behavior
- browser persistence in Attempt Review
- AI-generated interpretation

### P0

User-facing contradiction of v1.1.8:

- adventure language visible
- mission language visible
- expedition/quest/journey/field language visible
- Attempt Theater visible
- Evidence Backpack visible
- scoring/ranking/winner/success language visible
- Completed used as default status

### P1

Confusing neutral review experience:

- inconsistent page naming
- old CTA metaphor remains
- sidebar still uses old labels
- boundary banner weak or missing on high-risk screens

### P2

Structural UX weakness:

- too many primary actions
- limitations hidden
- uncertainty not prominent
- review flow unclear

### P3

Cosmetic or cleanup:

- internal names visible only in dev areas
- old docs not rendered to users
- minor copy inconsistency

---

## 15. Acceptance Criteria

This override is acceptable only if:

1. No user-facing adventure, cinematic, mission, expedition, quest, field, command center, discovery, or journey language remains.
2. Attempt Theater is no longer visible as a user-facing label.
3. Evidence Backpack is no longer visible as a user-facing label.
4. Attempt Review is read-only.
5. Every meaningful statement is traceable to supplied evidence or static explanatory copy.
6. Gaps and Uncertainties is visible and prominent.
7. CTA to Evidence Organization is always visible and not gated.
8. No replay, telemetry, execution, scoring, judging, ranking, verification, certification, persistence, AI interpretation, platform sync, or unapproved upload behavior appears.
9. Internal routes may remain unchanged if renaming routes creates risk.
10. v1.1 External-First boundaries remain unchanged.
11. Final UX feels like a neutral technical evidence review console, not a mission journey.
12. A whole-project UX Governance Audit is performed before broad implementation.
13. Fixes are implemented through small approved cards after audit, not directly by the auditor.

---

## 16. Implementation Guidance

Recommended safe implementation approach:

1. Add this document as:
   `docs/ux/lablex-neutral-review-ux-override-v1.1.8.md`

2. Run read-only UX Governance Audit.

3. Create small fix cards:
   - Card 4A: Attempt Review copy and structure
   - Card 4B: Evidence Organization copy and structure
   - Card UX-NAV: Navigation and review step labels
   - Card UX-GUARD: Forbidden visible terms guard
   - Card UX-REVIEW-SUMMARY: former Mission Debrief copy cleanup
   - Card UX-NEXT-REVIEW: former Next Mission copy cleanup

4. Implement only approved cards.

5. Re-run auditor.

6. Accept only if no BLOCKER or P0 findings remain.

---

## 17. Non-Negotiable Rule

Do not convert LabLex into a game, adventure, mission journey, cinematic experience, reward loop, scoring system, or recommendation engine.

LabLex is a neutral technical review console for supplied external evidence.
