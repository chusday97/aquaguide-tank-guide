import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

if (process.argv.includes('--preflight') || process.argv.includes('--seal') || process.argv.includes('--check-task-scope')) {
  const { runPreflightCli } = await import('./aqua-authority-preflight.mjs');
  process.exit(await runPreflightCli());
}

const root = resolve(import.meta.dirname, '..');
const rootAuthorityFiles = [
  'PRODUCT.md',
  'RULES.md',
  'CURRENT_STATE.md',
  'BACKLOG.md',
  'DECISIONS.md',
  'ACCEPTANCE.md',
  'CONSTRAINTS.yaml',
  'FROZEN.yaml',
];

const requiredAuthorityStructure = [
  ...rootAuthorityFiles,
  'docs/architecture.md',
  'docs/data-contracts.md',
  'docs/design-system.md',
  'evals/README.md',
  'evals/cases/README.md',
  'evals/regression/README.md',
  'evals/badcases/README.md',
  '.ai/BOOTSTRAP.md',
  '.ai/WORK_PROTOCOL.md',
  '.ai/CHANGELOG.md',
];

for (const relative of requiredAuthorityStructure) {
  assert.equal(existsSync(resolve(root, relative)), true, `Project Authority structure must exist: ${relative}`);
}

const agents = readFileSync(resolve(root, 'AGENTS.md'), 'utf8');
for (const relative of rootAuthorityFiles) {
  assert.match(agents, new RegExp(relative.replace(/[.*+?^$()|[\]\\]/g, '\\$&')), `AGENTS.md must route through ${relative}`);
}
assert.match(agents, /\.ai\/BOOTSTRAP\.md/);
assert.match(agents, /\.ai\/WORK_PROTOCOL\.md/);
assert.match(agents, /docs\//);
assert.match(agents, /evals\//);

const projectProduct = readFileSync(resolve(root, 'PRODUCT.md'), 'utf8');
const projectRules = readFileSync(resolve(root, 'RULES.md'), 'utf8');
const projectState = readFileSync(resolve(root, 'CURRENT_STATE.md'), 'utf8');
const projectBacklog = readFileSync(resolve(root, 'BACKLOG.md'), 'utf8');
const projectDecisions = readFileSync(resolve(root, 'DECISIONS.md'), 'utf8');
const projectAcceptance = readFileSync(resolve(root, 'ACCEPTANCE.md'), 'utf8');
const constraints = readFileSync(resolve(root, 'CONSTRAINTS.yaml'), 'utf8');
const frozen = readFileSync(resolve(root, 'FROZEN.yaml'), 'utf8');

assert.match(projectProduct, /Aqua should know the user's current aquarium context/);
assert.match(projectRules, /Deterministic authority owns the verdict/);
assert.match(projectRules, /No Production deploy/);
assert.match(projectRules, /Root-cause gate/);
assert.match(projectRules, /No broad refactor, page-wide redesign, data regeneration, architecture change, bulk migration, or cross-module rewrite is allowed from an unproven hypothesis/);
assert.match(projectState, /Aqua RAG M0/);
assert.match(projectState, /parent-m0-evaluation/);
assert.match(projectState, /Production.*BLOCKED/);
assert.match(projectBacklog, /P0/);
assert.match(projectBacklog, /P1/);
assert.match(projectBacklog, /P2/);
assert.match(projectDecisions, /Unknown remains unknown/);
assert.match(projectDecisions, /Prove root cause before broad change/);
assert.match(projectAcceptance, /A local green build is never enough/);
assert.match(constraints, /verdict_authority: deterministic_reviewed_rules/);
assert.match(constraints, /deploy_without_explicit_authorization: false/);
assert.match(constraints, /root_cause_required_before_broad_change: true/);
assert.match(constraints, /fix_target: earliest_proven_divergence/);
assert.match(frozen, /Hard biological conflicts cannot be overridden/);
assert.match(frozen, /Production mutation requires explicit authorization/);
assert.match(frozen, /Do not perform broad changes from an unproven root-cause hypothesis/);
assert.match(readFileSync(resolve(root, '.ai/BOOTSTRAP.md'), 'utf8'), /Root Project Authority wins/);
assert.match(readFileSync(resolve(root, '.ai/WORK_PROTOCOL.md'), 'utf8'), /Do not:/);

const docsReadmePath = resolve(root, 'docs/README.md');
const docsReadme = readFileSync(docsReadmePath, 'utf8');

assert.match(docsReadme, /最后核对：2026-11-05/);
assert.match(docsReadme, /Project Authority 的唯一入口在仓库根目录/);
assert.match(docsReadme, /CURRENT_STATE\.md/);
assert.match(docsReadme, /BACKLOG\.md/);
assert.match(docsReadme, /ACTIVE_STAGE_CONTRACT\.md/);
assert.match(docsReadme, /readiness:production-preflight/);
const currentSection = docsReadme.split('## 历史资料')[0];
for (const forbidden of [
  'PROJECT_TRUTH.md',
  'UX_REFACTOR_PRD.md',
  'UX_REFACTOR_CONCEPTS.md',
  'UX_REFACTOR_INTERACTION.md',
  'UX_REFACTOR_TECH.md',
  'aquaguide_functional_analysis.md',
  'interaction_review.md',
  'UX_NAVIGATION_AUDIT.md',
  'DEPLOYMENT_STATE.md',
  'CURRENT_PRODUCT_STATUS.md',
  'interaction-rules.md',
]) {
  assert.equal(currentSection.includes(forbidden), false, `current docs map must not route through historical/missing source: ${forbidden}`);
}

const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g;
for (const match of docsReadme.matchAll(linkPattern)) {
  const href = match[1].trim();
  if (!href || href.startsWith('#') || /^(https?:|mailto:)/.test(href)) continue;
  const clean = href.split('#')[0].split('?')[0];
  assert.equal(existsSync(resolve(dirname(docsReadmePath), clean)), true, `docs/README.md link must resolve: ${href}`);
}

const productStatus = readFileSync(resolve(root, 'docs/01-definition/CURRENT_PRODUCT_STATUS.md'), 'utf8');
assert.match(productStatus, /历史快照/);
assert.match(productStatus, /CURRENT_STATE\.md/);
assert.match(productStatus, /不再是当前能力 authority/);

const routing = readFileSync(resolve(root, 'docs/CONTEXT_ROUTING.md'), 'utf8');
assert.match(routing, /CURRENT_STATE\.md/);
assert.match(routing, /BACKLOG\.md/);
assert.match(routing, /ACTIVE_STAGE_CONTRACT\.md/);
const crossSession = readFileSync(resolve(root, '.ai/CROSS_SESSION_START.md'), 'utf8');
assert.match(crossSession, /AGENTS\.md/);
assert.match(crossSession, /CURRENT_STATE\.md/);
const activeStage = readFileSync(resolve(root, '.ai/ACTIVE_STAGE_CONTRACT.md'), 'utf8');
assert.match(activeStage.slice(0, 600), /混养 M1→M2/); // product P0 wins; RAG contract is an independent failed gate
assert.match(activeStage.slice(0, 800), /Production.*BLOCKED/);
assert.match(projectBacklog, /^> \*\*CURRENT PRODUCT P0[^\n]*M1[^\n]*M2\*\*/m);
const roadmap = readFileSync(resolve(root, 'docs/04-planning/PRODUCT_GAPS_AND_ROADMAP.md'), 'utf8');
assert.match(roadmap, /记录日期：2026-10-17/);
assert.match(roadmap, /\| P1-05 \|[^\n]+\| 已完成 \|/);

const historical = [
  'docs/PROJECT_TRUTH.md',
  'docs/03-development/DEPLOYMENT_STATE.md',
  'docs/01-definition/UX_REFACTOR_PRD.md',
  'docs/02-design/UX_REFACTOR_CONCEPTS.md',
  'docs/02-design/UX_REFACTOR_INTERACTION.md',
  'docs/03-development/UX_REFACTOR_TECH.md',
];
for (const relative of historical) {
  const head = readFileSync(resolve(root, relative), 'utf8').slice(0, 1400);
  assert.match(head, /历史|Historical|Superseded/, `${relative} must declare historical/superseded status near the top`);
}

const registry = readFileSync(resolve(root, 'docs/HISTORICAL_EVIDENCE.md'), 'utf8');
assert.match(registry, /当前文档入口/);
assert.doesNotMatch(registry, /Start from \[Project Truth\]/);

console.log('documentation authority map verified: canonical Project Authority + docs map are present, historical sources remain quarantined, and P1-05 is closed');
const { validateStatic, compareSnapshots, recordHandoff, verifyAquaChatTaskOwnership, AQUA_CHAT_TASK_IDS } = await import('./aqua-authority-preflight.mjs');
const authorityFixture = Object.fromEntries(
  ['AGENTS.md','.ai/BOOTSTRAP.md','.ai/WORK_PROTOCOL.md','.ai/CROSS_SESSION_START.md',
   'docs/PROJECT_FILE_AUTHORITY_INDEX.md','PRODUCT.md','RULES.md','CURRENT_STATE.md',
   'BACKLOG.md','DECISIONS.md','ACCEPTANCE.md','CONSTRAINTS.yaml','FROZEN.yaml',
   '.ai/ACTIVE_STAGE_CONTRACT.md'].map(path => [path, readFileSync(resolve(root,path),'utf8')])
);
assert.deepEqual(validateStatic(authorityFixture, root), [], 'real current P0 / workspace / Supersedes must agree');
assert.ok(validateStatic(authorityFixture, resolve(root,'../aqua-v5-acceptance-worktree')).some(x=>x.startsWith('WRONG_WORKSPACE')));
const staleProtocol = { ...authorityFixture, '.ai/WORK_PROTOCOL.md': authorityFixture['.ai/WORK_PROTOCOL.md'].replace('RAG M0只保留独立未通过门禁','RAG M0 is the only active milestone') };
assert.ok(validateStatic(staleProtocol,root).includes('STALE_EXECUTION_POLICY'), 'old M0 priority cannot reactivate');
const staleDecision = { ...authorityFixture, 'DECISIONS.md': authorityFixture['DECISIONS.md'].replace('Supersedes (priority only):','Old decisions still active:') };
assert.ok(validateStatic(staleDecision,root).includes('P0_OR_SUPERSESSION_CONFLICT'), 'Supersedes is mandatory');
for (const [path, marker] of [
  ['CURRENT_STATE.md', 'COMPATIBILITY_M1_PASS'],
  ['BACKLOG.md', 'CURRENT PRODUCT P0'],
  ['ACCEPTANCE.md', 'ACTIVE CURRENT P0'],
]) {
  const lines = authorityFixture[path].split('\n');
  const declaration = lines.find(line => line.startsWith('> **' + marker + ' · '));
  assert.ok(declaration, 'current declaration exists in ' + path);
  const longSummary = { ...authorityFixture, [path]: lines.toSpliced(2, 0, '> ' + '最新摘要 '.repeat(1000)).join('\n') };
  assert.deepEqual(validateStatic(longSummary, root), [], 'long summaries cannot hide the current declaration');
  for (const replacement of [
    '历史记录引用 ' + marker + ' 和混养 M1→M2',
    declaration.replace('混养 M1→M2', '过时阶段'),
    declaration + '\n' + declaration,
  ]) {
    const conflict = { ...authorityFixture, [path]: authorityFixture[path].replace(declaration, replacement) };
    assert.ok(validateStatic(conflict, root).includes('P0_OR_SUPERSESSION_CONFLICT'), path + ' rejects stale or ambiguous declarations');
  }
}
const baselineExample={root,branch:'main',head:'e446d987',files:[{path:'existing-dirty.ts',status:' M',sha256:'abc',bytes:10}]};
assert.deepEqual(compareSnapshots(baselineExample,structuredClone(baselineExample)),[], 'registered Dirty must be preserved');
assert.ok(compareSnapshots(baselineExample,{...baselineExample,files:[]}).some(x=>x.includes('UNREGISTERED_DIRTY_CHANGE')));
assert.ok(compareSnapshots(baselineExample,{...baselineExample,head:'other'}).includes('HEAD_CHANGED'));
const receiptPath=resolve(root,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json');
const beforeReceipt=existsSync(receiptPath)?readFileSync(receiptPath):null;
assert.throws(()=>recordHandoff(root,baselineExample,{status:'待验收',scope:'negative test',next:'none',evidence:'AGENTS.md'},()=>{throw new Error('simulated write denial')}),/simulated write denial/);
assert.deepEqual(existsSync(receiptPath)?readFileSync(receiptPath):null,beforeReceipt,'failed write never marks progress as synced');
assert.throws(()=>recordHandoff(root,baselineExample,{status:'已发布',scope:'negative',next:'none',evidence:'AGENTS.md'}),/RELEASE_REQUIRES_SEPARATE_AUTHORIZATION/);

// The same root Authority now teaches seven narrowly owned chat roles.
// This unit validates the voluntary task-domain gate only. It does NOT
// assert a WebCodex Host-wide project lock or create one.
const chatStart=authorityFixture['.ai/CROSS_SESSION_START.md'];
for(const [id,keyword] of [
  ['T0','Controller'],['T1','Species & Reviewer'],['T2','Compatibility Domain'],
  ['T3','RAG'],['T4','My Aquarium'],['T5','UI/UX'],['T6','Integration/Release'],
]) {
  assert.match(chatStart,new RegExp('\\| 0[0-6] / '+id+' \\| [^\\n]*'+keyword),
    'the existing cross-session entry must route '+id);
}
assert.match(chatStart,/not proven technically exclusive/);
assert.match(authorityFixture['AGENTS.md'],/服务端互斥锁/);
assert.match(authorityFixture['.ai/WORK_PROTOCOL.md'],/NOT VERIFIED\/NOT INSTALLED/);
for(const [role,path] of [
  ['T0','AGENTS.md'],
  ['T1','src/data/catalogFieldReviews.ts'],
  ['T2','src/lib/tankCompatibilityEngine.ts'],
  ['T3','apps/api/src/aquarium-qa-answer-service.ts'],
  ['T4','src/services/aquarium-state.ts'],
  ['T5','src/components/CompatibilityRiskCalculator.tsx'],
  ['T6','scripts/aqua-authority-preflight.mjs'],
]) assert.deepEqual(verifyAquaChatTaskOwnership(role,[path]),[],
  'valid role owns '+path);
for(const [role,path] of [
  ['T1','src/lib/tankCompatibilityEngine.ts'],
  ['T2','src/components/CompatibilityRiskCalculator.tsx'],
  ['T3','src/data/catalogFieldReviews.ts'],
  ['T4','apps/api/src/aquarium-qa-answer-service.ts'],
  ['T5','src/services/compatibility/compatibility-positive-proof-gate.ts'],
  ['T6','src/data/compatibilityEvidence.ts'],
  ['T2','src/unknown/undispatched.ts'],
  ['T9','src/services/compatibility/compatibility-positive-proof-gate.ts'],
]) assert.ok(verifyAquaChatTaskOwnership(role,[path]).length>0,
  'cross-role/unassigned task must be blocked by explicit task-id check');
assert.ok(verifyAquaChatTaskOwnership('T2',[
  'src/lib/tankCompatibilityEngine.ts',
  'src/components/CompatibilityRiskCalculator.tsx',
]).some(x=>x.startsWith('CHAT_TASK_OWNER_MISMATCH:')),
'one authorized file cannot mask an unauthorized file in an exact batch');
// T6-FOCUS9_FISHDATA_EXACT_OWNER_MAPPING_01: exact catalog file only.
const exactFishData = 'src/data/fishData.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[exactFishData]),[]);
for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T1'))
  assert.deepEqual(verifyAquaChatTaskOwnership(role,[exactFishData]),
    [`CHAT_TASK_OWNER_MISMATCH:${role}:${exactFishData}:T1`]);
for (const adjacent of ['src/data/fishData-copy.ts','src/data/fishData-legacy.ts'])
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[adjacent]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
console.log('T6 Focus9 fishData exact T1 owner PASS (1 positive, 6 other roles denied, 2 nearby denied)');
// T6-EXACT_EXISTING_USER_CONCLUSION_TEST_OWNER_01: reuse old test, no new script.
const legacyUserConclusion = 'scripts/test-compatibility-user-conclusion.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[legacyUserConclusion]),[], 'exact existing test must belong to T2');
for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(role,[legacyUserConclusion]),
    [`CHAT_TASK_OWNER_MISMATCH:${role}:${legacyUserConclusion}:T2`]);
}
for (const adjacent of ['scripts/test-compatibility-user-conclusions.ts','scripts/test-compatibility-user-conclusion-copy.ts']) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[adjacent]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
}
console.log('T6 existing user-conclusion exact T2 owner PASS (1 positive, 6 other roles denied, 2 nearby denied)');
// T6 exact positive-proof source owner. Explicitly deny neighbors and other roles.
const legacyPositiveProof = 'scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[legacyPositiveProof]),[],
  'positive-proof existing regression belongs only to T2');
