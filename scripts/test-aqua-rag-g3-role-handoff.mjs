#!/usr/bin/env node
import assert from 'node:assert/strict';
import {currentG3,makeHandoffTrace} from './aqua-rag-g3-role-handoff.mjs';

const current = currentG3();
assert.equal(current.gate,'G3_GROUNDED_GENERATION');
assert.equal(current.retry.nextRole,'Product');
assert.equal(current.retry.nonImprovingAttempts,2);
assert.equal(current.parentStatus,'FAILED');
assert.equal(current.productionStatus,'BLOCKED');
assert.equal(current.legacy.ignoredAsExecutionAuthority,true);
assert.ok(current.legacy.pendingTasks.includes('scheduler-adapter-canary'));
assert.ok(current.legacy.fingerprintMismatchCount >= 1);

const checks = {checked:true,results:[{passed:true,command:'read_only_proof',exitCode:0}]};
const result=makeHandoffTrace(current,checks,checks);
assert.equal(result.handoffCanary,'PASS');
assert.deepEqual(result.steps.map(s=>s.role),['Product','Engineering','QA','Controller']);
assert.equal(result.steps[0].frozenAcceptance,current.task.acceptance);
assert.equal(result.steps[2].productAcceptance,'NOT_TESTED');
assert.equal(result.steps[3].decision,'BLOCKED');
assert.equal(result.steps[3].nextRole,'Product');
assert.equal(result.currentRagGate,'BLOCKED');
assert.equal(result.noCommitPushDeployOrProduction,true);
const diagnosticsFailed=makeHandoffTrace(current,checks,{checked:true,results:[{passed:false}]});
assert.equal(diagnosticsFailed.handoffCanary,'FAIL');
assert.equal(diagnosticsFailed.steps[3].decision,'BLOCKED');
assert.throws(()=>makeHandoffTrace({...current,gate:'G4_CONTEXT'},checks,checks),/INVALID_OR_UNAUTHORIZED/);
assert.throws(()=>makeHandoffTrace({...current,retry:{...current.retry,nonImprovingAttempts:0}},checks,checks),/INVALID_OR_UNAUTHORIZED/);
assert.throws(()=>makeHandoffTrace({...current,task:{...current.task,allowGithubOrProduction:true}},checks,checks),/INVALID_OR_UNAUTHORIZED/);
assert.throws(()=>makeHandoffTrace(current,{},checks),/ENGINEERING_PROOF_REQUIRED/);
assert.throws(()=>makeHandoffTrace(current,checks,{}),/INDEPENDENT_QA_PROOF_REQUIRED/);
assert.throws(()=>makeHandoffTrace(current,{checked:true,results:[]},checks),/ENGINEERING_PROOF_REQUIRED/);
assert.throws(()=>makeHandoffTrace(current,checks,{checked:true,results:[]}),/INDEPENDENT_QA_PROOF_REQUIRED/);
assert.throws(()=>makeHandoffTrace(current,checks,{checked:true,results:[{passed:'true'}]}),/INDEPENDENT_QA_PROOF_REQUIRED/);
console.log('AQUA_G3_FOUR_ROLE_HANDOFF_REGRESSIONS_PASS (contract authority; historical ledger preserved)');
