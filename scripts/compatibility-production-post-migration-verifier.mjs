import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  PRODUCTION_PROJECT_REF,
  START_LATEST_VERSION as FULL_CHAIN_START_LATEST_VERSION,
  START_MIGRATION_COUNT as FULL_CHAIN_START_MIGRATION_COUNT,
  START_REVIEWED_PROFILES as FULL_CHAIN_START_REVIEWED_PROFILES,
  START_REVIEWED_PAIR_RULES as FULL_CHAIN_START_REVIEWED_PAIR_RULES,
  START_REVIEWED_STAGE_RISKS as FULL_CHAIN_START_REVIEWED_STAGE_RISKS,
  START_REVIEWED_EVIDENCE as FULL_CHAIN_START_REVIEWED_EVIDENCE,
  TARGET_LATEST_VERSION as FULL_CHAIN_TARGET_LATEST_VERSION,
  TARGET_MIGRATION_COUNT as FULL_CHAIN_TARGET_MIGRATION_COUNT,
  TARGET_REVIEWED_PROFILES as FULL_CHAIN_TARGET_REVIEWED_PROFILES,
  TARGET_REVIEWED_PAIR_RULES as FULL_CHAIN_TARGET_REVIEWED_PAIR_RULES,
  TARGET_REVIEWED_STAGE_RISKS as FULL_CHAIN_TARGET_REVIEWED_STAGE_RISKS,
  TARGET_REVIEWED_EVIDENCE as FULL_CHAIN_TARGET_REVIEWED_EVIDENCE,
  readLinkedProjectRef,
  validateProductionCodeCompatibility,
} from './compatibility-production-migration-guard.mjs';
import {
  START as FAST_LANE_WAVE1_START,
} from './compatibility-fast-lane-production-patch-guard.mjs';
import {
  START as FAST_LANE_WAVE2_START,
  TARGET as FAST_LANE_WAVE2_TARGET,
} from './compatibility-fast-lane-wave2-production-patch-guard.mjs';
import {
  START as FAST_LANE_WAVE3_START,
  TARGET as FAST_LANE_WAVE3_TARGET,
} from './compatibility-fast-lane-wave3-production-patch-guard.mjs';
import {
  START as FAST_LANE_WAVE4_START,
  TARGET as FAST_LANE_WAVE4_TARGET,
} from './compatibility-fast-lane-wave4-production-patch-guard.mjs';
import {
  START as CHRYSIPTERA_RECONCILIATION_START,
  TARGET as CHRYSIPTERA_RECONCILIATION_TARGET,
} from './compatibility-chrysiptera-production-reconciliation-guard.mjs';
import {
  START as REVIEWED_AUTHORITY_RECONCILIATION_START,
  TARGET as REVIEWED_AUTHORITY_RECONCILIATION_TARGET,
} from './compatibility-reviewed-authority-production-reconciliation-guard.mjs';
import {
  START as MATERIALIZED_AUTHORITY_RECONCILIATION_START,
  TARGET as MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET,
} from './compatibility-materialized-authority-production-reconciliation-guard.mjs';

const root = resolve(import.meta.dirname, '..');
export const CURRENT_PRODUCTION_LATEST_VERSION = MATERIALIZED_AUTHORITY_RECONCILIATION_START.latestVersion;
export const CURRENT_PRODUCTION_MIGRATION_COUNT = MATERIALIZED_AUTHORITY_RECONCILIATION_START.migrationCount;
export const TARGET_PRODUCTION_LATEST_VERSION = MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.latestVersion;
export const TARGET_PRODUCTION_MIGRATION_COUNT = MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.migrationCount;
export const RELEASE_AUTHORITY_REF = 'origin/main';

const run = (cmd, args) => {
  const result = spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
  return result.stdout.trim();
};
const query = sql => {
  const rows = JSON.parse(run('supabase', ['db', 'query', '--linked', '--output-format', 'json', sql]));
  if (!Array.isArray(rows)) throw new Error('Unexpected Supabase JSON response.');
  return rows;
};

const normalizeArray = value => [...(value ?? [])].map(String).sort();
const normalizeProfileRows = rows => rows.map(row => ({
  catalog_key: row.catalog_key,
  behavior_traits: normalizeArray(row.behavior_traits),
  minimum_group_size: row.minimum_group_size ?? null,
  predation_targets: normalizeArray(row.predation_targets),
  confidence: row.confidence,
  required_facts: normalizeArray(row.required_facts),
  source_keys: normalizeArray(row.source_keys),
})).sort((a, b) => a.catalog_key.localeCompare(b.catalog_key));

