import assert from 'node:assert/strict';
import {currentG3} from './aqua-rag-g3-role-handoff.mjs';
import {prepare,classify} from './aqua-rag-g3-execution-gate.mjs';
const active=currentG3();
const plan=prepare();
assert.equal(plan.currentAuthority,active.authority);
assert.equal(plan.authorityFingerprint,active.authorityFingerprint);
assert.equal(plan.nextRole,'Product');
assert.equal(plan.currentG3,'BLOCKED');
assert.equal(plan.productReplanRequired,true);
const passed={passed:true,exitCode:0,markerFound:true,checkedBusinessAssertions:true};
const checks=[
 {id:'active_governance',command:['node','scripts/aqua-rag-m0-chain-audit.mjs','--check'],...passed},
 {id:'g3_scope_regression',command:['node','--import','tsx','scripts/test-aqua-m0-g3-three-scope-20261113.ts'],...passed},
 {id:'g3_actual_3135_react',command:['node','--import','tsx','scripts/test-aqua-m0-g3-cause-actual3135-react-20261113.ts'],...passed},
];
const q={authorityFingerprint:plan.authorityFingerprint,checks,productQualityAcceptance:'NOT_TESTED'};
const a={run_id:'wc_agent_run_TESTONLY1234567',provider_id:'codex',project:'agent:webcodex-all-bridge-runner-20260915:aquaguide-admin-content-v0',
 authorityFingerprint:plan.authorityFingerprint,state:'failed',execution_state:'completed',
 terminal:{error_code:'prompt_error',message:'ACP provider rejected the request'}};
const activeShape={authorityFingerprint:plan.authorityFingerprint,currentG3:'BLOCKED',parentStatus:'FAILED',productionStatus:'BLOCKED'};
const blocked=classify(a,q,activeShape);
assert.equal(blocked.status,'BLOCKED_ENGINEERING_AGENT');
assert.equal(blocked.qaTechnicalPass,true);
assert.equal(blocked.qaRealBrowserPass,true);
assert.equal(blocked.nextRole,'Product');
assert.equal(blocked.productQualityAcceptance,'NOT_TESTED');
const running=classify({...a,state:'running',execution_state:'running',terminal:{}},q,activeShape);
assert.equal(running.status,'BLOCKED_ENGINEERING_AGENT');
assert.equal(classify({...a,state:'completed',terminal:{error_code:null}},q,activeShape).status,
  'PENDING_CONTROLLER_INDEPENDENT_REVIEW');
assert.equal(classify({...a,state:'completed',terminal:{error_code:null}},
  {...q,checks:[...checks.slice(0,2),{...checks[2],passed:false}]},activeShape).status,'BLOCKED_QA');
assert.throws(()=>classify(a,{...q,checks:[]},activeShape),/BAD_OR_STALE_QA_EVIDENCE/);
assert.throws(()=>classify(a,{...q,authorityFingerprint:'old'},activeShape),/BAD_OR_STALE_QA_EVIDENCE/);
assert.throws(()=>classify({...a,run_id:'FAKE'},q,activeShape),/BAD_ACP_OBSERVATION_SCHEMA/);
assert.throws(()=>classify(a,{...q,productQualityAcceptance:'PASS'},activeShape),/BAD_OR_STALE_QA_EVIDENCE/);
assert.throws(()=>classify(a,q,{...activeShape,productionStatus:'PASS'}),/CURRENT_G3_AUTHORITY_REQUIRED/);
assert.throws(()=>classify(a,q,{...activeShape,currentG3:'PASS'}),/CURRENT_G3_AUTHORITY_REQUIRED/);
assert.throws(()=>classify(a,{...q,checks:checks.map((c,i)=>i===0?{...c,command:['node','unsafe.js']}:c)},activeShape),
  /BAD_OR_STALE_QA_EVIDENCE/);
assert.throws(()=>classify({...a,authorityFingerprint:'wrong'},q,activeShape),/BAD_ACP_OBSERVATION_SCHEMA/);
assert.throws(()=>classify(a,{...q,checks:checks.map((c,i)=>i===2?{...c,markerFound:false}:c)},activeShape),/BAD_OR_STALE_QA_EVIDENCE/);
console.log('AQUA_G3_REAL_EXECUTION_CONTROLLER_NEGATIVE_REGRESSIONS_PASS');