for (const otherRole of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(otherRole,[legacyPositiveProof]),
    [`CHAT_TASK_OWNER_MISMATCH:${otherRole}:${legacyPositiveProof}:T2`],
    'no cross-owner legacy positive-proof source editing');
}
for (const adjacent of [
  'scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts.bak',
  'scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261122.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[adjacent]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`],
    'adjacent proof scripts remain unassigned');
}
console.log('T6 original T2 positive-proof owner PASS (1 positive, 6 foreign, 2 adjacent denied)');
// T6: exact preexisting RAG compatibility safety tests, not a scripts/ wildcard.
// T6: exact preexisting RAG compatibility safety tests, not a scripts/ wildcard.
for (const test of [
  'scripts/test-aqua-rag-freephrasing-compatibility-20261130.ts',
  'scripts/test-aqua-rag-m0-compatibility-domain-projection-20261130.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T3', [test]), []);
  for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T3'))
    assert.deepEqual(verifyAquaChatTaskOwnership(role, [test]),
      [`CHAT_TASK_OWNER_MISMATCH:${role}:${test}:T3`]);
}
for (const nearby of [
  'scripts/test-aqua-rag-freephrasing-compatibility-copy-20261130.ts',
  'scripts/test-aqua-rag-m0-compatibility-domain-projection-copy-20261130.ts',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T3', [nearby]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${nearby}`]);
console.log('T6 two exact T3 RAG test owners PASS (2 positive, 12 foreign and 2 adjacent denied)');
// T6-EXACT_DYNAMIC_ONBOARDING_TEST_OWNER_01: only this preexisting canary is T2-owned.
const existingDynamicCanary = 'scripts/test-compatibility-dynamic-onboarding.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[existingDynamicCanary]),[], 'existing dynamic canary must belong to T2');
for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(role,[existingDynamicCanary]),
    [`CHAT_TASK_OWNER_MISMATCH:${role}:${existingDynamicCanary}:T2`]);
}
for (const adjacent of ['scripts/test-compatibility-dynamic-onboardings.ts','scripts/test-compatibility-dynamic-onboarding-copy.ts']) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[adjacent]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
}
console.log('T6 exact dynamic-onboarding canary T2 owner PASS (1 positive, 6 other roles denied, 2 nearby denied)');
// T6_TWO_EXISTING_PH_TEST_EXACT_OWNER_MAPPING_20261209: positive & adjacent negative.
for (const exact of [
  'scripts/test-aqua-home-identity-held-legacy-ph-evidence-20261201.ts',
  'scripts/test-aqua-home-unreviewed-ph-legacy-20261201.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2', [exact]), []);
  for (const other of AQUA_CHAT_TASK_IDS.filter(role => role !== 'T2'))
    assert.deepEqual(verifyAquaChatTaskOwnership(other, [exact]),
      [`CHAT_TASK_OWNER_MISMATCH:${other}:${exact}:T2`]);
}
for (const adjacent of [
  'scripts/test-aqua-home-identity-held-legacy-ph-evidence-copy-20261201.ts',
  'scripts/test-aqua-home-unreviewed-ph-legacy-copy-20261201.ts',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T2', [adjacent]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
console.log('T6 two existing household pH test owners PASS (2 positive, all other roles + adjacent denied)');
// T6_GH_IDENTITY_TWO_EXISTING_TEST_OWNER_MAP_20261209: exact positive/negative.
for (const exact of [
  'scripts/test-compatibility-core-field-coverage.ts',
  'scripts/test-compatibility-real-pairs-and-triples-20261117.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2', [exact]), []);
  for (const other of AQUA_CHAT_TASK_IDS.filter(role => role !== 'T2'))
    assert.deepEqual(verifyAquaChatTaskOwnership(other, [exact]),
      [`CHAT_TASK_OWNER_MISMATCH:${other}:${exact}:T2`]);
}
for (const adjacent of [
  'scripts/test-compatibility-core-field-coverage-copy.ts',
  'scripts/test-compatibility-real-pairs-and-triples-copy-20261117.ts',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T2', [adjacent]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
console.log('T6 exact GH and identity existing tests Owner PASS (2 allowed, 12 foreign denied, 2 adjacent denied)');
// T6-LEGACY_GH_REAL_DECISION_PROJECTION_TEST_EXACT_OWNER_20261210:
// Exact original GH test belongs to T2, but adjacent spellings and all
// other task owners must remain denied. This grants NO GH fact signoff.
const legacyGhProjectionTest = 'scripts/test-aqua-reviewed-gh-compatibility-20261121.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[legacyGhProjectionTest]),[]);
for(const foreign of AQUA_CHAT_TASK_IDS.filter(x=>x!=='T2'))
  assert.deepEqual(verifyAquaChatTaskOwnership(foreign,[legacyGhProjectionTest]),
    ['CHAT_TASK_OWNER_MISMATCH:'+foreign+':'+legacyGhProjectionTest+':T2']);
for(const adjacent of [
  'scripts/test-aqua-reviewed-gh-compatibility-copy-20261121.ts',
  'scripts/test-aqua-reviewed-gh-compatibilities-20261121.ts',
])
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[adjacent]),
    ['CHAT_TASK_OWNER_UNASSIGNED:'+adjacent]);
console.log('T6 legacy GH exact T2 owner PASS (1 positive, 6 role negatives, 2 neighboring paths denied)');

// T6_COMPATIBILITY_DOCS_NINE_OUTPUT_EXACT_OWNER_MAPPING_20261209: no wildcard.
for (const exact of [
  'docs/compatibility_core_field_coverage.json',
  'docs/compatibility_core_field_backlog.json',
  'docs/compatibility_fast_lane_research_packets.json',
  'docs/compatibility_taxon_research_plan.json',
  'docs/compatibility_genus_authority_research_plan.json',
  'docs/compatibility_research_debt_routing.json',
  'docs/compatibility_identity_debt_routing.json',
  'docs/compatibility_identity_bulk_queue.json',
  'docs/compatibility_core_field_coverage.csv',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[exact]),[]);
  for (const other of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2'))
    assert.deepEqual(verifyAquaChatTaskOwnership(other,[exact]),
      [`CHAT_TASK_OWNER_MISMATCH:${other}:${exact}:T2`]);
}
for(const adjacent of [
  'docs/compatibility_core_field_backlog-copy.json',
  'docs/compatibility_core_field_coverage-copy.csv',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T2',[adjacent]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`]);
console.log('T6 nine exact generated coverage docs Owner PASS (9 positive, 54 foreign, 2 adjacent denied)');
// T6_PUBLIC_SPECIES_PROFILE_SOURCE_EXACT_OWNER_MAPPING_20261209.
for (const exact of ['apps/api/src/content-mappers.ts','apps/api/src/routes/content.ts']) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T6',[exact]),[]);
  for (const foreign of AQUA_CHAT_TASK_IDS.filter(role=>role!=='T6'))
    assert.deepEqual(verifyAquaChatTaskOwnership(foreign,[exact]),
      [`CHAT_TASK_OWNER_MISMATCH:${foreign}:${exact}:T6`]);
}
for (const sibling of ['apps/api/src/content-mappers-copy.ts','apps/api/src/routes/content-copy.ts'])
  assert.deepEqual(verifyAquaChatTaskOwnership('T6',[sibling]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${sibling}`]);
console.log('T6 exact public species live profile overlay owner PASS (2 positive, 12 foreign and 2 adjacent denied)');
// T6-FOCUS9_REVIEWER_INTAKE_EXACT_OWNER_MAP_01: no wildcard expansion.
const focus9OriginalReviewerT1Files = [
  'evaluation/product/aqua-m2-focus60-nine-behavior-existing-reviewer-batch-20261205.json',
  'evaluation/product/aqua-m2-focus60-nine-behavior-verified-source-passages-20261205.json',
  'scripts/test-aqua-t1-focus9-original-reviewer-html-20261205.ts',
];
for (const file of focus9OriginalReviewerT1Files) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[file]),[], 'Focus9 T1 exact source file owner '+file);
  for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T1')) {
    assert.deepEqual(verifyAquaChatTaskOwnership(role,[file]),
      [`CHAT_TASK_OWNER_MISMATCH:${role}:${file}:T1`], 'Focus9 cross-owner denied '+role+'/'+file);
  }
}
for (const adjacent of [
  'evaluation/product/aqua-m2-focus60-nine-behavior-existing-reviewer-batch-extra-20261205.json',
  'evaluation/product/aqua-m2-focus60-nine-behavior-verified-source-passages-copy-20261205.json',
  'scripts/test-aqua-t1-focus9-original-reviewer-html-extra-20261205.ts',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T1',[adjacent]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`], 'Focus9 adjacent paths must remain unassigned');
console.log('T6 Focus9 Reviewer exact owner map PASS (3 T1 positive + 18 cross-owner negative + 3 nearby denied)');
// T6_CATALOG12_IDENTITY_DRAFT_EXACT_ADMIN_OWNER_MAP_20261209: three paths only.
const identityDraftAdminPaths = [
  'packages/contracts/src/content-admin.ts',
  'apps/api/src/routes/admin.ts',
  'supabase/migrations/202612090001_species_identity_draft_safe_publication.sql',
];
for (const file of identityDraftAdminPaths) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T6',[file]),[], 'exact draft Admin T6 owner '+file);
  for (const role of AQUA_CHAT_TASK_IDS.filter(value => value!=='T6'))
    assert.deepEqual(verifyAquaChatTaskOwnership(role,[file]),
      ['CHAT_TASK_OWNER_MISMATCH:'+role+':'+file+':T6']);
}
for (const nearby of [
  'packages/contracts/src/content-admin.private.ts',
  'apps/api/src/routes/admin-identity.ts',
  'supabase/migrations/202612090002_species_identity_draft_safe_publication.sql',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T6',[nearby]),
  ['CHAT_TASK_OWNER_UNASSIGNED:'+nearby], 'no broad Admin ownership');
console.log('T6 catalog12 identity-draft 3-file exact owner PASS');
// T6-EXACT_11_RUNTIME_OWNER_MAP_01: exact T0-approved source ownership.
// No directory wildcards, science approval, release licence, or Host lock.
const exactElevenRuntimeOwners = [
  ["packages/contracts/src/catalog.ts", "T6"],
  ["src/App.tsx", "T5"],
  ["src/data/aquaM2Focus60.ts", "T1"],
  ["src/data/careImagePublication.ts", "T6"],
  ["src/data/generated/aqua-m2-95-field-review-batch-20261128.json", "T1"],
  ["src/data/researchObservations.ts", "T1"],
  ["src/data/runtimeCompatibilityRegistry.ts", "T2"],
  ["src/lib/compatibility/canonical-result.adapter.ts", "T2"],
  ["src/modules/assistant/assistant.service.ts", "T3"],
  ["src/modules/assistant/assistant.stream.ts", "T3"],
  ["src/services/navigation/navigation-stack.service.ts", "T5"],
];
for (const [file, owner] of exactElevenRuntimeOwners) {
  assert.deepEqual(verifyAquaChatTaskOwnership(owner,[file]),[],
    'exact T0 owner must possess only its path: ' + file);
  for (const otherRole of AQUA_CHAT_TASK_IDS.filter(id => id !== owner)) {
    assert.deepEqual(verifyAquaChatTaskOwnership(otherRole,[file]),
      ['CHAT_TASK_OWNER_MISMATCH:' + otherRole + ':' + file + ':' + owner],
      'all cross-owner edits forbidden for ' + file + '/' + otherRole);
  }
}
const adjacentUnassignedRuntimePaths = [
  'packages/contracts/src/catalog.private.ts',
  'src/App.preview.tsx',
  'src/data/aquaM2Focus60Extra.ts',
  'src/data/careImagePublication2.ts',
  'src/data/generated/aqua-m2-95-field-review-batch-20261128.extra.json',
  'src/data/researchObservations2.ts',
  'src/data/runtimeCompatibilityRegistry2.ts',
  'src/lib/compatibility/canonical-result.adapter.v2.ts',
  'src/modules/assistant/assistant.service.v2.ts',
  'src/modules/assistant/assistant.stream.v2.ts',
  'src/services/navigation/navigation-stack.service.v2.ts',
];
for (const nearby of adjacentUnassignedRuntimePaths) {
  for (const owner of AQUA_CHAT_TASK_IDS) {
    assert.deepEqual(verifyAquaChatTaskOwnership(owner,[nearby]),
      ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby],
      'nearby path must remain unowned: ' + nearby);
  }
}
assert.deepEqual(verifyAquaChatTaskOwnership('T5',[
  'src/App.tsx','src/modules/assistant/assistant.service.ts'
]),['CHAT_TASK_OWNER_MISMATCH:T5:src/modules/assistant/assistant.service.ts:T3'],
'mixed exact good and foreign path must fail');
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[
  'src/data/runtimeCompatibilityRegistry.ts','src/data/researchObservations.ts'
]),['CHAT_TASK_OWNER_MISMATCH:T2:src/data/researchObservations.ts:T1'],
'mixed T2/T1 source edit scope must fail');
console.log('Aqua T6 11 exact runtime owner PASS (11 owner positive, 66 foreign, 77 neighbor and 2 mixed negative)');

