# LabLex Mission Control — Wireframe Reference Specification v1.1.1

**Document type:** Wireframe & UI Structure Reference  
**Product frame:** LabLex Mission Control  
**Version:** 1.1.1  
**Status:** Ready for Card 4 reference  
**Relationship to v1.1:** This wireframe reference supports the v1.1 Execution-Grade UX Specification and the v1.1.1 Experience Copy & Emotional UX Addendum. If there is any conflict, v1.1 wins.

---

## 1. Global Layout

This layout is persistent across all Mission Control journey screens.

### Header / Top Bar

- Left: Mission Control logo + current mission title
- Center: progress indicator, shown as `Step X of 11`
- Right: user or actor label + safe exit/back control

The progress indicator must show journey position only. It must not imply success, scoring, ranking, or completion quality.

### Left Sidebar

Vertical Journey Map with all 11 steps:

1. Choose Your Challenge
2. Mission Brief
3. Try Outside LabLex
4. Return With Evidence
5. Attempt Theater
6. Evidence Backpack
7. Recorded Result
8. Compare Attempts
9. Mission Debrief
10. Governance Trail
11. Try Again / New Challenge

Rules:

- Current step is highlighted.
- Previously visited steps may be marked as visited.
- Future steps are visible but visually muted.
- Do not use trophy, winner, score, or success icons.
- Do not use `completed` as a default state label.

### Main Content Area

The main content area contains the current step’s primary experience. It should take the dominant visual space and should feel like Mission Control rather than an admin CRUD page.

### Right Sidebar

Contextual panel. Depending on the step, it may show:

- Evidence summary
- Limitation notes
- Quick links
- Boundary reminders
- Current mission context
- Empty state guidance

### Persistent Boundary Banner

Visible at the top of the Main Content area.

Default banner:

> Experience inside LabLex. Execution outside. Evidence returns here.

The banner should be clear but secondary. It protects the experience without overwhelming it.

### Bottom Bar

- One primary CTA
- Optional secondary action
- No competing primary actions
- No action that implies LabLex runs, scores, ranks, certifies, submits, syncs, or verifies the external attempt

### Theme

Dark professional Mission Control style:

- dark grays
- deep blues
- minimal accent colors
- high contrast text
- calm, serious, focused visual hierarchy

Accent colors may indicate current journey position or safe navigation only. Do not use green or red to imply pass/fail, success/failure, or official outcome.

---

## 2. Persistent Components

### Boundary Banner

Always visible. Short, clear, and near the main content.

Approved examples:

- Experience inside LabLex. Execution outside. Evidence returns here.
- LabLex records supplied evidence only.
- LabLex did not run this attempt.
- Recorded, not judged.
- Evidence-bound report. Not official. Not certified.

### Journey Map

- Vertical stepper on the left.
- Current step highlighted.
- Visited steps may be marked as visited.
- Future steps visible but muted.
- Clickable only for visited steps unless a future flow explicitly approves free navigation.

### Empty States

Use the copy defined in the v1.1.1 Experience Addendum.

Empty states should appear in the Main Content area and may be supported by contextual explanation in the Right Sidebar.

### Evidence Cards

Standard evidence card fields:

- Evidence label
- Evidence type
- Supplied source
- Context
- Limitation
- Linked attempt moment
- Sensitivity level if applicable

Evidence cards must not imply official verification, certification, scraping, sync, or automatic trust.

---

## 3. Step-by-Step Wireframe Structure

### Step 1 — Choose Your Challenge

Main Content:

- Title: Select your next mission.
- Mission card grid
- Each card shows:
  - challenge title
  - short description
  - expected evidence tag
  - external challenge indicator
- Secondary option: Create custom challenge

Right Sidebar:

- What happens next?
- Evidence expectation preview
- External-first reminder

Primary CTA:

- Open Mission Brief

Forbidden:

- Run
- Execute
- Submit
- Start benchmark
- Official score
- Leaderboard framing

---

### Step 2 — Mission Brief

Main Content:

- Title: Mission Brief
- Mission objective
- Challenge summary
- What you will attempt externally
- Evidence needed
- Boundaries section

Right Sidebar:

- Evidence checklist
- Limitation reminders
- Current mission context

Primary CTA:

- Step into the Field

Required boundary:

> LabLex records; it does not score. LabLex does not run your challenge. You run it in your environment.

Forbidden:

- command blocks
- platform credentials
- internal runner language
- execution setup language

---

### Step 3 — Try Outside LabLex

Main Content:

- Title: Step into the Field
- Large centered Mission Control / field transition visual
- External attempt checklist
- Reminder box:
  - Attempt the challenge in your own environment.
  - LabLex remains your command center, not the runner.

Right Sidebar:

