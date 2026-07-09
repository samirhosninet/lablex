# Generic Live Evaluation Cockpit Design Specification

## 1. Product Definition

LabLex is a generic Live AI Evaluation Cockpit and External-First Reliability Control Plane. It gives users a ready interface to start, watch, understand, compare, report, and govern AI evaluations across games, competitions, benchmarks, agents, models, tool-use tasks, and custom arenas while execution remains outside LabLex.

Core principle:

```text
Experience inside LabLex.
Execution outside LabLex.
```

LabLex observes, records, normalizes, compares, reports, and governs. External systems execute.

## 2. Competitive Value

LabLex is valuable because it gives teams one cockpit for evaluation oversight instead of forcing them to jump between external platforms, local files, screenshots, logs, and disconnected reports. The product value is a ready flow for selection, live visibility, evidence, normalized results, comparison, report generation, and governance. LabLex does not win by becoming a benchmark runner or model runtime; it wins by making external evaluation activity visible, auditable, comparable, and reportable.

## 3. User Mental Model

The user mental model is:

```text
I want to start, watch, or compare an evaluation arena.
```

The user mental model is not:

```text
I want to fill registry records.
```

Registry records support the journey, but they are not the primary journey. Normal users should feel that they are starting or reviewing an evaluation session, not managing backend manifests.

## 4. Information Architecture

Top-level navigation:

- Dashboard
- Start Evaluation Arena
- Active Sessions
- Arenas
- Agents & Models
- Results
- Compare
- Reports
- Governance

The Registry concept must be supporting infrastructure. Normal users should see Arena, Participant, Model, Evidence, Result, Compare, Report, and Governance language. Advanced or administrative users may access underlying records through Arenas, Agents & Models, or Advanced Components when needed.

## 5. Canonical UX Flow

The canonical UX flow is:

```text
Home
-> Start Evaluation Arena
-> Choose Arena Type
-> Choose/Add Arena
-> Choose Agents/Models
-> Watch/Evidence Mode
-> Rules/Metrics/Evidence
-> Readiness Check
-> Live Cockpit
-> Results/Evidence
-> Compare
-> Report
-> Governance
```

The flow starts from the user goal of beginning an arena session. It must not start from an empty registry.

## 6. Screen-by-Screen UX

### Home Dashboard

Purpose: show current evaluation activity, readiness, recent results, reports, and governance activity.

Primary CTA: Start Evaluation Arena.

User-facing labels: Active Sessions, Recent Results, Reports Ready, Governance Activity, Evidence Received, Session History.

Required fields: none.

Empty states: "Start your first evaluation arena to watch evidence, results, reports, and governance in one place."

Error states: "Dashboard data is temporarily unavailable. Existing sessions and governance records remain preserved."

Hidden/internal terms: Registry, RunSpec, adapter, webhook, API endpoint, execution gateway, raw actor ID, raw resource ID, internal paths.

What LabLex owns: dashboard summaries, links to active sessions, evidence status, result readiness, comparison readiness, report readiness, governance summaries.

What remains external: the actual arena execution, external platform state, model calls, agent runtime, benchmark execution, and official external scoring.

### Start Evaluation Arena

Purpose: begin a new generic evaluation session.

Primary CTA: Choose Arena Type.

User-facing labels: New Evaluation Session, Evaluation Arena, Session Purpose, Continue.

Required fields: optional session name, optional purpose, arena type selection on the next screen.

Empty states: "Choose the kind of evaluation arena you want to watch or compare."

Error states: "A new session cannot be prepared until an arena type is selected."

Hidden/internal terms: Create Run, Launch Run, RunSpec, component manifest, endpoint, adapter.

What LabLex owns: session shell, selection flow, user intent, navigation into readiness.

What remains external: execution setup and actual running of games, competitions, benchmarks, agents, models, or tools.

### Arena Type Selection

Purpose: select the generic arena category.

Primary CTA: Continue.

User-facing labels: Game, Competition, Benchmark, Agent-vs-Agent, Model-vs-Model, Tool-use Task, Custom Arena.

Required fields: arena type.

