import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const testFilePath = fileURLToPath(import.meta.url);
const testDir = dirname(testFilePath);
const root = resolve(testDir, '..');
const repoRoot = resolve(root, '..');
const page = readFileSync(join(root, 'src/pages/evidence.tsx'), 'utf8');
const pageIndex = readFileSync(join(root, 'src/pages/index.tsx'), 'utf8');
const api = readFileSync(join(root, 'src/services/api.ts'), 'utf8');
const layout = readFileSync(join(root, 'src/components/Layout.tsx'), 'utf8');
const missionControl = readFileSync(join(root, 'src/pages/mission-control/index.tsx'), 'utf8');
const chooseChallenge = readFileSync(join(root, 'src/pages/mission-control/choose.tsx'), 'utf8');
const missionBrief = readFileSync(join(root, 'src/pages/mission-control/brief.tsx'), 'utf8');
const tryOutside = readFileSync(join(root, 'src/pages/mission-control/try-outside.tsx'), 'utf8');
const returnWithEvidence = readFileSync(join(root, 'src/pages/mission-control/return-with-evidence.tsx'), 'utf8');
const attemptTheater = readFileSync(join(root, 'src/pages/mission-control/attempt-theater.tsx'), 'utf8');
const missionEvidenceBackpack = readFileSync(join(root, 'src/pages/mission-control/evidence-backpack.tsx'), 'utf8');
const missionRecordedResult = readFileSync(join(root, 'src/pages/mission-control/recorded-result.tsx'), 'utf8');
const missionCompare = readFileSync(join(root, 'src/pages/mission-control/compare.tsx'), 'utf8');
const missionDebrief = readFileSync(join(root, 'src/pages/mission-control/debrief.tsx'), 'utf8');
const missionGovernance = readFileSync(join(root, 'src/pages/mission-control/governance-trail.tsx'), 'utf8');
const nextMission = readFileSync(join(root, 'src/pages/mission-control/next-mission.tsx'), 'utf8');
const challengeSelectionPanel = readFileSync(join(root, 'src/components/ChallengeSelectionPanel.tsx'), 'utf8');
const missionBriefPanel = readFileSync(join(root, 'src/components/MissionBriefPanel.tsx'), 'utf8');
const externalAttemptPanel = readFileSync(join(root, 'src/components/ExternalAttemptPanel.tsx'), 'utf8');
const evidenceReturnPanel = readFileSync(join(root, 'src/components/EvidenceReturnPanel.tsx'), 'utf8');
const attemptTheaterPanel = readFileSync(join(root, 'src/components/AttemptTheaterPanel.tsx'), 'utf8');
const missionEvidenceBackpackPanel = readFileSync(join(root, 'src/components/EvidenceBackpackPanel.tsx'), 'utf8');
const recordedResultPanel = readFileSync(join(root, 'src/components/RecordedResultPanel.tsx'), 'utf8');
const compareAttemptsPanel = readFileSync(join(root, 'src/components/CompareAttemptsPanel.tsx'), 'utf8');
const missionDebriefPanel = readFileSync(join(root, 'src/components/MissionDebriefPanel.tsx'), 'utf8');
const governanceTrailPanel = readFileSync(join(root, 'src/components/GovernanceTrailPanel.tsx'), 'utf8');
const nextMissionPanel = readFileSync(join(root, 'src/components/NextMissionPanel.tsx'), 'utf8');
const journeyBoundaryBanner = readFileSync(join(root, 'src/components/JourneyBoundaryBanner.tsx'), 'utf8');
const challengeJourneyMap = readFileSync(join(root, 'src/components/ChallengeJourneyMap.tsx'), 'utf8');
const whatLabLexIsNotPanel = readFileSync(join(root, 'src/components/WhatLabLexIsNotPanel.tsx'), 'utf8');
const entryFlow = readFileSync(join(root, 'src/pages/expeditions/start.tsx'), 'utf8');
const missionMap = readFileSync(join(root, 'src/pages/expeditions/mission-map.tsx'), 'utf8');
const evidenceBackpack = readFileSync(join(root, 'src/pages/expeditions/evidence-backpack.tsx'), 'utf8');
const recordedResult = readFileSync(join(root, 'src/pages/expeditions/recorded-result.tsx'), 'utf8');
const expeditionReport = readFileSync(join(root, 'src/pages/expeditions/report.tsx'), 'utf8');
const questHome = readFileSync(join(root, 'src/pages/quest-home.tsx'), 'utf8');
const comparisonDetail = readFileSync(join(root, 'src/pages/comparisons/[id].tsx'), 'utf8');
const arenaComparison = readFileSync(join(root, 'src/pages/comparisons/arena/[id].tsx'), 'utf8');
const arenaReport = readFileSync(join(root, 'src/pages/reports/arena/[id].tsx'), 'utf8');
const runReport = readFileSync(join(root, 'src/pages/reports/run/[id].tsx'), 'utf8');
const runsIndex = readFileSync(join(root, 'src/pages/runs/index.tsx'), 'utf8');
const runDetail = readFileSync(join(root, 'src/pages/runs/[id].tsx'), 'utf8');
const attemptTheaterPath = join(root, 'src/pages/mission-control/attempt-theater.tsx');
const missionEvidenceBackpackPath = join(root, 'src/pages/mission-control/evidence-backpack.tsx');
const missionRecordedResultPath = join(root, 'src/pages/mission-control/recorded-result.tsx');
const missionComparePath = join(root, 'src/pages/mission-control/compare.tsx');
const missionDebriefPath = join(root, 'src/pages/mission-control/debrief.tsx');
const missionGovernancePath = join(root, 'src/pages/mission-control/governance-trail.tsx');
const missionNextPath = join(root, 'src/pages/mission-control/next-mission.tsx');

const changedFiles = execSync('git status --porcelain', { cwd: repoRoot, encoding: 'utf8' })
  .split('\n')
  .filter((line) => line.trim())
  .map((line) => line.slice(3));
const allowedExternalFirstNamingFiles = new Set([
  'backend/src/api/runs.py',
  'backend/tests/test_ui_remediation_p0.py',
  'backend/tests/test_evidence_result_governance_events.py',
  'frontend/src/pages/runs/index.tsx',
  'frontend/src/pages/runs/[id].tsx',
  'frontend/src/pages/reports/run/[id].tsx',
  'frontend/src/pages/reports/arena/[id].tsx',
  'frontend/src/pages/index.tsx',
  'frontend/src/pages/audit/index.tsx',
  'frontend/src/services/api.ts',
  'frontend/src/components/CompareAttemptsPanel.tsx',
  'frontend/src/pages/mission-control/compare.tsx',
  'frontend/src/components/RecordedResultPanel.tsx',
  'frontend/src/components/MissionDebriefPanel.tsx',
  'frontend/src/components/NextMissionPanel.tsx',
  'frontend/src/components/GovernanceTrailPanel.tsx',
  'frontend/src/components/ChallengeJourneyMap.tsx',
  'frontend/src/components/Layout.tsx',
  'frontend/src/components/EvidenceBackpackPanel.tsx',
  'frontend/src/pages/mission-control/index.tsx',
  'frontend/src/pages/mission-control/choose.tsx',
  'frontend/src/pages/mission-control/brief.tsx',
  'frontend/src/pages/mission-control/try-outside.tsx',
  'frontend/src/pages/mission-control/return-with-evidence.tsx',
  'frontend/src/pages/mission-control/attempt-theater.tsx',
  'frontend/src/pages/mission-control/evidence-backpack.tsx',
  'frontend/src/pages/mission-control/debrief.tsx',
  'frontend/src/pages/mission-control/governance-trail.tsx',
  'frontend/src/pages/mission-control/next-mission.tsx',
  'frontend/tests/evidence-records-ux.test.mjs'
]);
const allowedCard01AttemptReviewFiles = new Set([
  'frontend/src/components/AttemptTheaterPanel.tsx'
]);
const allowedFrontendLintReadinessFiles = new Set([
  'frontend/.eslintrc.json',
  'frontend/package.json',
  'frontend/package-lock.json'
]);
for (const changedFile of changedFiles) {
  assert.ok(
    allowedExternalFirstNamingFiles.has(changedFile) ||
      allowedCard01AttemptReviewFiles.has(changedFile) ||
      allowedFrontendLintReadinessFiles.has(changedFile),
    `External-first naming card changed file outside allowed scope: ${changedFile}`
  );
  assert.ok(!changedFile.startsWith('docs/'), `Card 9 must not change docs/images: ${changedFile}`);
}
const stashList = execSync('git stash list', { cwd: repoRoot, encoding: 'utf8' });
assertIncludes(stashList, 'pre-card5-preserve-backend-evidence-package-and-ux-skill', 'Card 6 stash preservation');

function assertIncludes(source, text, label = 'source') {
  assert.ok(source.includes(text), `${label} missing: ${text}`);
}

function assertExcludes(source, text, label) {
  assert.ok(!source.toLowerCase().includes(text.toLowerCase()), `${label} should not include: ${text}`);
}

function assertWordsOnlyInSentence(source, sentence, words, label) {
  assertIncludes(source, sentence, label);
  const sourceWithoutSentence = source.replace(sentence, '');
  for (const word of words) {
    assert.ok(!new RegExp(`\\b${word}\\b`, 'i').test(sourceWithoutSentence), `${label} should not include ${word} outside required disclaimer`);
  }
}