// T6-AQUARIUMS_PLANNED_STOCKING_EXACT_OWNER_MAP_01:
const exactAquariumStockingRoute = 'apps/api/src/routes/aquariums.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T4',[exactAquariumStockingRoute]), [],
  'T4 owns only the exact existing aquarium species API path');
for (const role of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T4')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(role,[exactAquariumStockingRoute]),
    [`CHAT_TASK_OWNER_MISMATCH:${role}:${exactAquariumStockingRoute}:T4`],
    'other chat owner cannot modify aquarium API path: '+role);
}
for(const adjacent of [
  'apps/api/src/routes/aquariums-new.ts',
  'apps/api/src/routes/aquariums.ts.bak',
  'apps/api/src/routes/aquarium.ts',
  'apps/api/src/routes/other-aquarium-routes.ts',
]){
  assert.deepEqual(verifyAquaChatTaskOwnership('T4',[adjacent]),
    ['CHAT_TASK_OWNER_UNASSIGNED:'+adjacent],
    'unrelated aquarium routes remain unassigned');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T4',[
  exactAquariumStockingRoute,
  'apps/api/src/routes/aquariums-new.ts',
]),['CHAT_TASK_OWNER_UNASSIGNED:apps/api/src/routes/aquariums-new.ts'],
  'mixed exact/sibling API route must fail closed');
