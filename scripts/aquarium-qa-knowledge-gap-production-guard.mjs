import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
export const PRODUCTION_PROJECT_REF = 'ydiygvhuqpogmqlcvgob';
export const MIGRATION = '20261027123406_aquarium_qa_knowledge_gap_queue.sql';
export const MIGRATION_VERSION = '20261027123406';
export const EXPECTED_MIGRATION_SHA256 = '0a1f09781ecea14033327b630c5fc100656c85a8345eeb071a8b43874f95acae';
export const CONFIRM_TOKEN = 'EXECUTE_AQUARIUM_QA_KNOWLEDGE_GAP_20261027';
export const REQUIRED_ORDER = [
  'read_only_production_preflight',
  'apply_single_guarded_migration_with_persistence_disabled',
  'verify_schema_rls_acl_and_rpc',
  'enable_AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE',
  'deploy_runtime',
  'run_post_activation_smoke',
];

const migrationPath = join(root, 'supabase', 'migrations', MIGRATION);
const sha256 = value => createHash('sha256').update(value).digest('hex');
const q = value => "'" + String(value).replaceAll("'", "''") + "'";

export const readLinkedProjectRef = () => readFileSync(
  join(root, 'supabase', '.temp', 'project-ref'),
  'utf8',
).trim();

const stripEmbeddedTransaction = sql => {
  const lines = sql.split(/\r?\n/);
  const begin = lines.findIndex(line => line.trim().toLowerCase() === 'begin;');
  const commit = lines.findIndex(line => line.trim().toLowerCase() === 'commit;');
  if (begin < 0 || commit < 0 || begin >= commit) {
    throw new Error('Knowledge Gap migration must contain one BEGIN/COMMIT wrapper.');
  }
  const stripped = lines.filter((_, index) => index !== begin && index !== commit).join('\n').trim();
  if (/^\s*(begin|commit);/im.test(stripped)) {
    throw new Error('Unexpected nested transaction remains in Knowledge Gap migration.');
  }
  return stripped;
};

export const validateLocalMigration = () => {
  const sql = readFileSync(migrationPath, 'utf8');
  const fingerprint = sha256(sql);
  if (fingerprint !== EXPECTED_MIGRATION_SHA256) {
    throw new Error('Knowledge Gap migration fingerprint drifted: ' + fingerprint);
  }
  const required = [
    /create table if not exists public\.aquarium_qa_knowledge_gaps/i,
    /normalized_topic text not null unique/i,
    /enable row level security/i,
    /security invoker/i,
    /set search_path = ''/i,
    /on conflict \(normalized_topic\) do update/i,
    /revoke all on public\.aquarium_qa_knowledge_gaps from anon, authenticated/i,
    /grant execute on function public\.record_aquarium_qa_knowledge_gap[\s\S]*to service_role/i,
  ];
  for (const pattern of required) {
    if (!pattern.test(sql)) throw new Error('Knowledge Gap migration contract missing: ' + pattern);
  }
  if (/\bdrop\s+(table|column|function)\b|\btruncate\b|\bdelete\s+from\b/i.test(sql)) {
    throw new Error('Knowledge Gap migration must remain additive and non-destructive.');
  }
  return { migration: MIGRATION, version: MIGRATION_VERSION, fingerprint, requiredOrder: REQUIRED_ORDER };
};

export const buildLivePreflightSql = () => [
  'select',
  "  (to_regclass('public.aquarium_qa_knowledge_gaps') is not null) as table_exists,",
  "  (to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is not null) as function_exists,",
  "  coalesce((select relrowsecurity from pg_class where oid = to_regclass('public.aquarium_qa_knowledge_gaps')), false) as rls_enabled,",
  "  exists (select 1 from supabase_migrations.schema_migrations where version='" + MIGRATION_VERSION + "') as migration_recorded,",
  "  case when to_regclass('public.aquarium_qa_knowledge_gaps') is null then false else has_table_privilege('anon', 'public.aquarium_qa_knowledge_gaps', 'SELECT') end as anon_select,",
  "  case when to_regclass('public.aquarium_qa_knowledge_gaps') is null then false else has_table_privilege('authenticated', 'public.aquarium_qa_knowledge_gaps', 'SELECT') end as authenticated_select,",
  "  case when to_regclass('public.aquarium_qa_knowledge_gaps') is null then false else has_table_privilege('service_role', 'public.aquarium_qa_knowledge_gaps', 'SELECT') and has_table_privilege('service_role', 'public.aquarium_qa_knowledge_gaps', 'INSERT') and has_table_privilege('service_role', 'public.aquarium_qa_knowledge_gaps', 'UPDATE') end as service_table_access,",
  "  case when to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is null then false else has_function_privilege('anon', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') end as anon_execute,",
  "  case when to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is null then false else has_function_privilege('authenticated', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') end as authenticated_execute,",
  "  case when to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is null then false else has_function_privilege('service_role', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') end as service_execute;",
].join('\n');

