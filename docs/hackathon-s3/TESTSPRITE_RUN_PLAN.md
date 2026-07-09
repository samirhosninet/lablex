# TESTSPRITE_RUN_PLAN.md — Real TestSprite CLI Run Plan

**H-005-P: Real TestSprite CLI Run Plan**
**Workspace:** Original LabLex project workspace
**Scope:** Docs/planning only — Prime-only work. No Builder dispatch. No src/ modifications.

---

## Identity Guard

**Does this preserve LabLex as an External-First AI Evaluation & Reliability Control Plane?**
YES. This plan enforces the External-First boundary by:

- **TestSprite acts as an external user/checker** — TestSprite verifies the deployed LabLex live app exactly as an external browser user would
- **TestSprite verifies the deployed LabLex live app** — It tests the public URL; LabLex core never receives TestSprite credentials or invokes TestSprite
- **LabLex does not invoke TestSprite internally** — No TestSprite runner, connector, backend route, or credential flow exists in LabLex core
- **LabLex does not execute evaluations internally** — LabLex is the control plane that governs, records, normalizes, compares, reports, and logs; TestSprite produces the evidence
- **LabLex governs, records, normalizes, compares, reports, and logs** — The loop is: LabLex agent writes → TestSprite (external) verifies → LabLex agent fixes → TestSprite reruns

---

## Win Guard

**Does this plan improve Project Quality, Loop Quality, Innovation, optional CI/CD +5, and Engagement Bonus upside?**
YES. This plan directly maps to all scoring dimensions:

- **Project Quality (40pts):** Tests the complete 7-step UI/UX flow; defines visible text, expected state changes, and failure modes for each step
- **Loop Quality (40pts):** Defines the Write → Verify → Fix → Verify Again protocol with root-cause fixes, commit references, and rerun results
- **Innovation (20pts):** Tests the External-First boundary, Run Configuration Lock, Evidence/Results/Comparison/Governance story — all mapped to LabLex contexts
- **CI/CD +5 (optional):** Plan is structured for future GitHub Actions wiring (TestSprite CLI on push/PR)
- **Engagement Bonus (∞):** Clear loop protocol and failure categories enable compelling Discord/X/long-form write-up

---

## Boundary Statement

> **LabLex governs the loop; TestSprite verifies the live app.**

---

## Target Score

**Target: 105 measurable points + Engagement Bonus upside**

---

## TestSprite User Model

**TestSprite will test LabLex as an external browser user interacting with the deployed UI.**

It should NOT need:

- ❌ login
- ❌ secrets
- ❌ provider credentials
- ❌ Kaggle credentials
- ❌ TestSprite credentials inside LabLex
- ❌ API tokens inside LabLex
- ❌ internal evaluation execution

TestSprite interacts with the live URL as an anonymous external user. All verification happens through browser actions against the public deployment.

---

## Demo Data Strategy

TestSprite should rely on **visible demo data and browser actions** only.

### Allowed User Actions:

- open live URL
- read visible boundary copy ("LabLex governs the loop; TestSprite verifies the live app.")
- click navigation or cards
- select registry/demo items
- verify selected state
- open or inspect Run Configuration Lock
- inspect Evidence
- inspect Normalized Results
- inspect Comparison / Report
- inspect Governance Log
- verify responsive/mobile usability if available

### Avoid:

- Complex form entry unless necessary
- Authentication flows
- File uploads
- External API interactions

### If Simple Text Input Is Needed, Use Only Safe Demo Values:

| Field | Demo Value |
|-------|------------|
| Run label | `TestSprite UI/UX Loop Run 001` |
| Evidence note | `External checker verified the live LabLex UI flow.` |

---

## Primary UI/UX Flow to Test

```
Homepage
  → Registry / Selection
  → Run Configuration Lock
  → Evidence
  → Normalized Results
  → Comparison / Report
  → Governance Log
```

---

## Expected Checks Per Step

### 1. Homepage
| Check | Detail |
|-------|--------|
| **Visible text** | "LabLex: AI Evaluation & Reliability Control Plane", "LabLex governs the loop; TestSprite verifies the live app." |
| **User action** | Load page, verify title, verify boundary statement visible |
| **Expected state** | Page loads without error; boundary statement present in hero/footer |
| **Possible failure** | Page crash, white screen, missing boundary text, broken layout |
| **Valid fix type** | Fix component rendering, add missing boundary copy, fix CSS/layout |

### 2. Registry / Selection
| Check | Detail |
|-------|--------|
| **Visible text** | Registry items (cards/list), "Select" or "Choose" affordances |
| **User action** | Click a registry item, verify selection state updates |
| **Expected state** | Selected item highlighted; selection persists on navigation |
| **Possible failure** | No registry items visible, click does nothing, selection not indicated |
| **Valid fix type** | Fix data binding, add selection state, fix click handler |

### 3. Run Configuration Lock
| Check | Detail |
|-------|--------|
| **Visible text** | Configuration fields (model, dataset, parameters), "Lock" or "Run" button |
| **User action** | Verify config is immutable after lock; attempt to change locked config |
| **Expected state** | Config displayed read-only after lock; lock action produces immutable run ID |
| **Possible failure** | Config editable after lock, no visual lock indicator, run ID not generated |
| **Valid fix type** | Add read-only state on lock, generate run ID, add visual lock badge |