export const diffProfileSemantics = (expectedRows, actualRows) => {
  const expectedByKey = new Map(normalizeProfileRows(expectedRows).map(row => [row.catalog_key, row]));
  const actualByKey = new Map(normalizeProfileRows(actualRows).map(row => [row.catalog_key, row]));
  const fields = ['behavior_traits', 'minimum_group_size', 'predation_targets', 'confidence', 'required_facts', 'source_keys'];
  return [...new Set([...expectedByKey.keys(), ...actualByKey.keys()])].sort().flatMap(catalogKey => {
    const expected = expectedByKey.get(catalogKey);
    const actual = actualByKey.get(catalogKey);
    if (!expected || !actual) return [{ catalogKey, missing: expected ? 'production' : 'release', fields: {} }];
    const fieldDiffs = Object.fromEntries(fields.flatMap(field => (
      JSON.stringify(expected[field] ?? null) === JSON.stringify(actual[field] ?? null)
        ? []
        : [[field, { release: expected[field] ?? null, production: actual[field] ?? null }]]
    )));
    return Object.keys(fieldDiffs).length ? [{ catalogKey, fields: fieldDiffs }] : [];
  });
};

export const readReleasedMaterializedAuthority = (ref = RELEASE_AUTHORITY_REF) => {
  const releaseCommit = run('git', ['rev-parse', ref]);
  const dir = mkdtempSync(join(tmpdir(), 'aqua-release-authority-'));
  const archivePath = join(dir, 'release.tar');
  const snapshotPath = join(dir, 'snapshot');
  mkdirSync(snapshotPath);
  try {
    run('git', ['archive', '--format=tar', '-o', archivePath, releaseCommit]);
    run('tar', ['-xf', archivePath, '-C', snapshotPath]);
    symlinkSync(join(root, 'node_modules'), join(snapshotPath, 'node_modules'), 'dir');
    const program = `
      const m = await import('./scripts/compatibility-production-materialized-authority.ts');
      const a = m.getCompatibilityProductionMaterializedAuthority();
      const normalize = value => [...(value ?? [])].map(String).sort();
      console.log(JSON.stringify({
        profile_keys: a.profiles.map(p => p.speciesId).sort(),
        profile_rows: a.profiles.map(p => ({
          catalog_key: p.speciesId,
          behavior_traits: normalize(p.behaviorTraits),
          minimum_group_size: p.minimumGroupSize ?? null,
          predation_targets: normalize(p.predationTargets),
          confidence: p.confidence,
          required_facts: normalize(p.requiredFacts),
          source_keys: normalize(p.citations.map(c => c.id)),
        })).sort((x, y) => x.catalog_key.localeCompare(y.catalog_key)),
        pair_keys: a.pairRules.map(r => [...r.speciesIds].sort().join('__')).sort(),
        stage_risk_keys: a.stageRisks.map(r => r.speciesId + ':' + r.riskType).sort(),
        evidence_keys: a.evidenceSources.map(e => e.id).sort(),
      }));
    `;
    const result = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', program], {
      cwd: snapshotPath,
      encoding: 'utf8',
    });
    if (result.status !== 0) throw new Error(`release authority snapshot failed: ${result.stderr || result.stdout}`);
    return { ref, releaseCommit, ...JSON.parse(result.stdout.trim()) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

export const classifyState = state => {
  const schemaReady = state.content_publications_exists === true
    && state.authority_state_exists === true
    && state.stage_risks_exists === true;

  const fullChainStart = state.migration_count === FULL_CHAIN_START_MIGRATION_COUNT
    && state.latest_version === FULL_CHAIN_START_LATEST_VERSION
    && state.profiles === FULL_CHAIN_START_REVIEWED_PROFILES
    && state.pair_rules === FULL_CHAIN_START_REVIEWED_PAIR_RULES
    && state.evidence === FULL_CHAIN_START_REVIEWED_EVIDENCE
    && state.stage_risks === FULL_CHAIN_START_REVIEWED_STAGE_RISKS
    && schemaReady;
  if (fullChainStart) return 'READY_FOR_FULL_CHAIN_MIGRATION';

  const wave1Start = state.migration_count === FAST_LANE_WAVE1_START.migrationCount
    && state.latest_version === FAST_LANE_WAVE1_START.latestVersion
    && state.profiles === FAST_LANE_WAVE1_START.profiles
    && state.pair_rules === FAST_LANE_WAVE1_START.pairRules
    && state.evidence === FAST_LANE_WAVE1_START.evidence
    && state.stage_risks === FAST_LANE_WAVE1_START.stageRisks
    && schemaReady;
  if (wave1Start) return 'READY_FOR_FAST_LANE_WAVE1_MIGRATION';

  const wave2Start = state.migration_count === FAST_LANE_WAVE2_START.migrationCount
    && state.latest_version === FAST_LANE_WAVE2_START.latestVersion
    && state.profiles === FAST_LANE_WAVE2_START.profiles
    && state.pair_rules === FAST_LANE_WAVE2_START.pairRules
    && state.evidence === FAST_LANE_WAVE2_START.evidence
    && state.stage_risks === FAST_LANE_WAVE2_START.stageRisks
    && schemaReady;
  if (wave2Start) return 'READY_FOR_FAST_LANE_WAVE2_MIGRATION';

  const wave3Start = state.migration_count === FAST_LANE_WAVE3_START.migrationCount
    && state.latest_version === FAST_LANE_WAVE3_START.latestVersion
    && state.profiles === FAST_LANE_WAVE3_START.profiles
    && state.pair_rules === FAST_LANE_WAVE3_START.pairRules
    && state.evidence === FAST_LANE_WAVE3_START.evidence
    && state.stage_risks === FAST_LANE_WAVE3_START.stageRisks
    && schemaReady;
  if (wave3Start) return 'READY_FOR_FAST_LANE_WAVE3_MIGRATION';

  const wave4Start = state.migration_count === FAST_LANE_WAVE4_START.migrationCount
    && state.latest_version === FAST_LANE_WAVE4_START.latestVersion
    && state.profiles === FAST_LANE_WAVE4_START.profiles
    && state.pair_rules === FAST_LANE_WAVE4_START.pairRules
    && state.evidence === FAST_LANE_WAVE4_START.evidence
    && state.stage_risks === FAST_LANE_WAVE4_START.stageRisks
    && schemaReady;
  if (wave4Start) return 'READY_FOR_FAST_LANE_WAVE4_MIGRATION';

  const chrysipteraStart = state.migration_count === CHRYSIPTERA_RECONCILIATION_START.migrationCount
    && state.latest_version === CHRYSIPTERA_RECONCILIATION_START.latestVersion
    && state.profiles === CHRYSIPTERA_RECONCILIATION_START.profiles
    && state.pair_rules === CHRYSIPTERA_RECONCILIATION_START.pairRules
    && state.evidence === CHRYSIPTERA_RECONCILIATION_START.evidence
    && state.stage_risks === CHRYSIPTERA_RECONCILIATION_START.stageRisks
    && schemaReady;
  if (chrysipteraStart) return 'READY_FOR_CHRYSIPTERA_RECONCILIATION';

  const post = state.migration_count === FULL_CHAIN_TARGET_MIGRATION_COUNT
    && state.latest_version === FULL_CHAIN_TARGET_LATEST_VERSION
    && state.profiles === FULL_CHAIN_TARGET_REVIEWED_PROFILES
    && state.pair_rules === FULL_CHAIN_TARGET_REVIEWED_PAIR_RULES
    && state.evidence === FULL_CHAIN_TARGET_REVIEWED_EVIDENCE
    && state.stage_risks === FULL_CHAIN_TARGET_REVIEWED_STAGE_RISKS
    && schemaReady;
  if (post) return 'READY_FOR_CHRYSIPTERA_RECONCILIATION';

  const reviewedAuthorityStart = state.migration_count === REVIEWED_AUTHORITY_RECONCILIATION_START.migrationCount
    && state.latest_version === REVIEWED_AUTHORITY_RECONCILIATION_START.latestVersion
    && state.profiles === REVIEWED_AUTHORITY_RECONCILIATION_START.profiles
    && state.pair_rules === REVIEWED_AUTHORITY_RECONCILIATION_START.pairRules
    && state.evidence === REVIEWED_AUTHORITY_RECONCILIATION_START.evidence
    && state.stage_risks === REVIEWED_AUTHORITY_RECONCILIATION_START.stageRisks
    && schemaReady;
  if (reviewedAuthorityStart) return 'READY_FOR_REVIEWED_AUTHORITY_RECONCILIATION';

  const materializedAuthorityStart = state.migration_count === MATERIALIZED_AUTHORITY_RECONCILIATION_START.migrationCount
    && state.latest_version === MATERIALIZED_AUTHORITY_RECONCILIATION_START.latestVersion
    && state.profiles === MATERIALIZED_AUTHORITY_RECONCILIATION_START.profiles
    && state.pair_rules === MATERIALIZED_AUTHORITY_RECONCILIATION_START.pairRules
    && state.evidence === MATERIALIZED_AUTHORITY_RECONCILIATION_START.evidence
    && state.stage_risks === MATERIALIZED_AUTHORITY_RECONCILIATION_START.stageRisks
    && schemaReady;
  if (materializedAuthorityStart) return 'READY_FOR_MATERIALIZED_AUTHORITY_RECONCILIATION';

  const targetOrLater = state.migration_count >= MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.migrationCount
    && String(state.latest_version ?? '') >= MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.latestVersion
    && state.profiles === MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.profiles
    && state.pair_rules === MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.pairRules
    && state.evidence === MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.evidence
    && state.stage_risks === MATERIALIZED_AUTHORITY_RECONCILIATION_TARGET.stageRisks
    && schemaReady;
  return targetOrLater ? 'VERIFY_CURRENT_PRODUCTION' : 'BLOCKED_STATE_DRIFT';
};

export const validateDetailedState = (state, detail, releasedAuthority = readReleasedMaterializedAuthority()) => {
  const expected = {
    profiles: releasedAuthority.profile_keys,
    pairRules: releasedAuthority.pair_keys,
    stageRisks: releasedAuthority.stage_risk_keys,
  };
  const expectedEvidenceKeys = releasedAuthority.evidence_keys;
  const expectedEvidence = expectedEvidenceKeys.length;
  const profileSemanticMismatches = diffProfileSemantics(releasedAuthority.profile_rows, detail.profile_rows ?? []);
  const blockers = [];
  if (state.species !== 486) blockers.push(`species:${state.species}/486`);
  if (state.feeding !== 486) blockers.push(`feeding:${state.feeding}/486`);
  if (state.care !== 41) blockers.push(`care:${state.care}/41`);
  if (state.care_steps !== 128) blockers.push(`care_steps:${state.care_steps}/128`);
  if (state.content_publications !== 527) blockers.push(`content_publications:${state.content_publications}/527`);
  if (state.species_assets !== 0) blockers.push(`species_assets:${state.species_assets}/0`);
  if (state.care_assets !== 0) blockers.push(`care_assets:${state.care_assets}/0`);
  if (JSON.stringify(detail.profile_keys) !== JSON.stringify(expected.profiles)) blockers.push('profile_key_set_mismatch');
  if (profileSemanticMismatches.length > 0) blockers.push('profile_semantic_mismatch');
  if (JSON.stringify(detail.pair_keys) !== JSON.stringify(expected.pairRules)) blockers.push('pair_key_set_mismatch');
  if (JSON.stringify(detail.stage_risk_keys) !== JSON.stringify(expected.stageRisks)) blockers.push('stage_risk_key_set_mismatch');
  if (detail.reviewed_evidence !== expectedEvidence) blockers.push(`reviewed_evidence:${detail.reviewed_evidence}/${expectedEvidence}`);
  if (JSON.stringify(detail.evidence_keys) !== JSON.stringify(expectedEvidenceKeys)) blockers.push('evidence_key_set_mismatch');
  if (detail.authority_singleton !== 1) blockers.push(`authority_singleton:${detail.authority_singleton}/1`);

  const pair = detail.tiger_guppy;
  if (!pair) blockers.push('tiger_guppy_rule_missing');
  else {
    if (pair.verdict !== 'not_recommended') blockers.push(`tiger_guppy_verdict:${pair.verdict}`);
    if (pair.risk_type !== 'fin_nipping_long_fin_conflict') blockers.push(`tiger_guppy_risk_type:${pair.risk_type}`);
    if (pair.basis !== 'pair_rule') blockers.push(`tiger_guppy_basis:${pair.basis}`);
    if (pair.confidence !== 'high') blockers.push(`tiger_guppy_confidence:${pair.confidence}`);
    const expectedSources = ['seriouslyfish-poecilia-reticulata', 'seriouslyfish-puntigrus-tetrazona'];
    if (JSON.stringify(pair.source_keys) !== JSON.stringify(expectedSources)) blockers.push('tiger_guppy_sources_mismatch');
    if (!/追鳍|长鳍/.test(pair.reason || '')) blockers.push('tiger_guppy_reason_not_fin_nipping');
  }

  const stage = detail.guppy_stage_risk;
  if (!stage) blockers.push('guppy_stage_risk_missing');
  else {
    if (stage.rule_key !== 'sp_0436:conspecific_fry_predation') blockers.push(`guppy_stage_key:${stage.rule_key}`);
    if (stage.verdict !== 'not_recommended') blockers.push(`guppy_stage_verdict:${stage.verdict}`);
    if (stage.risk_type !== 'conspecific_fry_predation') blockers.push(`guppy_stage_risk_type:${stage.risk_type}`);
    if (JSON.stringify(stage.younger_stages) !== JSON.stringify(['fry'])) blockers.push('guppy_stage_younger_mismatch');
    if (JSON.stringify(stage.older_stages) !== JSON.stringify(['adult'])) blockers.push('guppy_stage_older_mismatch');
    const expectedSources = ['guppy-cannibalism-refuge-study', 'guppy-fry-yield-cannibalism-study'];
    if (JSON.stringify(stage.source_keys) !== JSON.stringify(expectedSources)) blockers.push('guppy_stage_sources_mismatch');
  }

  return {
    ready: blockers.length === 0,
    blockers,
    profileSemanticMismatches,
    expected: {
      profiles: expected.profiles.length,
      pairRules: expected.pairRules.length,
      stageRisks: expected.stageRisks.length,
      evidenceSources: expectedEvidence,
      releaseRef: releasedAuthority.ref ?? RELEASE_AUTHORITY_REF,
      releaseCommit: releasedAuthority.releaseCommit ?? null,
    },
  };
};

export const readState = () => query(`select
 (select count(*) from supabase_migrations.schema_migrations)::int migration_count,
 (select max(version) from supabase_migrations.schema_migrations) latest_version,
 (to_regclass('public.content_publications') is not null) content_publications_exists,
 (select count(*) from public.species where deleted_at is null)::int species,
 (select count(*) from public.species_feeding_profiles where deleted_at is null)::int feeding,
 (select count(*) from public.care_articles where deleted_at is null)::int care,
 (select count(*) from public.care_article_steps where deleted_at is null)::int care_steps,
 (select count(*) from public.content_publications)::int content_publications,
 (select count(*) from public.species_assets)::int species_assets,
 (select count(*) from public.care_article_assets)::int care_assets,
 (select count(*) from public.species_compatibility_profiles where review_status='reviewed' and deleted_at is null)::int profiles,
 (select count(*) from public.species_pair_compatibility_rules where review_status='reviewed' and deleted_at is null)::int pair_rules,
 (select count(*) from public.evidence_sources where review_status='reviewed' and deleted_at is null)::int evidence,
 (select count(*) from public.species_compatibility_profile_stage_risks where review_status='reviewed' and deleted_at is null)::int stage_risks,
 (to_regclass('public.compatibility_authority_state') is not null) authority_state_exists,
 (to_regclass('public.species_compatibility_profile_stage_risks') is not null) stage_risks_exists;`)[0];

export const readDetailedState = () => {
  const profileKeys = query(`select s.catalog_key from public.species_compatibility_profiles p join public.species s on s.id=p.species_id where p.review_status='reviewed' and p.deleted_at is null order by s.catalog_key;`).map(row => row.catalog_key);
  const pairKeys = query(`select least(a.catalog_key,b.catalog_key)||'__'||greatest(a.catalog_key,b.catalog_key) pair_key from public.species_pair_compatibility_rules r join public.species a on a.id=r.species_a_id join public.species b on b.id=r.species_b_id where r.review_status='reviewed' and r.deleted_at is null order by pair_key;`).map(row => row.pair_key);
  const stageKeys = query(`select s.catalog_key||':'||r.risk_type stage_risk_key from public.species_compatibility_profile_stage_risks r join public.species_compatibility_profiles p on p.id=r.profile_id join public.species s on s.id=p.species_id where r.review_status='reviewed' and r.deleted_at is null order by stage_risk_key;`).map(row => row.stage_risk_key);
  const evidenceKeys = query(`select source_key from public.evidence_sources where review_status='reviewed' and deleted_at is null order by source_key;`).map(row => row.source_key);
  const profileRows = normalizeProfileRows(query(`select s.catalog_key,p.behavior_traits,p.minimum_group_size,p.predation_targets,p.confidence::text confidence,p.required_facts,coalesce(array_agg(e.source_key order by e.source_key) filter (where e.source_key is not null),'{}'::text[]) source_keys from public.species_compatibility_profiles p join public.species s on s.id=p.species_id left join public.species_compatibility_profile_sources l on l.profile_id=p.id left join public.evidence_sources e on e.id=l.source_id where p.review_status='reviewed' and p.deleted_at is null group by s.catalog_key,p.id,p.behavior_traits,p.minimum_group_size,p.predation_targets,p.confidence,p.required_facts order by s.catalog_key;`));
  const metrics = query(`select (select count(*) from public.evidence_sources where review_status='reviewed' and deleted_at is null)::int reviewed_evidence,(select count(*) from public.compatibility_authority_state where singleton=true)::int authority_singleton;`)[0];
  const pairRows = query(`select r.verdict,r.risk_type,r.reason,r.basis,r.confidence,coalesce(array_agg(e.source_key order by e.source_key) filter (where e.source_key is not null),'{}'::text[]) source_keys from public.species_pair_compatibility_rules r join public.species a on a.id=r.species_a_id join public.species b on b.id=r.species_b_id left join public.species_pair_compatibility_rule_sources l on l.pair_rule_id=r.id left join public.evidence_sources e on e.id=l.source_id where least(a.catalog_key,b.catalog_key)='sp_0436' and greatest(a.catalog_key,b.catalog_key)='sp_0439' and r.review_status='reviewed' and r.deleted_at is null group by r.id,r.verdict,r.risk_type,r.reason,r.basis,r.confidence;`);
  const stageRows = query(`select r.rule_key,r.verdict,r.risk_type,r.younger_stages,r.older_stages,r.reason,coalesce(array_agg(e.source_key order by e.source_key) filter (where e.source_key is not null),'{}'::text[]) source_keys from public.species_compatibility_profile_stage_risks r join public.species_compatibility_profiles p on p.id=r.profile_id join public.species s on s.id=p.species_id left join public.species_compatibility_profile_stage_risk_sources l on l.stage_risk_id=r.id left join public.evidence_sources e on e.id=l.source_id where s.catalog_key='sp_0436' and r.rule_key='sp_0436:conspecific_fry_predation' and r.review_status='reviewed' and r.deleted_at is null group by r.id,r.rule_key,r.verdict,r.risk_type,r.younger_stages,r.older_stages,r.reason;`);
  return {
    profile_keys: profileKeys,
    pair_keys: pairKeys,
    stage_risk_keys: stageKeys,
    evidence_keys: evidenceKeys,
    profile_rows: profileRows,
    ...metrics,
    tiger_guppy: pairRows[0] || null,
    guppy_stage_risk: stageRows[0] || null,
  };
};

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const linkedRef = readLinkedProjectRef();
  if (linkedRef !== PRODUCTION_PROJECT_REF) throw new Error(`Linked Supabase ref mismatch: ${linkedRef}`);
  const productionCodeCompatibility = validateProductionCodeCompatibility();
  const state = readState();
  const phase = classifyState(state);

  if (phase !== 'VERIFY_CURRENT_PRODUCTION') {
    console.log(JSON.stringify({
      phase,
      projectRef: linkedRef,
      state,
      productionCodeCompatibility,
      ready: false,
      mutationAuthorized: false,
    }, null, 2));
    process.exit(0);
  }

  const detail = readDetailedState();
  const validation = validateDetailedState(state, detail);
  const runtimeReady = productionCodeCompatibility.runtimeCompatible;
  console.log(JSON.stringify({
    phase: validation.ready && runtimeReady
      ? 'READY_COMPATIBILITY_PRODUCTION'
      : validation.ready
        ? 'BLOCKED_PRODUCTION_RUNTIME'
        : 'BLOCKED_POST_MIGRATION',
    projectRef: linkedRef,
    state,
    detail: {
      profile_keys: detail.profile_keys,
      pair_keys: detail.pair_keys,
      stage_risk_keys: detail.stage_risk_keys,
      evidence_keys: detail.evidence_keys,
      reviewed_evidence: detail.reviewed_evidence,
      authority_singleton: detail.authority_singleton,
      tiger_guppy: detail.tiger_guppy,
      guppy_stage_risk: detail.guppy_stage_risk,
    },
    productionCodeCompatibility,
    ...validation,
    runtimeReady,
    ready: validation.ready && runtimeReady,
    mutationAuthorized: false,
  }, null, 2));
}