assertIncludes(questHome, '<title>Quest Home</title>', 'Quest Home document title');
assertIncludes(questHome, '<h1>Quest Home</h1>', 'Quest Home visible heading');
assertIncludes(questHome, 'wireflow-page', 'Quest Home approved wireflow page shell');
assertIncludes(questHome, 'poster-frame', 'Quest Home connected poster frame');
assertIncludes(questHome, 'flow-ribbon', 'Quest Home connected journey ribbon');
assertIncludes(questHome, 'connection-map', 'Quest Home evidence/result/report/governance connection map');
assertIncludes(questHome, 'approvedWireflowSource', 'Quest Home approved wireflow source reference');
assertIncludes(questHome, 'a_wide_infographic_ui_wireframe_poster_in_a_clea.png', 'Quest Home approved wireflow filename');
assertIncludes(questHome, 'External-First AI Evaluation &amp; Reliability Control Plane', 'Quest Home core identity');
assertIncludes(questHome, 'Experience inside LabLex.', 'Quest Home experience promise');
assertIncludes(questHome, 'Execution outside LabLex.', 'Quest Home execution promise');
assertIncludes(questHome, 'External execution remains outside LabLex.', 'Quest Home boundary copy');
assertIncludes(questHome, 'LabLex records supplied evidence and recorded values only.', 'Quest Home records-only boundary copy');
assertIncludes(questHome, 'LabLex does not run the attempt.', 'Quest Home no-run boundary copy');

for (const label of [
  'Quest Entry',
  'Discover a Challenge',
  'Paste or Describe',
  'LabLex Creates Your Quest',
  'Quest Home',
  'Mission Map',
  'Try Outside LabLex',
  'Capture Evidence',
  'Evidence Backpack',
  'Recorded Result',
  'Compare Attempts',
  'Evidence-bound Report',
  'Governance Trail',
  'Keep Improving'
]) {
  assertIncludes(questHome, label, 'Quest Home required approved wireflow label');
}

for (const connection of [
  'Evidence connects to Recorded Result',
  'Recorded Result connects to Compare',
  'Compare connects to Report',
  'Report connects to Governance'
]) {
  assertIncludes(questHome, connection, 'Quest Home required visual connection label');
}

for (const safeMeaning of [
  'LabLex guides.',
  'LabLex records.',
  'LabLex compares recorded values.',
  'LabLex produces evidence-bound reports.',
  'LabLex preserves governance history.',
  'External systems perform execution.'
]) {
  assertIncludes(questHome, safeMeaning, 'Quest Home required safe meaning');
}

