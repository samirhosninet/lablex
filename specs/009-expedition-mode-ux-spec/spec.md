# Feature Specification: Expedition Mode UX Spec

**Feature Branch**: `009-expedition-mode-ux-spec`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "Define Expedition Mode as a user-facing gamified UX layer on top of approved LabLex evidence/results control-plane foundations. Implementation is forbidden."

## Verdict

EXPEDITION MODE UX SPEC READY

## Product Definition

Expedition Mode is a frontend UX layer that helps users turn an external challenge, benchmark, competition, game, or evaluation context into a guided LabLex journey.

Expedition Mode is:

- A mission-based interaction model for non-technical and technical users.
- A guided wrapper over existing LabLex control-plane objects.
- Evidence-driven and report-ready.
- External-first: execution remains outside LabLex.
- Evidence-bound: LabLex records supplied references, states, values, limitations, and governance history.

Expedition Mode is not:

- A game engine.
- An internal evaluation engine.
- A benchmark runner.
- A model scorer.
- An LLM judge.
- A platform automation tool.
- An official verification system.
- A leaderboard system.
- An addictive engagement system.

Existing LabLex foundations used:

- Arena Record.
- Readiness Check.
- Session Shell.
- Evidence Requirements.
- Evidence Records.
- Evidence Backpack.
- Normalized Results.
- Evidence-Bound Comparison.
- Evidence-Bound Report.
- Governance Log.

## User Persona

### Non-Technical User

The non-technical user experiences Expedition Mode as a clear journey. They do not need to understand Arena Records, Session Shells, or normalized data contracts. They see a mission map, add user-supplied evidence references, record what happened, and generate a readable Expedition Report.

### AI Evaluation Engineer

The AI evaluation engineer experiences Expedition Mode as a structured control surface for organizing external evaluation work. They can prepare context, record result values, attach source evidence references, mark limitations, and compare recorded values without LabLex becoming the executor or judge.

### Team/Governance Reviewer

The reviewer experiences Expedition Mode as an evidence and governance trail. They can inspect what was supplied, what was recorded, what was missing, what was masked or archived, and what governance events exist, without needing to interpret internal object architecture.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start a Guided Expedition (Priority: P1)

A user starts an Expedition from an external challenge context and sees a guided mission map that explains the next safe step without implying LabLex will execute anything externally.

**Why this priority**: This is the primary user entry point and defines the safe mental model for Expedition Mode.

**Independent Test**: Can be tested by reviewing the spec and confirming that Start Expedition maps to existing Arena Record and Session Shell context only.

**Acceptance Scenarios**:

1. **Given** a user has an external challenge to track, **When** they start an Expedition, **Then** the experience presents a mission-based journey using existing LabLex foundations.
2. **Given** the user reads the boundary copy, **When** they continue, **Then** the copy states that external execution remains outside LabLex.

---

### User Story 2 - Manage Evidence Through Evidence Backpack (Priority: P1)

A user collects user-supplied evidence references, notes, observations, and barrier notes in an Evidence Backpack.

**Why this priority**: Evidence is the foundation for recorded results, reports, comparisons, and governance.

**Independent Test**: Can be tested by checking that Evidence Backpack maps to Evidence Records and contains only safe evidence states and labels.

**Acceptance Scenarios**:

1. **Given** a mission needs support, **When** the user opens Evidence Backpack, **Then** they can see evidence available, missing, masked, archived, source evidence reference, user-attested observation, barrier note, retention status, and sensitivity label.
2. **Given** evidence is incomplete, **When** the user reviews the mission, **Then** the UX may state "Evidence is missing for this step."

---

### User Story 3 - Record Results Without Scoring Authority (Priority: P1)

A user records values derived from user-supplied or evidence-bound references without LabLex implying that it scored, judged, verified, or ranked a model.

**Why this priority**: Recorded Results are needed for comparison and reports, but the authority boundary must stay clear.

**Independent Test**: Can be tested by confirming that all result labels use recorded-value terminology and no scoring, judging, winner, or official ranking terminology is introduced.

**Acceptance Scenarios**:

1. **Given** a user has source evidence, **When** they record a result, **Then** the UX labels it as Recorded value, Recorded result, or User-attested value.
2. **Given** a result is not comparable, **When** the user reviews the result, **Then** the UX states "Not comparable" or provides a Limitation note.

---

### User Story 4 - Compare Recorded Values (Priority: P2)