Empty states: "Select the closest arena type. Custom Arena can be used when none of the standard types fit."

Error states: "This arena type is not available for the current workspace configuration."

Hidden/internal terms: platform connector, adapter, execution runner, benchmark runner.

What LabLex owns: generic type taxonomy and type-specific requirements.

What remains external: any platform-specific execution or official scoring.

### Arena Selection / Add Arena

Purpose: select an existing arena record or add a generic arena record.

Primary CTA: Use This Arena or Add Arena.

User-facing labels: Arena, Rules, Evidence Expectations, Metric Definitions, Source References, Advanced Details.

Required fields: arena name, arena type, evidence expectations, metric definitions or metric source, rules summary.

Empty states: "No arenas are available yet. Add a generic arena record to continue."

Error states: "This arena is missing rules, metrics, or evidence expectations required for readiness."

Hidden/internal terms: Component Definition JSON, manifest, schema, raw registry payload.

What LabLex owns: arena records, rules metadata, metric metadata, evidence expectations, source references.

What remains external: the actual game, competition, benchmark, or tool environment.

### Participant Selection

Purpose: select agents, models, systems, teams, entries, or participants required by the arena type.

Primary CTA: Continue to Evidence Mode.

User-facing labels: Participants, Agents, Models, Systems, Teams, Entries, Source, Evidence Requirements.

Required fields: derived from the selected arena type and arena requirements.

Empty states: "No eligible participants are available. Add an agent, model, system, team, or entry record to continue."

Error states: "This participant does not satisfy the selected arena requirements."

Hidden/internal terms: target manifest, provider internals, adapter, API endpoint, runtime binding.

What LabLex owns: participant records, compatibility metadata, declared capabilities, selected participant set.

What remains external: model hosting, agent runtime, game engine, external system execution, and provider-side behavior.

### Watch / Evidence Mode

Purpose: choose how LabLex will observe and receive evidence.

Primary CTA: Continue to Rules & Evidence.

User-facing labels:

- Watch inside LabLex
- Import result after completion
- Watch and import official result

Required fields: one watch/evidence mode and source expectations.

Empty states: "Choose how LabLex should receive evidence for this session."

Error states: "This evidence mode is not compatible with the selected arena or participants."

Hidden/internal terms: runner, event stream, webhook, API endpoint, execution gateway, adapter.

What LabLex owns: mode selection, visibility expectations, evidence contracts, evidence completeness rules.

What remains external: execution, official result production, model calls, agent actions, platform state.

Clarification: Watch inside LabLex means LabLex displays observable state and evidence from approved external sources. It does not mean LabLex executes internally.

### Rules / Metrics / Evidence Setup

Purpose: confirm rules, metric definitions, evidence categories, result expectations, and report readiness.

Primary CTA: Run Readiness Check.

User-facing labels: Rules, Metrics, Evidence, Result Format, Report Template, Limitations.

Required fields: metric definitions, evidence requirements, result mapping expectations, report template selection, limitations note when applicable.

Empty states: "Define the evidence and metrics needed to understand this arena."

Error states: "At least one metric or evidence requirement is needed before readiness can be checked."

Hidden/internal terms: result schema manifest, extraction rules, object storage URI, local path.

What LabLex owns: evidence requirements, metric definitions, result mapping expectations, report template metadata.

What remains external: generation of raw outputs, official result files, score production, and external logs.

### Readiness Check

Purpose: verify that the session is understandable, observable, evidence-ready, reportable, and governable before starting or watching.

Primary CTA: Start Session or Fix Issues.

User-facing labels: Readiness Check, Arena Ready, Participant Ready, Evidence Ready, Report Ready, Governance Ready.

Required fields: selected arena, participants, evidence mode, metric definitions, report template, governance policy.

Empty states: "Complete the previous steps to run the readiness check."

Error states: human-readable issue list grouped by Arena, Participants, Evidence, Metrics, Report, and Governance.

Hidden/internal terms: preflight connection checks, adapter resolution, webhook validation, endpoint probe, RunSpec.

