#!/usr/bin/env node
/**
 * Read-only G3 four-role handoff canary.
 * The embedded ACTIVE_CHAIN in .ai/ACTIVE_STAGE_CONTRACT.md is the ONLY
 * execution/task authority. Historical runner records are evidence, not a queue.
 * A handoff PASS is NOT a G3 answer-quality, M0, or Production PASS.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {audit, extractActiveChain} from './aqua-rag-m0-chain-audit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTRACT = '.ai/ACTIVE_STAGE_CONTRACT.md';
const LEGACY_PLAN = '.ai/aqua-rag-stage-plan.json';
const LEGACY_STATE = '.ai/aqua-rag-stage-state.json';
const LOG_DIR = '.ai/aqua-rag-g3-handoff-canaries';
const FIRST_CANARY = '.ai/aqua-rag-g3-handoff-canary.json';
const ROLE_ORDER = ['Product', 'Engineering', 'QA', 'Controller'];
const digest = (data) => createHash('sha256').update(data).digest('hex');
const readJson = (root, rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

function historicalFile(root, rel) {
  if (typeof rel !== 'string' || path.isAbsolute(rel) || rel.includes('\\') ||
      rel.split('/').some(part => !part || part === '.' || part === '..'))
    throw new Error('UNSAFE_HISTORICAL_PROTECTED_PATH');
  let absolute = root;
  for (const part of rel.split('/')) {
    absolute = path.join(absolute, part);
    if (fs.lstatSync(absolute).isSymbolicLink()) throw new Error('SYMLINK_HISTORICAL_PROTECTED_PATH');
  }
  return absolute;
}
function latestCanary(root) {
  const dir = path.join(root, LOG_DIR);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir)
    .filter(name => /^canary-[0-9]+-[0-9]+-[0-9a-f]{12}\.json$/.test(name)).sort() : [];
  if (files.length) return {path:LOG_DIR + '/' + files.at(-1), result:readJson(root, LOG_DIR + '/' + files.at(-1))};
  if (fs.existsSync(path.join(root, FIRST_CANARY)))
    return {path:FIRST_CANARY, result:readJson(root, FIRST_CANARY)};
  return null;
}

export function currentG3(root = ROOT) {
  // A failing canonical audit is fatal, even when the legacy Runner looks healthy.
  const verified = audit(root);
  const chain = extractActiveChain(fs.readFileSync(path.join(root, CONTRACT), 'utf8'));
  if (verified.activeGate !== 'G3_GROUNDED_GENERATION' ||
      chain.nextTask.gate !== verified.activeGate ||
      chain.gates[2].status !== 'BLOCKED' ||
      verified.parentStatus !== 'FAILED' ||
      verified.productionStatus !== 'BLOCKED') {
    throw new Error('CANARY_REQUIRES_CURRENT_BLOCKED_G3_CONTRACT');
  }
  if (chain.retry.nextRole !== 'Product' || chain.retry.nonImprovingAttempts !== 2)
    throw new Error('CANARY_MUST_HONOR_PRODUCT_RETHINK_2_OF_2');
  const forbidden = ['allowPaidSearch', 'allowGithubOrProduction', 'allowDangerousOperations'];
  if (forbidden.some(key => chain.nextTask[key] !== false))
    throw new Error('CURRENT_G3_SCOPE_UNAUTHORIZED');
  // Fingerprint only the active structured contract, not historical prose edits.
  const activeChainFingerprint = digest(JSON.stringify(chain));
  const legacyPlan = readJson(root, LEGACY_PLAN);
  const legacyState = readJson(root, LEGACY_STATE);
  const mismatches = Object.entries(legacyPlan.protectedSha256 ?? {})
    .filter(([filename, expected]) => digest(fs.readFileSync(historicalFile(root, filename))) !== expected)
    .map(([filename]) => filename);
  return {
    authority: CONTRACT + '#AQUA_RAG_M0_ACTIVE_CHAIN_V1',
    authorityFingerprint: activeChainFingerprint,
    task: chain.nextTask, gate: chain.activeGate,
    retry: chain.retry,
    parentStatus: chain.parentStatus, productionStatus: chain.productionStatus,
    firstDivergence: chain.firstDivergence,
    legacy: {
      historicalStage: legacyPlan.stageId,
      historicalHalt: legacyState.halt?.reason ?? null,
      pendingTasks: Object.entries(legacyState.tasks ?? {})
        .filter(([,value]) => value.phase === 'PENDING').map(([id]) => id),
      fingerprintMismatchCount: mismatches.length,
      fingerprintMismatchPaths: mismatches,
      ignoredAsExecutionAuthority: true,
    },
  };
}

function invokeNode(root, argv, acceptedExit = 0) {
  const child = spawnSync(process.execPath, argv, {
    cwd: root, encoding: 'utf8', timeout: 60_000, maxBuffer: 256_000,
  });
  return {
    command: ['node', ...argv].join(' '),
    exitCode: child.status,
    expectedExitCode: acceptedExit,
    passed: !child.error && !child.signal && child.status === acceptedExit,
    resultTail: (child.stdout ?? '').trim().slice(-1500),
    errorTail: (child.stderr ?? '').trim().slice(-600),
  };
}

export function makeHandoffTrace(snapshot, engineering, qa) {
  if (!snapshot || snapshot.gate !== 'G3_GROUNDED_GENERATION' ||
      snapshot.retry?.nextRole !== 'Product' ||
      snapshot.retry?.nonImprovingAttempts !== 2 ||
      snapshot.task?.gate !== snapshot.gate ||
      snapshot.task?.allowPaidSearch !== false ||
      snapshot.task?.allowGithubOrProduction !== false ||
      snapshot.task?.allowDangerousOperations !== false)
    throw new Error('INVALID_OR_UNAUTHORIZED_G3_SNAPSHOT');
  if (!engineering || engineering.checked !== true || !Array.isArray(engineering.results) ||
      engineering.results.length === 0 || engineering.results.some(x => typeof x?.passed !== 'boolean'))
    throw new Error('ENGINEERING_PROOF_REQUIRED');
  if (!qa || qa.checked !== true || !Array.isArray(qa.results) ||
      qa.results.length === 0 || qa.results.some(x => typeof x?.passed !== 'boolean'))
    throw new Error('INDEPENDENT_QA_PROOF_REQUIRED');

  const steps = [];
  function move(role, details) {
    if (ROLE_ORDER[steps.length] !== role) throw new Error('INVALID_ROLE_TRANSITION');
    steps.push({role, ...details});
  }
  move('Product', {
    outcome: 'SCOPED',
    handoff: 'Product→Engineering',
    task: snapshot.task.action, frozenAcceptance: snapshot.task.acceptance,
    retry: '2/2: Product rethink required',
    implementationAuthorized: false,
  });
  move('Engineering', {
    outcome: engineering.results.every(x => x.passed) ? 'DIAGNOSTIC_PASS' : 'DIAGNOSTIC_FAIL',
    handoff: 'Engineering→QA',
    mode: 'read_only_diagnosis_no_product_fix',
    observations: engineering.results,
    legacyEvidence: snapshot.legacy,
    implementationAuthorized: false,
  });
  move('QA', {
    outcome: qa.results.every(x => x.passed) ? 'TECHNICAL_CHECK_PASS' : 'TECHNICAL_CHECK_FAIL',
    handoff: 'QA→Controller',
    independentChecks: qa.results,
    realG3AnswerQuality: 'NOT_TESTED',
    realBrowserHistory2: 'NOT_TESTED',
    // A regression/structural canary cannot promote G3 to PASS.
    productAcceptance: 'NOT_TESTED',
  });
  const technicalPass = engineering.results.every(x => x.passed) &&
    qa.results.every(x => x.passed);
  move('Controller', {
    outcome: technicalPass ? 'HANDOFF_CANARY_PASS' : 'HANDOFF_CANARY_FAILED',
    decision: 'BLOCKED',
    nextRole: 'Product',
    reason: technicalPass ? 'G3_CONTENT_QUALITY_STILL_BLOCKED'
      : 'HANDOFF_DIAGNOSTIC_OR_QA_FAILED',
    productionAuthorized: false,
    taskClosed: false,
  });
  return {
    handoffCanary: technicalPass ? 'PASS' : 'FAIL',
    executionType: 'local_read_only_four_role_canary',
    currentGate: snapshot.gate,
    activeAuthority: snapshot.authority,
    authorityFingerprint: snapshot.authorityFingerprint,
    roleTransitions: ['Product→Engineering','Engineering→QA','QA→Controller','Controller→Product (blocked)'],
    steps,
    currentRagGate: 'BLOCKED', parentStatus: 'FAILED', productionStatus: 'BLOCKED',
    productQualityAcceptance: 'NOT_TESTED',
    noCommitPushDeployOrProduction: true,
  };
}

export function runCanary(root = ROOT) {
  const original = currentG3(root);
  const engineering = {checked: true, results: [
    // Old Runner BLOCKED is the expected historical diagnostic, not a new QA failure.
    {...invokeNode(root, ['scripts/aqua-rag-stage-runner.mjs', 'status'], 2),
      assertion: 'legacy_runner_remains_blocked_without_reset'},
  ]};
  engineering.results[0].passed &&= /protected_file_changed:/.test(engineering.results[0].resultTail);
  const qa = {checked: true, results: [
    invokeNode(root, ['scripts/aqua-rag-m0-chain-audit.mjs','--check']),
    invokeNode(root, ['--import','tsx','scripts/test-aqua-m0-g3-three-scope-20261113.ts']),
  ]};
  const fresh = currentG3(root);
  if (fresh.authorityFingerprint !== original.authorityFingerprint)
    throw new Error('G3_CONTRACT_CHANGED_DURING_HANDOFF');
  return makeHandoffTrace(original, engineering, qa);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, extra] = process.argv.slice(2);
  try {
    if (!['status','dry-run','canary'].includes(command) || extra)
      throw new Error('USAGE: status|dry-run|canary');
    const snapshot = currentG3();
    if (command === 'status') {
      const last = latestCanary(ROOT);
      console.log(JSON.stringify({
        status:'READY_FOR_READ_ONLY_HANDOFF_CANARY', current: snapshot,
        lastCanary: last ? {path:last.path, handoffCanary:last.result.handoffCanary,
          authorityFingerprint:last.result.authorityFingerprint,
          appliesToCurrentContract:last.result.authorityFingerprint === snapshot.authorityFingerprint} : null,
      }, null, 2));
    } else if (command === 'dry-run') {
      console.log(JSON.stringify({
        status:'READY', current: snapshot,
        nextRole:'Product', sequence:ROLE_ORDER,
        technicalCanaryOnly:true, editsOrLLM:false,
        G3QualityStillBlocked:true,
      }, null, 2));
    } else {
      const trace = runCanary();
      if (trace.handoffCanary === 'PASS') {
        // Atomic create-only: no overwriting another canary's historical evidence.
        // The saved artifact is a record, never a second active stage contract.
        const dir = path.join(ROOT, LOG_DIR);
        fs.mkdirSync(dir, {recursive:true});
        const logName = 'canary-' + Date.now() + '-' + process.pid + '-' +
          trace.authorityFingerprint.slice(0, 12) + '.json';
        fs.writeFileSync(path.join(dir, logName), JSON.stringify(trace, null, 2) + '\n',
          {flag:'wx',mode:0o600});
      }
      console.log(JSON.stringify(trace, null, 2));
      if (trace.handoffCanary !== 'PASS') process.exitCode = 1;
    }
  } catch (error) {
    console.error('AQUA_G3_HANDOFF_FAILED:' + (error?.message ?? String(error)));
    process.exitCode = 2;
  }
}
