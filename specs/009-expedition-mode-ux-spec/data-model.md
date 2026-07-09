# Data Model: Expedition Mode Report UX

No backend data model is added by this card.

## UX Concepts

### Expedition Report

User-facing evidence-bound report surface derived from existing LabLex foundations and Evidence Records.

Sections shown in UX:

- Expedition context
- Evidence summary
- Recorded values
- Comparison status
- Limitations
- Barrier notes
- Governance trail
- External-first disclaimer

Validation rules:

- Must state that external execution remains outside LabLex.
- Must state that Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history.
- Must frame the report as evidence-bound only.
- Must show missing evidence and not-comparable states safely.
- Must state that governance history shows LabLex-side events only.
- Must state that the report does not certify results.
- Must not expose certified report, verified report, official result, platform-confirmed result, official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, or best model.

### Evidence-Bound Report Card

Read-only section card for supplied evidence, recorded values, comparison context, limitations, barrier notes, or governance events.

Allowed displayed labels:

- supplied evidence
- recorded value
- user-attested value
- source evidence reference
- limitation note
- normalization warning
- not comparable
- governance event

## Persistence

None. No backend table, migration, API schema, or model is introduced.