What LabLex owns: compatibility checks, evidence completeness checks, report readiness checks, governance readiness checks.

What remains external: actual execution and external source availability beyond what can be safely observed or declared.

### Live Cockpit

Purpose: central product screen for watching and understanding an active evaluation session.

Primary CTA: Review Evidence, Add Evidence, Complete Session, Compare, or Generate Report depending on status.

User-facing labels: Arena State, Participants, Session Activity, Evidence Feed, Metrics, Trust Status, Governance Activity.

Required fields: active or completed session reference, arena, participants, evidence mode, evidence status.

Empty states: "No activity has been received yet. LabLex is waiting for observable evidence from the selected sources."

Error states: "Evidence visibility is interrupted. The external session remains outside LabLex."

Hidden/internal terms: event stream, webhook, runner, worker, adapter, execution gateway, raw stream token.

What LabLex owns: display, timeline, evidence feed, metrics presentation, trust status, governance activity, masking.

What remains external: arena execution, official state changes, model calls, agent actions, game state, benchmark running.

### Results & Evidence

Purpose: inspect evidence and normalized results after or during a session.

Primary CTA: Compare or Generate Report.

User-facing labels: Evidence, Raw Evidence, Normalized Result, Source Reference, Attestation, Limitations.

Required fields: session reference and available evidence/result records.

Empty states: "No evidence has been received for this session."

Error states: "Some evidence is unavailable or expired. Normalized results may still be available."

Hidden/internal terms: storage path, object URI, local file path, raw database ID.

What LabLex owns: evidence records, raw evidence references, normalized results, masking, retention display.

What remains external: original source system, official external result source, raw production of evidence.

### Compare

Purpose: compare sessions, participants, or arena outcomes using normalized results and declared metric rules.

Primary CTA: Generate Comparison.

User-facing labels: Compare Sessions, Baseline, Target, Delta, Difference, Metric-Level Result, Inconclusive Overall.

Required fields: two or more completed sessions or eligible results.

Empty states: "Select completed sessions with comparable results."

Error states: "These sessions cannot be compared because required metrics or evidence are missing."

Hidden/internal terms: internal comparison payload, raw result IDs, schema IDs.

What LabLex owns: normalized result comparison, metric deltas, limitations, comparison records.

What remains external: official rankings, external leaderboard state, external scoring.

### Report

Purpose: generate an evidence-bound report from selected sessions, evidence, results, comparisons, and governance records.

Primary CTA: Generate Report.

User-facing labels: Evaluation Summary, Arena, Participants, Rules, Evidence, Results, Comparison, Limitations, Governance Record.

Required fields: session or comparison selection, report template, included evidence scope.

Empty states: "No report-ready sessions or comparisons are available."

Error states: "This report cannot be generated until required evidence and governance records are available."

Hidden/internal terms: report generator internals, storage paths, template manifest, raw IDs.

What LabLex owns: report assembly, provenance, evidence references, limitations, governance record.

What remains external: external execution narrative, official scoring, model outputs beyond submitted evidence.

### Governance Log

Purpose: provide an auditable lifecycle record for arena sessions and reports.

Primary CTA: Filter Governance Activity or View Session Record.

User-facing labels: Governance Log, Lifecycle Event, Source, Session, Evidence, Report, Policy.

Required fields: none for list view; filters are optional.

Empty states: "No governance activity has been recorded yet."

Error states: "Governance records are temporarily unavailable. No session data is changed."

Hidden/internal terms: raw actor ID, raw resource ID, internal event payload, raw path, internal service name.

What LabLex owns: governance records, masking, lifecycle chronology, tenant-scoped access.

What remains external: external system audit trails unless imported as evidence references.

## 7. Generic Arena Model

Arena types are generic product categories:

- Game: an externally played or observed game session.
- Competition: an externally hosted contest, challenge, or submitted result context.
- Benchmark: a structured external evaluation suite.
- Agent-vs-Agent: multiple agents compared in an external or declared arena.
- Model-vs-Model: models compared through declared evidence and metrics.
- Tool-use Task: a task completion evaluation observed through logs, artifacts, outputs, or attestations.
- Custom Arena: a user-defined evaluation context with custom rules, metrics, and evidence expectations.

