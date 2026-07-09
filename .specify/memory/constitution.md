# LabLex Constitution

## Product Identity Statement

LabLex is a generic Live AI Evaluation Cockpit and External-First Reliability Control Plane.

LabLex gives users a ready interface to watch, understand, compare, and govern AI evaluations across games, competitions, benchmarks, agents, and models with full events, data, evidence, results, comparisons, and reports - without LabLex becoming the internal execution engine.

بالعربي: LabLex يعطي المستخدم واجهة جاهزة يشاهد منها التقييم بالكامل: المسابقة، الوكلاء، الموديلات، الأحداث، البيانات، الأدلة، النتائج، المقارنات، والتقارير، مع بقاء التنفيذ خارج LabLex.

## Core Principles

### I. External-First Control Plane
LabLex is an external-first AI evaluation and reliability control-plane dashboard. It coordinates, governs, records, normalizes, compares, reports, and audits external evaluation workflows. LabLex must not become an internal eval engine, benchmark runner, scorer, LLM judge, model provider, agent runtime, Kaggle implementation, external platform automation layer, or external leaderboard scraper.

Every feature must fit this product flow:

```text
Registry -> User Selection -> Compatibility Validation -> Run Configuration -> Evidence Import -> Raw Evidence Storage -> Normalized Results -> Comparison -> Reports -> Governance Log
```

Features outside this flow require a constitution amendment before implementation.

### II. Owned Surfaces
LabLex owns registry metadata, compatibility rules, run configuration snapshots, evidence import contracts, raw evidence references, normalized result records, comparison views, reports, governance log records, security boundaries, masking rules, and user-facing terminology.

Owned surfaces must be schema-backed, tenant-scoped, auditable, and testable. Run configuration snapshots and imported evidence records are governance artifacts; they must be reproducible enough to explain what was selected, what evidence was imported, what was normalized, and what was reported.

### III. Explicit Non-Ownership
LabLex does not own external benchmark execution, model inference execution, agent runtime execution, Kaggle submissions, Inspect AI internals, Promptfoo internals, LangSmith internals, DeepEval internals, OpenAI Evals internals, external leaderboard scraping, external credentials, direct platform automation, or provider-side state.

LabLex may store metadata and evidence references about external systems, but it must not add external credentials, submissions, scraping, connectors, adapters, migrations, frontend routes, backend routes, or automation flows for a platform unless a feature specification explicitly authorizes that scope and the constitution permits it.

### IV. Compatibility Before Run Configuration
Compatibility must be explicit and validated before a run configuration can be locked or used. Compatibility must not be inferred from names, UI labels, or convenience defaults. Required fields are derived from selected registry records, selected evaluation mode, and declared compatibility contracts.

No Agent, Model, Benchmark, EvalEngine, Tool, Provider, connector, or adapter is globally required. Required components are contextual and must be justified by the selected workflow.

### V. Evidence, Masking, and Terminology
User-facing UI, API responses, reports, and governance logs must not leak raw internal paths, object-storage URIs, filesystem paths, infrastructure identifiers, raw actor identifiers, raw resource identifiers, or implementation-only terminology.

Approved user-facing concepts include Model, Challenge, Run, Evidence, Score, Result, Compare, Report, Audit, Source, System, Evidence Reference, and Source Reference. Internal implementation terms may remain in code and tests where necessary, but user-facing text must follow the approved vocabulary and pass the banned terminology verification.

### VI. Test Evidence Is Required
Release readiness requires deterministic evidence from project-approved commands. A feature or remediation is not complete until relevant backend tests, frontend build checks, terminology checks, and Spec Kit consistency checks pass or a remaining risk is explicitly documented.

Do not skip failing tests to create a green result unless there is a documented reason, owner, and follow-up risk record.

## Remediation and Change Constraints

Remediation work must stay within the risk being closed. It must not add product features, new external connectors, new adapters, new frontend routes, new backend routes, database migrations, broad refactors, cosmetic redesigns, Kaggle implementation, or external platform automation unless explicitly authorized by a current feature specification.

Changes to local agent skills under `.agents/` are not part of product remediation unless explicitly requested.

## Governance

This constitution supersedes ad hoc implementation preferences when there is conflict. Every specification, plan, task list, implementation, review, and release-readiness check must verify compliance with the external-first control-plane boundary.

Constitution amendments require:

1. a written rationale;
2. affected architecture surfaces;
3. migration or remediation impact;
4. explicit user approval;
5. updated verification commands.

## Amendment Record

### 2026-06-26 - Product Identity Statement

Rationale: preserve LabLex as a generic live evaluation cockpit and external-first reliability control plane, so users stay inside LabLex to choose arenas, choose agents/models, watch or manage sessions, view events/data/evidence, compare results, generate reports, and review governance while execution remains external.

Affected architecture surfaces: product identity, external-first architecture, generic cockpit UX, user-created arena/component records, reporting, comparison, evidence, and governance language.

Migration or remediation impact: documentation-only governance clarification. No code, backend, frontend, connector, adapter, route, migration, runner, scorer, model provider, agent runtime, game engine, Kaggle implementation, ARC implementation, chess-specific product root, or external platform automation is authorized by this amendment.

Approval: explicitly requested by the user in CARD: LABLEX-CONSTITUTION-PRODUCT-IDENTITY-01.

Verification commands: `git diff -- .specify/memory/constitution.md` and `git status --porcelain`.

**Version**: 1.0.0 | **Ratified**: 2026-06-26 | **Last Amended**: 2026-06-26