A user compares recorded values and sees differences, missing evidence, limitations, and normalization warnings without winner claims.

**Why this priority**: Comparison is useful after evidence and results exist, but must remain evidence-bound.

**Independent Test**: Can be tested by checking that comparison copy states recorded values only and prohibits winner or official ranking language.

**Acceptance Scenarios**:

1. **Given** two recorded values exist, **When** the user compares them, **Then** the UX shows higher recorded value, lower recorded value, changed value, unchanged value, missing evidence, not comparable, limitation note, or normalization warning.
2. **Given** a comparison includes an external position reference, **When** it is shown, **Then** it is labeled "External position reference" with the required non-verification note.

---

### User Story 5 - Generate Evidence-Bound Expedition Report (Priority: P2)

A user generates an Expedition Report summarizing context, evidence, recorded values, limitations, barrier notes, and governance history.

**Why this priority**: Reports are the user-facing output of the journey and must preserve external-first boundaries.

**Independent Test**: Can be tested by verifying the report disclaimer and required content list.

**Acceptance Scenarios**:

1. **Given** an Expedition has evidence and recorded values, **When** a report is generated, **Then** it summarizes supplied evidence, recorded values, limitations, barrier notes, and governance history.
2. **Given** the report is viewed, **When** the user reads the disclaimer, **Then** it states that external execution remains outside LabLex.

---

### User Story 6 - Review Governance Trail (Priority: P3)

A reviewer inspects the Governance Trail for evidence and result lifecycle activity.

**Why this priority**: Governance confirms the control-plane record after the primary journey has produced evidence and reports.

**Independent Test**: Can be tested by confirming the mapping to Governance Log and the absence of external authority claims.

**Acceptance Scenarios**:

1. **Given** lifecycle events exist, **When** the reviewer opens Governance Trail, **Then** they see safe governance history.
2. **Given** cross-tenant or sensitive details exist internally, **When** the trail is shown, **Then** raw internal identifiers and storage internals are not part of the user-facing model.

## Core UX Flow

### A. Start Expedition

- **User-facing label**: Start Expedition.
- **User goal**: Begin a guided journey for an external challenge.
- **Internal LabLex object**: Arena Record + Session Shell context.
- **Allowed actions**: Select existing safe context or begin creation flow in a future implementation card.
- **Forbidden actions**: Execute evaluation, submit to platform, verify score, judge model, score model.
- **Safe copy**: "External execution remains outside LabLex."

### B. Select or Create Arena Record

- **User-facing label**: Choose Challenge Context.
- **User goal**: Identify the external context being tracked.
- **Internal LabLex object**: Arena Record.
- **Allowed actions**: Select or create Arena Record through approved UX.
- **Forbidden actions**: Platform integration, scraping, platform sync, connector setup.
- **Safe copy**: "Choose the external context LabLex will help you organize."

### C. Readiness Check

- **User-facing label**: Readiness Check.
- **User goal**: Understand what is needed before recording evidence and results.
- **Internal LabLex object**: Readiness Check.
- **Allowed actions**: Review readiness status and missing requirements.
- **Forbidden actions**: Run benchmark, execute evaluation, configure credentials.
- **Safe copy**: "Check what is ready before you continue."

### D. Create Session Shell

- **User-facing label**: Create Journey Session.
- **User goal**: Create the LabLex context for this Expedition.
- **Internal LabLex object**: Session Shell.
- **Allowed actions**: Create or select safe session context.
- **Forbidden actions**: Start external execution, runner setup, endpoint configuration.
- **Safe copy**: "This session organizes evidence and recorded states."

### E. View Mission Map

- **User-facing label**: Mission Map.
- **User goal**: See the journey path and next safe step.
- **Internal LabLex object**: Frontend guidance layer only.
- **Allowed actions**: Navigate guidance steps.
- **Forbidden actions**: Any backend execution foundation.
- **Safe copy**: "Follow the path when you have the needed evidence."

### F. Add Evidence to Evidence Backpack

- **User-facing label**: Evidence Backpack.
- **User goal**: Store user-supplied references, notes, observations, and states.
- **Internal LabLex object**: Evidence Records.
- **Allowed actions**: Add evidence reference, notes, states, barrier notes, retention and sensitivity labels.
- **Forbidden actions**: File upload implementation, automatic evidence ingestion, parsing pipeline.
- **Safe copy**: "Your Evidence Backpack keeps user-supplied references, notes, and recorded states for this journey."