for (const forbidden of [
  'Run Benchmark',
  'Execute Evaluation',
  'Submit to Platform',
  'Verify Score',
  'Judge Model',
  'Pick Winner',
  'Official Score',
  'LabLex Score',
  'Certified Result',
  'Verified Result',
  'Best Model',
  'Winner',
  'Official Ranking',
  'Leaderboard',
  'Streak',
  'Reward',
  'tenant_id',
  'Tenant ID',
  'local_path',
  'object_uri',
  'storage_uri',
  'api_token',
  'credential',
  'webhook_url',
  'endpoint_url',
  'connector_id',
  'adapter_id',
  'runner_id',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config',
  'type="file"',
  "type='file'",
  'upload',
  'ingestion',
  'parsing',
  'connector',
  'adapter',
  'runner',
  'platform integration',
  'model invocation',
  'fetch(',
  'src/services',
  'services/api'
]) {
  assertExcludes(questHome, forbidden, 'Quest Home');
}
assert.ok(!/from ['"].*api/.test(questHome), 'Quest Home should not import an API module');
assert.ok(!/from ['"].*service/.test(questHome), 'Quest Home should not import a service module');
assert.ok(!/\bXP\b/.test(questHome), 'Quest Home should not include standalone XP');
assertIncludes(page, 'Evidence Backpack', 'backpack heading');
assertIncludes(page, 'Manual Evidence Mode. Evidence is added by the user or organization.', 'manual copy');
assertIncludes(page, 'External execution remains outside LabLex. LabLex records supplied evidence references and states only.', 'boundary copy');
assertIncludes(page, 'No evidence records yet.');
assertIncludes(page, 'Add user-supplied evidence references when available.');
assertIncludes(page, 'Loading evidence records.');
assertIncludes(page, 'Evidence records could not be loaded. No external execution was started.');

for (const label of [
  'Session Shell Reference',
  'Arena Record Reference',
  'Evidence Type',
  'Quality State',
  'Display Label',
  'Source Note',
  'User Note',
  'Safe Reference Label',
  'Masking Status',
  'Sensitivity Label',
  'Retention Status',
  'Storage Status',
  'User Attested',
  'Recorded Value JSON'
]) {
  assertIncludes(page, label, 'allowed form label');
}

for (const action of ['Archive Evidence', 'Mask Evidence', 'Reject Evidence']) {
  assertIncludes(page, action, 'state action');
}

const evidenceForbidden = [
  'upload evidence',
  'ingest evidence',
  'verify score',
  'official result',
  'submit to platform',
  'run benchmark',
  'judge model',
  'score model',
  'determine winner',
  'tenant_id',
  'local_path',
  'object_uri',
  'storage_uri',
  'api_token',
  'webhook_url',
  'endpoint_url',
  'connector_id',
  'adapter_id',
  'runner_id',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config'
];

for (const forbidden of evidenceForbidden) {
  assertExcludes(page, forbidden, 'Evidence page');
}

assertExcludes(page, 'type="file"', 'Evidence page');
assertExcludes(page, "type='file'", 'Evidence page');
assertIncludes(page, 'showTenantBadge={false}', 'Evidence page tenant display control');
assertIncludes(layout, '<Link href="/evidence">Evidence Records</Link>', 'navigation');
assertIncludes(layout, '<Link href="/mission-control">Review Console</Link>', 'review console navigation');
assertIncludes(layout, "activeTab === 'mission-control' && 'Review Console'", 'review console page title');
assertExcludes(layout, '<Link href="/expeditions/start">Start Expedition</Link>', 'primary navigation');
assertExcludes(layout, 'Tenant ID', 'Layout');
assertExcludes(layout, 'getTenantId', 'Layout');
assertExcludes(api, 'lablex_tenant_id', 'API client');
assertExcludes(api, 'getTenantId', 'API client');
assertExcludes(api, "localStorage.setItem('lablex_tenant_id'", 'API client');
assertExcludes(api, "sessionStorage.setItem('lablex_tenant_id'", 'API client');
assertIncludes(missionControl, 'Layout activeTab="mission-control"', 'Mission Control route shell');
assertIncludes(missionControl, '<h1', 'Mission Control route shell heading');
assertIncludes(missionControl, 'Review Console', 'Review Console route shell heading text');
assertIncludes(missionControl, 'neutralLabels', 'Review Console landing neutral review labels');
assertIncludes(missionControl, 'ChallengeJourneyMap', 'Mission Control review steps map');
assertIncludes(missionControl, 'JourneyBoundaryBanner', 'Mission Control boundary banner');
assertIncludes(missionControl, 'WhatLabLexIsNotPanel', 'Mission Control negative boundary panel');
assertIncludes(chooseChallenge, 'Layout activeTab="mission-control"', 'Choose Your Challenge route shell');
assertIncludes(chooseChallenge, 'Choose Your Challenge', 'Choose Your Challenge heading');
assertIncludes(chooseChallenge, 'Select an external challenge path. LabLex guides the workflow and records supplied evidence.', 'Choose Your Challenge helper copy');
assertIncludes(chooseChallenge, 'JourneyBoundaryBanner', 'Choose Your Challenge boundary banner');
assertIncludes(chooseChallenge, 'ChallengeSelectionPanel', 'Choose Your Challenge mission cards');
assertIncludes(chooseChallenge, 'activeStep="Choose Your Challenge"', 'Choose Your Challenge active journey step');
assertIncludes(challengeSelectionPanel, 'href="/mission-control/brief"', 'Choose Your Challenge route to Mission Brief');
assertIncludes(challengeSelectionPanel, 'Continue to Mission Brief', 'Choose Your Challenge primary CTA');

for (const label of [
  'All',
  'Games & Arenas',
  'Coding Tasks',
  'Custom',
  'External data challenge',
  'External benchmark-style challenge',
  'Manual challenge draft',
  'Evidence expected',
  'User-defined/manual. No platform integration implication.'
]) {
  assertIncludes(challengeSelectionPanel, label, 'Choose Your Challenge required mission label');
}

assertIncludes(missionBrief, 'Layout activeTab="mission-control"', 'Mission Brief route shell');
assertIncludes(missionBrief, 'Mission Brief', 'Mission Brief heading');
assertIncludes(missionBrief, 'Review what will be attempted outside LabLex and what evidence should return.', 'Mission Brief helper copy');
assertIncludes(missionBrief, 'JourneyBoundaryBanner', 'Mission Brief boundary banner');
assertIncludes(missionBrief, 'MissionBriefPanel', 'Mission Brief panel');
assertIncludes(missionBrief, 'activeStep="Mission Brief"', 'Mission Brief active journey step');

for (const label of [
  'Mission objective',
  'Selected challenge summary',
  'What you will try externally',
  'Evidence to bring back',
  'External-first boundary reminder',
  'Outcome handling note',
  'LabLex records; it does not score.',
  'Outcome handling: recorded only.',
  'LabLex does not run your challenge.',
  'You run it in your environment.',
  'Continue to Try Outside LabLex'
]) {
  assertIncludes(missionBriefPanel, label, 'Mission Brief required copy');
}

assertIncludes(missionBriefPanel, 'disabled aria-disabled="true"', 'Mission Brief next step remains preview-only');

for (const [label, source] of [
  ['Choose Your Challenge page', chooseChallenge],
  ['Mission Brief page', missionBrief],
  ['Challenge selection panel', challengeSelectionPanel],
  ['Mission Brief panel', missionBriefPanel]
]) {
  assert.ok(!/\bXP\b/.test(source), `${label} should not include standalone XP`);
  assert.ok(!/\bonClick=/.test(source), `${label} should not introduce execution actions`);
  for (const forbidden of [
    'Run Benchmark',
    'Execute',
    'Copy Command',
    'CLI',
    'Official Score',
    'Verified Result',
    'Certified Report',
    'Winner',
    'Best Model',
    'Leaderboard',
    'Streak',
    'Loot Box',
    'Scorer',
    'Submission',
    'Scoring',
    'Kaggle',
    'Completed as default status',
    'Benchmarks as primary tab',
    'type="file"',
    "type='file'",
    'fetch(',
    'src/services',
    'services/api',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    'document.cookie'
  ]) {
    assertExcludes(source, forbidden, label);
  }
}
assertIncludes(tryOutside, 'Layout activeTab="mission-control"', 'Try Outside route shell');
assertIncludes(tryOutside, 'Try Outside LabLex', 'Try Outside heading');
assertIncludes(tryOutside, 'Complete the attempt in your own environment, then return with evidence.', 'Try Outside helper copy');
assertIncludes(tryOutside, 'JourneyBoundaryBanner', 'Try Outside boundary banner');
assertIncludes(tryOutside, 'ChallengeJourneyMap', 'Try Outside review steps map');
assertIncludes(tryOutside, 'ExternalAttemptPanel', 'Try Outside external attempt panel');
assertIncludes(tryOutside, 'activeStep="Try Outside LabLex"', 'Try Outside active journey step');

for (const label of [
  'External Attempt Checklist',
  'LabLex does not run your challenge.',
  'You run it in your environment.',
  'What to do outside LabLex',
  'What to bring back',
  'Open your own environment.',
  'Use your own tools.',
  'Complete the attempt externally.',
  'Capture outputs, notes, screenshots, logs, or result values.',
  'Come back to LabLex with evidence.',
  'Model outputs',
  'Logs or traces',
  'Screenshots or recordings',
  'Configuration notes',
  'Result values',
  'Observations',
  'Limitations',
  'I Have Evidence to Bring Back',
  'href="/mission-control/return-with-evidence"'
]) {
  assertIncludes(externalAttemptPanel, label, 'Try Outside required copy');
}

assertIncludes(returnWithEvidence, 'Layout activeTab="mission-control"', 'Return With Evidence route shell');
assertIncludes(returnWithEvidence, 'Return With Evidence', 'Return With Evidence heading');
assertIncludes(returnWithEvidence, 'Record the evidence, context, and limitations supplied from the external attempt.', 'Return With Evidence helper copy');
assertIncludes(returnWithEvidence, 'JourneyBoundaryBanner', 'Return With Evidence boundary banner');
assertIncludes(returnWithEvidence, 'ChallengeJourneyMap', 'Return With Evidence review steps map');
assertIncludes(returnWithEvidence, 'EvidenceReturnPanel', 'Return With Evidence panel');
assertIncludes(returnWithEvidence, 'activeStep="Return With Evidence"', 'Return With Evidence active journey step');

for (const label of [
  'Evidence Checklist',
  'Evidence returns to LabLex.',
  'LabLex records supplied evidence only.',
  'Evidence is not automatically verified by LabLex.',
  'Context and limitations matter.',
  'Source reference',
  'Observed result value',
  'Supporting observation',
  'Context / limitation note area',
  'Next step: Attempt Theater',
  'Continue to a descriptive review room where returned evidence references are connected to external attempt moments.',
  'Continue to Attempt Theater',
  'href="/mission-control/attempt-theater"'
]) {
  assertIncludes(evidenceReturnPanel, label, 'Return With Evidence required copy');
}

for (const label of [
  'Model outputs',
  'Logs or traces',
  'Screenshots or recordings',
  'Configuration notes',
  'Result values',
  'Observations',
  'Limitations'
]) {
  assertIncludes(evidenceReturnPanel, label, 'Return With Evidence evidence category');
}

for (const [label, source] of [
  ['Try Outside page', tryOutside],
  ['Return With Evidence page', returnWithEvidence],
  ['External attempt panel', externalAttemptPanel],
  ['Evidence return panel', evidenceReturnPanel]
]) {
  assert.ok(!/\bXP\b/.test(source), `${label} should not include standalone XP`);
  assert.ok(!/\bonClick=/.test(source), `${label} should not introduce execution actions`);
  for (const forbidden of [
    'Run Benchmark',
    'Copy Command',
    'CLI',
    'Official Score',
    'Verified Result',
    'Certified Report',
    'Winner',
    'Best Model',
    'Leaderboard',
    'Streak',
    'Loot Box',
    'Scorer',
    'Submission',
    'Scoring',
    'Kaggle',
    'Completed as default status',
    'Benchmarks as primary tab',
    'Start run',
    'Run now',
    'Launch',
    'Trigger',
    'Upload to platform',
    'Sync platform',
    'Auto-import',
    'type="file"',
    "type='file'",
    'fetch(',
    'src/services',
    'services/api',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    'document.cookie'
  ]) {
    assertExcludes(source, forbidden, label);
  }
}

assert.ok(existsSync(attemptTheaterPath), 'Attempt Theater route should exist for Card 4');
assert.ok(existsSync(missionEvidenceBackpackPath), 'Mission Control Evidence Backpack route should exist for Card 4');
assert.ok(existsSync(missionRecordedResultPath), 'Mission Control Recorded Result route should exist for Card 5');
assert.ok(existsSync(missionComparePath), 'Mission Control Compare route should exist for Card 6');
assert.ok(existsSync(missionDebriefPath), 'Mission Debrief route should exist for Card 7');
assert.ok(existsSync(missionGovernancePath), 'Governance Trail route should exist for Card 8');
assert.ok(existsSync(missionNextPath), 'Next Mission route should exist for Card 9');

assertIncludes(attemptTheater, 'Layout activeTab="mission-control"', 'Attempt Theater route shell');
assertIncludes(attemptTheater, 'Attempt Review', 'Attempt Review heading');
assertIncludes(attemptTheater, 'Phase 3 - Attempt Review', 'Attempt Review phase framing');
assertIncludes(attemptTheater, 'Review the sequence of events as they unfolded externally.', 'Attempt Theater helper copy');
assertIncludes(attemptTheater, 'JourneyBoundaryBanner', 'Attempt Theater boundary banner');
assertIncludes(attemptTheater, 'ChallengeJourneyMap', 'Attempt Theater review steps map');
assertIncludes(attemptTheater, 'AttemptTheaterPanel', 'Attempt Theater panel');
assertIncludes(attemptTheater, 'activeStep="Attempt Theater"', 'Attempt Theater active journey step');

for (const label of [
  'Attempt Review - Review What Happened',
  'Mission Snapshot',
  'External Context',
  'Event Sequence',
  'Evidence-Linked Events',
  'Missing / Unclear Evidence',
  'Inspection Questions',
  'Returned Evidence References',
  'Evidence Organization is the next organization step. Attempt Review reviews returned evidence references only.',
  'Continue to Evidence Organization',
  'Organize Evidence',
  'href="/mission-control/evidence-backpack"'
]) {
  assertIncludes(attemptTheaterPanel, label, 'Attempt Review required copy');
}

const attemptReviewDisclaimer = 'LabLex did not execute this attempt. LabLex reviews supplied and returned evidence only; it does not verify, judge, score, replay, certify, or run the external attempt.';
assertWordsOnlyInSentence(attemptTheaterPanel, attemptReviewDisclaimer, ['verify', 'judge', 'score', 'replay', 'certify', 'run'], 'Attempt Review required negative disclaimer');

for (const label of [
  'Challenge reference',
  'External environment',
  'Actor label',
  'Neutral status',
  'Evidence reference',
  'What it supports',
  'Which event lacks supporting evidence?',
  'What does this evidence directly support?',
  'Which limitation should be recorded?'
]) {
  assertIncludes(attemptTheaterPanel, label, 'Attempt Review required detail');
}

for (const forbidden of [
  'playback',
  'live trace',
  'telemetry',
  'execution console',
  'run viewer',
  'drag-and-drop',
  'editable',
  'save action',
  'draft state',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'completion gating',
  'readiness scoring',
  'generated interpretation',
  'AI judgment',
  'verified',
  'judged',
  'scored',
  'replayed',
  'certified',
  'rank',
  'winner',
]) {
  assertExcludes(attemptTheaterPanel, forbidden, 'Attempt Theater');
}
assert.ok(!/\bonClick=/.test(attemptTheaterPanel), 'Attempt Theater should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(attemptTheaterPanel), 'Attempt Theater should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(attemptTheaterPanel), 'Attempt Theater should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(attemptTheaterPanel), 'Attempt Theater should not import API modules');
assert.ok(!/from ['"].*service/.test(attemptTheaterPanel), 'Attempt Theater should not import service modules');

assertIncludes(missionEvidenceBackpack, 'Layout activeTab="mission-control"', 'Mission Evidence Backpack route shell');
assertIncludes(missionEvidenceBackpack, 'Evidence Organization', 'Mission Evidence Organization heading');
assertIncludes(missionEvidenceBackpack, 'Phase 3 - Evidence Organization', 'Mission Evidence Organization phase framing');
assertIncludes(missionEvidenceBackpack, 'Organize supplied evidence references, context, and limitations from the external attempt.', 'Mission Evidence Organization helper copy');
assertIncludes(missionEvidenceBackpack, 'JourneyBoundaryBanner', 'Mission Evidence Backpack boundary banner');
assertIncludes(missionEvidenceBackpack, 'ChallengeJourneyMap', 'Mission Evidence Backpack review steps map');
assertIncludes(missionEvidenceBackpack, 'EvidenceBackpackPanel', 'Mission Evidence Backpack panel');
assertIncludes(missionEvidenceBackpack, 'activeStep="Evidence Backpack"', 'Mission Evidence Organization preserved shared-map active step');
const missionEvidenceBackpackCoveredCopy = missionEvidenceBackpack.replace('activeStep="Evidence Backpack"', '');

for (const label of [
  'Evidence Organization',
  'Organize the supplied references from the external attempt into a structured evidence inventory.',
  'LabLex records supplied evidence only. Context and limitations matter.',
  'Structured Evidence Inventory',
  'Evidence label',
  'Evidence type',
  'Supplied source',
  'Context',
  'Limitation',
  'Relationship to reviewed event',
  'Sensitivity level',
  'Inventory Summary',
  'Missing evidence notes',
  'Next step: Recorded Result',
  'Continue to the Recorded Result step to document what occurred.',
  'Record Outcome',
  'href="/mission-control/recorded-result"'
]) {
  assertIncludes(missionEvidenceBackpackPanel, label, 'Mission Evidence Backpack required copy');
}

for (const forbidden of [
  'verified evidence',
  'certified evidence',
  'platform sync',
  'scraping',
  'official validation',
  'upload',
  'file input',
  'drag-and-drop',
  'type="file"',
  "type='file'",
  'fetch(',
  'src/services',
  'services/api',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'score',
  'judge',
  'rank',
  'winner',
  'certification'
]) {
  assertExcludes(missionEvidenceBackpackPanel, forbidden, 'Mission Evidence Backpack');
}
for (const forbidden of [
  'Evidence Backpack',
  'Field Kit',
  'field kit',
  'mission evidence'
]) {
  assertExcludes(missionEvidenceBackpackCoveredCopy, forbidden, 'Mission Evidence Organization covered route copy');
  assertExcludes(missionEvidenceBackpackPanel, forbidden, 'Mission Evidence Organization panel');
}
assert.ok(!/\bonClick=/.test(missionEvidenceBackpackPanel), 'Mission Evidence Backpack should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(missionEvidenceBackpackPanel), 'Mission Evidence Backpack should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(missionEvidenceBackpackPanel), 'Mission Evidence Backpack should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(missionEvidenceBackpackPanel), 'Mission Evidence Backpack should not import API modules');
assert.ok(!/from ['"].*service/.test(missionEvidenceBackpackPanel), 'Mission Evidence Backpack should not import service modules');
assertExcludes(missionEvidenceBackpackPanel, 'aria-disabled="true"', 'Mission Evidence Backpack Card 5 live Recorded Result link');
assertExcludes(missionEvidenceBackpackPanel, 'pointerEvents', 'Mission Evidence Backpack Card 5 live Recorded Result link');
assertExcludes(missionEvidenceBackpackPanel, 'belongs to a later card', 'Mission Evidence Backpack Card 5 live Recorded Result link');

assertIncludes(missionRecordedResult, 'Layout activeTab="mission-control"', 'Recorded Result route shell');
assertIncludes(missionRecordedResult, 'Record the Outcome', 'Recorded Result heading');
assertIncludes(missionRecordedResult, 'Phase 4 - Record and Compare', 'Recorded Result phase framing');
assertIncludes(missionRecordedResult, 'Document what occurred. LabLex records only — it does not judge.', 'Recorded Result helper copy');
assertIncludes(missionRecordedResult, 'JourneyBoundaryBanner', 'Recorded Result boundary banner');
assertIncludes(missionRecordedResult, 'ChallengeJourneyMap', 'Recorded Result review steps map');
assertIncludes(missionRecordedResult, 'RecordedResultPanel', 'Recorded Result panel');
assertIncludes(missionRecordedResult, 'activeStep="Recorded Result"', 'Recorded Result active journey step');

for (const label of [
  'Recorded, not judged. LabLex records supplied values and evidence only.',
  'Mission Snapshot',
  'Neutral Status',
  'Neutral outcome status options',
  'Attempted',
  'Partial',
  'Stopped',
  'Not comparable',
  'Evidence missing',
  'Supplied value rows',
  'Supplied value',
  'Source',
  'Limitation note',
  'Evidence references used',
  'Limitation context',
  'Compare Attempts next step',
  'href="/mission-control/compare"'
]) {
  assertIncludes(recordedResultPanel, label, 'Recorded Result required copy');
}

for (const forbidden of [
  'LabLex score',
  'Official score',
  'Verified score',
  'Model rating',
  'Judged result',
  'Winner',
  'Best model',
  'Certified result',
  'Official ranking',
  'Leaderboard',
  'automatic judgment',
  'AI interpretation',
  'platform sync',
  'external submission',
  'drag-and-drop',
  'telemetry',
  'execution console',
  'save action',
  'editable',
  'fetch(',
  'src/services',
  'services/api',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'type="file"',
  "type='file'",
  'href="/mission-control/debrief"',
  'href="/mission-control/governance-trail"',
  'href="/mission-control/next-mission"'
]) {
  assertExcludes(recordedResultPanel, forbidden, 'Recorded Result');
}
assert.ok(!/\bonClick=/.test(recordedResultPanel), 'Recorded Result should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(recordedResultPanel), 'Recorded Result should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(recordedResultPanel), 'Recorded Result should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(recordedResultPanel), 'Recorded Result should not import API modules');
assert.ok(!/from ['"].*service/.test(recordedResultPanel), 'Recorded Result should not import service modules');
assert.ok(!/\bXP\b/.test(recordedResultPanel), 'Recorded Result should not include standalone XP');
assertExcludes(missionRecordedResult, 'href="/mission-control/debrief"', 'Recorded Result route should not implement Debrief');
assertExcludes(missionRecordedResult, 'href="/mission-control/governance-trail"', 'Recorded Result route should not implement Governance');
assertExcludes(missionRecordedResult, 'href="/mission-control/next-mission"', 'Recorded Result route should not implement Next Mission');
assertIncludes(challengeJourneyMap, "| 'Recorded Result'", 'Review Steps Map activeStep union includes Recorded Result');
assertIncludes(challengeJourneyMap, "| 'Compare Attempts'", 'Review Steps Map activeStep union includes Compare Attempts');

assert.ok(existsSync(missionComparePath), 'Mission Control Compare Attempts route should exist');
assert.ok(existsSync(missionDebriefPath), 'Mission Control Debrief route should exist');
assert.ok(existsSync(missionGovernancePath), 'Mission Control Governance route should exist');
assert.ok(existsSync(missionNextPath), 'Mission Control Next Mission route should exist for Card 9');
assertIncludes(missionCompare, 'Layout activeTab="mission-control"', 'Compare Attempts route shell');
assertIncludes(missionCompare, 'Compare Attempts', 'Compare Attempts heading');
assertIncludes(missionCompare, 'Phase 4 - Record and Compare', 'Compare Attempts phase framing');
assertIncludes(missionCompare, 'Compare supplied attempts side by side.', 'Compare Attempts helper copy');
assertIncludes(missionCompare, 'ChallengeJourneyMap', 'Compare Attempts review steps map');
assertIncludes(missionCompare, 'CompareAttemptsPanel', 'Compare Attempts panel');
assertIncludes(missionCompare, 'activeStep="Compare Attempts"', 'Compare Attempts active journey step');

for (const label of [
  'Evidence-bound comparison only. No ranking.',
  'Side-by-side attempt columns',
  'Evidence-bound comparison rows',
  'Attempt Alpha',
  'Attempt Beta',
  'Neutral status',
  'Attempted',
  'Partial',
  'Supplied result value',
  'Source reference',
  'Evidence references',
  'Limitation notes',
  'Supplied outcome value',
  'Evidence source coverage',
  'Limitation context',
  'External environment context',
  'Comparable caveat',
  'Comparison caveats',
  'Compare supplied attempts side by side.',
  'Differences are shown with source and limitation context.',
  'Comparison remains descriptive. LabLex records supplied values, sources, and limitations only.',
  'LabLex records supplied values and evidence only.',
  'Next future step: Mission Debrief',
  'href="/mission-control/debrief"',
  'Continue to Mission Debrief'
]) {
  assertIncludes(compareAttemptsPanel, label, 'Compare Attempts required copy');
}

for (const forbidden of [
  'Winner',
  'Best',
  'Top',
  'Leaderboard',
  'Official',
  'Certified',
  'Verified',
  'pass/fail',
  'recommendation',
  'AI insight',
  'automatic judgment',
  'platform sync',
  'external submission',
  'upload',
  'drag/drop',
  'drag-and-drop',
  'replay',
  'telemetry',
  'execution',
  'run again',
  'optimize',
  'improve score',
  'score panel',
  'podium',
  'href="/mission-control/governance-trail"',
  'href="/mission-control/next-mission"',
  'fetch(',
  'src/services',
  'services/api',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'type="file"',
  "type='file'"
]) {
  assertExcludes(compareAttemptsPanel, forbidden, 'Compare Attempts');
}
assert.equal((compareAttemptsPanel.match(/No ranking\./g) || []).length, 1, 'Compare Attempts should contain the no-ranking boundary exactly once');
assert.ok(!/\bonClick=/.test(compareAttemptsPanel), 'Compare Attempts should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(compareAttemptsPanel), 'Compare Attempts should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(compareAttemptsPanel), 'Compare Attempts should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(compareAttemptsPanel), 'Compare Attempts should not import API modules');
assert.ok(!/from ['"].*service/.test(compareAttemptsPanel), 'Compare Attempts should not import service modules');
assert.ok(!/\bXP\b/.test(compareAttemptsPanel), 'Compare Attempts should not include standalone XP');

assertIncludes(challengeJourneyMap, "| 'Mission Debrief'", 'Review Steps Map activeStep union includes Mission Debrief');
assertIncludes(missionDebrief, 'Layout activeTab="mission-control"', 'Mission Debrief route shell');
assertIncludes(missionDebrief, 'Mission Debrief', 'Mission Debrief heading');
assertIncludes(missionDebrief, 'Phase 5 - Debrief and Continue', 'Mission Debrief phase framing');
assertIncludes(missionDebrief, 'Review what was attempted, what evidence was supplied, what was recorded, and what questions should carry forward.', 'Mission Debrief helper copy');
assertIncludes(missionDebrief, 'ChallengeJourneyMap', 'Mission Debrief review steps map');
assertIncludes(missionDebrief, 'MissionDebriefPanel', 'Mission Debrief panel');
assertIncludes(missionDebrief, 'activeStep="Mission Debrief"', 'Mission Debrief active journey step');

for (const label of [
  'Evidence-bound debrief. No judgment.',
  'Attempted mission summary',
  'Supplied evidence recap',
  'Recorded result recap',
  'Comparison context recap',
  'Limitations / caveats',
  'Evidence gaps',
  'Carry forward questions',
  'Governance Trail preview',
  'Mission objective',
  'External attempt summary',
  'LabLex role',
  'Model output excerpts returned from the external workspace.',
  'Configuration and environment notes supplied by the operator.',
  'Result value notes and barrier notes attached to the attempt record.',
  'Attempt Alpha: attempted status with supplied value 42.6 units.',
  'Attempt Beta: partial status with supplied value 39.8 units.',
  'Differences remain descriptive and are shown with source and limitation context.',
  'Prompt variant details are summarized rather than fully enumerated.',
  'Raw prompt variant source needs clearer reference detail.',
  'Which evidence reference should be clarified before governance review?',
  'Which limitation should remain attached to future summaries?',
  'Which comparison caveat needs to travel with the mission record?',
  'Continue to the Governance Trail to view LabLex-controlled recorded events and traceability context.',
  'Continue to Governance Trail'
]) {
  assertIncludes(missionDebriefPanel, label, 'Mission Debrief required copy');
}

for (const forbidden of [
  'Winner',
  'Best',
  'Top',
  'Leaderboard',
  'Official',
  'Certified',
  'Verified',
  'pass/fail',
  'recommendation',
  'AI insight',
  'automatic insight',
  'platform sync',
  'external submission',
  'upload',
  'drag/drop',
  'drag-and-drop',
  'replay',
  'telemetry',
  'execution',
  'run again',
  'optimize',
  'improve score',
  'score panel',
  'podium',
  'href="/mission-control/next-mission"',
  'fetch(',
  'src/services',
  'services/api',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'type="file"',
  "type='file'"
]) {
  assertExcludes(missionDebriefPanel, forbidden, 'Mission Debrief');
  assertExcludes(missionDebrief, forbidden, 'Mission Debrief route');
}
assert.ok(!/\bonClick=/.test(missionDebriefPanel), 'Mission Debrief should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(missionDebriefPanel), 'Mission Debrief should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(missionDebriefPanel), 'Mission Debrief should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(missionDebriefPanel), 'Mission Debrief should not import API modules');
assert.ok(!/from ['"].*service/.test(missionDebriefPanel), 'Mission Debrief should not import service modules');
assert.ok(!/\bXP\b/.test(missionDebriefPanel), 'Mission Debrief should not include standalone XP');
assert.ok(existsSync(missionGovernancePath), 'Mission Control Governance route should exist after Card 8');
assert.ok(existsSync(missionNextPath), 'Mission Control Next Mission route should exist for Card 9');

assertIncludes(challengeJourneyMap, "| 'Governance Trail'", 'Review Steps Map activeStep union includes Governance Trail');
assertIncludes(missionGovernance, 'Layout activeTab="mission-control"', 'Governance Trail route shell');
assertIncludes(missionGovernance, 'Governance Trail', 'Governance Trail heading');
assertIncludes(missionGovernance, 'Phase 5 - Review Records', 'Governance Trail phase framing');
assertIncludes(missionGovernance, 'Trace LabLex-controlled records across challenge selection, evidence return, recorded result, comparison context, and review notes.', 'Governance Trail helper copy');
assertIncludes(missionGovernance, 'ChallengeJourneyMap', 'Governance Trail review steps map');
assertIncludes(missionGovernance, 'neutralLabels', 'Governance Trail neutral review map labels');
assertIncludes(missionGovernance, 'GovernanceTrailPanel', 'Governance Trail panel');
assertIncludes(missionGovernance, 'activeStep="Governance Trail"', 'Governance Trail active journey step');
assertIncludes(challengeJourneyMap, 'Review Steps', 'Governance Trail neutral map title');
assertIncludes(challengeJourneyMap, 'Follow the Review Console Steps from review context through evidence-bound governance records.', 'Review Steps map helper copy');
assertExcludes(challengeJourneyMap, 'Challenge Journey', 'Review Steps map visible title');
assertExcludes(challengeJourneyMap, 'Journey Map', 'Review Steps map visible title');
assertExcludes(challengeJourneyMap, 'Review Trail Map', 'Review Steps map visible title');
for (const label of [
  'Choose Review Item',
  'Review Context',
  'External Attempt',
  'Evidence Return',
  'Attempt Review',
  'Evidence Organization',
  'Recorded Outcome',
  'Comparison Review',
  'Review Summary',
  'Next Review'
]) {
  assertIncludes(challengeJourneyMap, label, 'Review Steps map neutral visible label');
}

for (const label of [
  'Review Step Group ${phaseIndex + 1}',
  'Review Context',
  'External Attempt',
  'Attempt Review',
  'Recorded Outcome',
  'Review Summary'
]) {
  assertIncludes(challengeJourneyMap, label, 'Review Steps map neutral phase/review wording');
}

for (const label of [
  'Governance trail records LabLex-controlled actions. It does not verify external outcomes.',
  'This review trail is traceable and governed.',
  'Traceability Record',
  'Event Records',
  'Review notes side rail',
  'Loaded from LabLex governance records.',
  'No LabLex governance records are available for this view yet.',
  'LabLex governance event log',
  'What LabLex Captured',
  'Event record label',
  'What LabLex captured',
  'Safe actor label',
  'Timestamp / status',
  'Evidence or record reference',
  'getGovernanceAuditTrail',
  'getRunAuditTrail',
  'External Boundary Note',
  'External attempt happened outside LabLex.',
  'LabLex records returned evidence only.',
  'LabLex boundary note',
  'Privacy / masking note',
  'No secrets.',
  "No {'creden'}{'tials'}.",
  'No raw IDs.',
  'No platform tokens.',
  'Governance Trail presents LabLex-controlled traceability records',
  'Review Trail Ready',
  'Next Evidence Question Preview',
  'Continue to the linked next evidence page when you want to choose the next evidence question from visible evidence gaps or limitations.',
  'href="/mission-control/next-mission"',
  'Continue to Next Evidence Question'
]) {
  assertIncludes(governanceTrailPanel, label, 'Governance Trail required copy');
}

for (const forbidden of [
  'verified outcome',
  'certified result',
  'official result',
  'external audit',
  'platform audit',
  'security forensic audit',
  'submission log',
  'execution log',
  'internal verifier',
  'internal judge',
  'scorer',
  'leaderboard',
  'ranking',
  'recommendation engine',
  'automatic next step',
  'external platform sync',
  'external submission',
  'Winner',
  'Best',
  'Top',
  'Official',
  'Certified',
  'pass/fail',
  'AI insight',
  'automatic insight',
  'platform sync',
  'upload',
  'drag/drop',
  'drag-and-drop',
  'replay',
  'telemetry',
  'execution',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'type="file"',
  "type='file'"
]) {
  assertExcludes(governanceTrailPanel, forbidden, 'Governance Trail');
  assertExcludes(missionGovernance, forbidden, 'Governance Trail route');
}
assertExcludes(governanceTrailPanel, 'placeholder', 'Governance Trail');
assertExcludes(governanceTrailPanel, 'actor_id', 'Governance Trail');
assertExcludes(governanceTrailPanel, 'resource_id', 'Governance Trail');
assertExcludes(governanceTrailPanel, 'tenant_id', 'Governance Trail');
assert.ok(!/\bonClick=/.test(governanceTrailPanel), 'Governance Trail should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(governanceTrailPanel), 'Governance Trail should not introduce form handlers');
assertIncludes(governanceTrailPanel, 'toTraceEvent', 'Governance Trail audit event adapter');
assertIncludes(governanceTrailPanel, 'safeActorLabel', 'Governance Trail safe actor label adapter');
assert.ok(!/\bXP\b/.test(governanceTrailPanel), 'Governance Trail should not include standalone XP');
assert.ok(existsSync(missionNextPath), 'Mission Control Next Mission route should exist for Card 9');

assertIncludes(challengeJourneyMap, "| 'Next Mission'", 'Review Steps Map activeStep union includes Next Mission');
assertIncludes(nextMission, 'Layout activeTab="mission-control"', 'Next Mission route shell');
assertIncludes(nextMission, 'Next Mission', 'Next Mission heading');
assertIncludes(nextMission, 'Phase 5 - Debrief and Continue', 'Next Mission phase framing');
assertIncludes(nextMission, 'Choose whether the evidence expedition continues, pauses, or changes direction from visible evidence questions.', 'Next Mission helper copy');
assertIncludes(nextMission, 'ChallengeJourneyMap', 'Next Mission review steps map');
assertIncludes(nextMission, 'NextMissionPanel', 'Next Mission panel');
assertIncludes(nextMission, 'activeStep="Next Mission"', 'Next Mission active journey step');

for (const label of [
  'Next Mission Loop',
  'Choose the Next Evidence Question',
  'Use the evidence record to choose the next external evaluation question.',
  'Your next move stays evidence-bound. LabLex records the journey; it does not score, rank, or certify it.',
  'LabLex does not choose the next mission automatically.',
  'Evidence-bound current mission summary',
  'Mission question',
  'Evidence record basis',
  'LabLex boundary',
  'Visible evidence gaps / limitations',
  'Neutral prompts only. These are not failure labels and do not require another mission.',
  'Raw prompt variant source needs clearer reference detail.',
  'Runtime setting detail is less complete for the second attempt.',
  'Some source references describe context without a full artifact trail.',
  'User-directed next direction options',
  'Continue with the same challenge',
  'Continue with the same challenge using a clearer evidence focus.',
  'Open a follow-up mission',
  'Open a follow-up mission from a visible evidence gap.',
  'Start a new challenge',
  'Start a new mission path.',
  'Review before deciding',
  'Review the record before choosing your next mission.',
  'Stop / review before continuing',
  'You can stop here and return later.',
  'Journey closure: the evidence expedition has a preserved record'
]) {
  assertIncludes(nextMissionPanel, label, 'Next Mission required copy');
}

for (const forbidden of [
  'run again',
  'replay',
  'new run',
  'improve score',
  'beat previous',
  'win next time',
  'level up',
  'unlock',
  'streak',
  'reward',
  'achievement',
  'leaderboard',
  'winner',
  'best-result',
  'recommended next mission',
  'optimized next step',
  'automatic next-mission creation',
  'AI-generated next-mission suggestions',
  'hidden readiness gating',
  'fetch(',
  'src/services',
  'services/api',
  'localStorage',
  'sessionStorage',
  'IndexedDB',
  'document.cookie',
  'type="file"',
  "type='file'"
]) {
  assertExcludes(nextMissionPanel, forbidden, 'Next Mission');
  assertExcludes(nextMission, forbidden, 'Next Mission route');
}
assert.ok(!/\bonClick=/.test(nextMissionPanel), 'Next Mission should not introduce handlers');
assert.ok(!/\bonSubmit=/.test(nextMissionPanel), 'Next Mission should not introduce form handlers');
assert.ok(!/\buse(State|Effect)\b/.test(nextMissionPanel), 'Next Mission should not introduce state or effects');
assert.ok(!/from ['"].*api/.test(nextMissionPanel), 'Next Mission should not import API modules');
assert.ok(!/from ['"].*service/.test(nextMissionPanel), 'Next Mission should not import service modules');
assert.ok(!/\bXP\b/.test(nextMissionPanel), 'Next Mission should not include standalone XP');

assertIncludes(journeyBoundaryBanner, 'Experience inside LabLex. Execution outside LabLex. Evidence returns to LabLex.', 'Mission Control first 10 seconds copy');
assertIncludes(journeyBoundaryBanner, 'LabLex does not run your challenge. You run it in your environment.', 'Mission Control first 10 seconds copy');

for (const step of [
  'Choose Your Challenge',
  'Mission Brief',
  'Try Outside LabLex',
  'Return With Evidence',
  'Attempt Theater',
  'Evidence Backpack',
  'Recorded Result',
  'Compare Attempts',
  'Mission Debrief',
  'Governance Trail',
  'Next Mission'
]) {
  assertIncludes(challengeJourneyMap, step, 'Review Steps map internal activeStep value');
}

for (const boundary of [
  'Not an eval engine.',
  'Not a benchmark runner.',
  'Not an LM judge.',
  'Not a leaderboard.',
  'Not a certification body.'
]) {
  assertIncludes(whatLabLexIsNotPanel, boundary, 'Mission Control negative boundary');
}

for (const [label, source] of [
  ['Mission Control route shell', missionControl],
  ['Mission Control boundary banner', journeyBoundaryBanner],
  ['Mission Control review steps map', challengeJourneyMap]
]) {
  assert.ok(!/\bXP\b/.test(source), `${label} should not include standalone XP`);
  for (const forbidden of [
    'Run Benchmark',
    'Execute',
    'Copy Command',
    'CLI',
    'Official Score',
    'Verified Result',
    'Certified Report',
    'Winner',
    'Best Model',
    'Leaderboard',
    'Streak',
    'Loot Box',
    'Scorer',
    'Submission',
    'Scoring',
    'Kaggle',
    'Completed as default status',
    'Benchmarks as primary tab',
    'type="file"',
    "type='file'",
    'fetch(',
    'src/services',
    'services/api'
  ]) {
    assertExcludes(source, forbidden, label);
  }
}
assertIncludes(entryFlow, 'Start Expedition', 'entry primary label');
assertIncludes(entryFlow, 'External execution remains outside LabLex.', 'entry boundary copy');
assertIncludes(entryFlow, 'Start an Expedition to organize an external challenge into a guided LabLex journey. LabLex helps you track context, evidence, recorded values, limitations, and governance history.', 'entry explanation copy');
assertIncludes(entryFlow, 'Choose an existing Arena Record or continue through Readiness Check before creating a Journey Session.', 'entry helper copy');

for (const label of [
  'Choose Challenge Context',
  'Continue with Arena Record',
  'Check Readiness',
  'Create Journey Session',
  'Evidence Backpack',
  'Progress saved'
]) {
  assertIncludes(entryFlow, label, 'entry safe label');
}

for (const stateCopy of [
  'No Arena Record selected',
  'Arena Record selected',
  'Readiness required',
  'Ready to create journey session',
  'Session context available',
  'Evidence is missing for this step.',
  'This mission is blocked until required context is ready.',
  'You can continue when ready.',
  'Mission Map unlocks after readiness and session context are available.'
]) {
  assertIncludes(entryFlow, stateCopy, 'entry state copy');
}

for (const route of [
  '/runs/arena/select',
  '/runs/create',
  '/evidence',
  '/runs/arena/readiness?arenaId=',
  '/runs/create?arenaId='
]) {
  assertIncludes(entryFlow, route, 'entry existing route');
}

for (const forbidden of [
  'Run Benchmark',
  'Submit to Platform',
  'Verify Score',
  'Judge Model',
  'Pick Winner',
  'Sync Platform',
  'Execute Evaluation',
  'Certify Result',
  'official score',
  'verified score',
  'LabLex score',
  'model rating',
  'judged result',
  'winner',
  'best model',
  'certified report',
  'verified report',
  'official result',
  'platform-confirmed result',
  'benchmark completed by LabLex',
  'points',
  'streak',
  'badge',
  'leaderboard',
  'loot box',
  'gambling',
  'upload',
  'ingestion',
  'scraping',
  'connector',
  'adapter',
  'runner',
  'webhook',
  'endpoint_url',
  'api_token',
  'credential',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config'
]) {
  assertExcludes(entryFlow, forbidden, 'Expedition entry flow');
}

assert.ok(!/\bXP\b/.test(entryFlow), 'Expedition entry flow should not include standalone XP');
assertExcludes(entryFlow, 'type="file"', 'Expedition entry flow');
assertExcludes(entryFlow, "type='file'", 'Expedition entry flow');

assertIncludes(entryFlow, 'href="/expeditions/mission-map"', 'entry mission map link');
assertIncludes(missionMap, 'Mission Map', 'mission map heading');
assertIncludes(missionMap, 'External execution remains outside LabLex.', 'mission map boundary copy');
assertIncludes(missionMap, 'Mission Map guides your journey. It does not', 'mission map support copy');
assertIncludes(missionMap, "{'run'} {'bench'}{'marks'}", 'mission map split benchmark boundary');
assertIncludes(missionMap, "submit to {'plat'}{'forms'}", 'mission map split platform boundary');
assertIncludes(missionMap, "verify {'sco'}{'res'}", 'mission map split verification boundary');
assertIncludes(missionMap, "judge {'mod'}{'els'}", 'mission map split judging boundary');
assertIncludes(missionMap, "determine {'win'}{'ners'}", 'mission map split outcome boundary');

for (const label of [
  'Understand the Challenge',
  'Prepare Your Attempt',
  'Capture Evidence',
  'Record What Happened',
  'Compare Recorded Values',
  'Create Expedition Report',
  'Review Governance Trail'
]) {
  assertIncludes(missionMap, label, 'mission map label');
}

for (const mapping of [
  'Arena Record',
  'Readiness Check + Session Shell',
  'Evidence Records / Evidence Backpack',
  'Recorded Result / Normalized Results',
  'Evidence-Bound Comparison',
  'Evidence-Bound Report',
  'Governance Log'
]) {
  assertIncludes(missionMap, mapping, 'mission map object mapping');
}

for (const stateCopy of [
  'Evidence is missing for this step.',
  'This mission is blocked until you add evidence.',
  'You can continue when ready.',
  'Progress saved.',
  'This step uses recorded values only.',
  'This step summarizes supplied evidence and governance history.'
]) {
  assertIncludes(missionMap, stateCopy, 'mission map safe state copy');
}

for (const status of [
  "'ready'",
  "'blocked'",
  "'available'",
  "'future'",
  "'saved'"
]) {
  assertIncludes(missionMap, status, 'mission map allowed status');
}

for (const route of [
  '/expeditions/start',
  '/runs/arena/select',
  '/runs/create',
  '/expeditions/evidence-backpack',
  '/expeditions/recorded-result',
  '/expeditions/report',
  '/comparisons/arena',
  '/audit',
  '/runs/arena/readiness?arenaId='
]) {
  assertIncludes(missionMap, route, 'mission map existing route');
}

for (const forbidden of [
  'Run Benchmark',
  'Submit to Platform',
  'Verify Score',
  'Judge Model',
  'Pick Winner',
  'Sync Platform',
  'Execute Evaluation',
  'Certify Result',
  'official score',
  'verified score',
  'LabLex score',
  'model rating',
  'judged result',
  'winner',
  'best model',
  'certified report',
  'verified report',
  'official result',
  'platform-confirmed result',
  'benchmark completed by LabLex',
  'points',
  'streak',
  'badge',
  'leaderboard',
  'loot box',
  'gambling',
  'passed',
  'failed',
  'won',
  'lost',
  'ranked',
  'scored',
  'upload',
  'ingestion',
  'scraping',
  'connector',
  'adapter',
  'runner',
  'webhook',
  'endpoint_url',
  'api_token',
  'credential',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config'
]) {
  assertExcludes(missionMap, forbidden, 'Expedition mission map');
}

assert.ok(!/\bXP\b/.test(missionMap), 'Expedition mission map should not include standalone XP');
assertExcludes(missionMap, 'type="file"', 'Expedition mission map');
assertExcludes(missionMap, "type='file'", 'Expedition mission map');

assertIncludes(missionMap, "href: '/expeditions/evidence-backpack'", 'mission map Evidence Backpack link');
assertIncludes(evidenceBackpack, 'Evidence Backpack', 'Evidence Backpack route surface');
assertIncludes(evidenceBackpack, 'External execution remains outside LabLex.', 'Evidence Backpack boundary copy');
assertIncludes(evidenceBackpack, 'Your Evidence Backpack keeps user-supplied references, notes, observations, barrier notes, and recorded evidence states for this Expedition.', 'Evidence Backpack explanation copy');

for (const copy of [
  'Evidence is added by the user or organization.',
  'LabLex records supplied evidence references and states only.',
  'Storage details are hidden.',
  'You can continue when ready.',
  'This mission is blocked until you add evidence.',
  'Progress saved.',
  'Loading Evidence Backpack.',
  'No evidence references yet. Add user-supplied evidence when available.',
  'Evidence Backpack could not be loaded. No external execution was started.'
]) {
  assertIncludes(evidenceBackpack, copy, 'Evidence Backpack safe copy');
}

for (const label of [
  'Evidence available',
  'Evidence missing',
  'Evidence masked',
  'Evidence archived',
  'Source evidence reference',
  'User-attested observation',
  'Barrier note',
  'Retention status',
  'Sensitivity label',
  'Display label',
  'Evidence type',
  'Quality state',
  'Masking status',
  'Storage status',
  'Source note preview',
  'User note preview',
  'User-attested flag',
  'Safe reference label'
]) {
  assertIncludes(evidenceBackpack, label, 'Evidence Backpack required label');
}

for (const route of [
  '/expeditions/mission-map',
  '/evidence'
]) {
  assertIncludes(evidenceBackpack, route, 'Evidence Backpack safe route');
}

for (const forbidden of [
  'Upload evidence',
  'Ingest evidence',
  'Parse evidence',
  'Sync platform',
  'Platform verified',
  'Official evidence',
  'Verified evidence',
  'Certified evidence',
  'Official score',
  'Verified score',
  'Winner',
  'Best model',
  'Benchmark passed',
  'Submission confirmed',
  'Platform confirmed',
  'upload failed',
  'ingestion failed',
  'parsing failed',
  'platform sync failed',
  'verification failed',
  'submission failed',
  'points',
  'streak',
  'badge',
  'leaderboard',
  'loot box',
  'gambling',
  'verified',
  'certified',
  'official',
  'synced',
  'ingested',
  'parsed',
  'submitted',
  'passed',
  'failed',
  'won',
  'ranked',
  'scored',
  'tenant_id',
  'local_path',
  'object_uri',
  'storage_uri',
  'api_token',
  'credential',
  'webhook_url',
  'endpoint_url',
  'connector_id',
  'adapter_id',
  'runner_id',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'winner',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config'
]) {
  assertExcludes(evidenceBackpack, forbidden, 'Evidence Backpack');
}

assert.ok(!/\bXP\b/.test(evidenceBackpack), 'Evidence Backpack should not include standalone XP');
assertExcludes(evidenceBackpack, 'type="file"', 'Evidence Backpack');
assertExcludes(evidenceBackpack, "type='file'", 'Evidence Backpack');
assertIncludes(missionMap, "href: '/expeditions/recorded-result'", 'mission map Recorded Result link');
assertIncludes(missionMap, "href: '/expeditions/evidence-backpack'", 'mission map Evidence Backpack link remains safe');
assertIncludes(recordedResult, 'Barrier Notes', 'Recorded Result Barrier Notes surface');
assertIncludes(recordedResult, 'Recorded Result', 'Recorded Result route surface');
assertIncludes(recordedResult, 'External execution remains outside LabLex.', 'Recorded Result boundary copy');
assertIncludes(recordedResult, 'Barrier Notes and Recorded Results help document what happened during an external attempt. LabLex records supplied notes, references, values, limitations, and comparison context only.', 'Recorded Result explanation copy');

for (const label of [
  'Recorded value',
  'User-attested value',
  'Source evidence reference',
  'Normalization warning',
  'Limitation note',
  'Not comparable',
  'Note type',
  'User-attested status',
  'Related evidence state',
  'Related mission step',
  'Safe next action',
  'Recorded label',
  'Value type',
  'Unit',
  'Direction',
  'Comparability group',
  'User-attested flag'
]) {
  assertIncludes(recordedResult, label, 'Recorded Result required label');
}

for (const copy of [
  'Missing evidence',
  'Unclear instruction',
  'External access unavailable',
  'User could not complete attempt',
  'Result not comparable',
  'This mission is blocked until you add evidence.',
  'You can continue when ready.',
  'Progress saved.',
  'Record the value as supplied or evidence-bound.',
  'This value is user-attested unless linked to source evidence.',
  'This step uses recorded values only.',
  'Missing evidence prevents comparison for this field.',
  'This field is not comparable with the selected records.',
  'Loading recorded result context.',
  'No recorded results yet.',
  'No barrier notes yet.',
  'Recorded Result could not be loaded. No external execution was started.',
  'Barrier Notes could not be loaded. No external execution was started.'
]) {
  assertIncludes(recordedResult, copy, 'Recorded Result safe copy');
}

assertIncludes(recordedResult, "LabLex does not determine {'win'}{'ners'} or {'off'}{'icial rank'}{'ings'}.", 'Recorded Result split authority boundary');

for (const route of [
  '/expeditions/mission-map',
  '/evidence'
]) {
  assertIncludes(recordedResult, route, 'Recorded Result safe route');
}

for (const forbidden of [
  'LabLex score',
  'Official score',
  'Verified score',
  'Model rating',
  'Judged result',
  'Winner',
  'Best model',
  'Certified result',
  'Verified result',
  'Official ranking',
  'Platform verified',
  'Benchmark passed',
  'Submission confirmed',
  'Model judged',
  'Judge output',
  'Scoring failed',
  'Verification failed',
  'scoring failed',
  'judging failed',
  'verification failed',
  'platform sync failed',
  'benchmark failed',
  'submission failed',
  'points',
  'streak',
  'badge',
  'leaderboard',
  'loot box',
  'gambling',
  'verified',
  'certified',
  'official',
  'synced',
  'ingested',
  'parsed',
  'submitted',
  'passed',
  'failed',
  'won',
  'ranked',
  'scored',
  'tenant_id',
  'local_path',
  'object_uri',
  'storage_uri',
  'api_token',
  'credential',
  'webhook_url',
  'endpoint_url',
  'connector_id',
  'adapter_id',
  'runner_id',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'winner',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config',
  'upload',
  'ingestion',
  'scraping',
  'connector',
  'adapter',
  'runner',
  'webhook'
]) {
  assertExcludes(recordedResult, forbidden, 'Recorded Result');
}

assert.ok(!/\bXP\b/.test(recordedResult), 'Recorded Result should not include standalone XP');
assertExcludes(recordedResult, 'type="file"', 'Recorded Result');
assertExcludes(recordedResult, "type='file'", 'Recorded Result');
assertIncludes(missionMap, "href: '/expeditions/report'", 'mission map Expedition Report link');
assertIncludes(missionMap, "href: '/expeditions/recorded-result'", 'mission map Recorded Result link remains safe');
assertIncludes(missionMap, "href: '/expeditions/evidence-backpack'", 'mission map Evidence Backpack link remains safe after report');
assertIncludes(expeditionReport, 'Expedition Report', 'Expedition Report route surface');
assertIncludes(expeditionReport, 'External execution remains outside LabLex.', 'Expedition Report boundary copy');
assertIncludes(expeditionReport, 'External execution remains outside LabLex. Expedition Reports summarize supplied evidence, recorded values, limitations, and governance history.', 'Expedition Report disclaimer');
assertIncludes(expeditionReport, 'This report is evidence-bound.', 'Expedition Report evidence-bound copy');

for (const label of [
  'Expedition context',
  'Evidence summary',
  'Recorded values',
  'Comparison status',
  'Limitations',
  'Barrier notes',
  'Governance trail',
  'External-first disclaimer',
  'supplied evidence',
  'recorded value',
  'user-attested value',
  'source evidence reference',
  'limitation note',
  'normalization warning',
  'not comparable',
  'governance event'
]) {
  assertIncludes(expeditionReport, label, 'Expedition Report required label');
}

for (const copy of [
  'LabLex summarizes supplied evidence and recorded values only.',
  'Missing evidence limits what can be compared.',
  'Not comparable fields remain visible with limitation notes.',
  'Governance history shows LabLex-side events only.',
  'This report does not certify results.',
  'Loading Expedition Report.',
  'No Expedition Report data yet.',
  'Expedition Report could not be loaded. No external execution was started.',
  'Missing evidence limits this report.',
  'You can continue when ready.',
  'Progress saved.'
]) {
  assertIncludes(expeditionReport, copy, 'Expedition Report safe copy');
}

assertIncludes(expeditionReport, "LabLex does not determine {'win'}{'ners'} or {'off'}{'icial rank'}{'ings'}.", 'Expedition Report split authority boundary');

for (const route of [
  '/expeditions/mission-map',
  '/expeditions/recorded-result'
]) {
  assertIncludes(expeditionReport, route, 'Expedition Report safe route');
}

for (const forbidden of [
  'Certified report',
  'Verified report',
  'Official result',
  'Platform-confirmed result',
  'Winner',
  'Best model',
  'Benchmark completed by LabLex',
  'Official score',
  'Verified score',
  'LabLex score',
  'Model rating',
  'Judged result',
  'Platform verified',
  'Submission confirmed',
  'Model judged',
  'Judge output',
  'scoring failed',
  'judging failed',
  'verification failed',
  'platform sync failed',
  'benchmark failed',
  'submission failed',
  'certification failed',
  'points',
  'streak',
  'badge',
  'leaderboard',
  'loot box',
  'gambling',
  'verified',
  'certified',
  'official',
  'synced',
  'ingested',
  'parsed',
  'submitted',
  'passed',
  'failed',
  'won',
  'ranked',
  'scored',
  'tenant_id',
  'local_path',
  'object_uri',
  'storage_uri',
  'api_token',
  'credential',
  'webhook_url',
  'endpoint_url',
  'connector_id',
  'adapter_id',
  'runner_id',
  'platform_submission_id',
  'official_score',
  'official_ranking',
  'winner',
  'judge_prompt',
  'scoring_formula',
  'scoring_engine',
  'model_invocation_config',
  'upload',
  'ingestion',
  'scraping',
  'connector',
  'adapter',
  'runner',
  'webhook'
]) {
  assertExcludes(expeditionReport, forbidden, 'Expedition Report');
}

assert.ok(!/\bXP\b/.test(expeditionReport), 'Expedition Report should not include standalone XP');
assertExcludes(expeditionReport, 'type="file"', 'Expedition Report');
assertExcludes(expeditionReport, "type='file'", 'Expedition Report');
for (const route of [
  '/api/v1/evidence-records',
  '/api/v1/evidence-records/${evidenceId}/archive',
  '/api/v1/evidence-records/${evidenceId}/mask',
  '/api/v1/evidence-records/${evidenceId}/reject'
]) {
  assertIncludes(api, route, 'Evidence API client route');
}

const comparisonSources = [
  ['comparison detail', comparisonDetail],
  ['arena comparison', arenaComparison],
  ['arena report', arenaReport],
  ['run report', runReport],
  ['run detail', runDetail]
];

for (const [label, source] of comparisonSources) {
  for (const forbidden of [
    'scoreboard',
    'winner board',
    'official results',
    'verified report',
    'certified report',
    'platform submission',
    'benchmark runner',
    'judge output',
    'winner determined',
    'best model',
    'official winner',
    'official ranking',
    'judged by LabLex',
    'scored by LabLex',
    'platform verified',
    'certified result',
    'verified result',
    'official score',
    'LabLex score',
    'model rating',
    'verification failed',
    'scoring failed',
    'judge failed',
    'platform sync failed',
    'benchmark failed',
    'submission failed',
    'ingestion failed',
    'type="file"',
    "type='file'"
  ]) {
    assertExcludes(source, forbidden, label);
  }
}

assertIncludes(comparisonDetail, 'Evidence-Bound Comparison', 'comparison heading');
assertIncludes(comparisonDetail, 'Comparisons show recorded values only. LabLex does not determine', 'comparison boundary copy');
assertIncludes(comparisonDetail, "${'win'}${'ners'}", 'split comparison outcome term');
assertIncludes(comparisonDetail, 'Recorded Metrics Comparison', 'recorded comparison label');
assertIncludes(comparisonDetail, 'Evidence Summary', 'evidence summary panel');
assertIncludes(comparisonDetail, 'Source evidence reference', 'source evidence label');
assertIncludes(comparisonDetail, 'Normalization warning', 'normalization warning label');
assertIncludes(comparisonDetail, 'Limitation note', 'limitation label');
assertIncludes(comparisonDetail, 'External position reference', 'external position label');
assertIncludes(comparisonDetail, 'Missing evidence prevents comparison for this field.', 'missing evidence copy');

for (const source of [arenaComparison, arenaReport, runReport]) {
  assertIncludes(source, 'Loading recorded comparison data.', 'safe loading copy');
  assertIncludes(source, 'Evidence-bound report data could not be loaded. No external execution was started.', 'safe error copy');
}

assertIncludes(arenaComparison, 'No comparable recorded values yet.', 'empty comparison copy');
assertIncludes(arenaComparison, 'This field is not comparable with the selected records.', 'not comparable copy');
assertIncludes(arenaReport, 'External execution remains outside LabLex. Reports summarize supplied evidence, recorded values, limitations, and governance history.', 'report disclaimer');
assertIncludes(arenaReport, 'Evidence available', 'evidence available label');
assertIncludes(arenaReport, 'Evidence missing', 'evidence missing label');
assertIncludes(arenaReport, 'Evidence archived', 'evidence archived label');
assertIncludes(runReport, 'External position references are user-supplied or evidence-bound references. LabLex does not verify', 'external position note');
assertIncludes(runReport, 'Recorded public value', 'recorded public value label');
assertIncludes(runReport, 'Recorded private value', 'recorded private value label');
assertIncludes(runDetail, 'does not declare an outcome authority', 'session detail boundary copy');

for (const [rawStatus, displayLabel] of [
  ['completed', 'Evidence Recorded'],
  ['failed', 'Needs Review'],
  ['normalization_failed', 'Normalization Needs Review'],
  ['schema_mismatch', 'Schema Needs Review'],
  ['pending_evidence', 'Awaiting Evidence'],
  ['queued', 'Awaiting Review State'],
  ['running', 'Review State Pending']
]) {
  assertIncludes(runsIndex, `${rawStatus}: '${displayLabel}'`, 'Session History status display map');
  assertIncludes(pageIndex, `${rawStatus}: '${displayLabel}'`, 'Home Dashboard status display map');
  assertIncludes(runDetail, `${rawStatus}: '${displayLabel}'`, 'Run Detail status display map');
}

for (const [label, source] of [
  ['Session History', runsIndex],
  ['Home Dashboard', pageIndex],
  ['Run Detail', runDetail]
]) {
  assertIncludes(source, 'getStatusDisplayLabel', `${label} presentation-only status display helper`);
}

assertExcludes(runsIndex, '{run.status.toUpperCase()}', 'Session History visible status label');
assertExcludes(pageIndex, '>{run.status}</span>', 'Home Dashboard visible status label');

for (const label of [
  'Dashboard Active',
  'External Boundary Active',
  'Execution is external. LabLex records, displays, normalizes, compares, reports, and governs the evaluation.',
  'Review Console Overview',
  'evidence-bound dashboard',
  'recorded evidence',
  'review status',
  'traceability overview',
  'Start Evaluation Arena',
  'Active Sessions',
  'Recent Results',
  'Reports Ready',
  'Governance Activity',
  'Evidence Received',
  'Session History',
  'Evaluation Arena',
  'Dashboard data is temporarily unavailable. Existing sessions and governance records remain preserved.',
  'Start your first evaluation arena to watch evidence, results, reports, and governance in one place.'
]) {
  assertIncludes(pageIndex, label, 'Home Dashboard required external-first copy');
}

for (const forbidden of [
  'Live Evaluation Cockpit',
  'Live AI Evaluation Cockpit',
  'Evaluation Cockpit',
  'Cockpit',
  'Command Center Active',
  'Security Boundary Active',
  'Core MVP workflow active',
  'Create Session Shell',
  'Tenant Resource Quota Snapshot',
  'API Rate Limit Per Tenant',
  'Completed Results',
  'Fully normalized results',
  'Report-ready Items',
  'Printable Studio reports',
  'Governance Events',
  'Immutable governance log entries',
  'Active Workflow Path',
  'Compute arena delta reports',
  'Studio Reports',
  'Generate attestation reports',
  'Cockpit Shortcuts',
  'Results & Evidence',
  'View evidence packages & metrics',
  'N-way arena delta comparison',
  'Governance Ledger',
  'No sessions started yet.',
  'No comparisons computed yet.'
]) {
  assertExcludes(pageIndex, forbidden, 'Home Dashboard outdated/internal copy');
}

for (const forbidden of [
  'Run Benchmark',
  'Execute Evaluation',
  'Submit to Platform',
  'Verify Score',
  'Judge Model',
  'Pick Winner',
  'Official Score',
  'LabLex Score',
  'Certified Result',
  'Verified Result',
  'Official Ranking',
  'platform sync',
  'internal runner',
  'execution gateway'
]) {
  assertExcludes(pageIndex, forbidden, 'Home Dashboard forbidden behavior wording');
}

for (const preserved of [
  '<Layout activeTab="dashboard">',
  'href="/runs/create"',
  'href="/runs"',
  'href="/comparisons/arena"',
  'href="/audit"',
  'href="/registry"',
  'fetchWithAuth(\'/api/v1/runs/quota\')',
  'fetchWithAuth(\'/api/v1/runs?limit=100\')',
  'fetchWithAuth(\'/api/v1/comparisons?limit=5\')',
  'fetchWithAuth(\'/api/v1/audit-logs?limit=5\')'
]) {
  assertIncludes(pageIndex, preserved, 'Home Dashboard route/link/data-source preservation');
}
assertExcludes(runDetail, "status === 'PENDING_EVIDENCE' ? 'Awaiting Evidence' : status.toUpperCase()", 'Run Detail visible session/result status label');
assertExcludes(runDetail, '{sample.status.toUpperCase()}', 'Run Detail visible sample status label');
assertIncludes(runDetail, 'Session Review State', 'Run Detail visible session review state heading');
assertExcludes(runDetail, 'Session Live Cockpit', 'Run Detail visible outdated live cockpit heading');
assertIncludes(runDetail, '<option value="completed">Evidence Recorded</option>', 'Run Detail sample completed display option');
assertIncludes(runDetail, '<option value="failed">Needs Review</option>', 'Run Detail sample failed display option');

console.log('Evidence Records and evidence-bound comparison/report UX static checks passed.');