console.log('Aqua T6 precise aquarium API owner PASS (T4 positive, 6 role negatives, 4 sibling negatives and mixed denied)');

// T6-OFL_POSTBUILD_EXACT_OWNER_MAP_01: a single exact postbuild owner.
const geistPostbuildPath = 'scripts/prune-vercel-static-assets.mjs';
assert.deepEqual(verifyAquaChatTaskOwnership('T6',[geistPostbuildPath]),[],
  'T6 owns the precise existing postbuild script');
for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T6')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(denied,[geistPostbuildPath]),
    [`CHAT_TASK_OWNER_MISMATCH:${denied}:${geistPostbuildPath}:T6`],
    'other chat cannot edit postbuild script: ' + denied);
}
for (const nearby of ['scripts/prune-vercel-static-assets-v2.mjs',
  'scripts/prune-vercel-static-assets.extra.mjs']) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T6',[nearby]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby],
    'neighbor build scripts must stay unassigned');
}
// T6-CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_01.
// This authorizes one future SQL file path, not execution of a migration.
const exactForwardAuditMigration = 'supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql';
assert.deepEqual(verifyAquaChatTaskOwnership('T6', [exactForwardAuditMigration]), [],
  'only the exact forward audit SQL has T6 ownership');
for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T6')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(denied, [exactForwardAuditMigration]),
    [`CHAT_TASK_OWNER_MISMATCH:${denied}:${exactForwardAuditMigration}:T6`],
    'other chat roles cannot mutate this exact migration');
}
for (const adjacent of [
  'supabase/migrations/202609050003_content_publication_audit_history.sql',
  'supabase/migrations/20261204143001_content_publication_audit_forward_reconciliation.sql',
  'supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation_v2.sql',
  'supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql.bak',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T6', [adjacent]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${adjacent}`],
    'no adjacent or historical migration inherits write permission');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T6', [exactForwardAuditMigration,
  'supabase/migrations/20261204143001_content_publication_audit_forward_reconciliation.sql']),
  ['CHAT_TASK_OWNER_UNASSIGNED:supabase/migrations/20261204143001_content_publication_audit_forward_reconciliation.sql'],
  'mixed allowed/denied migration scope must fail closed');
