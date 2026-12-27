import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'AGENTS.md',
  '.ai/BOOTSTRAP.md',
  '.ai/WORK_PROTOCOL.md',
  '.ai/ACTIVE_STAGE_CONTRACT.md',
  '.ai/PROJECT_STATE.json',
  'PRODUCT.md',
  'RULES.md',
  'CURRENT_STATE.md',
  'BACKLOG.md',
  'DECISIONS.md',
  'ACCEPTANCE.md',
  'CONSTRAINTS.yaml',
  'FROZEN.yaml',
  'docs/CONTEXT_ROUTING.md',
  'docs/05-validation/RELEASE_READINESS.md',
];

for (const file of requiredFiles) {
  if (!existsSync(resolve(root, file))) throw new Error(`Missing canonical authority file: ${file}`);
}

const agents = readFileSync(resolve(root, 'AGENTS.md'), 'utf8');
for (const file of ['PRODUCT.md','RULES.md','CURRENT_STATE.md','BACKLOG.md','DECISIONS.md','ACCEPTANCE.md','CONSTRAINTS.yaml','FROZEN.yaml']) {
  if (!agents.includes(file)) throw new Error(`AGENTS.md does not route through ${file}`);
}

const state = JSON.parse(readFileSync(resolve(root, '.ai/PROJECT_STATE.json'), 'utf8'));
if (state.statusScope !== 'HISTORICAL_BRANCH_AND_DEPLOYMENT_METADATA_ONLY') {
  throw new Error('PROJECT_STATE must declare that it is historical branch/deployment metadata, not current product status.');
}
if (!state.canonicalBranch || !state.productionBranch || !state.productionAnchor?.sha || !state.productionAnchor?.verifiedAt) {
  throw new Error('Historical PROJECT_STATE must retain its branch and last-verified release anchor metadata.');
}
if (state.productionLiveReadback !== 'NOT_VERIFIED_BY_THIS_SNAPSHOT') {
  throw new Error('PROJECT_STATE must not imply that its static snapshot is a current Production read-back.');
}

const currentState = readFileSync(resolve(root, 'CURRENT_STATE.md'), 'utf8');
if (!currentState.includes('Aqua RAG M0') || !currentState.includes('parent-m0-evaluation') || !currentState.includes('FAILED')) {
  throw new Error('CURRENT_STATE is missing the current RAG M0 parent status and next gate.');
}
const backlog = readFileSync(resolve(root, 'BACKLOG.md'), 'utf8');
if (!backlog.includes('parent-m0-evaluation') || !backlog.includes('ACTIVE')) {
  throw new Error('BACKLOG is missing the single active parent M0 evaluation item.');
}
const activeStage = readFileSync(resolve(root, '.ai/ACTIVE_STAGE_CONTRACT.md'), 'utf8');
if (!activeStage.includes('parent-m0-evaluation') || !activeStage.includes('Production release status: **BLOCKED**')) {
  throw new Error('The sole Active Stage Contract is stale or incomplete.');
}

const routing = readFileSync(resolve(root, 'docs/CONTEXT_ROUTING.md'), 'utf8');
for (const canonical of ['CURRENT_STATE.md','BACKLOG.md','.ai/ACTIVE_STAGE_CONTRACT.md']) {
  if (!routing.includes(canonical)) throw new Error(`Context routing is missing canonical destination ${canonical}`);
}
const readiness = readFileSync(resolve(root, 'docs/05-validation/RELEASE_READINESS.md'), 'utf8');
if (!readiness.includes('NOT_READY')) throw new Error('Release readiness must remain NOT_READY before parity and acceptance.');

console.log('project authority consistency: PASS');
