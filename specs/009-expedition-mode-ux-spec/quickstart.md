# Quickstart: Expedition Mode Report UX Validation

## Manual review path

1. Open `/expeditions/mission-map`.
2. Confirm Create Expedition Report links to `/expeditions/report` and does not imply scoring, judging, verification, benchmark execution, platform submission, certification, or official reporting.
3. Confirm Record What Happened remains linked to `/expeditions/recorded-result`.
4. Confirm Capture Evidence remains linked to `/expeditions/evidence-backpack`.
5. Open `/expeditions/report`.
6. Confirm required boundary and disclaimer copy appears.
7. Confirm all report sections appear: Expedition context, Evidence summary, Recorded values, Comparison status, Limitations, Barrier notes, Governance trail, and External-first disclaimer.
8. Confirm report cards use supplied evidence, recorded value, user-attested value, source evidence reference, limitation note, normalization warning, not comparable, and governance event language.
9. Confirm cards do not expose certified report, verified report, official result, platform-confirmed result, official score, verified score, LabLex score, model rating, judge output, scoring formula, scoring engine, model invocation config, platform submission ID, official ranking, winner, or best model.
10. Confirm no file upload/input, ingestion/parsing UI, connector/adapter/runner/platform automation, scoring/judging/model invocation, certification, official verification/ranking, or addictive engagement UI appears.

## Required validation commands

Run from repository root unless noted.

```text
git status --porcelain
git diff --check
python backend/tests/verify_banned_terms.py
python -m pytest backend/tests/test_platform_guardrails.py -v -W error
python -m pytest backend/tests/test_evidence_received_contract.py -v -W error
python -m pytest backend/tests/test_evidence_received_api.py -v -W error
python -m pytest backend/tests/test_normalized_results_contract.py -v -W error
python -m pytest backend/tests/test_evidence_result_governance_events.py -v -W error
```

Run from `frontend/`:

```text
npm test -- --run
npm run build
```

Run from repository root after frontend validation:

```text
python -m pytest backend/tests -v -W error
```

## Required targeted searches

```text
rg -n "Certified report|Verified report|Official result|Platform-confirmed result|Winner|Best model|Benchmark completed by LabLex|Official score|Verified score|LabLex score|Model rating|Judged result|Platform verified|Submission confirmed|Model judged|Judge output|scoring failed|judging failed|verification failed|platform sync failed|benchmark failed|submission failed|certification failed|XP|points|streak|badge|leaderboard|loot box|gambling|verified|certified|official|synced|ingested|parsed|submitted|passed|failed|won|ranked|scored" frontend/src backend/src backend/tests
rg -n "tenant_id|local_path|object_uri|storage_uri|api_token|credential|webhook_url|endpoint_url|connector_id|adapter_id|runner_id|platform_submission_id|official_score|official_ranking|winner|judge_prompt|scoring_formula|scoring_engine|model_invocation_config" frontend/src
```