No platform is the product root. Kaggle, ARC Prize, ARC-AGI-3, chess, CodeCombat, Inspect AI, Promptfoo, LangSmith, DeepEval, and OpenAI Evals may exist only as examples, templates, or records inside the generic arena model.

## 8. Watch / Evidence Modes

User-facing modes:

- Watch inside LabLex: LabLex displays observable state, activity, evidence, and trust status from approved external sources.
- Import result after completion: the user adds evidence and result references after the external evaluation completes.
- Watch and import official result: LabLex shows observable activity during the session and later attaches official result references or files.

Watch inside LabLex does not mean LabLex executes internally. It means LabLex displays externally produced observable information, evidence, and records inside the cockpit.

Forbidden normal UX terms:

- runner
- event stream
- webhook
- API endpoint
- execution gateway
- adapter
- RunSpec

## 9. Live Cockpit Design

The Live Cockpit is the central product experience. It is not a passive detail page.

Required panels:

- Arena visual/state panel: current observable state, phase, or external status.
- Participant panel: agents, models, systems, teams, entries, or participants.
- Live timeline: chronological session activity shown as Session Activity.
- Evidence stream: shown to users as Evidence Feed or Session Activity.
- Metrics panel: declared metrics, current values when available, missing evidence indicators.
- Status/trust panel: readiness, evidence completeness, source attestation, masking status.
- Governance activity panel: lifecycle events relevant to the active session.

Boundary statement for the screen:

```text
Execution is external. LabLex records, displays, normalizes, compares, reports, and governs the evaluation.
```

## 10. Evidence and Result Model

Evidence categories:

- live events
- state snapshots
- agent actions
- model responses
- logs
- result files
- screenshots
- official external result references
- manual notes
- source attestation

Result layers:

- Raw evidence: original submitted, imported, or observed evidence and source references.
- Normalized results: structured records extracted or mapped from evidence for display, comparison, and reports.
- Comparison metrics: declared metric deltas and differences across normalized results.
- Reports: evidence-bound summaries with limitations and governance provenance.
- Governance records: lifecycle events showing who did what, when, and under which policy context.

LabLex may normalize and compare evidence. LabLex must not invent scores, execute hidden evaluations, or call models internally to judge outcomes.

## 11. Compatibility and Readiness Model

Readiness checks:

- Arena type compatibility: the arena type is supported by the selected flow.
- Participant compatibility: selected participants satisfy arena requirements.
- Metric compatibility: metric definitions match the arena and evidence expectations.
- Evidence completeness: required evidence categories are declared and source expectations are known.
- Watch/evidence mode readiness: the chosen mode can receive or display the required evidence.
- Report template readiness: selected report sections can be populated from evidence, results, comparison, and governance records.
- Governance readiness: lifecycle logging, masking policy, and access expectations are clear.

Readiness language must not imply internal execution. Use readiness, visibility, evidence, source, session, and governance language.

## 12. Reporting UX

Report sections:

- Evaluation Summary
- Arena
- Participants
- Rules
- Evidence
- Results
- Comparison
- Limitations
- Governance Record

Reports must be evidence-bound. They must not imply that LabLex executed the evaluation internally, produced official external scores, called models, judged outputs, or controlled external platforms.

## 13. Governance UX

Logged lifecycle events:

- arena selected/created
- participants selected
- plan locked
- readiness passed/failed
- watch session started
- evidence received
- result normalized
- comparison generated
- report generated

The governance log must display human-readable lifecycle events. Raw actor IDs, raw resource IDs, infrastructure paths, storage URIs, and sensitive evidence details are hidden or masked by default.

## 14. Session Status Model

Conceptual session statuses:

- draft: the user is still selecting arena, participants, evidence mode, rules, metrics, or report expectations.
- ready: readiness passed and the session can be started or watched.
- watching: LabLex is displaying observable activity or waiting for externally produced activity.
- waiting for evidence: LabLex needs required evidence or official result references before results can be finalized.
- completed: required evidence and results are available for comparison, reports, and governance review.
- failed: the session cannot proceed or cannot be completed because a required readiness, evidence, or normalization condition failed.
- archived: the session is retained for reference, reports, comparison history, or governance.