export const classifyLiveState = live => {
  const pristine = live?.table_exists === false
    && live?.function_exists === false
    && live?.migration_recorded === false;
  const applied = live?.table_exists === true
    && live?.function_exists === true
    && live?.rls_enabled === true
    && live?.migration_recorded === true
    && live?.anon_select === false
    && live?.authenticated_select === false
    && live?.service_table_access === true
    && live?.anon_execute === false
    && live?.authenticated_execute === false
    && live?.service_execute === true;
  if (pristine) return { phase: 'READY_TO_APPLY_SINGLE_MIGRATION', readyToApply: true, alreadyApplied: false, blockers: [] };
  if (applied) return { phase: 'MIGRATION_ALREADY_APPLIED_AND_VERIFIED', readyToApply: false, alreadyApplied: true, blockers: [] };
  return {
    phase: 'BLOCKED_PARTIAL_OR_DRIFTED_STATE',
    readyToApply: false,
    alreadyApplied: false,
    blockers: [
      live?.table_exists !== live?.function_exists ? 'schema_partial' : null,
      live?.migration_recorded && !live?.table_exists ? 'history_without_table' : null,
      live?.table_exists && !live?.migration_recorded ? 'table_without_history' : null,
      live?.table_exists && live?.rls_enabled !== true ? 'rls_not_enabled' : null,
      live?.anon_select === true || live?.authenticated_select === true ? 'direct_read_privilege_leak' : null,
      live?.anon_execute === true || live?.authenticated_execute === true ? 'rpc_execute_privilege_leak' : null,
      live?.table_exists && live?.service_table_access !== true ? 'service_table_access_missing' : null,
      live?.function_exists && live?.service_execute !== true ? 'service_rpc_execute_missing' : null,
    ].filter(Boolean),
  };
};

export const buildGuardedMigrationSql = () => {
  const sql = stripEmbeddedTransaction(readFileSync(migrationPath, 'utf8'));
  return [
    'begin;',
    'do $$ begin',
    "  if to_regclass('public.aquarium_qa_knowledge_gaps') is not null then raise exception 'ABORT: Knowledge Gap table already exists'; end if;",
    "  if to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is not null then raise exception 'ABORT: Knowledge Gap recorder already exists'; end if;",
    "  if exists (select 1 from supabase_migrations.schema_migrations where version='" + MIGRATION_VERSION + "') then raise exception 'ABORT: Knowledge Gap migration history already recorded'; end if;",
    'end $$;',
    '',
    '-- BEGIN GUARDED MIGRATION ' + MIGRATION,
    sql,
    '-- END GUARDED MIGRATION ' + MIGRATION,
    '',
    'insert into supabase_migrations.schema_migrations(version, statements, name, created_by) values ('
      + q(MIGRATION_VERSION) + ',ARRAY[' + q('guarded:' + MIGRATION) + ']::text[],'
      + q('aquarium_qa_knowledge_gap_queue') + ','
      + q('aqua-aquarium-qa-knowledge-gap-production-guard') + ');',
    '',
    'do $$ begin',
    "  if to_regclass('public.aquarium_qa_knowledge_gaps') is null then raise exception 'POSTCHECK: Knowledge Gap table missing'; end if;",
    "  if to_regprocedure('public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)') is null then raise exception 'POSTCHECK: Knowledge Gap recorder missing'; end if;",
    "  if not exists (select 1 from pg_class where oid=to_regclass('public.aquarium_qa_knowledge_gaps') and relrowsecurity=true) then raise exception 'POSTCHECK: RLS disabled'; end if;",
    "  if has_table_privilege('anon', 'public.aquarium_qa_knowledge_gaps', 'SELECT') or has_table_privilege('authenticated', 'public.aquarium_qa_knowledge_gaps', 'SELECT') then raise exception 'POSTCHECK: direct table read privilege leaked'; end if;",
    "  if has_function_privilege('anon', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') or has_function_privilege('authenticated', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') then raise exception 'POSTCHECK: recorder execute privilege leaked'; end if;",
    "  if not has_function_privilege('service_role', 'public.record_aquarium_qa_knowledge_gap(text,text,text,text,jsonb)', 'EXECUTE') then raise exception 'POSTCHECK: service-role recorder execute missing'; end if;",
    'end $$;',
    'commit;',
  ].join('\n');
};