### G. Record Result

- **User-facing label**: Record What Happened.
- **User goal**: Record a user-supplied or evidence-bound value.
- **Internal LabLex object**: Normalized Results / recorded values.
- **Allowed actions**: Record value, label, value type, unit, direction, comparability group, warning, limitation, source evidence.
- **Forbidden actions**: Scoring engine, formula engine, LLM judge, model invocation.
- **Safe copy**: "Record the value as supplied or evidence-bound."

### H. Add Barrier Note if Blocked

- **User-facing label**: Add Barrier Note.
- **User goal**: Explain why progress stopped or what external condition blocked completion.
- **Internal LabLex object**: EvidenceRecord with barrier_note / observation.
- **Allowed actions**: Record missing evidence, unclear instruction, external access unavailable, user could not complete attempt, result not comparable, limitation note.
- **Forbidden actions**: Claim LabLex caused benchmark failure, submission rejection, model judgment, or official invalidation.
- **Safe copy**: "This mission is blocked until you add evidence."

### I. Compare Recorded Values

- **User-facing label**: Compare Recorded Values.
- **User goal**: Compare evidence-bound recorded values.
- **Internal LabLex object**: Evidence-Bound Comparison.
- **Allowed actions**: Show higher recorded value, lower recorded value, changed value, unchanged value, missing evidence, not comparable, limitation note, normalization warning, source evidence reference.
- **Forbidden actions**: Winner determination, official ranking calculation, best model claim.
- **Safe copy**: "Comparisons show recorded values only. LabLex does not determine winners or official rankings."

### J. Generate Expedition Report

- **User-facing label**: Create Expedition Report.
- **User goal**: Produce an evidence-bound summary.
- **Internal LabLex object**: Evidence-Bound Report.
- **Allowed actions**: Summarize context, evidence, recorded values, comparison status, limitations, barrier notes, governance history.
- **Forbidden actions**: Certified report, verified report, official result, platform-confirmed result.
- **Safe copy**: "External execution remains outside LabLex. Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history."

### K. Review Governance Trail

- **User-facing label**: Governance Trail.
- **User goal**: Review control-plane activity history.
- **Internal LabLex object**: Governance Log.
- **Allowed actions**: Review safe lifecycle events already supported by LabLex.
- **Forbidden actions**: External platform execution, benchmark completion by LabLex, official verification, winner claims.
- **Safe copy**: "Progress saved."

## Mission Map Model

Missions are guidance-only steps. They do not create backend execution, scoring, judging, platform automation, or external platform authority.

Allowed mission labels:

- Understand the Challenge.
- Prepare Your Attempt.
- Capture Evidence.
- Record What Happened.
- Compare Recorded Values.
- Create Expedition Report.
- Review Governance Trail.

Forbidden mission labels:

- Run Benchmark.
- Submit to Platform.
- Verify Score.
- Judge Model.
- Pick Winner.
- Sync Platform.
- Execute Evaluation.
- Certify Result.

## Evidence Backpack UX

Evidence Backpack is the user-friendly name for Evidence Records.

It must show:

- Evidence available.
- Evidence missing.
- Evidence masked.
- Evidence archived.
- Source evidence reference.
- User-attested observation.
- Barrier note.
- Retention status.
- Sensitivity label.

It must not show:

- Raw local paths.
- Object storage URI.
- Tenant ID.
- Credentials.
- API tokens.
- Endpoint configs.
- Connector configs.
- Runner configs.
- Platform automation state.

## Barrier Notes

A Barrier Note is a user-attested note that explains why progress stopped, what was missing, or what external condition blocked completion.

Allowed:

- Missing evidence.
- Unclear instruction.
- External access unavailable.
- User could not complete attempt.
- Result not comparable.
- Limitation note.

Forbidden:

- Platform failed claim unless user-supplied and framed as observation.
- Benchmark failed by LabLex.
- Submission rejected by LabLex.
- Model failed judgment.
- Official invalidation.

## Recorded Result UX

A recorded result is a user-supplied or evidence-bound value recorded inside LabLex.

Allowed labels:

- Recorded value.
- Recorded result.
- User-attested value.
- Source evidence reference.
- Normalization warning.
- Limitation note.
- Not comparable.

Forbidden labels:

- LabLex score.
- Official score.
- Verified score.
- Model rating.
- Judged result.
- Winner.
- Best model.

## Expedition Report UX

