#!/usr/bin/env node
/** Fail-closed governance tests: malformed evidence cannot promote M0. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  audit, extractActiveChain, validateChain, getLegacyRunnerFence, verifyStatusMirror,
} from './aqua-rag-m0-chain-audit.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const contract=fs.readFileSync(path.join(root,'.ai/ACTIVE_STAGE_CONTRACT.md'),'utf8');
const baseline=extractActiveChain(contract);
const copy=()=>structuredClone(baseline);
assert.equal(validateChain(copy(),{root}).activeGate,'G3_GROUNDED_GENERATION');assert.equal(audit(root).parentStatus,'FAILED');
assert.equal(audit(root).productionStatus,'BLOCKED');
assert.equal(getLegacyRunnerFence(root),'BLOCKED_STALE_PROTECTED_FINGERPRINT');

function check(name, change, errorCode) {
 const s=copy();
 change(s);
 assert.throws(()=>validateChain(s,{root}),new RegExp(errorCode),name);
}
check('Production cannot promote',s=>s.productionStatus='PASSED',
  'UNAUTHORIZED_STAGE_OR_PRODUCTION_PROMOTION');
check('M0 cannot promote',s=>s.parentStatus='PASSED',
  'UNAUTHORIZED_STAGE_OR_PRODUCTION_PROMOTION');
check('Cannot skip first blocked gate',s=>s.activeGate='G4_CONTEXT',  'ACTIVE_GATE_MUST_BE_FIRST_BLOCKING_STAGE');
check('Cannot invert gate order',s=>s.gates.reverse(),
  'GATE_ORDER_SCOPE_OR_STATUS_INVALID');
check('Cannot remove evidence',s=>s.gates[1].evidence=[],
  'EVIDENCE_REQUIRED');
check('Cannot point to missing evidence',
  s=>s.gates[1].evidence[0].path='evals/aquarium-qa/this-file-is-not-real.json',
  'EVIDENCE_MISSING');
check('Cannot escape evidence root',s=>s.gates[1].evidence[0].path='../secret.txt',
  'UNSAFE_EVIDENCE_PATH');
check('Cannot mark failure without failure evidence',
  s=>{s.gates[1].status='FAILED';s.activeGate='G2_KNOWLEDGE_ROUTING';s.gates[1].evidence.forEach(e=>e.result='LOCAL_PASS')},
  'FAIL_REQUIRES_NEGATIVE_EVIDENCE');
check('Cannot call a mocked/local unit gate complete',
  s=>s.gates[0].status='PASS',
  'FULL_PASS_REQUIRES_REAL_E2E_EVIDENCE');
check('Cannot call model-first generation fully complete with only local evidence',
  s=>{s.gates[2].status='PASS';s.gates[4].status='BLOCKED';s.activeGate='G5_USER_ACCEPTANCE'},
  'FULL_PASS_REQUIRES_REAL_E2E_EVIDENCE');
check('Cannot downgrade two failures to Engineering retry',
  s=>{s.retry.nonImprovingAttempts=2;s.retry.nextRole='Engineering'},
  'TWO_NON_IMPROVING_ATTEMPTS_REQUIRE_PRODUCT');check('Cannot silently reset exhausted retry budget',
  s=>s.retry.nonImprovingAttempts=3,'RETRY_BUDGET_INVALID');
check('No new task without success definition',
  s=>s.nextTask.acceptance='will fix',
  'ONE_NEXT_TASK_WITH_ACCEPTANCE_REQUIRED');
check('Cannot enable paid provider through governance',
  s=>s.nextTask.allowPaidSearch=true,
  'RELEASE_OR_PAYMENT_PERMISSION_ESCALATION');
check('Cannot publish through governance',
  s=>s.nextTask.allowGithubOrProduction=true,
  'RELEASE_OR_PAYMENT_PERMISSION_ESCALATION');
check('Cannot authorize unsafe actions',
  s=>s.nextTask.allowDangerousOperations=true,
  'RELEASE_OR_PAYMENT_PERMISSION_ESCALATION');
assert.throws(()=>extractActiveChain(contract+contract),/ACTIVE_CHAIN_MARKER_NOT_UNIQUE/);
assert.throws(()=>extractActiveChain('empty contract'),/ACTIVE_CHAIN_MARKER_NOT_UNIQUE/);
assert.throws(()=>verifyStatusMirror('<!-- AQUA_RAG_M0_ACTIVE_GATE_MIRROR:G2_KNOWLEDGE_ROUTING -->','G3_GROUNDED_GENERATION','CURRENT_STATE.md'),/ACTIVE_GATE_MIRROR_OUT_OF_SYNC/);
assert.throws(()=>verifyStatusMirror('no marker','G3_GROUNDED_GENERATION','BACKLOG.md'),/ACTIVE_GATE_MIRROR_OUT_OF_SYNC/);
assert.doesNotThrow(()=>verifyStatusMirror('<!-- AQUA_RAG_M0_ACTIVE_GATE_MIRROR:G3_GROUNDED_GENERATION -->','G3_GROUNDED_GENERATION','BACKLOG.md')); console.log('AQUA_RAG_M0_SINGLE_CHAIN_GOVERNANCE_PASS: 16 negative gate cases; no file mutation');