console.log('Aqua T6 forward audit SQL exact Owner PASS (1 allowed, 6 role denies, 4 adjacent denies, 1 mixed deny; no migration executed)');
// T6-REPOSITORY_MODE_EXACT_OWNER_MAP_01: restrict T4 to exact files.
const aquariumRepositoryOwnerPaths = [
  'src/services/repository/repository-mode.ts',
  'src/services/repository/repository-provider.ts',
];
assert.deepEqual(verifyAquaChatTaskOwnership('T4',aquariumRepositoryOwnerPaths),[],
  'T4 owns precisely the two repository selection source files');
for (const deniedRole of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T4')) {
  for (const file of aquariumRepositoryOwnerPaths) {
    assert.deepEqual(verifyAquaChatTaskOwnership(deniedRole,[file]),
      [`CHAT_TASK_OWNER_MISMATCH:${deniedRole}:${file}:T4`],
      'cross-owner repository selection write must be blocked');
  }
}
for (const sibling of [
  'src/services/repository/repository-mode-v2.ts',
  'src/services/repository/repository-provider-copy.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T4',[sibling]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${sibling}`],
    'nearby repository source must remain unassigned');
}
// T6-T4_API_REPOSITORY_EXACT_OWNER_20261208: one preexisting client
// implementation and no adjacent helper may be edited by T4.
const exactApiRepository = 'src/services/repository/api-aquaguide.repository.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T4', [exactApiRepository]), []);
for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T4'))
  assert.deepEqual(verifyAquaChatTaskOwnership(denied, [exactApiRepository]),
    [`CHAT_TASK_OWNER_MISMATCH:${denied}:${exactApiRepository}:T4`]);
for (const nearby of [
  'src/services/repository/api-aquaguide.repository-v2.ts',
  'src/services/repository/api-aquaguide.repository-copy.ts',
]) assert.deepEqual(verifyAquaChatTaskOwnership('T4', [nearby]),
  [`CHAT_TASK_OWNER_UNASSIGNED:${nearby}`]);
assert.deepEqual(verifyAquaChatTaskOwnership('T4', [exactApiRepository,
  'src/services/repository/api-aquaguide.repository-copy.ts']),
  ['CHAT_TASK_OWNER_UNASSIGNED:src/services/repository/api-aquaguide.repository-copy.ts']);
console.log('T6 T4 API Repository exact Owner PASS (1 approved, 6 foreign denied, 2 nearby + mixed denied)');
// T6-CLIENT-DRAFT-EXACT-OWNER-MAP-01: three and ONLY three precise
// former UNASSIGNED runtime paths acquire the T0-reviewed role.
const exactRuntimeOwners = [
  ['T1','src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts'],
  ['T1','src/modules/knowledge/speciesBeginnerSummary.ts'],
  ['T2','src/lib/speciesFitEngine.ts'],
];
for (const [owner,path] of exactRuntimeOwners) {
  assert.deepEqual(verifyAquaChatTaskOwnership(owner,[path]),[],
    'only the designated runtime field owner is admitted: ' + path);
  for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== owner)) {
    assert.deepEqual(verifyAquaChatTaskOwnership(denied,[path]),
      [`CHAT_TASK_OWNER_MISMATCH:${denied}:${path}:${owner}`],
      'cross-chat mutation must be denied: ' + denied + ' => ' + path);
  }
}
for (const nearby of [
  'src/lib/speciesFitEngine.extra.ts',
  'src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.extra.ts',
  'src/modules/knowledge/speciesBeginnerSummary.extra.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[nearby]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby],
    'nearby modules must NOT acquire wildcard rights: ' + nearby);
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[nearby]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby]);
}
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  'src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts',
  'src/lib/speciesFitEngine.ts',
]),['CHAT_TASK_OWNER_MISMATCH:T1:src/lib/speciesFitEngine.ts:T2'],
'valid T1 path cannot mask a T2 path in a mixed mutation');
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[
  'src/lib/speciesFitEngine.ts',
  'src/modules/knowledge/speciesBeginnerSummary.ts',
]),['CHAT_TASK_OWNER_MISMATCH:T2:src/modules/knowledge/speciesBeginnerSummary.ts:T1'],
'valid T2 path cannot mask a T1 path in a mixed mutation');
console.log('Aqua T6 exact client-review owner map PASS (3 positive, 18 cross-owner negative, 6 nearby unassigned and 2 mixed-batch negative; Host lock NOT asserted)');
// T0-registered T6-ADMIN_FIELD_REVIEW_EXACT_OWNER_MAP_01 exact grants.
const adminReviewTransportOwners = [
  'apps/api/src/routes/admin-compatibility.ts',
  'src/services/admin/compatibility-admin.service.ts',
];
for (const path of adminReviewTransportOwners) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[path]),[], 'exact admin transport T2 owner');
  for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2')) {
    assert.deepEqual(verifyAquaChatTaskOwnership(denied,[path]),
      [`CHAT_TASK_OWNER_MISMATCH:${denied}:${path}:T2`], 'deny other owner on exact admin transport');
  }
}
for (const nearby of [
  'apps/api/src/routes/admin-compatibility-extra.ts',
  'src/services/admin/compatibility-admin-extra.service.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[nearby]),
    [`CHAT_TASK_OWNER_UNASSIGNED:${nearby}`], 'no adjacent admin transport grant');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[
  'apps/api/src/routes/admin-compatibility.ts',
  'src/pages/CompatibilityAdmin.tsx',
]),['CHAT_TASK_OWNER_MISMATCH:T2:src/pages/CompatibilityAdmin.tsx:T5'],
'authenticated backend ownership cannot grant T5 UI writes');
assert.deepEqual(verifyAquaChatTaskOwnership('T5',[
  'src/pages/CompatibilityAdmin.tsx',
  'src/services/admin/compatibility-admin.service.ts',
]),['CHAT_TASK_OWNER_MISMATCH:T5:src/services/admin/compatibility-admin.service.ts:T2'],
'UI ownership cannot grant backend service writes');
// T6-ADMIN_INBOX_EXACT_OWNER_MAP-01: exact existing T0-reviewed inbox file.
const inbox = 'apps/api/src/compatibility-field-review-inbox.ts';
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[inbox]),[], 'inbox T2 exact owner');
for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T2')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(denied,[inbox]),
    [`CHAT_TASK_OWNER_MISMATCH:${denied}:${inbox}:T2`], 'deny non-T2 inbox owner');
}
for (const nearby of [
  'apps/api/src/compatibility-field-review-inbox.extra.ts',
  'apps/api/src/compatibility-field-review-inbox.test.ts',
  'apps/api/src/compatibility-field-review-inbox-v2.ts',
  'apps/api/src/compatibility-field-review-inbox.js',
  'apps/api/src/other-compatibility-field-review.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T2',[nearby]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby], 'no adjacent API source wildcard');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[
  inbox, 'src/pages/CompatibilityAdmin.tsx',
]),['CHAT_TASK_OWNER_MISMATCH:T2:src/pages/CompatibilityAdmin.tsx:T5'],
'valid inbox owner cannot mask T5 UI edit');
assert.deepEqual(verifyAquaChatTaskOwnership('T5',[
  'src/pages/CompatibilityAdmin.tsx', inbox,
]),['CHAT_TASK_OWNER_MISMATCH:T5:' + inbox + ':T2'],
'valid UI owner cannot mask T2 inbox edit');
console.log('Aqua exact read-only admin inbox owner PASS (1 T2 positive, 6 cross-owner negatives, 5 nearby unassigned and 2 mixed-owner negatives; Host lock NOT asserted)');
// T6-FOCUS60_GH_PH_EXACT_SOURCE_OWNER_MAP_01: only the four T0
// registered original Reviewer source-intake files belong to T1.
// In particular, no evaluation/product wildcard, alternate format, backup,
// neighboring date, or other chat may inherit these rights.
const exactFocus60GhPhIntake = [
  "evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.html",
  "evaluation/product/aqua-m2-focus60-gh-ph-bleeding-heart-licensed-source-20261203.html",
  "evaluation/product/aqua-m2-focus60-gh-ph-independent-reviewer-batch-20261203.json",
  "evaluation/product/aqua-m2-focus60-gh-ph-verified-source-passages-20261203.json"
];
assert.deepEqual(verifyAquaChatTaskOwnership('T1',exactFocus60GhPhIntake),[],
  'all four precise T1 source-intake file owners pass');
for (const owner of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T1')) {
  for (const file of exactFocus60GhPhIntake) {
    assert.deepEqual(verifyAquaChatTaskOwnership(owner,[file]),
      ['CHAT_TASK_OWNER_MISMATCH:' + owner + ':' + file + ':T1'],
      'only T1 may own exact intake file: '+file);
  }
}
for (const sibling of [
  'evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.html.bak',
  'evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.pdf',
  'evaluation/product/aqua-m2-focus60-gh-ph-bleeding-heart-licensed-source-20261204.html',
  'evaluation/product/aqua-m2-focus60-gh-ph-independent-reviewer-batch-20261203.json.bak',
  'evaluation/product/aqua-m2-focus60-gh-ph-verified-source-passages-20261203.v2.json',
  'evaluation/product/aqua-m2-focus60-gh-ph-new-anonymous-source-20261203.html',
  'evaluation/product/aqua-m2-focus60-gh-ph-private-unknown.json',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[sibling]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + sibling],
    'neighbor sources remain unassigned, never wildcarded');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  ...exactFocus60GhPhIntake,'src/services/compatibility/compatibility.service.ts',
]),['CHAT_TASK_OWNER_MISMATCH:T1:src/services/compatibility/compatibility.service.ts:T2'],
  'T1 exact source-intake owner cannot silently acquire T2 domain');
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  exactFocus60GhPhIntake[0],
  'evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.html.bak',
]),['CHAT_TASK_OWNER_UNASSIGNED:evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.html.bak'],
  'one allowed source file cannot mask a denied sibling');
console.log('Aqua Focus60 GH/pH source intake exact Owner PASS (4 T1 positive, 24 cross-owner negatives, 7 sibling negatives, 2 mixed denied; science & rights unapproved)');
// T6-FOCUS60_ORIGINAL_REVIEWER_SCALAR_EXACT_OWNER_MAP_01:
// Strict ownership of the original reviewer implementation and contract.
const originalReviewerScalarOwnerPaths = [
  'scripts/run-aqua-m2-independent-field-review.ts',
  'scripts/aqua-m2-independent-reviewer-contract.ts',
];
assert.deepEqual(verifyAquaChatTaskOwnership('T1',originalReviewerScalarOwnerPaths), [],
  'exact original Reviewer scripts must belong to T1');
for (const nonT1 of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T1')) {
  for (const path of originalReviewerScalarOwnerPaths) {
    assert.deepEqual(verifyAquaChatTaskOwnership(nonT1,[path]),
      ['CHAT_TASK_OWNER_MISMATCH:' + nonT1 + ':' + path + ':T1'],
      'other chats cannot alter independent Reviewer code');
  }
}
for (const path of [
  'scripts/run-aqua-m2-independent-field-review.ts.bak',
  'scripts/run-aqua-m2-independent-field-review-v2.ts',
  'scripts/aqua-m2-independent-reviewer-contract.ts.bak',
  'scripts/aqua-m2-independent-reviewer-contract-v2.ts',
  'scripts/run-aqua-m2-independent-field-review.spec.ts',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[path]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + path], 'nearby scripts must remain unassigned');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  originalReviewerScalarOwnerPaths[0],'src/services/compatibility/compatibility.service.ts',
]), ['CHAT_TASK_OWNER_MISMATCH:T1:src/services/compatibility/compatibility.service.ts:T2'],
  'original Reviewer ownership cannot acquire the T2 Domain');
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  originalReviewerScalarOwnerPaths[0],
  'scripts/run-aqua-m2-independent-field-review.ts.bak',
]), ['CHAT_TASK_OWNER_UNASSIGNED:scripts/run-aqua-m2-independent-field-review.ts.bak'],
  'original Reviewer authorized file cannot mask a blocked backup');
console.log('Aqua exact original Reviewer owner PASS (2 T1 positive, 12 cross-owner, 5 nearby, 2 mixed negatives; no science approval)');
// T6-PRIVATE_REVIEW_QUEUE_EXACT_OWNER_MAP-01: T0-assigned only one
// pending research source queue to T1; this does NOT authorize reuse
// rights, scientific promotion, publication or any evaluation/product glob.
const privateQueue = 'evaluation/product/compatibility-research-review-queue.v1.json';
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[privateQueue]),[], 'T1 owns exact private pending queue');
for (const denied of AQUA_CHAT_TASK_IDS.filter(id => id !== 'T1')) {
  assert.deepEqual(verifyAquaChatTaskOwnership(denied,[privateQueue]),
    ['CHAT_TASK_OWNER_MISMATCH:' + denied + ':' + privateQueue + ':T1'], 'deny non-T1 queue writes');
}
for (const nearby of [
  'evaluation/product/compatibility-research-review-queue.v2.json',
  'evaluation/product/compatibility-research-review-queue.v1.private.json',
  'evaluation/product/compatibility-research-review-queue.json',
  'evaluation/product/compatibility-review-other.v1.json',
  'evaluation/product/compatibility-research-review-queue.v1.json.bak',
]) {
  assert.deepEqual(verifyAquaChatTaskOwnership('T1',[nearby]),
    ['CHAT_TASK_OWNER_UNASSIGNED:' + nearby], 'no evaluation/product wildcard');
}
assert.deepEqual(verifyAquaChatTaskOwnership('T1',[
  privateQueue, 'apps/api/src/compatibility-field-review-inbox.ts',
]),['CHAT_TASK_OWNER_MISMATCH:T1:apps/api/src/compatibility-field-review-inbox.ts:T2'],
  'T1 queue rights cannot acquire T2 backend code');
assert.deepEqual(verifyAquaChatTaskOwnership('T2',[
  'apps/api/src/compatibility-field-review-inbox.ts',privateQueue,
]),['CHAT_TASK_OWNER_MISMATCH:T2:' + privateQueue + ':T1'],
  'T2 admin backend rights cannot acquire private research queue');
console.log('Aqua private review queue exact owner PASS (1 T1 positive, 6 cross-role negative, 5 adjacent unassigned, 2 mixed; publication and rights NOT granted)');
console.log('Aqua exact admin review transport ownership PASS (2 positives, 12 cross-owner negatives, 2 adjacent path negatives, 2 mixed-owner negatives; no Host mutex assertion)');
console.log('Aqua seven-chat role ownership tests: 7 owners + 8 negative boundaries + mixed-batch negative PASS (Host lock not asserted)');
console.log('authority fail-closed regressions: wrong workspace, P0/Supersedes, protected Dirty/HEAD, write failure, no release promotion PASS (fixture simulations)');