The Expedition Report is evidence-bound.

It must include:

- Expedition context.
- Evidence summary.
- Recorded values.
- Comparison status.
- Limitations.
- Barrier notes.
- Governance trail.
- External-first disclaimer.

Required disclaimer:

"External execution remains outside LabLex. Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history."

Forbidden claims:

- Certified report.
- Verified report.
- Official result.
- Platform-confirmed result.
- Winner.
- Best model.
- Benchmark completed by LabLex.

## Gamification Boundary

Allowed gamification:

- Progress map.
- Mission checklist.
- Journey status.
- Clear next step.
- Completion state.
- Evidence completeness.
- Visual progression.
- Optional celebratory microcopy without authority claims.

Forbidden gamification:

- XP.
- Points.
- Streak pressure.
- Addictive loops.
- Loot boxes.
- Gambling-like mechanics.
- Leaderboards.
- Winner badges.
- Official badges.
- Certified badges.
- Model ranking rewards.
- Platform ranking claims.

Rule: Expedition Mode must feel exciting through clarity, progress, and mission structure, not through false authority, addictive pressure, or competitive ranking.

## Visual Direction

Use:

- Futuristic control room.
- Mission map.
- Evidence backpack.
- Progress path.
- Calm neon accents.
- Clear state cards.
- Professional dashboard foundation.

Avoid:

- Childish game UI.
- Casino/reward UI.
- Fake trophies.
- Winner podiums.
- Official seals.
- Certification stamps.

## Terminology Dictionary

| User-facing term | Internal object |
| --- | --- |
| Expedition | Arena Record + Session Shell context |
| Mission | Guided UX step |
| Evidence Backpack | Evidence Records |
| Recorded Result | Normalized Results / recorded values |
| Barrier Note | EvidenceRecord barrier_note / observation |
| Expedition Report | Evidence-Bound Report |
| Governance Trail | Governance Log |
| External Position Reference | Evidence-bound user-supplied reference |

## Safety / Teen-Friendly Engagement

Expedition Mode must avoid:

- Pressure loops.
- Manipulative streaks.
- Shame copy.
- Failure humiliation.
- "You lost."
- "You are behind."
- Social comparison pressure.

Allowed copy:

- "You can continue when ready."
- "Evidence is missing for this step."
- "This mission is blocked until you add evidence."
- "Progress saved."

## External-First Guardrails

The spec explicitly prohibits:

- Platform API integration.
- Scraping.
- Connector implementation.
- Adapter implementation.
- Benchmark runner.
- Model execution.
- Automatic evidence ingestion.
- Platform submission.
- Official verification.
- Scoring engine.
- LLM judge.

## Required Future Implementation Cards

- LABLEX-EXPEDITION-MODE-UX-SPEC-AUDIT-01.
- LABLEX-EXPEDITION-MODE-P1-ENTRY-FLOW-UX-01.
- LABLEX-EXPEDITION-MODE-P2-MISSION-MAP-UX-01.
- LABLEX-EXPEDITION-MODE-P3-EVIDENCE-BACKPACK-UX-01.
- LABLEX-EXPEDITION-MODE-P4-BARRIER-NOTES-RECORDED-RESULT-UX-01.
- LABLEX-EXPEDITION-MODE-P5-EXPEDITION-REPORT-UX-01.
- LABLEX-EXPEDITION-MODE-FINAL-E2E-AUDIT-01.

## Edge Cases

