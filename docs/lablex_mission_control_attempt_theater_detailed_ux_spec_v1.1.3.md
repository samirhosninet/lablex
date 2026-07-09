# LabLex Mission Control — Attempt Theater Detailed UX Spec v1.1.3

**Document type:** Focused Step Specification  
**Product frame:** LabLex Mission Control  
**Step:** 5 — Attempt Theater  
**Version:** 1.1.3  
**Status:** Accepted reference for Card 4 planning  
**Scope:** Attempt Theater UX only. No backend, no persistence, no execution, no scoring, no replay, no telemetry.

---

## 1. Purpose

Transform Step 5 into a **professional review room for reconstructing an external attempt from supplied evidence**.

Attempt Theater is intended to become the main product moment where the user reviews what happened outside LabLex using the evidence they returned with.

It must provide analytical value without implying that LabLex executes, scores, judges, verifies, certifies, replays, or owns the external attempt.

---

## 2. Relationship to Previous Documents

This specification must comply with:

- LabLex Mission Control — Full Execution-Grade UX Specification v1.1
- LabLex Mission Control — Experience Copy & Emotional UX Addendum v1.1.1
- LabLex Mission Control — Wireframe Reference Specification v1.1.1
- LabLex Mission Control — High-Impact Experience Upgrade v1.1.2

If there is any conflict, v1.1 wins.

This document does not approve backend changes, API changes, persistence, upload behavior, platform sync, telemetry, replay, AI interpretation, scoring, judging, ranking, certification, or connector behavior.

---

## 3. Product Role of Attempt Theater

Attempt Theater is the transition from:

> “I returned with evidence”

to:

> “I understand what happened externally well enough to organize the evidence.”

It is the bridge between external-world evidence and the structured Evidence Backpack.

It should help the user answer four questions:

1. What happened externally?
2. What evidence supports each moment?
3. What is missing or unclear?
4. What should be organized into the Evidence Backpack?

---

## 4. Target User Feeling

The user should feel:

> I am inside a professional review room. I am reviewing what happened outside LabLex using the evidence I brought back.

The feeling should be:

- serious
- focused
- analytical
- evidence-bound
- calm but engaging
- professional rather than playful

The screen must not feel like:

- a replay engine
- a telemetry dashboard
- an execution console
- a scoring page
- an editable workspace
- a file-ingestion page

---

## 5. Page Layout

### Left Sidebar

Journey Map with Step 5 highlighted.

Rules:

- Previously visited steps may be marked as visited.
- Future steps remain visible but muted.
- No success, winner, trophy, scoring, or completion symbolism.

### Top Area

- Boundary Banner
- Compact Mission Snapshot

### Main Area

Core review zones:

1. Mission Snapshot
2. Reconstruction Timeline
3. Evidence-Linked Moments
4. Missing / Unclear Evidence
5. Inspection Questions

### Right Sidebar

Returned evidence references available for review.

The Right Sidebar does not pull from Evidence Backpack. Evidence Backpack is the next organization step.

### Bottom Area

Primary CTA:

> Continue to Evidence Backpack

The CTA is always visible and does not depend on hidden readiness checks.

---

## 6. Core Zones

### Zone 1 — Mission Snapshot

Shows:

- challenge name
- external environment description
- actor label
- neutral status

Allowed neutral statuses:

- Attempted
- Partial
- Stopped
- Not comparable
- Evidence missing

Forbidden:

- score
- rank
- success indicator
- winner
- best model
- official result
- certified result
- pass/fail judgment

---

### Zone 2 — Reconstruction Timeline

Purpose:

Show a vertical, descriptive structure of the external attempt.

Each moment may show:

- what was attempted or observed
- related evidence reference if available
- limitation note if needed

Moment examples:

- Moment 1 — External attempt context
- Moment 2 — Observed output or behavior
- Moment 3 — Supplied result value or artifact
- Moment 4 — Missing or unclear context

Rules:

- Moments are descriptive only.
- Moments must not imply live replay.
- Moments must not imply LabLex generated the event sequence.
- Moments must be tied to supplied evidence or static explanatory copy.

Forbidden:

- replay
- playback
- live trace
- telemetry stream
- run viewer
- execution status
- internal reconstruction engine

---

### Zone 3 — Evidence-Linked Moments

Each evidence-linked card may show:

- evidence label
- evidence type
- source description
- what it supports
- limitation
- linked moment

Rules:

- Cards are read-only.
- Cards must not imply official verification.
- Cards must not imply certification.
- Cards must not imply platform sync.
- Cards must not imply automatic trust.

---

### Zone 4 — Missing / Unclear Evidence

This is a required high-value zone.

Purpose:

Make the screen analytically useful without judging the attempt.

Prompts:

- What is missing or unclear?
- Which moments lack supporting evidence?
- Which supplied values need more context?
- Which source description is incomplete?
- Which limitation should be recorded before comparison?

Rules:

