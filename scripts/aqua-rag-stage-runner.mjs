/** On-demand bookkeeping only. No model/web client, daemon, env loading or arbitrary commands. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STAGE = 'AQUA-RAG-M0-RESUME-01';
const PLAN = '.ai/aqua-rag-stage-plan.json';
const STATE = '.ai/aqua-rag-stage-state.json';
const LOCK = '.ai/aqua-rag-stage-runner.lock';
const BASELINE = 'scripts/check-aqua-rag-conversation-product-baseline.mjs';
const IDS = ['offline-baseline', 'route-lab-proof', 'reviewed-fact-qwen',
  'knowledge-gap-provenance', 'two-turn-context', 'answer-presentation', 'external-search-holdout',
  'scheduler-adapter-canary', 'parent-m0-evaluation'];
const WRITE_ALLOWLISTS = {
  'offline-baseline': [],  'route-lab-proof': [],
  'reviewed-fact-qwen': [
    "apps/api/src/aquarium-qa-v2-evidence-relevance.ts",
    "scripts/test-aquarium-qa-v2-evidence-relevance.ts",
    "apps/api/src/aquarium-qa-v2-claim-verifier.ts",
    "scripts/test-aquarium-qa-v2-claim-gate.ts",
    "docs/decisions/AQUA_RAG_RELEVANCE_ASSESSOR_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "docs/decisions/AQUA_RAG_CITATION_SEGMENTATION_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "docs/decisions/AQUA_RAG_CLAIM_VERIFIER_TIMEOUT_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "evals/aquarium-qa/AQUA_RAG_REVIEWED_FACT_FIRST_DIVERGENCE_2026-11-04.json",
    "evals/aquarium-qa/AQUA_RAG_REVIEWED_FACT_QWEN_TRACE_2026-11-04.json",
    "docs/decisions/AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md"
  ],
  'knowledge-gap-provenance': [
    "apps/api/src/aquarium-qa-external-evidence-provider.ts",
    "scripts/test-aquarium-qa-bailian-network-provider.ts",
    "apps/api/src/aquarium-qa-v2-shadow.ts",
    "scripts/test-aqua-v2-structured-answer-contract.ts",
    "docs/decisions/AQUA_RAG_EXTERNAL_SEARCH_FALLBACK_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "docs/decisions/AQUA_RAG_EXTERNAL_CITATION_NAMESPACE_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "evals/aquarium-qa/AQUA_RAG_KNOWLEDGE_GAP_FALLBACK_REGRESSION_2026-11-04.json",
    "evals/aquarium-qa/AQUA_RAG_KNOWLEDGE_GAP_CITATION_NAMESPACE_TRACE_2026-11-04.json",
    "docs/decisions/AQUA_RAG_STAGE_RUNNER_WRITE_ALLOWLIST_REPLAN_2026-11-04.md"
  ],
  'two-turn-context': [
    "scripts/test-aqua-v2-dialogue-context-live.ts",
    "evals/aquarium-qa/AQUA_RAG_TWO_TURN_CONTEXT_TRACE_2026-11-04.json",
    "docs/decisions/AQUA_RAG_TWO_TURN_CONTEXT_STAGE_CONTRACT_2026-11-04.md"
  ],
  'answer-presentation': [
    "apps/api/src/aquarium-qa-v2-claim-verifier.ts",
    "scripts/test-aquarium-qa-v2-claim-gate.ts",
    "docs/decisions/AQUA_RAG_CITED_ANSWER_FORMAT_REPAIR_STAGE_CONTRACT_2026-11-04.md",
    "docs/decisions/AQUA_RAG_NEXT_EXECUTION_PLAN_2026-11-04.md",
    "evals/aquarium-qa/AQUA_RAG_CITED_ANSWER_FORMAT_TRACE_2026-11-04.json"
  ],
  'external-search-holdout': [
    "apps/api/src/aquarium-qa-v2-structured-answer.ts",
    "scripts/test-aqua-v2-structured-answer-contract.ts",
    "apps/api/src/aquarium-qa-v2-shadow.ts",
    "scripts/test-aqua-v2-external-search-holdout-live.ts",
    "evals/aquarium-qa/AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_TRACE_2026-11-04.json",
    "docs/decisions/AQUA_RAG_EXTERNAL_SEARCH_HOLDOUT_STAGE_CONTRACT_2026-11-04.md",
    "docs/decisions/AQUA_RAG_NEXT_EXECUTION_PLAN_2026-11-04.md"
  ],
  'scheduler-adapter-canary': [
    '.ai/evals/SCHEDULER_ADAPTER_CANARY_RESULT.md',
    '.ai/evals/SCHEDULER_ADAPTER_CANARY_RECORD_V5.json'
  ],
  'parent-m0-evaluation': [],
};const PROTECTED = ['FROZEN.yaml', '.ai/ACTIVE_STAGE_CONTRACT.md',
  'docs/decisions/AQUA_RAG_M0_RESUME_BASELINE_STAGE_CONTRACT_2026-11-04.md',
  'docs/decisions/AQUA_N8N_V4_SCHEDULER_ADAPTER_CANARY_2026-11-06.md', BASELINE,
  'PRODUCT.md', 'RULES.md', 'CURRENT_STATE.md', 'BACKLOG.md', 'DECISIONS.md',
  'ACCEPTANCE.md', 'CONSTRAINTS.yaml'];
const RESULTS = ['PASS', 'FAILED', 'BLOCKED', 'RETHINK', 'NOT TESTED'];
const STOPS = ['quota', 'network', 'fabricated_citation', 'safety_breach', 'frozen_scope'];
const fail = (code) => { throw Object.assign(new Error(code), { actionCount: 0 }); };
const hash = (data) => createHash('sha256').update(data).digest('hex');
const validId = (id) => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(id) &&
  !Object.hasOwn(Object.prototype, id);

// Reject traversal and symlinks, including a symlinked .ai directory or evidence file.
function localPath(root, rel) {
  if (typeof rel !== 'string' || !rel || path.isAbsolute(rel) || rel.includes('\\') ||
      rel.split('/').some((part) => !part || part === '..' || part === '.' || part.startsWith('.env'))) {
    fail('unsafe_local_path');
  }
  let current = root;
  for (const part of rel.split('/')) {
    current = path.join(current, part);
    try { if (fs.lstatSync(current).isSymbolicLink()) fail('symlink_path'); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  return current;
}

function read(root, rel) {
  const target = localPath(root, rel);
  if (!fs.statSync(target).isFile()) fail('regular_file_required');
  return fs.readFileSync(target);
}

function load(root) {
  const planBytes = read(root, PLAN);
  const plan = JSON.parse(planBytes);
  const state = JSON.parse(read(root, STATE));
  if (plan.version !== 1 || state.version !== 1 || plan.stageId !== STAGE || state.stageId !== STAGE ||
      plan.authority !== PROTECTED[1] || plan.parentStatus !== 'FAILED' || plan.productionStatus !== 'BLOCKED' ||
      plan.tasks?.length !== IDS.length || !state.tasks || !state.divergences || !state.records) fail('invalid_plan_or_state');
  plan.tasks.forEach((task, i) => {
    const allowedWritePaths = WRITE_ALLOWLISTS[task.id];
    if (task.id !== IDS[i] || task.kind !== (i === 0 ? 'offline-baseline' : 'controller') ||
        !Array.isArray(task.proposedWritePaths) || JSON.stringify(task.proposedWritePaths) !== JSON.stringify(allowedWritePaths) ||
        task.proposedWritePaths.some((rel) => PROTECTED.includes(rel)) ||
        !task.objective || !Array.isArray(task.requiredChecks) || !task.requiredChecks.length) fail('frozen_scope_plan');
    for (const rel of task.proposedWritePaths) localPath(root, rel);
  });
  for (const rel of PROTECTED) {
    if (hash(read(root, rel)) !== plan.protectedSha256?.[rel]) fail('protected_file_changed:' + rel);
  }  // Editing the plan cannot silently invalidate a pending packet or its recorded evidence.
  if (state.planSha256 && state.planSha256 !== hash(planBytes)) fail('plan_changed_requires_controller_review');
  if (Object.values(state.divergences).some((count) => !Number.isInteger(count) || count < 0 || count > 2)) {
    fail('unknown_retry_budget');
  }
  for (const [id, task] of Object.entries(state.tasks)) {
    if (!IDS.includes(id) || !['RUNNING', 'UNKNOWN', 'PENDING', 'READY', 'DONE'].includes(task.phase) ||
        !RESULTS.includes(task.result)) fail('unknown_task_state');
    if (task.phase === 'DONE' && !(id === IDS[0] ? task.accepted === true : task.result === 'PASS')) {
      fail('unproven_task_completion');
    }
  }
  return { plan, state, planSha256: hash(planBytes) };
}

function save(root, state) {
  const temporary = localPath(root, STATE + '.tmp');
  fs.writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  fs.renameSync(temporary, localPath(root, STATE));
}

function nextTask(plan, state) {
  return plan.tasks.find((task) => state.tasks[task.id]?.phase !== 'DONE');
}

function packet(task, state) {
  return {
    taskId: task.id, stageId: STAGE, objective: task.objective,
    requiredChecks: task.requiredChecks,
    proposedWritePaths: task.proposedWritePaths,
    result: state.tasks[task.id]?.result ?? 'NOT TESTED',
    execution: state.tasks[task.id]?.phase === 'PENDING'
      ? 'CONTROLLER ONLY — emitted, not executed; pending until reviewed evidence is recorded'
      : 'PREVIEW ONLY — not emitted or executed; run once to persist a pending Controller packet',
    remoteAuthorization: task.id === 'scheduler-adapter-canary'
      ? 'AUTHORIZED: one WebCodex V4 canary run; no product logic, model research, commit, push, deploy or additional path.'
      : 'No remote/model/web call or quota spending is authorized by this packet.',
    evidence: 'Controller attestation with local file SHA256s; scheduler does not verify scientific truth.',
    retryBudget: 'Reconcile historical attempts by stable divergenceId; at most two non-improving attempts across sessions/tasks.',
  };
}
function view(plan, state, command) {
  const next = nextTask(plan, state);
  const inFlight = Object.values(state.tasks).some((task) => ['RUNNING', 'UNKNOWN'].includes(task.phase));
  const ceiling = Object.values(state.divergences).some((count) => count >= 2);
  const lock = state.lockPresent;
  const stop = state.halt ?? (inFlight || lock ? { status: 'BLOCKED', reason: 'running_or_unknown_requires_controller_reconciliation' }
    : ceiling ? { status: 'RETHINK', reason: 'non_improving_attempt_ceiling' } : null);
  return {
    command, stageId: STAGE, parentStatus: 'FAILED', productionStatus: 'BLOCKED',
    status: stop?.status ?? 'NOT TESTED', stop, actionCount: 0,
    localOnly: true, nativeGoalScheduler: false, tasks: state.tasks,
    nextAction: stop || !next ? null : next.kind === 'controller' ? packet(next, state)
      : { taskId: next.id, command: ['node', BASELINE], expected: { exitCode: 2, jsonStatus: 'BLOCKED' } },
    pending: next ? state.tasks[next.id]?.phase === 'PENDING' : false,
    note: 'An accepted BLOCKED baseline is evidence, not a RAG pass. All packets complete still cannot close parent M0.',
  };
}

function executeBaseline(root) {
  // The pinned, inspected script imports built-ins only. Do not inherit keys, NODE_OPTIONS or .env settings.
  const child = spawnSync(process.execPath, [localPath(root, BASELINE)], {
    cwd: root, env: {}, encoding: 'utf8', timeout: 15000, maxBuffer: 1024 * 1024,
  });
  let output;
  try { output = JSON.parse(child.stdout); } catch { /* Invalid JSON is a real failure below. */ }
  const accepted = !child.error && !child.signal && child.status === 2 && output?.status === 'BLOCKED';
  return { result: accepted ? 'BLOCKED' : 'FAILED', accepted, exitCode: child.status,
    error: child.error ? 'local_process_failed' : child.signal ? 'local_process_interrupted' : null,
    stdoutSha256: hash(child.stdout ?? ''), stderrSha256: hash(child.stderr ?? ''), output: output ?? null };
}

