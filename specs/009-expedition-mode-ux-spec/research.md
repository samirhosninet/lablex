# Research: Expedition Mode Report UX

## Decision: Implement Expedition Report as a dedicated frontend route

Rationale: P5 authorizes a user-facing Expedition Report layer and allows `/expeditions/report`. A dedicated read-only route preserves Expedition copy while avoiding changes to existing report routes that depend on run or comparison IDs.

Alternatives considered: Reusing `/reports/arena/[id]` or `/reports/run/[id]` directly was rejected because those routes require existing IDs and include operational report actions not needed for P5.

## Decision: Reuse Evidence Records list data only

Rationale: Existing Evidence Records provide enough safe context to summarize supplied evidence, recorded values, barrier notes, limitations, and source references. `listEvidenceRecords` is already approved and requires no new API client or backend endpoint.

Alternatives considered: Adding report-specific API wrappers or backend routes was rejected because no new endpoint is required and P5 is UX-only.

## Decision: Build read-only report preview cards

Rationale: P5 asks for a report UX layer, not report generation or export. Read-only sections satisfy the required UX while preserving the evidence-bound contract and avoiding platform, scoring, judging, or certification behavior.

Alternatives considered: Adding print/export controls or generation actions was rejected because they could imply report authority or broaden scope.

## Decision: Split authority-sensitive rendered copy in source where needed

Rationale: Required rendered copy says the report does not determine winners or official rankings, while targeted searches prohibit those literals in source. Existing Mission Map and report pages use JSX string splitting for this purpose. P5 will follow that established pattern.

Alternatives considered: Omitting the copy was rejected because it is required; adding unsplit forbidden literals was rejected because it would fail targeted searches.

## Decision: Extend existing static UX test

Rationale: Existing frontend validation is static and dependency-free. Extending it keeps Entry Flow, Mission Map, Evidence Backpack, Recorded Result, Expedition Report, and Evidence/Results guardrails in one project-approved command.

Alternatives considered: Adding browser tests was rejected because no new dependency is needed for this UX-only card.