- The zone must be visible and meaningful.
- It must not say the attempt succeeded or failed.
- It must not recommend what the user should do unless the statement is user-supplied or static guidance.
- It must not generate AI observations.

---

### Zone 5 — Inspection Questions

Neutral inspection prompts only.

Allowed prompts:

- What does this evidence directly support?
- Which moment lacks sufficient context?
- Which limitation should be recorded?
- What needs to be organized before comparison?

Forbidden prompts:

- What went wrong?
- Did the attempt succeed?
- Which model is better?
- Who won?
- What should LabLex recommend?
- What is the official result?

---

## 7. Safe Microcopy

Approved copy:

- Review the sequence using supplied evidence.
- What does the evidence show?
- What remains unclear?
- LabLex did not execute this attempt.
- This is a descriptive review only.
- Evidence is recorded as supplied.
- Continue to Evidence Backpack to organize these references.

Avoid:

- Build the sequence.
- Create reconstruction.
- Replay the attempt.
- Watch the run.
- Execute again.
- Score the attempt.
- Verify the result.
- Certify the evidence.

---

## 8. Forbidden Copy and UI Patterns

Forbidden copy:

- build
- create
- replay
- playback
- run
- execute
- verify
- certify
- score
- judge
- rank
- success
- failure
- good
- poor
- winner
- best

Forbidden UI patterns:

- replay controls
- play buttons
- scrubbers
- live status indicators
- telemetry charts
- execution consoles
- run viewers
- drag-and-drop
- editable note fields
- save buttons
- draft state
- hidden readiness checks
- progress-to-completion bars
- scoring panels
- ranking tables
- certification badges

---

## 9. Micro-interactions Allowed

Allowed:

- Click-to-highlight related evidence and timeline moments.
- Expand/collapse long sections.
- Hover highlight for related evidence references.
- Scroll-linked section focus.
- Read-only reveal of additional context.

Rules:

- All interactions are presentation-only.
- No interaction may create, edit, save, persist, score, rank, verify, or certify data.
- No browser persistence is allowed.

---

## 10. Micro-interactions Forbidden

Forbidden:

- drag-and-drop
- editing
- note creation
- save action
- draft state
- auto-save
- localStorage
- sessionStorage
- IndexedDB
- cookies
- completion gating
- readiness scoring
- replay simulation
- live updates
- telemetry simulation
- AI-generated interpretation

---

## 11. Empty State

### No Attempt Review Started Yet

**Title:** No attempt review started yet.

**Copy:** Review returned evidence references to begin understanding the external attempt.

**CTA:** Review Returned Evidence

Rules:

- Do not use “Start Reconstruction.”
- Do not imply LabLex creates a reconstruction.
- Do not imply hidden readiness logic.
- Do not block the user from continuing to Evidence Backpack.

---

## 12. Right Panel Behavior

The Right Panel shows returned evidence references available for review.

It may show:

- evidence label
- evidence type
- source description
- limitation note
- related moment if already represented in the static view

It must not show:

- evidence from a future Evidence Backpack source
- platform-synced data
- uploaded file state
- verified evidence status
- certification status
- generated interpretation

Required clarification:

> Evidence Backpack is the next organization step. Attempt Theater reviews returned evidence references only.

---

## 13. CTA Behavior

Primary CTA:

> Continue to Evidence Backpack

Behavior:

- Always visible.
- If no evidence references exist, show an empty-state explanation.
- Do not implement hidden gating.
- Do not implement completion checks.
- Do not implement scoring readiness.
- Do not implement persistence-based readiness logic.
- Do not hide the CTA based on internal state.

Secondary actions may include:

- Back to Return With Evidence
- Review Boundary
- View Returned References

Secondary actions must not imply execution, upload, sync, scoring, ranking, verification, certification, or replay.

---

## 14. Acceptance Criteria

Attempt Theater is acceptable only if:

1. The page feels like a professional review room, not a text dump.
2. The page is read-only in v1.1.3.
3. The page reviews returned evidence references only.
4. Every meaningful statement is traceable to supplied evidence or static explanatory copy.
5. The Missing / Unclear Evidence zone is visible and meaningful.
6. The Right Panel does not imply Evidence Backpack already exists as a source.
7. The CTA to Evidence Backpack is always visible and not gated by hidden state.
8. No drag, edit, save, draft, persistence, or readiness logic exists.
9. No replay, telemetry, execution, scoring, judging, ranking, verification, or certification behavior exists.
10. Attempt Theater becomes the product moment without breaking External-First.

---

## 15. Auditor Rejection Triggers

Reject if any of the following appears:

- drag-and-drop interaction
- editable note field
- save action
- draft state
- localStorage / sessionStorage / IndexedDB / cookies
- hidden gating or completion logic
- replay/playback metaphor
- telemetry-like charts
- execution-like behavior
- internal reconstruction implication
- scoring or judging language
- ranking or winner language
- verification or certification language
- evidence sourced from future Evidence Backpack as if it already exists
- weak or missing Missing / Unclear Evidence zone
- CTA hidden behind reconstruction state