const queryLinked = sql => {
  const result = spawnSync('supabase', ['db', 'query', '--linked', '--output-format', 'json', sql], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (result.status !== 0) throw new Error('Supabase linked query failed: ' + (result.stderr || result.stdout));
  const rows = JSON.parse(result.stdout || '[]');
  if (!Array.isArray(rows)) throw new Error('Unexpected Supabase JSON response.');
  return rows;
};

const runLinkedSqlFile = sql => {
  const dir = mkdtempSync(join(tmpdir(), 'aqua-qa-gap-migration-'));
  const file = join(dir, 'aquarium-qa-knowledge-gap-production.sql');
  try {
    writeFileSync(file, sql);
    const result = spawnSync('supabase', ['db', 'query', '--linked', '--file', file], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (result.status !== 0) {
      throw new Error('Supabase linked SQL file failed: ' + (result.stderr || result.stdout));
    }
    return result.stdout?.trim() || '';
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const assertProductionLink = () => {
  const linked = readLinkedProjectRef();
  if (linked !== PRODUCTION_PROJECT_REF) throw new Error('Linked Supabase ref mismatch: ' + linked);
  return linked;
};

const runLiveReadOnly = () => {
  const linkedProjectRef = assertProductionLink();
  const rows = queryLinked(buildLivePreflightSql());
  if (rows.length !== 1) throw new Error('Unexpected Knowledge Gap preflight response.');
  return { linkedProjectRef, live: rows[0], ...classifyLiveState(rows[0]) };
};

const executeGuardedMigration = () => {
  if (process.env.AQUARIUM_QA_KNOWLEDGE_GAP_PRODUCTION_CONFIRM !== CONFIRM_TOKEN) {
    throw new Error('Execution denied: set AQUARIUM_QA_KNOWLEDGE_GAP_PRODUCTION_CONFIRM=' + CONFIRM_TOKEN);
  }
  const before = runLiveReadOnly();
  if (!before.readyToApply) throw new Error('Execution denied from phase: ' + before.phase);
  runLinkedSqlFile(buildGuardedMigrationSql());
  const after = runLiveReadOnly();
  if (!after.alreadyApplied) throw new Error('Knowledge Gap post-migration verification failed: ' + after.phase);
  return { before, after };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const local = validateLocalMigration();
  if (process.argv.includes('--execute')) {
    console.log(JSON.stringify({
      mode: 'production_execute',
      ...local,
      ...executeGuardedMigration(),
      persistenceFlagStillExpectedDisabled: true,
    }, null, 2));
  } else if (process.argv.includes('--live')) {
    const live = runLiveReadOnly();
    console.log(JSON.stringify({ mode: 'live_read_only', ...local, ...live, mutationPerformed: false }, null, 2));
    if (live.phase === 'BLOCKED_PARTIAL_OR_DRIFTED_STATE') process.exitCode = 2;
  } else {
    console.log(JSON.stringify({
      mode: 'plan_only',
      ...local,
      productionReadPerformed: false,
      productionMutationPerformed: false,
      next: 'Run --live only with read-only Production preflight authorization. Run --execute only after separate explicit Production DB authorization.',
    }, null, 2));
  }
}