- If no Arena Record exists, the spec must route users to a future safe select/create flow without adding new backend behavior in this spec.
- If readiness is incomplete, the UX must show missing preparation requirements without starting external execution.
- If evidence is missing, the UX must allow a missing evidence state or Barrier Note.
- If evidence is masked or archived, the UX must preserve the state and avoid revealing unsafe internals.
- If a recorded value is incomplete, the UX must show normalization warning or limitation note.
- If values are not comparable, the UX must show not comparable instead of forcing a ranking.
- If governance history is unavailable, the UX must avoid implying that governance was bypassed or external execution occurred.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Expedition Mode MUST be specified as a UX layer only.
- **FR-002**: Expedition Mode MUST use existing LabLex foundations: Arena Record, Readiness Check, Session Shell, Evidence Requirements, Evidence Records, Evidence Backpack, Normalized Results, Evidence-Bound Comparison, Evidence-Bound Report, and Governance Log.
- **FR-003**: Expedition Mode MUST define the flow: Start Expedition -> Understand the Challenge -> Mission Map -> Prepare Attempt -> Collect Evidence -> Record Result -> Compare Recorded Values -> Generate Expedition Report -> Governance Trail.
- **FR-004**: Expedition Mode MUST map Expedition to Arena Record + Session Shell context.
- **FR-005**: Expedition Mode MUST map Mission to guided UX step only.
- **FR-006**: Expedition Mode MUST map Evidence Backpack to Evidence Records.
- **FR-007**: Expedition Mode MUST map Recorded Result to Normalized Results / recorded values.
- **FR-008**: Expedition Mode MUST map Barrier Note to EvidenceRecord barrier_note / observation.
- **FR-009**: Expedition Mode MUST map Expedition Report to Evidence-Bound Report.
- **FR-010**: Expedition Mode MUST map Governance Trail to Governance Log.
- **FR-011**: The spec MUST define the three user personas: non-technical user, AI evaluation engineer, and team/governance reviewer.
- **FR-012**: The spec MUST require boundary copy stating that external execution remains outside LabLex.
- **FR-013**: The spec MUST require comparison copy stating that comparisons show recorded values only and LabLex does not determine winners or official rankings.
- **FR-014**: The spec MUST define Evidence Backpack display requirements and unsafe display exclusions.
- **FR-015**: The spec MUST define Barrier Notes as user-attested observations of blocked progress or missing context.
- **FR-016**: The spec MUST define Recorded Result labels as recorded values, source evidence references, normalization warnings, limitations, and comparability states.
- **FR-017**: The spec MUST define Expedition Reports as evidence-bound summaries of context, evidence, recorded values, limitations, barrier notes, and governance history.
- **FR-018**: The spec MUST define allowed gamification as progress, clarity, mission structure, and visual progression.
- **FR-019**: The spec MUST prohibit XP, points, streak pressure, addictive loops, loot boxes, leaderboards, winner badges, official badges, certified badges, model ranking rewards, and platform ranking claims.
- **FR-020**: The spec MUST prohibit platform API integration, scraping, connector implementation, adapter implementation, benchmark runner, model execution, automatic evidence ingestion, platform submission, official verification, scoring engine, and LLM judge.
- **FR-021**: The spec MUST output the required future implementation card sequence.
- **FR-022**: The spec MUST have no blocking gaps, no remaining warnings, and no remaining risks to receive the READY verdict.

### Key Entities *(include if feature involves data)*

- **Expedition**: User-facing journey mapped to Arena Record + Session Shell context. It is not a new execution foundation.
- **Mission**: Guided UX step in a mission map. It does not execute backend work or platform actions.
- **Evidence Backpack**: User-friendly Evidence Records surface for user-supplied references, observations, notes, states, and barrier notes.
- **Recorded Result**: User-supplied or evidence-bound value mapped to Normalized Results / recorded values.
- **Barrier Note**: EvidenceRecord barrier_note / observation explaining missing evidence, blocked progress, or external condition.
- **Expedition Report**: Evidence-Bound Report summarizing context, evidence, recorded values, comparison status, limitations, barrier notes, and governance history.
- **Governance Trail**: Governance Log shown as safe lifecycle history.
- **External Position Reference**: Evidence-bound user-supplied reference. LabLex does not verify official rankings.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A reviewer can map every Expedition Mode term to an existing LabLex foundation without identifying a new execution foundation.
- **SC-002**: A reviewer can verify that every required UX flow step has a user-facing label, user goal, internal object, allowed actions, forbidden actions, and safe copy.
- **SC-003**: A reviewer can verify that no scoring, judging, official verification, platform automation, benchmark execution, winner, or leaderboard authority is specified.
- **SC-004**: A reviewer can verify that gamification is limited to progress, mission structure, visual progression, evidence completeness, and safe completion states.
- **SC-005**: A reviewer can verify that all required future implementation cards are listed in order.

## Assumptions

- Evidence Results Path is production ready and its approved foundations are available for future implementation cards.
- This specification does not create files outside the SpecKit feature specification itself.
- This specification does not authorize backend routes, frontend pages, database migrations, API clients, product implementation, or commits.
- Future implementation cards must pass their own SpecKit plan, task, implementation, and audit gates before code changes.

## Blocking Gaps

None.

## Remaining Warnings

None.

## Remaining Risks

None.

## Final Recommendation

Proceed to Expedition Mode Spec Audit