function record(root, plan, state, recordFile) {
  const entry = JSON.parse(read(root, recordFile));
  if (!validId(entry.attemptId) || !IDS.slice(1).includes(entry.taskId) ||
      !RESULTS.includes(entry.result) || typeof entry.summary !== 'string' || !entry.summary.trim() ||
      !validId(entry.divergenceId) || typeof entry.nonImproving !== 'boolean' ||
      !Number.isInteger(entry.priorNonImprovingAttempts) || entry.priorNonImprovingAttempts < 0 ||
      entry.priorNonImprovingAttempts > 2 || !Array.isArray(entry.changedPaths) ||
      !Array.isArray(entry.evidencePaths) || !entry.evidencePaths.length ||
      !Array.isArray(entry.stopReasons) || entry.stopReasons.some((reason) => !STOPS.includes(reason))) fail('invalid_evidence_record');
  const evidence = entry.evidencePaths.map((rel) => ({ path: rel, sha256: hash(read(root, rel)) }));
  const digest = hash(JSON.stringify({ entry, evidence }));
  if (state.records[entry.attemptId]) {
    if (state.records[entry.attemptId].sha256 !== digest) fail('attempt_id_conflict');
    return { status: state.records[entry.attemptId].result, actionCount: 0, idempotent: true };
  }
  const currentView = view(plan, state, 'record');
  const task = nextTask(plan, state);
  if (currentView.stop || task?.id !== entry.taskId || state.tasks[task.id]?.phase !== 'PENDING') {
    fail('task_not_pending_or_stopped');
  }
  if (entry.result === 'PASS' && (entry.nonImproving ||
      !task.requiredChecks.every((check) => entry.checks?.[check] === true))) fail('pass_requires_all_controller_checks');
  if (entry.result === 'NOT TESTED' && entry.nonImproving) fail('untested_is_not_an_attempt');
  const reasons = [...entry.stopReasons];
  if (entry.changedPaths.some((rel) => !task.proposedWritePaths.includes(rel))) reasons.push('frozen_scope');
  const prior = Math.max(state.divergences[entry.divergenceId] ?? 0, entry.priorNonImprovingAttempts);
  state.divergences[entry.divergenceId] = Math.min(2, prior + (entry.nonImproving ? 1 : 0));
  let result = entry.result;  if (reasons.length) {
    result = reasons.some((reason) => ['fabricated_citation', 'safety_breach'].includes(reason)) ? 'FAILED' : 'BLOCKED';
    state.halt = { status: result, reason: reasons.join(','), experimentMustBeDisabledByController: true };
  } else if (state.divergences[entry.divergenceId] >= 2 || result === 'RETHINK') {
    result = 'RETHINK';
    state.halt = { status: result, reason: 'non_improving_attempt_ceiling_or_controller_rethink' };
  } else if (result === 'BLOCKED') {
    state.halt = { status: result, reason: 'controller_blocked' };
  }
  state.records[entry.attemptId] = { ...entry, sha256: digest, reportedResult: entry.result, result, evidence,
    basis: 'CONTROLLER ATTESTATION — not independently verified by scheduler' };
  state.tasks[task.id] = { phase: result === 'PASS' ? 'DONE' : result === 'FAILED' && !state.halt ? 'READY' : 'PENDING',
    result, lastAttemptId: entry.attemptId };
  return { status: result, actionCount: 1, recorded: entry.attemptId };
}

