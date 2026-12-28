import assert from 'node:assert/strict';
import {
  CONFIRM_TOKEN,
  EXPECTED_MIGRATION_SHA256,
  MIGRATION,
  MIGRATION_VERSION,
  PRODUCTION_PROJECT_REF,
  REQUIRED_ORDER,
  buildGuardedMigrationSql,
  buildLivePreflightSql,
  classifyLiveState,
  validateLocalMigration,
} from './aquarium-qa-knowledge-gap-production-guard.mjs';

assert.equal(PRODUCTION_PROJECT_REF, 'ydiygvhuqpogmqlcvgob');
assert.equal(MIGRATION, '20261027123406_aquarium_qa_knowledge_gap_queue.sql');
assert.equal(MIGRATION_VERSION, '20261027123406');
assert.equal(EXPECTED_MIGRATION_SHA256, '0a1f09781ecea14033327b630c5fc100656c85a8345eeb071a8b43874f95acae');
assert.equal(CONFIRM_TOKEN, 'EXECUTE_AQUARIUM_QA_KNOWLEDGE_GAP_20261027');
assert.deepEqual(REQUIRED_ORDER, [
  'read_only_production_preflight',
  'apply_single_guarded_migration_with_persistence_disabled',
  'verify_schema_rls_acl_and_rpc',
  'enable_AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE',
  'deploy_runtime',
  'run_post_activation_smoke',
]);

const local = validateLocalMigration();
assert.equal(local.fingerprint, EXPECTED_MIGRATION_SHA256);

const preflight = buildLivePreflightSql();
assert.match(preflight, /aquarium_qa_knowledge_gaps/);
assert.match(preflight, /record_aquarium_qa_knowledge_gap/);
assert.match(preflight, /relrowsecurity/);
assert.match(preflight, /has_table_privilege\('anon'/);
assert.match(preflight, /has_function_privilege\('authenticated'/);
assert.match(preflight, new RegExp(MIGRATION_VERSION));

const pristine = classifyLiveState({
  table_exists: false, function_exists: false, rls_enabled: false, migration_recorded: false,
  anon_select: false, authenticated_select: false, service_table_access: false,
  anon_execute: false, authenticated_execute: false, service_execute: false,
});
assert.equal(pristine.phase, 'READY_TO_APPLY_SINGLE_MIGRATION');
assert.equal(pristine.readyToApply, true);

const applied = classifyLiveState({
  table_exists: true, function_exists: true, rls_enabled: true, migration_recorded: true,
  anon_select: false, authenticated_select: false, service_table_access: true,
  anon_execute: false, authenticated_execute: false, service_execute: true,
});
assert.equal(applied.phase, 'MIGRATION_ALREADY_APPLIED_AND_VERIFIED');
assert.equal(applied.alreadyApplied, true);

const partial = classifyLiveState({
  table_exists: true, function_exists: false, rls_enabled: true, migration_recorded: false,
  anon_select: false, authenticated_select: false, service_table_access: true,
  anon_execute: false, authenticated_execute: false, service_execute: false,
});
assert.equal(partial.phase, 'BLOCKED_PARTIAL_OR_DRIFTED_STATE');
assert.ok(partial.blockers.includes('schema_partial'));
assert.ok(partial.blockers.includes('table_without_history'));

const bundle = buildGuardedMigrationSql();
assert.match(bundle, /^begin;/);
assert.match(bundle, /BEGIN GUARDED MIGRATION 20261027123406_aquarium_qa_knowledge_gap_queue\.sql/);
assert.match(bundle, /insert into supabase_migrations\.schema_migrations/);
assert.match(bundle, /POSTCHECK: RLS disabled/);
assert.match(bundle, /POSTCHECK: recorder execute privilege leaked/);
assert.match(bundle, /commit;$/);
assert.doesNotMatch(bundle, /supabase db push/i);
const guardSource = await import('node:fs').then(({ readFileSync }) => readFileSync(new URL('./aquarium-qa-knowledge-gap-production-guard.mjs', import.meta.url), 'utf8'));
assert.match(guardSource, /'db', 'query', '--linked', '--file', file/);
assert.doesNotMatch(guardSource, /runLinkedSqlFile\([^)]*buildLivePreflightSql/);
assert.equal((bundle.match(/BEGIN GUARDED MIGRATION/g) || []).length, 1);

console.log('Aquarium Q&A Knowledge Gap Production guard PASS: fingerprint frozen, linked Production ref pinned, partial state fails closed, and execution bundle contains only the single intended migration.');
