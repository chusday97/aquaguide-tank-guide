import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { run } from './aqua-rag-stage-runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = '.ai/aqua-rag-stage-plan.json';
const STATE = '.ai/aqua-rag-stage-state.json';
const BASELINE = 'scripts/check-aqua-rag-conversation-product-baseline.mjs';
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Isolated synthetic local subprocesses; no application, provider or browser is invoked.
function fixture(t, source = 'console.log(JSON.stringify({status:"BLOCKED"})); process.exitCode=2;') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aqua-stage-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, PLAN)));
  for (const rel of Object.keys(plan.protectedSha256)) {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, rel === BASELINE ? source : fs.readFileSync(path.join(ROOT, rel)));
    plan.protectedSha256[rel] = digest(fs.readFileSync(target));
  }
  const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n');
  write(PLAN, plan);
  write(STATE, { version: 1, stageId: plan.stageId, tasks: {}, divergences: {}, records: {}, halt: null });
  const state = () => JSON.parse(fs.readFileSync(path.join(root, STATE)));
  const bytes = () => fs.readFileSync(path.join(root, STATE), 'utf8');
  const ready = () => { run(root, 'once'); return run(root, 'once'); };
  const entry = (overrides = {}) => ({
    attemptId: 'attempt_1', taskId: 'route-lab-proof', result: 'PASS',
    summary: 'Synthetic controller evidence, not real route verification.', divergenceId: 'route_wiring',
    nonImproving: false, priorNonImprovingAttempts: 0, changedPaths: [], stopReasons: [],
    evidencePaths: ['FROZEN.yaml'], checks: { formalRoute: true, isolatedLab: true, historicalBudget: true },
    ...overrides,
  });
  const record = (value) => { write('record.json', value); return run(root, 'record', 'record.json'); };
  return { root, plan, write, state, bytes, ready, entry, record };
}

function tree(root) {
  return fs.readdirSync(root, { recursive: true }).sort().map((rel) => {
    const p = path.join(root, rel);
    const stat = fs.statSync(p);
    return [rel, stat.mtimeMs, stat.isFile() ? digest(fs.readFileSync(p)) : 'directory'];
  });
}

test('status and dry-run do not write files or change mtimes, including pending/stopped states', (t) => {
  const f = fixture(t);
  for (const setup of [() => {}, f.ready, () => f.record(f.entry({ result: 'BLOCKED' }))]) {
    setup();
    const before = tree(f.root);
    for (const command of ['status', 'dry-run']) assert.equal(run(f.root, command).actionCount, 0);
    assert.deepEqual(tree(f.root), before);
  }
});

test('once runs exactly one baseline; next once emits one packet and pending replay writes nothing', (t) => {
  const f = fixture(t, 'import fs from "node:fs"; fs.appendFileSync("calls.txt", "1"); console.log(JSON.stringify({status:"BLOCKED"})); process.exitCode=2;');
  const baseline = run(f.root, 'once');
  assert.equal(baseline.actionCount, 1);
  assert.equal(baseline.status, 'BLOCKED');
  assert.equal(baseline.baseline.accepted, true);
  assert.match(baseline.nextAction.execution, /PREVIEW ONLY/);
  assert.deepEqual(Object.keys(f.state().tasks), ['offline-baseline']);
  const emitted = run(f.root, 'once');
  assert.equal(emitted.emitted.taskId, 'route-lab-proof');
  assert.equal(emitted.status, 'NOT TESTED');
  const before = tree(f.root);
  assert.equal(run(f.root, 'once').actionCount, 0);
  assert.deepEqual(tree(f.root), before);
  assert.equal(f.state().tasks['route-lab-proof'].phase, 'PENDING');
  assert.equal(fs.readFileSync(path.join(f.root, 'calls.txt'), 'utf8'), '1');
});

test('exit 2 alone, malformed JSON, wrong exit and script failure are real failures, never accepted BLOCKED', (t) => {
  for (const source of [
    'console.log("not json"); process.exitCode=2;',
    'console.log(JSON.stringify({status:"FAILED"})); process.exitCode=2;',
    'console.log(JSON.stringify({status:"BLOCKED"}));',
    'throw new Error("synthetic failure");',
  ]) {
    const f = fixture(t, source);
    const output = run(f.root, 'once');
    assert.equal(output.status, 'FAILED');
    assert.equal(output.baseline.accepted, false);
    const before = f.bytes();
    assert.equal(run(f.root, 'once').actionCount, 0);
    assert.equal(f.bytes(), before);
  }
});

