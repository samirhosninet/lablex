# EVIDENCE_DISPLAY_PLAN.md — Evidence Import/Display Plan

**H-006: Evidence Import/Display Plan**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This plan enforces the External-First boundary by:

- **TestSprite executes externally** — TestSprite runs against the live URL; LabLex never invokes TestSprite
- **LabLex does not run TestSprite internally** — No TestSprite runner, connector, or backend route in LabLex core
- **LabLex does not own TestSprite credentials** — No API keys, secrets, or authentication tokens stored in LabLex
- **LabLex does not scrape TestSprite** — No automated pulling, crawling, or scraping of TestSprite dashboards
- **LabLex does not submit to TestSprite** — LabLex does not trigger runs, submit payloads, or interact with TestSprite API
- **LabLex records and displays external evidence references only** — Evidence flows one-way: TestSprite → LabLex display
- **LabLex governs, normalizes, compares, reports, and logs** — The control plane manages context state for evidence display; TestSprite produces the evidence

---

## Win Guard

**Does this improve Innovation, Project Quality, Loop Quality readability, submission trust, evidence integrity, and Engagement Bonus story quality?**
YES. This plan directly maps to scoring dimensions:

- **Innovation (20pts):** Evidence integrity, normalized results, comparison/reporting, governance log — all mapped to LabLex contexts
- **Project Quality (40pts):** Clean evidence display demonstrates working live app and complete loop coverage
- **Loop Quality (40pts):** Readable evidence display shows real TestSprite runs, fixes, reruns, and commit traceability
- **Submission trust:** Transparent evidence references (run IDs, commit SHAs, failure bundles) build judge confidence
- **Evidence integrity:** Raw evidence references only — no modification, fabrication, or synthetic generation
- **Engagement Bonus (∞):** Clear evidence story enables compelling Discord/X/long-form write-up with verifiable claims

---

## Boundary Statement

> **LabLex governs the loop; TestSprite verifies the live app.**

---

## Target Score

**Target: 105 measurable points + Engagement Bonus upside**

---

## Evidence Flow

The evidence flows exactly in this order:

1. **TestSprite external run** — TestSprite CLI runs against the live public URL
2. **Raw evidence reference** — LabLex records reference to TestSprite run (run ID, URL, CLI output, failure bundle)
3. **LabLex evidence display** — EvidenceContext displays raw references in the UI
4. **Normalized result** — ResultContext normalizes TestSprite verdict to LabLex schema (status, metrics, issue/fix summary)
5. **Comparison/report linkage** — ComparisonContext links iteration N vs N-1; ReportContext generates summary
6. **Governance log entry** — GovernanceContext records immutable audit event for this iteration

---

## Raw Evidence Reference Model

LabLex stores **references only** — never raw sensitive data.

### Allowed References:

| Reference Type | Description | Example |
|----------------|-------------|---------|
| **TestSprite run URL or run ID** | Platform run identifier | `https://testsprite.com/runs/abc123` or `run_id: abc123` |
| **TestSprite CLI output reference** | CLI stdout/stderr reference | `cli_output: trace.json lines 1-47` |
| **Failure bundle reference** | Failure artifact reference | `failure_bundle: failure_001.json` |
| **Commit reference** | Git commit SHA | `commit: a1b2c3d — "Fix registry selector"` |
| **Rerun result** | Subsequent run reference | `rerun: run_id xyz789 — PASS` |
| **LOOP.md iteration line reference** | LOOP.md entry anchor | `LOOP.md iteration 3` |
| **Screenshot or video reference** | Visual evidence reference | `screenshot: evidence_iteration_3.png` |

### Strictly Prohibited (Do Not Store):

- ❌ No secrets
- ❌ No API keys
- ❌ No credentials
- ❌ No hidden tokens
- ❌ No private user data
- ❌ No raw sensitive payloads
- ❌ No copied private repository content
- ❌ Evidence references may be masked or summarized when needed

---

## Normalized Result Display

The ResultContext displays these fields for each iteration:

| Field | Description | Example |
|-------|-------------|---------|
| **run label** | Human-readable run identifier | `TestSprite UI/UX Loop Run 001` |
| **external checker name** | Always: `TestSprite CLI` | `TestSprite CLI v1.2.3` |
| **live URL tested** | Cloud deployment URL | `https://lablex-demo.vercel.app` |
| **primary UI/UX flow step** | Which step was targeted | `Registry / Selection` |
| **status** | `failed` \| `fixed` \| `passed` \| `rerun-passed` | `rerun-passed` |
| **issue summary** | Root cause from failure bundle | `Selector mismatch: #registry-button → #registry-select` |
| **fix summary** | What was changed | `Updated selector in RegistryPage.tsx:42` |
| **evidence reference** | Links to raw evidence | `trace.json, verdict.json, failure_001.json` |
| **commit reference** | Git commit SHA | `a1b2c3d` |
| **governance event reference** | Governance log anchor | `Governance: iteration-3-config-lock` |

---

## Comparison/Report Linkage

The ComparisonContext and ReportContext provide:

| Comparison Type | Purpose | LabLex Display |
|-----------------|---------|----------------|
| **before vs after** | Show state change from failure to fix | Side-by-side evidence diff |
| **failed vs rerun-passed** | Demonstrate fix effectiveness | Status badge transition: FAIL → PASS |
| **iteration 1 vs iteration 2** | Track progression | Metric deltas (latency, score, coverage) |
| **UI/UX score movement** | Quantify improvement per step | Score delta per flow step |
| **evidence completeness** | Verify all artifacts present | Checklist: trace, verdict, failure bundle, commit |
| **External-First boundary preservation** | Confirm no boundary violations | No TestSprite credentials, no internal runner |

---

## Governance Log Linkage

The GovernanceContext records these immutable events:

| Required Log Event | Trigger | Example Entry |
|--------------------|---------|---------------|
| **Run Configuration locked** | Agent locks ConfigContext | `Config locked: run_id=abc123, model=gpt-4o, dataset=demo` |
| **External checker selected** | TestSprite chosen as checker | `Checker selected: TestSprite CLI` |
| **Live URL submitted to external checker** | URL provided to TestSprite | `URL submitted: https://lablex-demo.vercel.app` |
| **Evidence reference imported/displayed** | Raw evidence linked in UI | `Evidence imported: run_id=abc123, trace.json, verdict.json` |
| **Normalized result recorded** | ResultContext entry created | `Result normalized: status=rerun-passed, commit=a1b2c3d` |
| **Report generated** | ReportContext summary created | `Report: iteration 3 summary generated` |
| **Submission audit completed** | Pre-submission audit passed | `Audit: 105 measurable + Engagement Bonus verified` |

---

## Masking and Safety Rules

All evidence display follows these safety rules:

- **No secrets** — Never display API keys, tokens, or passwords
- **No API keys** — No TestSprite or provider keys in UI or storage
- **No credentials** — No authentication credentials exposed
- **No hidden tokens** — No bearer tokens, session IDs, or auth headers
- **No private user data** — No PII, emails, or personal identifiers
- **No raw sensitive payloads** — No full trace.json/verdict.json payloads with internal IDs
- **No copied private repository content** — No source code, configs, or internal docs
- **Evidence references may be masked or summarized when needed** — e.g., `run_id: abc***` for public display

---

## Forbidden Implementation Claims

This plan and LabLex MUST NOT claim or imply:

- ❌ **LabLex runs TestSprite internally**
- ❌ **LabLex calls TestSprite API**
- ❌ **LabLex scrapes TestSprite**
- ❌ **LabLex stores TestSprite credentials**
- ❌ **LabLex owns TestSprite execution**
- ❌ **LabLex creates TestSprite verdicts**
- ❌ **LabLex fabricates evidence**
- ❌ **LabLex executes benchmark/eval internally**

LabLex is the **control plane** — it governs, records, normalizes, compares, reports, and logs.
TestSprite is the **external checker** — it verifies the live app and produces evidence.

---

## UI/UX Flow Reference

Evidence display is integrated into the 7-step flow:

```
Homepage
  → Registry / Selection
  → Run Configuration Lock
  → Evidence
  → Normalized Results
  → Comparison / Report
  → Governance Log
```

Each step's evidence display:
- **Evidence step** — Raw evidence references (trace, verdict, failure bundles)
- **Normalized Results step** — Normalized verdict with status, issue/fix summary, evidence links
- **Comparison / Report step** — Iteration deltas, score movement, completeness checklist
- **Governance Log step** — Immutable audit trail with event timestamps and references

---

## Post-Real-Run Update Rule

**This plan becomes actionable ONLY after ALL conditions are met:**

- [ ] Public repo exists (GitHub, public)
- [ ] Live URL exists (cloud deployment, not localhost)
- [ ] Real TestSprite run exists (at least one CLI run against live URL)
- [ ] LOOP.md has real agent-written entries (not placeholder, not post-hoc)
- [ ] Commit history supports the loop (commits match LOOP.md entries)

Until these conditions are met, this document remains a **planning reference only** — no implementation, no evidence import, no display code.

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/EVIDENCE_DISPLAY_PLAN.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains Evidence Flow (6 ordered steps)
- [ ] Contains Raw Evidence Reference Model (7 allowed types + prohibitions)
- [ ] Contains Normalized Result Display (10 fields)
- [ ] Contains Comparison/Report Linkage (6 comparison types)
- [ ] Contains Governance Log Linkage (7 required events)
- [ ] Contains Masking and Safety Rules (8 rules)
- [ ] Contains Forbidden Implementation Claims (8 claims)
- [ ] Contains UI/UX Flow Reference (7 steps)
- [ ] Contains Post-Real-Run Update Rule (5 conditions)
- [ ] No src/ modifications
- [ ] No package.json/tsconfig.json/next.config.js changes
- [ ] No .github/ changes
- [ ] No LOOP.md creation
- [ ] No .testsprite/ directory
- [ ] No trace.json/verdict.json/failure artifacts
- [ ] No TestSprite CLI execution
- [ ] No GitHub push
- [ ] No deploy
- [ ] K-007 through K-016 remain blocked