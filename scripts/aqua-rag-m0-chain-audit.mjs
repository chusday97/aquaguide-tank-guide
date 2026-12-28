#!/usr/bin/env node
/**
 * Aqua M0 Controller: a read-only, fail-closed projection of the ONLY active
 * stage contract. Historical "唯一P0" headings are never parsed as state.
 *
 * Usage:
 *   node scripts/aqua-rag-m0-chain-audit.mjs
 *   node scripts/aqua-rag-m0-chain-audit.mjs --json
 *   node scripts/aqua-rag-m0-chain-audit.mjs --check
 *
 * A structural PASS is NOT an RAG product PASS and NOT a science signoff.
 * This tool never writes files, enables paid providers, changes protected
 * Runner fingerprints, invokes an LLM or permits Production deployment.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTRACT = '.ai/ACTIVE_STAGE_CONTRACT.md';
const OPEN = '<!-- AQUA_RAG_M0_ACTIVE_CHAIN_V1_START';
const CLOSE = 'AQUA_RAG_M0_ACTIVE_CHAIN_V1_END -->';
const ORDER = [
  'G1_INTENT',
  'G2_KNOWLEDGE_ROUTING',  'G3_GROUNDED_GENERATION',
  'G4_CONTEXT',
  'G5_USER_ACCEPTANCE',
];
const STATUSES = new Set(['PASS', 'LOCAL_PASS', 'FAILED', 'BLOCKED', 'NOT_TESTED']);
const NEEDS_WORK = new Set(['FAILED', 'BLOCKED', 'NOT_TESTED']);
const EVIDENCE_TYPES = new Set(['real_failure_report', 'real_browser_report', 'real_browser_test', 'local_regression']);
const allowedRelativeFile = (p) =>
  typeof p === 'string' && p.length > 0 && !path.isAbsolute(p) &&
  !p.includes('\\') && p.split('/').every(x => x && x !== '.' && x !== '..') &&
  (p.startsWith('evals/aquarium-qa/') || p.startsWith('scripts/test-aqua-'));

function checkedFile(root, rel) {
  if (!allowedRelativeFile(rel)) throw new Error('UNSAFE_EVIDENCE_PATH:' + String(rel));
  const resolved = path.resolve(root, rel);
  if (!resolved.startsWith(root + path.sep)) throw new Error('UNSAFE_EVIDENCE_OUTSIDE');
  const segments = rel.split('/');
  let current = root;
  for (const seg of segments) {
    current = path.join(current, seg);
    if (!fs.existsSync(current)) throw new Error('EVIDENCE_MISSING:' + rel);
    if (fs.lstatSync(current).isSymbolicLink()) throw new Error('EVIDENCE_SYMLINK:' + rel);
  }
  if (!fs.statSync(resolved).isFile()) throw new Error('EVIDENCE_NOT_FILE:' + rel);
  return resolved;
}

export function extractActiveChain(contractText) {
  const opens = contractText.split(OPEN).length - 1;
  const closes = contractText.split(CLOSE).length - 1;
  if (opens !== 1 || closes !== 1) throw new Error('ACTIVE_CHAIN_MARKER_NOT_UNIQUE');
  const begin = contractText.indexOf(OPEN) + OPEN.length;
  const end = contractText.indexOf(CLOSE, begin);
  if (end < begin) throw new Error('ACTIVE_CHAIN_MARKER_UNCLOSED');
  const data = contractText.slice(begin, end).trim();
  if (data.length > 16000) throw new Error('ACTIVE_CHAIN_TOO_LARGE');
  return JSON.parse(data);
}

export function validateChain(state, opts = {}) {
  const root = opts.root ?? DEFAULT_ROOT;
  if (!state || typeof state !== 'object' || Array.isArray(state) ||
      state.version !== 1 || state.stageId !== 'AQUA-RAG-M0-RESUME-01')
    throw new Error('ACTIVE_STAGE_ID_MISMATCH');
  if (state.parentStatus !== 'FAILED' || state.productionStatus !== 'BLOCKED')
    throw new Error('UNAUTHORIZED_STAGE_OR_PRODUCTION_PROMOTION');
  if (!Array.isArray(state.gates) || state.gates.length !== ORDER.length)
    throw new Error('FIVE_GATE_CHAIN_REQUIRED');
  if (state.gates.some((g,i) => g.id !== ORDER[i] || !STATUSES.has(g.status) ||
      typeof g.scope !== 'string' || !g.scope.trim()))
    throw new Error('GATE_ORDER_SCOPE_OR_STATUS_INVALID');
  if (state.gates.every(g => g.status === 'PASS'))
    throw new Error('PARENT_FAILED_BUT_EVERY_GATE_PASS');
  const active = state.gates.find(g => NEEDS_WORK.has(g.status));
  if (!active || state.activeGate !== active.id)
    throw new Error('ACTIVE_GATE_MUST_BE_FIRST_BLOCKING_STAGE');
  if (typeof state.firstDivergence !== 'string' || state.firstDivergence.length < 12)
    throw new Error('FIRST_DIVERGENCE_REQUIRED');
  for (const gate of state.gates) {
    if (!Array.isArray(gate.evidence) || gate.evidence.length === 0)
      throw new Error('EVIDENCE_REQUIRED:' + gate.id);
    for (const e of gate.evidence) {
      if (!EVIDENCE_TYPES.has(e.kind) || !['PASS','FAIL','LOCAL_PASS','NOT_TESTED'].includes(e.result))
        throw new Error('EVIDENCE_KIND_OR_OUTCOME_INVALID:' + gate.id);
      checkedFile(root, e.path);
    }
    if (gate.status === 'PASS' && !gate.evidence.some(e =>
      e.kind === 'real_browser_report' && e.result === 'PASS'))
      throw new Error('FULL_PASS_REQUIRES_REAL_E2E_EVIDENCE:' + gate.id);
    if (gate.status === 'LOCAL_PASS' && !gate.evidence.some(e =>
      e.result === 'LOCAL_PASS' || e.result === 'PASS'))
      throw new Error('LOCAL_PASS_REQUIRES_POSITIVE_EVIDENCE:' + gate.id);
    if (gate.status === 'FAILED' && !gate.evidence.some(e => e.result === 'FAIL'))
      throw new Error('FAIL_REQUIRES_NEGATIVE_EVIDENCE:' + gate.id);
  }
  // Local knowledge retrieval may support ordinary answers without online search.
  // Conditional external-source failures remain separately tracked; do not
  // block sourced/common-sense response acceptance on a web-network gate.
  if (!['PASS','LOCAL_PASS'].includes(state.gates[1].status) &&
      (state.gates[2].status === 'PASS' || state.gates[4].status === 'PASS'))
    throw new Error('DOWNSTREAM_FULL_PASS_WITHOUT_KNOWLEDGE_ROUTING');  const retries = state.retry;
  if (!retries || !Number.isInteger(retries.nonImprovingAttempts) ||
      retries.nonImprovingAttempts < 0 || retries.nonImprovingAttempts > 2 ||
      typeof retries.divergenceId !== 'string' || retries.divergenceId.length < 8)
    throw new Error('RETRY_BUDGET_INVALID');
  if (retries.nonImprovingAttempts >= 2 && retries.nextRole !== 'Product')
    throw new Error('TWO_NON_IMPROVING_ATTEMPTS_REQUIRE_PRODUCT');
  if (!['Product','Engineering','QA','Controller'].includes(retries.nextRole))
    throw new Error('NEXT_ROLE_INVALID');
  if (!state.nextTask || typeof state.nextTask.action !== 'string' ||
      state.nextTask.action.trim().length < 18 ||
      typeof state.nextTask.acceptance !== 'string' ||
      state.nextTask.acceptance.trim().length < 18 ||
      state.nextTask.gate !== state.activeGate)
    throw new Error('ONE_NEXT_TASK_WITH_ACCEPTANCE_REQUIRED');
  if (state.nextTask.allowPaidSearch !== false ||
      state.nextTask.allowGithubOrProduction !== false ||
      state.nextTask.allowDangerousOperations !== false)
    throw new Error('RELEASE_OR_PAYMENT_PERMISSION_ESCALATION');
  return {
    stageId:state.stageId,
    parentStatus:state.parentStatus,
    productionStatus:state.productionStatus,
    activeGate:state.activeGate,
    firstDivergence:state.firstDivergence,
    gates:state.gates.map(g=>({
      id:g.id,status:g.status,scope:g.scope,
      evidenceCount:g.evidence.length,
      evidenceKinds:g.evidence.map(e=>e.kind),
    })),
    retry:{...retries},
    nextTask:{...state.nextTask},
    note:'Structural/record existence check only. Historic proof is NOT rerun or professionally signed.',
  };
}

export function getLegacyRunnerFence(root = DEFAULT_ROOT) {
  const planFile = path.join(root,'.ai/aqua-rag-stage-plan.json');
  if (!fs.existsSync(planFile)) return 'NOT_PRESENT';
  const plan = JSON.parse(fs.readFileSync(planFile,'utf8'));
  const original = plan.protectedSha256?.[CONTRACT];
  if (!original) return 'UNKNOWN_BASELINE';
  const actual = createHash('sha256')
    .update(fs.readFileSync(path.join(root,CONTRACT))).digest('hex');
  return original === actual ? 'FINGERPRINT_MATCH' : 'BLOCKED_STALE_PROTECTED_FINGERPRINT';}

export function verifyStatusMirror(text, activeGate, docPath) {
  const matches=[...text.matchAll(/<!-- AQUA_RAG_M0_ACTIVE_GATE_MIRROR:([A-Z0-9_]+) -->/gu)];
  if(matches.length!==1||matches[0][1]!==activeGate)
    throw new Error('ACTIVE_GATE_MIRROR_OUT_OF_SYNC:'+docPath);
}

export function audit(root = DEFAULT_ROOT) {
  const body = fs.readFileSync(path.join(root,CONTRACT),'utf8');
  const state = extractActiveChain(body);
  const status = validateChain(state,{root});
  for(const file of ['CURRENT_STATE.md','BACKLOG.md']){
    verifyStatusMirror(fs.readFileSync(path.join(root,file),'utf8'),status.activeGate,file);
  }
  return {...status,legacyRunnerFence:getLegacyRunnerFence(root)};}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.some(arg => !['--json','--check'].includes(arg))) {
    console.error('Only --json or --check are supported (read-only).');
    process.exitCode=2;
  } else try {
    const status=audit();
    if (args.includes('--json')) console.log(JSON.stringify(status,null,2));
    else {
      console.log('AQUA_RAG_M0_CHAIN_CHECK=PASS (governance only)');
      console.log('M0=' + status.parentStatus + ' PRODUCTION=' + status.productionStatus);
      console.log('ACTIVE=' + status.activeGate + ' FIRST_DIVERGENCE=' + status.firstDivergence);
      console.log('NEXT_ROLE=' + status.retry.nextRole + ' RETRIES=' + status.retry.nonImprovingAttempts + '/2');
      console.log('NEXT=' + status.nextTask.action);
      console.log('ACCEPTANCE=' + status.nextTask.acceptance);
      console.log('LEGACY_RUNNER=' + status.legacyRunnerFence);
      for (const g of status.gates)
        console.log(g.id + '=' + g.status + ' [' + g.scope + ']');
      console.log('NOT A RAG PASS. No evidence was re-run.');
    }
  } catch (error) {
    console.error('AQUA_RAG_M0_CHAIN_CHECK=FAILED: ' + String(error.message || error));
    process.exitCode=1;
  }
}
