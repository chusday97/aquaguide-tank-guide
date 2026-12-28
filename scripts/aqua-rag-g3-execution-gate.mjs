#!/usr/bin/env node
/**
 * Aqua G3 actual execution evidence gate.
 *
 * Product: currentG3() reads the single active-stage contract.
 * Engineering: ACP is launched/observed by the WebCodex HOST, never by this
 * script. Only a host-supplied receipt may be reconciled; it is an operator
 * record, NOT a cryptographic ACP attestation.
 * QA: invokes bounded existing local tests + genuine Playwright on port 3135.
 * Controller: fails closed, NEVER auto-promotes G3 or Production.
 *
 * Commands:
 *   node scripts/aqua-rag-g3-execution-gate.mjs plan
 *   node scripts/aqua-rag-g3-execution-gate.mjs qa
 *   node scripts/aqua-rag-g3-execution-gate.mjs reconcile <receipt.json> <qa.json>
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {currentG3} from './aqua-rag-g3-role-handoff.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARTIFACT_DIR = '.ai/aqua-rag-g3-executions';
const LOCK = ARTIFACT_DIR + '/qa.lock';
const QA_CASES = Object.freeze([
  {id:'active_governance', args:['scripts/aqua-rag-m0-chain-audit.mjs','--check'],
    marker:'AQUA_RAG_M0_CHAIN_CHECK=PASS', timeout:20000},
  {id:'g3_scope_regression', args:['--import','tsx','scripts/test-aqua-m0-g3-three-scope-20261113.ts'],
    marker:'AQUA_G3_SCOPED_ONECALL_SOURCELESS_LAYERED_QA_PASS', timeout:90000},
  {id:'g3_actual_3135_react', args:['--import','tsx','scripts/test-aqua-m0-g3-cause-actual3135-react-20261113.ts'],
    marker:'AQUA_G3_ACTUAL3135_VERIFIED_SOURCE_AND_FOLLOWUP_PASS', timeout:160000},
]);

function sha(data) { return createHash('sha256').update(data).digest('hex'); }
function relativeFile(rel) {
  if(typeof rel!=='string' ||
    !/^(?:evals\/aquarium-qa|\.ai\/aqua-rag-g3-executions)\/[A-Za-z0-9_.-]+\.json$/.test(rel))
    throw new Error('UNSAFE_EXECUTION_PROOF_PATH');
  let file = ROOT;
  for(const part of rel.split('/')) {
    file=path.join(file,part);
    if(fs.lstatSync(file).isSymbolicLink()) throw new Error('SYMLINK_EXECUTION_PROOF');
  }
  if(!fs.statSync(file).isFile()) throw new Error('EXECUTION_PROOF_NOT_FILE');
  return file;
}
function proof(rel) { return JSON.parse(fs.readFileSync(relativeFile(rel),'utf8')); }
function assertSameG3(before) {
  const fresh = currentG3(ROOT);
  if(fresh.authorityFingerprint !== before.authorityFingerprint)
    throw new Error('G3_CONTRACT_CHANGED_DURING_EXECUTION');
  return fresh;
}
function uniqueWrite(prefix, object) {
  const folder=path.join(ROOT,ARTIFACT_DIR);
  fs.mkdirSync(folder,{recursive:true});
  const name = prefix+'-'+Date.now()+'-'+process.pid+'-'+
    object.authorityFingerprint.slice(0,12)+'.json';
  const filename = path.join(folder,name);
  fs.writeFileSync(filename,JSON.stringify(object,null,2)+'\n',{flag:'wx',mode:0o600});
  return ARTIFACT_DIR+'/'+name;
}

export function prepare() {
  const stage=currentG3(ROOT);
  return {
    stage:'G3_GROUNDED_GENERATION',
    currentAuthority:stage.authority,
    authorityFingerprint:stage.authorityFingerprint,
    productReplanRequired:stage.retry.nonImprovingAttempts===2,
    nextRole:stage.retry.nextRole,
    nextTask:stage.task.action,
    acceptanceFrozen:stage.task.acceptance,
    engineeringProvider:'webcodex/codex',
    engineeringDispatch:'HOST_ONLY_START_AND_OBSERVE_CODING_AGENT',
    qaProgram:'node scripts/aqua-rag-g3-execution-gate.mjs qa',
    reconciliation:'node scripts/aqua-rag-g3-execution-gate.mjs reconcile <receipt.json> <qa.json>',
    strictNoPublish:true,
    currentG3:'BLOCKED', parentStatus:'FAILED',productionStatus:'BLOCKED',
  };
}
function runCase(test) {
  const started=Date.now();
  const job=spawnSync(process.execPath,test.args,{
    cwd:ROOT,encoding:'utf8',timeout:test.timeout,
    maxBuffer:2_000_000,env:{...process.env},
  });
  const stdout=job.stdout??'',stderr=job.stderr??'';
  const testDone=job.status===0 && !job.error && !job.signal && stdout.includes(test.marker);
  const sourceRows = test.id==='g3_actual_3135_react'
    ?stdout.split('\n').filter(line=>line.startsWith('AQUA_G3_ACTUAL3135_CAUSE ')):[];
  const historyMatches=sourceRows.length===5 &&
    sourceRows.every((line,i)=>{try {
      const row=JSON.parse(line.slice('AQUA_G3_ACTUAL3135_CAUSE '.length));
      return row.http===200 && row.created===1 &&
        row.history===(i===1?2:0) &&
        Array.isArray(row.sourceUrls) && row.sourceUrls.length>0;
    }catch{return false;}});
  const finalMarker = stdout.split('\n').find(line=>
    line.startsWith('AQUA_G3_ACTUAL3135_VERIFIED_SOURCE_AND_FOLLOWUP_PASS '));
  let markerValid=true;
  if(test.id==='g3_actual_3135_react') {
    try {
      const stats=JSON.parse(finalMarker?.slice(
        'AQUA_G3_ACTUAL3135_VERIFIED_SOURCE_AND_FOLLOWUP_PASS '.length)??'');
      markerValid=historyMatches && stats.n===5 && stats.appErrors===0 &&
        JSON.stringify(stats.histories)===JSON.stringify([0,2,0,0,0]) &&
        Array.isArray(stats.withSource) && stats.withSource.every(n=>n>0);
    }catch{markerValid=false;}
  }
  return {
    id:test.id,command:['node',...test.args],exitCode:job.status,
    signal:job.signal??null,error:job.error?.message??null,
    durationMs:Date.now()-started,passed:testDone && markerValid,
    stdoutSha256:sha(stdout),stderrSha256:sha(stderr),
    markerFound:stdout.includes(test.marker),checkedBusinessAssertions:markerValid,
    tail:stdout.slice(-1300),stderrTail:stderr.slice(-700),
  };
}
export function classify(observation,qa,expected) {
  if(!expected || typeof expected.authorityFingerprint!=='string' ||
     expected.currentG3!=='BLOCKED' || expected.parentStatus!=='FAILED' ||
     expected.productionStatus!=='BLOCKED')
    throw new Error('CURRENT_G3_AUTHORITY_REQUIRED');
  if(!observation || typeof observation!=='object' ||
     observation.authorityFingerprint !== expected.authorityFingerprint ||
     !/^wc_agent_run_[A-Za-z0-9_.-]+$/.test(observation.run_id??'') ||
     observation.project !== 'agent:webcodex-all-bridge-runner-20260915:aquaguide-admin-content-v0' ||
     observation.provider_id !== 'codex' ||
     !['starting','running','completed','failed','cancelled'].includes(observation.state) ||
     !observation.terminal || typeof observation.terminal!=='object')
    throw new Error('BAD_ACP_OBSERVATION_SCHEMA');
  if(!qa || typeof qa!=='object' ||
     qa.authorityFingerprint !== expected.authorityFingerprint ||
     !Array.isArray(qa.checks) || qa.checks.length!==QA_CASES.length ||
     qa.checks.some((check,i)=>check.id!==QA_CASES[i].id ||
       typeof check.passed!=='boolean' || !Array.isArray(check.command) ||
       check.command.join(' ')!==['node',...QA_CASES[i].args].join(' ') ||
       (check.passed && (check.exitCode!==0 || check.markerFound!==true ||
         check.checkedBusinessAssertions!==true))) ||
     qa.productQualityAcceptance!=='NOT_TESTED')
    throw new Error('BAD_OR_STALE_QA_EVIDENCE');
  const agentComplete=observation.state==='completed' &&
    observation.execution_state==='completed' &&
    observation.terminal.error_code==null;
  const qaPass=qa.checks.every(c=>c.passed);
  // Host observation JSON stored in project is an attestation, not a signed
  // runtime source. Even apparent success cannot autonomously close G3.
  const decision=!agentComplete?'BLOCKED_ENGINEERING_AGENT'
    :!qaPass?'BLOCKED_QA'
    :'PENDING_CONTROLLER_INDEPENDENT_REVIEW';
  return {
    status:decision,source:'host_observation_record_not_cryptographic',
    runId:observation.run_id,providerId:observation.provider_id,
    agentState:observation.state,agentError:observation.terminal.error_code??null,
    qaTechnicalPass:qaPass,
    qaRealBrowserPass:qa.checks.find(c=>c.id==='g3_actual_3135_react')?.passed===true,
    productQualityAcceptance:'NOT_TESTED',
    currentGate:'G3_GROUNDED_GENERATION',currentG3:'BLOCKED',
    parentStatus:'FAILED',productionStatus:'BLOCKED',
    nextRole:'Product',
    noAutomaticRetryOrPromotion:true,
    authorityFingerprint:expected.authorityFingerprint,
    reason:!agentComplete?'CODING_AGENT_NOT_COMPLETED'
      :!qaPass?'INDEPENDENT_QA_NOT_ALL_PASS'
      :'TECHNICAL_EXECUTION_ONLY_G3_CONTENT_ACCEPTANCE_NOT_TESTED',
  };
}
export function runQA() {
  const stage=currentG3(ROOT);
  const folder=path.join(ROOT,ARTIFACT_DIR);
  const frozenTestHashes=QA_CASES.map(test=>test.args.find(arg=>arg.startsWith('scripts/')))
    .map(filename=>({filename,sha256:sha(fs.readFileSync(path.join(ROOT,filename)))}));
  fs.mkdirSync(folder,{recursive:true});
  const lockPath=path.join(ROOT,LOCK);
  let fd;
  try{fd=fs.openSync(lockPath,'wx',0o600);}catch(e){
    if(e.code==='EEXIST') throw new Error('QA_ALREADY_IN_FLIGHT_OR_UNRECONCILED');
    throw e;
  }
  try {
    const checks=[];
    for(const test of QA_CASES) {
      checks.push(runCase(test));
      if(!checks.at(-1).passed) break; // Fail closed; no downstream false PASS
    }
    assertSameG3(stage);
    const scriptsUnchanged=frozenTestHashes.every(({filename,sha256})=>
      sha(fs.readFileSync(path.join(ROOT,filename)))===sha256);
    const report={
      authority:stage.authority,authorityFingerprint:stage.authorityFingerprint,
      suite:'G3_3135_EXISTING_SOURCE_CASES_ONLY',type:'actual_local_process_and_browser',
      qaTechnicalPass:scriptsUnchanged && checks.length===QA_CASES.length && checks.every(x=>x.passed),
      scriptsUnchanged,frozenTestHashes,
      productQualityAcceptance:'NOT_TESTED',currentG3:'BLOCKED',
      testsRequired:QA_CASES.length,checks,
    };
    const evidencePath=uniqueWrite('qa',report);
    return {evidencePath,...report};
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(lockPath);
  }
}

export function reconcileReceipt(observation,qa) {
  const stage=currentG3(ROOT);
  if(!observation || observation.authorityFingerprint!==stage.authorityFingerprint)
    throw new Error('STALE_ACP_CONTRACT_FINGERPRINT');
  const report=classify(observation,qa,{
    authorityFingerprint:stage.authorityFingerprint,
    currentG3:'BLOCKED',parentStatus:stage.parentStatus,
    productionStatus:stage.productionStatus,
  });
  assertSameG3(stage);
  const record=uniqueWrite('controller',{...report,
    observedAcP:observation,
    qaEvidenceFingerprint:sha(JSON.stringify(qa)),
  });
  return {evidencePath:record,...report};
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [cmd,arg1,arg2,extra]=process.argv.slice(2);
  try{
    if(cmd==='plan'&&!arg1)console.log(JSON.stringify(prepare(),null,2));
    else if(cmd==='qa'&&!arg1){
      const result=runQA();
      console.log(JSON.stringify(result,null,2));
      if(!result.qaTechnicalPass)process.exitCode=1;
    } else if(cmd==='reconcile'&&arg1&&arg2&&!extra){
      const result=reconcileReceipt(proof(arg1),proof(arg2));
      console.log(JSON.stringify(result,null,2));
      if(result.status!=='PENDING_CONTROLLER_INDEPENDENT_REVIEW')process.exitCode=2;
    } else throw new Error('USAGE plan|qa|reconcile <observed-receipt.json> <qa-report.json>');
  }catch(e){console.error('AQUA_G3_EXECUTION_GATE_FAILED:'+(e.message??e));process.exitCode=2;}
}
