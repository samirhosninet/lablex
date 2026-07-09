# LOOP.md Protocol — Agent-Written During Real Loop

**Purpose:** Define the protocol for creating `LOOP.md` during a real TestSprite Hackathon S3 loop execution.

---

## CRITICAL RULES

1. **LOOP.md must be agent-written DURING the real loop.**
2. **NO final LOOP.md may be created in H-001.** — H-001 produces only this protocol/template.
3. **NO fake trace/verdict/failure/timestamp evidence is allowed.** — All evidence must be produced by real TestSprite CLI runs against a live cloud deployment.

---

## When LOOP.md May Be Created

`LOOP.md` may ONLY be created when ALL of these conditions are met:

- [ ] A live public URL exists (cloud deployment, not localhost)
- [ ] TestSprite CLI is installed and authenticated
- [ ] A public GitHub repo exists for the project
- [ ] The agent is actively iterating: write code → TestSprite verifies → fix → rerun
- [ ] Each iteration produces real TestSprite artifacts (trace.json, verdict.json, failure bundles, timestamps)
- [ ] The agent is writing LOOP.md entries **concurrently** with loop iterations

---

## LOOP.md Required Structure

```markdown
# Loop Log — [Project Name]

## Iteration 1 — [Timestamp]
- **Agent Action:** [What code was written/changed]
- **TestSprite Run:** [CLI command used]
- **Result:** [Pass/Fail + key metrics]
- **Evidence:** trace.json, verdict.json (links/paths)
- **Fix Applied:** [Root cause and fix description]

## Iteration 2 — [Timestamp]
...

## Iteration N — [Timestamp]
...
```

Each iteration MUST include:
- Exact timestamp (ISO 8601)
- Agent action description
- TestSprite CLI command executed
- Pass/Fail result
- Paths to real TestSprite artifacts (trace.json, verdict.json, failure bundles)
- Root cause analysis and fix applied

---

## Forbidden Content in LOOP.md

- ❌ Hand-written final LOOP.md (not written during loop)
- ❌ Fake timestamps (must be real iteration timestamps)
- ❌ Synthetic trace.json / verdict.json / failure bundles
- ❌ Fabricated TestSprite CLI output
- ❌ Post-hoc reconstruction of loop history
- ❌ Any content not produced during a real TestSprite CLI run

---

## Evidence Integrity

All TestSprite artifacts referenced in LOOP.md MUST:
- Be produced by TestSprite CLI during a real cloud run
- Have verifiable timestamps matching LOOP.md entries
- Be stored in the repo or accessible via documented paths
- Match the TestSprite CLI output for that iteration

---

## H-001 Boundary

**This protocol (LOOP_PROTOCOL.md) is the ONLY loop-related artifact created in H-001.**

No final `LOOP.md` is created in H-001.
No `trace.json`, `verdict.json`, `failure_bundle.json`, or timestamp files are created in H-001.
No `.testsprite/` directory is created in H-001.

The real `LOOP.md` is created **only** during a future authorized real loop execution phase, following this protocol.