### 4. Evidence
| Check | Detail |
|-------|--------|
| **Visible text** | "Evidence" section, trace.json/verdict.json references, timestamps |
| **User action** | Navigate to Evidence; verify raw TestSprite artifacts are linked/displayed |
| **Expected state** | Evidence list shows iteration entries with trace/verdict/failure links |
| **Possible failure** | No evidence section, empty list, broken links to artifacts |
| **Valid fix type** | Add EvidenceContext provider, fix evidence fetch/display, add artifact links |

### 5. Normalized Results
| Check | Detail |
|-------|--------|
| **Visible text** | Pass/Fail badges, metrics (latency, score), normalized verdict summary |
| **User action** | Inspect normalized result for each iteration |
| **Expected state** | Each iteration shows normalized TestSprite verdict with key metrics |
| **Possible failure** | No results section, raw verdict not normalized, missing metrics |
| **Valid fix type** | Add ResultContext normalization, map verdict fields to UI, add metric cards |

### 6. Comparison / Report
| Check | Detail |
|-------|--------|
| **Visible text** | Iteration-over-iteration comparison, improvement/regression indicators |
| **User action** | Compare iteration N vs N-1; verify report generation |
| **Expected state** | Comparison table shows metric deltas; report summarizes loop progress |
| **Possible failure** | No comparison view, deltas incorrect, report generation fails |
| **Valid fix type** | Add ComparisonContext diff logic, fix delta calculation, add report template |

### 7. Governance Log
| Check | Detail |
|-------|--------|
| **Visible text** | Immutable audit trail entries: timestamp, action, decision, evidence ref |
| **User action** | Scroll governance log; verify chronological order and immutability |
| **Expected state** | Log shows all loop decisions with timestamps and evidence references |
| **Possible failure** | No governance log, entries missing, order incorrect, not immutable |
| **Valid fix type** | Add GovernanceContext append-only log, fix timestamp ordering, add evidence refs |

---

## Expected Failure Categories

| Category | Description | Root Cause Example |
|----------|-------------|-------------------|
| **page crash** | White screen, unhandled exception, blank page | Missing error boundary, null reference in component |
| **white screen** | Page loads but no content renders | CSS/layout issue, missing data, hydration mismatch |
| **broken navigation** | Links/buttons don't route, 404 on internal routes | Broken router config, missing page components |
| **unclear start** | User doesn't know what to do first | Missing call-to-action, no onboarding text |
| **missing selected state** | Selection made but no visual feedback | Missing selected CSS class, state not propagated |
| **confusing Run Configuration lock** | Lock action unclear or config still editable | No visual lock indicator, missing read-only enforcement |
| **disconnected Evidence/Results/Report/Governance story** | Sections don't link to each other | Missing context connections, broken cross-references |
| **unsupported or misleading External-First claim** | UI claims LabLex runs TestSprite | Incorrect copy, misleading button labels |
| **responsive/mobile layout issue** | Layout breaks on mobile viewport | Missing responsive CSS, fixed-width containers |
| **inaccessible or unusable control** | Buttons/inputs not keyboard accessible | Missing ARIA labels, focus management, color contrast |

---

## Fix/Rerun Protocol

**Write → Verify → Fix → Verify Again**

Each fix must:

- [ ] **Address root cause** — Fix the underlying issue, not symptoms
- [ ] **Preserve External-First boundary** — No TestSprite credentials, no internal evaluation execution, no LabLex TestSprite runner
- [ ] **Be committed** — Git commit with message matching LOOP.md "what was fixed"
- [ ] **Be rerun by TestSprite** — TestSprite CLI reruns against the same live URL
- [ ] **Be recorded in LOOP.md during the real loop** — Agent writes entry with all 12 schema fields (per H-004 protocol)

---

## Stop Condition

Target the FIRST of:

1. **3 clean passes if feasible** — Three consecutive iterations with PASS verdicts on the full 7-step UI/UX flow
2. **No safe high-impact UI/UX improvement remains** — All flow steps pass; remaining issues are low-risk or require architecture changes
3. **Submission deadline requires final audit** — July 7, 2026 at 4:59 PM PDT hard deadline

---

## Forbidden During This Planning Card

- ❌ No TestSprite CLI execution
- ❌ No fake TestSprite run
- ❌ No fake failure
- ❌ No fake pass
- ❌ No fake live URL
- ❌ No fake LOOP.md
- ❌ No .testsprite artifacts
- ❌ No trace.json
- ❌ No verdict.json
- ❌ No failure bundle
- ❌ No TestSprite runner in LabLex core
- ❌ No internal checker
- ❌ No internal eval engine
- ❌ No external credentials inside LabLex

---

## Validation Checklist

- [ ] File exists: docs/hackathon-s3/TESTSPRITE_RUN_PLAN.md
- [ ] Contains Identity Guard section
- [ ] Contains Win Guard section
- [ ] Contains "LabLex governs the loop; TestSprite verifies the live app."
- [ ] Contains "105 measurable points + Engagement Bonus upside"
- [ ] Contains "TestSprite will test LabLex as an external browser user"
- [ ] Contains "Run label: TestSprite UI/UX Loop Run 001" and "Evidence note: External checker verified the live LabLex UI flow."
- [ ] Contains all 7 Primary UI/UX flow steps
- [ ] Contains Expected Checks Per Step for all 7 steps
- [ ] Contains Expected Failure Categories (10 categories)
- [ ] Contains Fix/Rerun Protocol (Write → Verify → Fix → Verify Again)
- [ ] Contains Stop Condition (3 conditions)
- [ ] Contains Forbidden list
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