test('RUNNING, UNKNOWN and stale lock never redispatch; unknown state is rejected', (t) => {
  for (const phase of ['RUNNING', 'UNKNOWN', 'alien']) {
    const f = fixture(t);
    f.write(STATE, { ...f.state(), tasks: { 'offline-baseline': { phase, result: 'NOT TESTED' } } });
    const before = f.bytes();
    if (phase === 'alien') assert.throws(() => run(f.root, 'once'), /unknown_task_state/);
    else assert.equal(run(f.root, 'once').actionCount, 0);
    assert.equal(f.bytes(), before);
  }
  const f = fixture(t);
  fs.writeFileSync(path.join(f.root, '.ai/aqua-rag-stage-runner.lock'), 'interrupted');
  const before = tree(f.root);
  assert.equal(run(f.root, 'once').status, 'BLOCKED');
  assert.deepEqual(tree(f.root), before);
});

test('reviewed-fact packet exposes its exact allowlist and permits only those controller changes', (t) => {
  const f = fixture(t);
  f.ready();
  f.record(f.entry());
  const emitted = run(f.root, 'once');
  const allowed = f.plan.tasks[2].proposedWritePaths;
  assert.equal(emitted.emitted.taskId, 'reviewed-fact-qwen');
  assert.deepEqual(emitted.emitted.proposedWritePaths, allowed);
  const checks = Object.fromEntries(f.plan.tasks[2].requiredChecks.map((name) => [name, true]));
  const outcome = f.record(f.entry({
    attemptId: 'reviewed_write_attempt', taskId: 'reviewed-fact-qwen', divergenceId: 'reviewed_trace',
    changedPaths: allowed.slice(0, 2), checks,
  }));
  assert.equal(outcome.status, 'PASS');
  assert.equal(f.state().tasks['reviewed-fact-qwen'].phase, 'DONE');
});

test('knowledge-gap packet exposes its exact allowlist and permits only those controller changes', (t) => {
  const f = fixture(t);
  f.ready();
  f.record(f.entry());
  run(f.root, 'once');
  const reviewedChecks = Object.fromEntries(f.plan.tasks[2].requiredChecks.map((name) => [name, true]));
  f.record(f.entry({ attemptId: 'reviewed_fact_pass', taskId: 'reviewed-fact-qwen', checks: reviewedChecks }));
  const emitted = run(f.root, 'once');
  const allowed = f.plan.tasks[3].proposedWritePaths;
  assert.equal(emitted.emitted.taskId, 'knowledge-gap-provenance');
  assert.deepEqual(emitted.emitted.proposedWritePaths, allowed);
  const checks = Object.fromEntries(f.plan.tasks[3].requiredChecks.map((name) => [name, true]));
  const outcome = f.record(f.entry({
    attemptId: 'knowledge_gap_write_attempt', taskId: 'knowledge-gap-provenance',
    divergenceId: 'knowledge_gap_fallback', changedPaths: allowed.slice(0, 2), checks,
  }));
  assert.equal(outcome.status, 'PASS');
  assert.equal(f.state().tasks['knowledge-gap-provenance'].phase, 'DONE');
});

test('controller PASS requires checks and evidence; recording is idempotent and preserves packet order', (t) => {
  const f = fixture(t);
  f.ready();
  assert.throws(() => f.record(f.entry({ checks: {} })), /pass_requires_all_controller_checks/);
  assert.throws(() => f.record(f.entry({ evidencePaths: [] })), /invalid_evidence_record/);
  assert.throws(() => f.record(f.entry({ taskId: 'two-turn-context' })), /task_not_pending/);
  const reviewed = f.entry({ sha256: 'must-not-override-computed-digest' });
  assert.equal(f.record(reviewed).status, 'PASS');
  assert.notEqual(f.state().records.attempt_1.sha256, reviewed.sha256);
  const before = f.bytes();
  assert.equal(f.record(reviewed).idempotent, true);
  assert.equal(f.bytes(), before);
  assert.throws(() => f.record(f.entry({ summary: 'conflicting replay' })), /attempt_id_conflict/);
  assert.equal(run(f.root, 'once').emitted.taskId, 'reviewed-fact-qwen');
  assert.equal(Object.keys(f.state().records).length, 1);
});
test('two non-improving attempts per stable divergence stop across invocations; historical budget carries forward', (t) => {
  const f = fixture(t);
  f.ready();
  const failure = f.entry({ result: 'FAILED', nonImproving: true });
  assert.equal(f.record(failure).status, 'FAILED');
  assert.equal(run(f.root, 'once').emitted.taskId, 'route-lab-proof');
  assert.equal(f.record({ ...failure, attemptId: 'attempt_2' }).status, 'RETHINK');
  assert.equal(f.state().records.attempt_2.reportedResult, 'FAILED');
  const before = f.bytes();
  assert.equal(run(f.root, 'once').status, 'RETHINK');
  assert.equal(f.bytes(), before);
  assert.equal(f.state().divergences.route_wiring, 2);
  const prior = fixture(t);
  prior.ready();
  assert.equal(prior.record(prior.entry({ result: 'FAILED', nonImproving: true, priorNonImprovingAttempts: 1 })).status, 'RETHINK');
  const exhausted = fixture(t); exhausted.ready();
  assert.equal(exhausted.record(exhausted.entry({ result: 'FAILED', nonImproving: true, priorNonImprovingAttempts: 2 })).status, 'RETHINK');
  assert.equal(exhausted.state().divergences.route_wiring, 2);
});