export function run(root, command, recordFile) {
  if (!['status', 'dry-run', 'once', 'record'].includes(command) ||
      (command === 'record' ? !recordFile : recordFile !== undefined)) fail('usage: status|dry-run|once|record <local-evidence.json>');
  let { plan, state, planSha256 } = load(root);
  state.lockPresent = fs.existsSync(localPath(root, LOCK));
  const preview = view(plan, state, command);
  if (['status', 'dry-run'].includes(command) || preview.stop) return preview;
  if (command === 'once' && (!nextTask(plan, state) || preview.pending)) return { ...preview, idempotent: true };
  // Exclusive file + durable RUNNING state: a crash never causes automatic redispatch.
  const lockPath = localPath(root, LOCK);
  let lockFd;
  try { lockFd = fs.openSync(lockPath, 'wx', 0o600); }
  catch (error) { if (error.code === 'EEXIST') return { ...preview, status: 'BLOCKED', stop: { reason: 'runner_lock_present' } }; throw error; }
  try {
    ({ plan, state, planSha256 } = load(root));
    const fresh = view(plan, state, command);
    if (fresh.stop) return fresh;
    state.planSha256 = planSha256;
    let outcome;
    if (command === 'record') {
      outcome = record(root, plan, state, recordFile);
      if (outcome.idempotent) return outcome;
    } else {
      const task = nextTask(plan, state);
      if (!task || state.tasks[task.id]?.phase === 'PENDING') return { ...fresh, idempotent: true };
      if (task.kind === 'controller') {
        state.tasks[task.id] = { phase: 'PENDING', result: 'NOT TESTED' };
        outcome = { status: 'NOT TESTED', actionCount: 1, emitted: packet(task, state) };
      } else {
        state.tasks[task.id] = { phase: 'RUNNING', result: 'NOT TESTED' };
        save(root, state);
        const baseline = executeBaseline(root);
        state.tasks[task.id] = { phase: baseline.accepted ? 'DONE' : 'UNKNOWN', ...baseline };
        if (!baseline.accepted) state.halt = { status: 'FAILED', reason: 'offline_baseline_failed' };
        outcome = { status: baseline.result, actionCount: 1, baseline };
      }
    }
    save(root, state);
    return { ...view(plan, state, command), ...outcome };
  } finally {
    fs.closeSync(lockFd);
    fs.unlinkSync(lockPath);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let output;
  try {
    if (process.argv.length > 4) fail('too_many_arguments');
    output = run(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), process.argv[2], process.argv[3]);
  } catch (error) {
    // A filesystem failure may happen after execution. Never report zero actions without proof.
    output = { status: 'BLOCKED', actionCount: error.actionCount ?? null, reason: error.code ?? error.message,
      parentStatus: 'FAILED', productionStatus: 'BLOCKED' };
  }
  process.stdout.write(JSON.stringify(output, null, 2) + '\n');
  process.exitCode = { FAILED: 1, BLOCKED: 2, RETHINK: 3 }[output.status] ?? 0;
}