These statuses describe LabLex's cockpit and evidence state. They do not describe LabLex executing the external arena.

## 15. Roles and Permissions

Conceptual permissions:

- Create arenas: workspace owner, admin, or authorized evaluation manager.
- Start sessions: owner, admin, evaluation manager, or authorized operator.
- Add evidence: authorized operator, reviewer, or evidence contributor.
- View masked evidence: users with session access.
- View sensitive or protected evidence: privileged reviewer, admin, or compliance role.
- Generate reports: owner, admin, evaluation manager, or authorized reviewer.
- View governance logs: owner, admin, compliance role, or authorized reviewer.

This section is conceptual only. It does not define or require an authentication implementation.

## 16. UX Masking and Sensitive Data

UX masking rules:

- Raw internal IDs are hidden by default.
- Plan Reference is visible only when useful for audit, support, or governance.
- Sensitive evidence is masked in normal views.
- Governance records show human-readable events, not raw actor/resource IDs.
- Storage paths, local paths, object-store URIs, infrastructure identifiers, stream tokens, and internal service names are never shown in normal user-facing views.
- Advanced details may expose structured metadata only to authorized users and must still mask sensitive values.

## 17. Comparison Wording Rules

Comparison wording must be evidence-bound.

Rules:

- Default to delta, difference, metric-level comparison, and evidence-bound comparison.
- Avoid global winner wording unless explicit metric rules define a winner.
- Use "Inconclusive overall" when evidence, metrics, or rules are insufficient.
- Do not imply LabLex is an internal scorer, LLM judge, or official external ranking authority.
- Show limitations next to comparisons when evidence is partial, expired, or not comparable.

## 18. Terminology Migration Map

User-facing terminology replacements:

- Create Run -> Start Evaluation Arena or New Evaluation Session
- Launch Run -> Start Session
- Execution History -> Session History
- Run Detail -> Session Detail
- Registry -> Arenas, Agents & Models, or Advanced Components depending on context
- Evaluation Plan ID -> Plan Reference or hidden
- Component Definition JSON -> Advanced Details or hidden
- Evidence Ingested -> Evidence Received or Evidence Added
- Runner -> internal only
- Event Stream -> internal only
- Webhook -> internal only
- API endpoint -> internal only
- Execution Gateway -> internal only
- Adapter -> internal only
- RunSpec -> internal only

## 19. Architecture Boundary

```text
[LabLex UX]
  Dashboard, Start Evaluation Arena, Active Sessions, Live Cockpit,
  Results, Compare, Reports, Governance

        |
        v

[LabLex Control Plane]
  arena records, participant records, compatibility, readiness,
  session plans, masking, governance lifecycle

        |
        v

[Evidence & Results]
  evidence references, raw evidence records, normalized results,
  comparison metrics, reports, governance records

================ EXTERNAL EXECUTION BOUNDARY ================

[External Systems]
  games, competitions, benchmarks, agent runtimes, model providers,
  tools, official result sources, external platforms
```

LabLex observes, records, normalizes, compares, reports, and governs. External systems execute.

## 20. Non-Goals

This design spec does not authorize:

- runner implementation
- connector implementation
- adapter implementation
- Kaggle implementation
- ARC implementation
- chess implementation
- internal scoring
- internal model calls
- platform automation
- new routes
- backend behavior changes
- frontend implementation in this card

## 21. Acceptance Criteria

The spec is acceptable only if:

- it is generic across arena types
- it keeps users inside LabLex for experience
- it preserves External-First execution
- it does not overfit to Kaggle, ARC, chess, or any platform
- it makes Live Cockpit central
- it treats Registry as supporting infrastructure
- it defines evidence, results, compare, reports, and governance clearly
- it hides internal implementation language from normal users
- it does not authorize implementation of runners, connectors, adapters, platform integrations, internal scoring, or model calls