test('improvement and a task transition do not reset the same divergence budget', (t) => {
  const f = fixture(t); f.ready();
  f.record(f.entry({ result: 'FAILED', nonImproving: true }));
  run(f.root, 'once');
  f.record(f.entry({ attemptId: 'route_improved' }));
  assert.equal(f.state().divergences.route_wiring, 1);
  run(f.root, 'once');
  const failure = f.entry({ attemptId: 'qwen_failure', taskId: 'reviewed-fact-qwen', result: 'FAILED', nonImproving: true });
  assert.equal(f.record(failure).status, 'RETHINK');
  assert.equal(f.state().divergences.route_wiring, 2);
});

test('quota/network, fabricated citations, safety and frozen changes latch a stop', (t) => {
  for (const reason of ['quota', 'network', 'fabricated_citation', 'safety_breach', 'frozen_scope']) {
    const f = fixture(t);
    f.ready();
    const output = f.record(f.entry({ result: 'FAILED', stopReasons: [reason] }));
    assert.equal(output.status, ['fabricated_citation', 'safety_breach'].includes(reason) ? 'FAILED' : 'BLOCKED');
    const before = f.bytes();
    assert.equal(run(f.root, 'once').actionCount, 0);
    assert.equal(f.bytes(), before);
  }
});

test('frozen guard rejects protected-file drift, arbitrary actions, write paths, traversal and symlinks', (t) => {
  for (const rel of ['FROZEN.yaml', BASELINE, '.ai/ACTIVE_STAGE_CONTRACT.md']) {
    const f = fixture(t);
    fs.appendFileSync(path.join(f.root, rel), '\nchanged');
    const before = tree(f.root);
    assert.throws(() => run(f.root, 'once'), /protected_file_changed/);
    assert.deepEqual(tree(f.root), before);
  }
  for (const mutation of [
    (p) => { p.tasks[0].kind = 'remote-call'; },
    (p) => { p.tasks[1].proposedWritePaths = ['src/App.tsx']; },
    (p) => { p.tasks[2].proposedWritePaths = []; },
  ]) {
    const f = fixture(t);    mutation(f.plan); f.write(PLAN, f.plan);
    assert.throws(() => run(f.root, 'once'), /frozen_scope_plan/);
  }
  const f = fixture(t); f.ready();
  assert.equal(f.record(f.entry({ changedPaths: ['apps/api/src/routes/aquarium-qa.ts'] })).status, 'BLOCKED');
  const traversal = fixture(t); traversal.ready();
  assert.throws(() => run(traversal.root, 'record', '../outside.json'), /unsafe_local_path/);
  const symlink = fixture(t);
  fs.unlinkSync(path.join(symlink.root, STATE));
  fs.symlinkSync(path.join(ROOT, STATE), path.join(symlink.root, STATE));
  assert.throws(() => run(symlink.root, 'once'), /symlink_path/);
});

test('plan is pinned after first action; NOT TESTED never advances; subprocess inherits no model credentials/options', (t) => {
  const f = fixture(t, 'console.log(JSON.stringify({status: "BLOCKED", environment: Object.keys(process.env)})); process.exitCode=2;');
  const output = run(f.root, 'once');
  assert.equal(output.baseline.output.environment.includes('NODE_OPTIONS'), false);
  assert.equal(output.baseline.output.environment.some((key) => /KEY|TOKEN|MODEL/.test(key)), false);
  run(f.root, 'once');
  assert.equal(f.record(f.entry({ result: 'NOT TESTED' })).status, 'NOT TESTED');
  assert.equal(run(f.root, 'once').actionCount, 0);
  f.plan.tasks[1].objective = 'silently changed'; f.write(PLAN, f.plan);
  assert.throws(() => run(f.root, 'once'), /plan_changed_requires_controller_review/);
});