- What to capture
- What to bring back
- Evidence reminder

Primary CTA:

- I Have Evidence to Bring Back

Required boundary:

> You are now operating outside Mission Control. LabLex is your command log, not the executor.

Forbidden:

- execute button
- launch button
- copy command
- CLI block
- platform sync
- auto-collection
- credentials

---

### Step 4 — Return With Evidence

Main Content:

- Title: Return with Evidence
- Evidence Reference Area
- Manual evidence reference structure:
  - evidence label
  - evidence type
  - supplied source
  - context note
  - limitation note
- Evidence reference cards, initially empty if no evidence is entered
- No upload affordance
- No drag-and-drop area
- No file input

Right Sidebar:

- Evidence return checklist
- Context and limitation prompts
- Boundary reminder

Primary CTA:

- Continue to Attempt Theater

Required boundary:

> Evidence returns to LabLex. LabLex records supplied evidence only. Evidence is not automatically verified.

Forbidden:

- upload box
- drag and drop
- file input
- auto-ingestion
- verification claims
- processing language
- sync language

---

### Step 5 — Attempt Theater

Main Content:

- Title: Attempt Theater
- Strong boundary box near primary content
- Mission snapshot
- External context
- Vertical descriptive timeline
- Evidence-linked moment cards
- What happened externally
- What evidence supports this attempt
- What is missing or limited

Right Sidebar:

- Evidence references
- Limitations
- Boundary reminder

Primary CTA:

- Organize Evidence

Required boundary:

> LabLex did not execute this attempt. This is a descriptive review only.

Forbidden:

- replay button
- play button
- live status
- progress replay
- telemetry chart
- execution console
- interactive run viewer
- scoring language
- ranking language
- browser persistence
- saved drafts
- generated interpretation

Wireframe intent:

Attempt Theater must look like a review room, not a replay engine.

---

### Step 6 — Evidence Backpack

Main Content:

- Title: Evidence Backpack
- Grid of organized evidence cards
- Each card must show:
  - evidence label
  - type
  - supplied source
  - context
  - limitation
  - relationship to attempt or moment
  - sensitivity level if applicable

Right Sidebar:

- Evidence summary
- Missing evidence notes
- Limitation overview

Primary CTA:

- Record Outcome

Required boundary:

> LabLex records supplied evidence only. Context and limitations matter.

Forbidden:

- certified vault framing
- verified evidence language
- scraping implication
- platform sync implication
- official validation

Wireframe intent:

Evidence Backpack must look like an organized field kit, not a certified evidence vault.

---

### Step 7 — Recorded Result

Main Content:

- Title: Record the Outcome
- Neutral outcome status selector:
  - Attempted
  - Partial
  - Stopped
  - Not comparable
  - Evidence missing
- Supplied value rows:
  - metric label
  - supplied value
  - source
  - limitation note
- Recorded-only message

Right Sidebar:

- Evidence source summary
- Limitations
- Boundary reminder

Primary CTA:

- Continue

Required boundary:

> Recorded, not judged. LabLex records supplied values and evidence only.

Forbidden:

- pass/fail judgment
- official score
- winner
- best model
- completed as default state
- certification

---

### Step 8 — Compare Attempts

Main Content:

- Title: Compare Attempts
- Side-by-side attempt columns
- Evidence-bound comparison rows
- Difference notes
- Visible limitations
- No ranking position

Right Sidebar:

- Comparison caveats
- Evidence completeness
- Boundary reminder

Primary CTA:

- Continue to Mission Debrief

Required boundary:

> Evidence-bound comparison only. No ranking.

Forbidden:

- leaderboard layout
- winner declaration
- ranking table
- best result badge
- score podium
- automated judging

---

### Step 9 — Mission Debrief

Main Content:

- Title: Mission Debrief
- Structured evidence-bound report sections:
  - Objective
  - Evidence
  - Recorded outcomes
  - Observations
  - Limitations
  - Comparison summary if available
- Export action is not active in this reference. It may appear only as disabled or future-only if separately approved.

Right Sidebar:

- Report boundary
- Evidence references
- Limitation summary

Primary CTA:

- View Governance Trail

Required boundary:

> Evidence-bound report. Not official. Not certified.

Forbidden:

- AI-generated observations in v1.1
- automated insights
- autonomous recommendations
- export as active feature unless separately approved
- certification language
- official conclusion language

---

### Step 10 — Governance Trail

Main Content:

- Title: Governance Trail
- Clean vertical event log
- Read-only events
- Safe actor label
- Timestamp
- Human-readable event name
- Evidence or journey reference where safe

Right Sidebar:

- Governance explanation
- Privacy and masking note
- Boundary reminder

Primary CTA:

- Next Mission

Required boundary:

> This journey is traceable and governed.

Forbidden:

- secrets
- credentials
- raw tenant IDs
- raw platform tokens
- unnecessary JSON
- hidden audit manipulation

---

### Step 11 — Try Again / New Challenge

Main Content:

- Title: Next Mission
- Journey Record Summary
- Next action option grid:
  - Try Again
  - Start New Mission
  - Review Evidence
  - Compare Attempts
  - Open Debrief

Right Sidebar:

- What remains evidence-bound
- Next-step guidance

Primary CTA:

- Start New Mission

Required boundary:

> Your next move stays evidence-bound. LabLex records the journey; it does not score, rank, or certify it.

Forbidden:

- XP
- streaks
- loot boxes
- pressure mechanics
- winner framing
- completed mission framing
- artificial reward loops

---

## 4. Forbidden UI Patterns

Do not use:

- drag-and-drop upload areas
- file input fields
- live status indicators
- replay or play buttons
- score panels
- ranking panels
- leaderboard layouts
- trophy badges
- winner cards
- `Completed` as a default state
- progress bars implying success
- command blocks
- platform credential forms
- telemetry charts
- execution consoles
- active export features unless separately approved
- charts implying live run data
- certified evidence vaults

---

## 5. High-Risk Step Guidance

### Step 5 — Attempt Theater

Must look like:

- review room
- descriptive timeline
- evidence-linked moments
- limitation-aware narrative

Must not look like:

- replay engine
- live dashboard
- telemetry viewer
- run console

### Step 6 — Evidence Backpack

Must look like:

- organized field kit
- structured evidence inventory
- limitation-aware evidence set

Must not look like:

- certified evidence vault
- verified official source
- platform-synced artifact store

### Step 7 — Recorded Result

Must look like:

- evidence-bound record
- neutral status form
- source and limitation capture

Must not look like:

- scoring page
- pass/fail judgment
- leaderboard input
- official result certificate

### Step 9 — Mission Debrief

Must look like:

- evidence-bound after-action report
- structured mission record
- limitation-aware summary

Must not look like:

- AI judge report
- certification report
- official evaluator conclusion
- automatic recommendation engine

---

## 6. Empty State Placement

Empty states must use the copy from the Experience Copy & Emotional UX Addendum v1.1.1.

Placement rules:

- Empty states appear in the Main Content area.
- Supporting explanation may appear in the Right Sidebar.
- Empty states must include one clear next action.
- Empty states must not imply failure, success, scoring, ranking, or official validation.

Required empty states:

- No Challenge Selected
- No Evidence Returned
- No Recorded Result
- No Comparisons Yet
- No Governance Events Yet

---

## 7. Boundary Banner Placement

Boundary banner rules:

- Always visible at the top of Main Content.
- Subtle background, clear text.
- May vary by step:
  - Standard mode
  - Field mode
  - Return mode
  - Recorded-result mode
  - Debrief mode
- High-risk steps must show a stronger boundary reminder near the primary content.

High-risk steps:

- Attempt Theater
- Evidence Backpack
- Recorded Result
- Mission Debrief

---

## 8. Card 4-Specific Guidance

Card 4 should cover:

- Step 5 — Attempt Theater
- Step 6 — Evidence Backpack

Card 4 must use:

- v1.1 Execution-Grade UX Specification as the architecture and boundary source of truth
- v1.1.1 Experience Copy & Emotional UX Addendum as the tone and microcopy source
- this Wireframe Reference Specification as the structural UI source

### Attempt Theater Requirements

- vertical descriptive timeline
- evidence-linked moment cards
- missing/limited evidence section
- strong boundary reminder
- no interactive replay
- no execution-like behavior
- no telemetry-like charts
- no browser persistence
- no scoring or ranking

### Evidence Backpack Requirements

- grid of evidence cards
- mandatory metadata fields
- visible limitations
- relationship to attempt moment
- evidence-bound organization only
- no certification language
- no verification claims
- no platform sync implication

---

## 9. Acceptance Criteria

This wireframe reference is acceptable only if:

1. The interface feels like Mission Control, not an admin dashboard.
2. The journey map is the primary orientation device.
3. Boundary copy is always visible but does not visually dominate the experience.
4. Each step has exactly one clear primary action.
5. High-risk steps show stronger boundary reminders near primary content.
6. No forbidden UI patterns appear.
7. Attempt Theater cannot be mistaken for a replay engine.
8. Evidence Backpack cannot be mistaken for a certified evidence vault.
9. Recorded Result cannot be mistaken for scoring or judging.
10. Mission Debrief cannot be mistaken for a certified or official report.
11. Card 4 can be written directly from this reference without introducing runner, scorer, judge, telemetry, upload, sync, or certification behavior.
