#!/usr/bin/env node
// Executable guard for the EXISTING root Aqua Authority; this file is not an Authority document.
// Never cleans, stages, restores, changes branches, invokes models, or accesses Production.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, lstatSync, readlinkSync, openSync, readSync, closeSync, mkdirSync, mkdtempSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const BASELINE = '.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json';
export const RECEIPT = '.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json';
const OMIT = new Set([BASELINE, RECEIPT]);
const FILES = ['AGENTS.md', '.ai/BOOTSTRAP.md', '.ai/WORK_PROTOCOL.md', '.ai/CROSS_SESSION_START.md', 'docs/PROJECT_FILE_AUTHORITY_INDEX.md', 'PRODUCT.md', 'RULES.md', 'CURRENT_STATE.md', 'BACKLOG.md', 'DECISIONS.md', 'ACCEPTANCE.md', 'CONSTRAINTS.yaml', 'FROZEN.yaml', '.ai/ACTIVE_STAGE_CONTRACT.md'];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (root, ...args) => {
  const output = execFileSync('git', args, { cwd: root, maxBuffer: 32 * 1024 * 1024 }).toString('utf8');
  // Git porcelain -z begins with a literal space for an unstaged tracked modification.
  // .trim() destroys its XY status column, shifts the first path by one byte and
  // creates a false dirty file (e.g. ai/BOOTSTRAP.md instead of .ai/BOOTSTRAP.md).
  return args[0] === 'status' && args.includes('-z') ? output : output.trim();
};
const inside = (root, rel) => rel && !rel.startsWith('/') && !rel.split('/').includes('..') && resolve(root, rel).startsWith(root + sep);

// The exact declaration prefix is reserved throughout each Authority document.
// Historical summaries and code examples can refer to the marker in prose.
function hasCurrentDeclaration(text, marker) {
  const prefix = '> **' + marker + ' · ';
  const declarations = text.split(/\r?\n/).filter(line => line.startsWith(prefix));
  if (declarations.length !== 1) return false;
  const declaration = declarations[0].slice(prefix.length);
  return /^(?:当前产品任务：)?混养 M1→M2\*\*/.test(declaration);
}

// Seven conversations share ONE project. This is a supplemental path-owner
// check attached to the existing Authority; it does NOT grant host-level
// exclusive writes. WebCodex Host/Runner must still serialize all writers.
export const AQUA_CHAT_TASK_IDS = Object.freeze(['T0','T1','T2','T3','T4','T5','T6']);
const SHARED_TASK_HANDOFF_PATHS = new Set([
  'CURRENT_STATE.md','BACKLOG.md','ACCEPTANCE.md','DECISIONS.md',
  '.ai/CHANGELOG.md',
]);
const COORDINATION_TASK_PATHS = new Set([
  'AGENTS.md','.ai/CROSS_SESSION_START.md','.ai/WORK_PROTOCOL.md',
]);
const taskPathOwner = path => {
  // 2026-12-18: exact seven paths for ac3c60db; no new science, release or broad access.
  if (["apps/api/src/compatibility-authority.ts","public/runtime-authority.json"].includes(path)) return "T2";
  if (["src/data/householdCareGuideCopy.ts","src/data/householdCareGuideTypes.ts","src/data/householdCareGuidesBatchA.ts","src/data/householdCareGuidesBatchB.ts","src/data/householdCareGuidesBatchC.ts"].includes(path)) return "T3";

  if (SHARED_TASK_HANDOFF_PATHS.has(path)) return 'active_writer_handoff';
  if (COORDINATION_TASK_PATHS.has(path)) return 'T0/T6';
  if (path === 'scripts/aqua-authority-preflight.mjs' ||
      path === 'scripts/test-documentation-authority.mjs') return 'T6';
  // T0 2026-12-09: exact T6 owner for one identity-draft Admin contract,
  // route and forward-only migration. No apps/api or migrations wildcard,
  // scientific approval, service_role permission or Production publication.
  if ([
    'packages/contracts/src/content-admin.ts',
    'apps/api/src/routes/admin.ts',
    'supabase/migrations/202612090001_species_identity_draft_safe_publication.sql',
  ].includes(path)) return 'T6';
  // T6-EXACT_11_RUNTIME_OWNER_MAP_01: only T0-assigned exact source paths.
  // Source ownership cannot approve field science/rights or authorize release.
  if (path === "packages/contracts/src/catalog.ts") return "T6";
  if (path === "src/App.tsx") return "T5";
  if (path === "src/data/aquaM2Focus60.ts") return "T1";
  // T6-FOCUS9_FISHDATA_EXACT_OWNER_MAPPING_01: one existing catalog file
  // belongs to T1 only. No src/data wildcard and no science approval.
  if (path === 'src/data/fishData.ts') return 'T1';
  if (path === "src/data/careImagePublication.ts") return "T6";
  if (path === "src/data/generated/aqua-m2-95-field-review-batch-20261128.json") return "T1";
  if (path === "src/data/researchObservations.ts") return "T1";
  if (path === "src/data/runtimeCompatibilityRegistry.ts") return "T2";
  if (path === "src/lib/compatibility/canonical-result.adapter.ts") return "T2";
  if (path === "src/modules/assistant/assistant.service.ts") return "T3";
  if (path === "src/modules/assistant/assistant.stream.ts") return "T3";
  if (path === "src/services/navigation/navigation-stack.service.ts") return "T5";
  // T6-CONTENT_AUDIT_FORWARD_MIGRATION_EXACT_OWNER_MAP_01: one T0-assigned
  // forward-only content audit reconciliation migration. Never grant the
  // surrounding supabase/migrations/ directory or the historical 20260905 SQL.
  if (path === 'supabase/migrations/20261204143000_content_publication_audit_forward_reconciliation.sql') return 'T6';
  // T6-OFL_POSTBUILD_EXACT_OWNER_MAP_01: existing Vercel postbuild static
  // pruning + license packaging script only. No scripts/ directory wildcard.
  if (path === 'scripts/prune-vercel-static-assets.mjs') return 'T6';
  // T6-REPOSITORY_MODE_EXACT_OWNER_MAP_01: T4 owns ONLY the two
  // repository selection files needed for safe tank cloud migration.
  if (path === 'src/services/repository/repository-mode.ts' ||
      path === 'src/services/repository/repository-provider.ts') return 'T4';
  // T6-T4_API_REPOSITORY_EXACT_OWNER_20261208: one existing API
  // repository implementation belongs to T4. No sibling, directory or
  // auth/service_role rights are granted by this source ownership rule.
  if (path === 'src/services/repository/api-aquaguide.repository.ts') return 'T4';
  if (path === 'scripts/test-compatibility-action-specificity.ts') return 'T6';
  // T6-T5_GLOBAL_STYLES_EXACT_OWNER_RECOVERY_20261207:
  // Exact one-file UI stylesheet ownership only, no src-wide wildcard.
  if (path === 'src/index.css') return 'T5';
  if (path.startsWith('src/components/') || path.startsWith('src/pages/') ||
      path.startsWith('src/styles/')) return 'T5';
  if (path === 'src/data/compatibilityEvidence.ts' ||
      path.startsWith('src/data/catalog') ||
      path.startsWith('src/data/species')) return 'T1';
  // T0-CLIENT-DRAFT-INDIRECT-CLOSURE-READ-01: exact client-review
  // consumers only. Do not grant either owner the surrounding lib/ or
  // modules/knowledge/ directories; T3 keeps RAG-specific ownership.
  if (path === 'src/modules/knowledge/speciesKnowledgeCatalogFieldProjection.ts' ||
      path === 'src/modules/knowledge/speciesBeginnerSummary.ts') return 'T1';
  // T6-AQUARIUMS_PLANNED_STOCKING_EXACT_OWNER_MAP_01:
  // Only the existing aquarium livestock API route belongs to T4.
  // No grant to adjacent API routes, domain science, or admin endpoints.
  if (path === 'apps/api/src/routes/aquariums.ts') return 'T4';
  // T6-ADMIN_FIELD_REVIEW_EXACT_OWNER_MAP_01: authenticated M2 read-only
  // admin transport only; no wildcard grants to apps/api or admin services.
  if (path === 'apps/api/src/routes/admin-compatibility.ts' ||
      path === 'src/services/admin/compatibility-admin.service.ts') return 'T2';
  // T0-registered T6-ADMIN_INBOX_EXACT_OWNER_MAP-01: one server-side
  // read-only Compatibility review inbox projection belongs to T2;
  // does not grant a wildcard apps/api route or scientific approval.
  if (path === 'apps/api/src/compatibility-field-review-inbox.ts') return 'T2';
  if (path === 'src/lib/speciesFitEngine.ts') return 'T2';
  // T6-EXACT_EXISTING_USER_CONCLUSION_TEST_OWNER_01: only the historical
  // user-conclusion regression belongs to T2; no scripts/ directory grant.
  if (path === 'scripts/test-compatibility-user-conclusion.ts') return 'T2';
  // T6_TWO_EXISTING_PH_TEST_EXACT_OWNER_MAPPING_20261209: assign only the two
  // original household pH regression files to T2. Does not approve science,
  // widen scripts ownership, or authorize a change to the compatibility engine.
  if (path === 'scripts/test-aqua-home-identity-held-legacy-ph-evidence-20261201.ts' ||
      path === 'scripts/test-aqua-home-unreviewed-ph-legacy-20261201.ts') return 'T2';
  // T6_GH_IDENTITY_TWO_EXISTING_TEST_OWNER_MAP_20261209: these two existing
  // evidence-consumer regressions alone belong to T2. Never infer a new
  // scientific field approval, GH hard-block, or broad scripts/* ownership.
  if (path === 'scripts/test-compatibility-core-field-coverage.ts' ||
      path === 'scripts/test-compatibility-real-pairs-and-triples-20261117.ts') return 'T2';
  // T6_PUBLIC_SPECIES_PROFILE_SOURCE_EXACT_OWNER_MAPPING_20261209:
  // Only public content mappers and their API read router; never science or DB writes.
  if (path === 'apps/api/src/content-mappers.ts' ||
      path === 'apps/api/src/routes/content.ts') return 'T6';
  // T6_COMPATIBILITY_DOCS_NINE_OUTPUT_EXACT_OWNER_MAPPING_20261209:
  // T2 owns exactly the nine existing outputs of the ORIGINAL fixed generator.
  // This is source-controlled parity only, never science/data-source approval.
  if ([
    'docs/compatibility_core_field_coverage.json',
    'docs/compatibility_core_field_backlog.json',
    'docs/compatibility_fast_lane_research_packets.json',
    'docs/compatibility_taxon_research_plan.json',
    'docs/compatibility_genus_authority_research_plan.json',
    'docs/compatibility_research_debt_routing.json',
    'docs/compatibility_identity_debt_routing.json',
    'docs/compatibility_identity_bulk_queue.json',
    'docs/compatibility_core_field_coverage.csv',
  ].includes(path)) return 'T2';
  // T6-EXACT_DYNAMIC_ONBOARDING_TEST_OWNER_01: existing two-stage canary only.
  if (path === 'scripts/test-compatibility-dynamic-onboarding.ts') return 'T2';
  // T6-LEGACY_TANK_COMPAT_QA_EXACT_OWNER_01: the one existing legacy
  // mixed-tank regression belongs to T2. No adjacent script or scientific
  // approval is included in this ownership assignment.
  if (path === 'scripts/test-tank-compatibility-engine.ts') return 'T2';
  // T6-LEGACY_GH_REAL_DECISION_PROJECTION_TEST_EXACT_OWNER_20261210:
  // Grant T2 only this existing historical QA script to update stale GH
  // assertions. No new scientific GH approval and no scripts/* wildcard.
  if (path === 'scripts/test-aqua-reviewed-gh-compatibility-20261121.ts') return 'T2';
  // T6-EXACT_POSITIVE_PROOF_LEGACY_REGRESSION_OWNER_20261208:
  // Only the original deterministic T2 test file. No adjacent scripts,
  // Domain changes, scientific review, or new positive PairRule grants.
  if (path === 'scripts/test-aqua-positive-compatible-proof-gate-real-cases-20261121.ts') return 'T2';
  // T6-T3_EXACT_RAG_PAIR_SAFETY_REGRESSIONS_20261207:
  // Two original RAG compatibility test files only; no science approval,
  // general script ownership or publishing rights granted.
  if (path === 'scripts/test-aqua-rag-freephrasing-compatibility-20261130.ts' ||
      path === 'scripts/test-aqua-rag-m0-compatibility-domain-projection-20261130.ts') return 'T3';

  // CANDIDATE ONLY: T0 exact 12 unassigned P0 paths, no wildcard, no publishing grant.
  if ([
    "src/data/m2FastReview20.ts",
    "src/modules/knowledge/speciesDetailHusbandryPresentation.ts",
    "src/modules/knowledge/speciesSwimmingZonePresentation.ts",
  ].includes(path)) return "T1";
  if ([
    "src/data/careGuidesMaster34.snapshot.json",
    "src/modules/assistant/assistant-private-read.service.ts",
  ].includes(path)) return "T3";
  if ([
    "src/i18n/localizeCareDataAuto.ts",
    "src/modules/knowledge/speciesMinimumSpacePresentation.ts",
  ].includes(path)) return "T5";
  if ([
    "apps/admin-content/scripts/generate-catalog.mjs",
    "apps/admin-content/scripts/generate-species-groups.mjs",
    "supabase/migrations/20261027123406_aquarium_qa_knowledge_gap_queue.sql",
    "supabase/migrations/20261118151922_aqua_livestock_fry_subadult_life_stages.sql",
    "supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql",
  ].includes(path)) return "T6";
  if (path.startsWith('src/services/compatibility/') ||
      path === 'src/lib/tankCompatibilityEngine.ts' ||
      path === 'src/data/runtimeCompatibilityEvidence.ts' ||
      path === 'src/modules/knowledge/compatibilityKnowledge.ts' ||
      path.startsWith('packages/domain-rules/') ||
      path.startsWith('scripts/test-aqua-m2-') ||
      path.startsWith('scripts/test-aqua-compatibility-') ||
      path === 'scripts/test-runtime-compatibility-authority.ts') return 'T2';
  if (path.startsWith('apps/api/src/aquarium-qa-') ||
      path === 'apps/api/src/routes/aquarium-qa.ts' ||
      path.startsWith('src/modules/knowledge/retrieval/') ||
      path.startsWith('scripts/aqua-rag-') ||
      path.startsWith('scripts/test-aqua-m0-') ||
      path.startsWith('scripts/test-aquarium-qa-')) return 'T3';
  if (path === 'src/services/storage/local-app-state.ts' ||
      path === 'scripts/test-favorites-service.ts') return 'T4';
  if (path.startsWith('src/services/aquarium') ||
      path.startsWith('src/modules/aquarium/') ||
      path.startsWith('src/hooks/useAquarium')) return 'T4';
  // T6-FOCUS60_GH_PH_EXACT_SOURCE_OWNER_MAP_01: four T0-authorized
  // non-public original Reviewer source-intake work files, and NOTHING else
  // beneath evaluation/product/. File ownership is not rights/science approval.
  if ([
    'evaluation/product/aqua-m2-focus60-gh-ph-red-eye-licensed-source-20261203.html',
    'evaluation/product/aqua-m2-focus60-gh-ph-bleeding-heart-licensed-source-20261203.html',
    'evaluation/product/aqua-m2-focus60-gh-ph-independent-reviewer-batch-20261203.json',
    'evaluation/product/aqua-m2-focus60-gh-ph-verified-source-passages-20261203.json',
  ].includes(path)) return 'T1';
  // T6-CARDINAL-PH-SOURCE-PACKET-EXACT-OWNER-MAP-01: two original Reviewer
  // source packet files, exclusively T1. No evaluation/product wildcard.
  // No raw-source rights, independent science or paid dispatch authorization.
  if (path === 'evaluation/product/aqua-m2-cardinal-household-ph-original-reviewer-batch-20261207.json' ||
      path === 'evaluation/product/aqua-m2-cardinal-household-ph-verified-source-passages-20261207.json') return 'T1';
  // T6-FOCUS9_REVIEWER_INTAKE_EXACT_OWNER_MAP_01: three T0-registered
  // original-reviewer T1 intake/QA files, no evaluation/product or scripts wildcard.
  // Ownership only: no scientific, reuse-rights, paid-dispatch or release approval.
  if ([
    'evaluation/product/aqua-m2-focus60-nine-behavior-existing-reviewer-batch-20261205.json',
    'evaluation/product/aqua-m2-focus60-nine-behavior-verified-source-passages-20261205.json',
    'scripts/test-aqua-t1-focus9-original-reviewer-html-20261205.ts',
  ].includes(path)) return 'T1';
  // T6-CARDINAL_PH_ONE_SHOT_RECEIPT_EXACT_OWNER_MAP_01: one specific
  // original Reviewer receipt belongs to T1. Ownership is NOT permission
  // to incur model charges, sign off scientific applicability, or publish.
  // Do not widen to a receipts/ directory pattern or old failed request.
  if (path === 'evaluation/product/aqua-m2-independent-review-receipts/632802fe9a30646e5f71267c9f7a0575c15066dac9c84e3d8df5217b6a4c4942.json') return 'T1';
  // T6-FOCUS9_SINGLE_MODELSCOPE_DISPATCH_EXACT_OWNER_MAP_01:
  // T0 registered one existing attempt ledger and one request-specific receipt.
  // T1 owns these exact paths for one source-scoped request only; no glob,
  // no dispatch authority, no scientific/rights approval or publication grant.
  if (path === 'evaluation/product/aqua-m2-independent-field-review-attempts.json' ||
      path === 'evaluation/product/aqua-m2-independent-review-receipts/3a04a39b852d8e7fc7e1e8119e3e56b30775acc3fe6b8fea707ad79d9c8363a3.json') return 'T1';
  // T6-FOCUS60_ORIGINAL_REVIEWER_SCALAR_EXACT_OWNER_MAP_01:
  // Two existing original independent Reviewer files belong to T1 only.
  // This is not a scripts/ glob or approval to change scientific facts.
  if (path === 'scripts/run-aqua-m2-independent-field-review.ts' ||
      path === 'scripts/aqua-m2-independent-reviewer-contract.ts') return 'T1';
  // T0-registered T6-PRIVATE_REVIEW_QUEUE_EXACT_OWNER_MAP-01: exact
  // private research queue T1 ownership; not a publication/rights grant.
  if (path === 'evaluation/product/compatibility-research-review-queue.v1.json') return 'T1';
  // QA evidence can be added by the admitted task, but its exact path must
  // still be listed in that task's original allow-changed set.
  // T6-T3-CARE21_NATIVE_EXACT_OWNER_20261214: exactly five paths, no wildcard.
  // Owner mapping grants neither Reviewer signoff nor Preview/Production release.
  if ([
    'src/data/careEvidence.ts',
    'src/data/careActionEvidenceBindings.generated.ts',
    'src/data/careGuideVersionManifest.generated.ts',
    'src/modules/assistant/care-readonly-reference.ts',
    'scripts/test-aqua-care-readonly-reference-native-local.ts',
  ].includes(path)) return 'T3';
  if (path.startsWith('evals/')) return 'task_evidence';
  // Exact owner registration only. Never grants science, release, or broad directory ownership.
  if ([
    'scripts/test-catalog-canonical-identity-architecture.ts',
    'src/data/householdCareFieldNormalization.test.ts',
    'src/data/householdCareFieldNormalization.ts',
    'src/data/householdCareFieldReferences.ts',
    'src/modules/knowledge/speciesCarePresentation.ts',
    'src/services/encyclopedia/species-water-maintenance.service.test.ts',
    'src/services/encyclopedia/species-water-maintenance.service.ts',
    'src/services/encyclopedia/species-water-special-tips.service.test.ts',
    'src/services/encyclopedia/species-water-special-tips.service.ts',
  ].includes(path)) return 'T1';
  if ([
    'scripts/test-compatibility-service-authority.ts',
    'scripts/test-core-flow-state-eval-v1.ts',
  ].includes(path)) return 'T2';
  if ([
    'scripts/test-knowledge-evidence-ceilings.ts',
  ].includes(path)) return 'T3';
  if ([
    'scripts/test-core-flow-state-eval-v2.ts',
  ].includes(path)) return 'T4';
  if ([
    'scripts/verify-care-guide-types.mjs',
    'scripts/verify-care-interactive-guide.mjs',
    'src/lib/speciesVisual.ts',
    'src/services/care/care-timeline-presentation.service.ts',
  ].includes(path)) return 'T5';
  if ([
    'apps/admin-content/src/catalog.generated.json',
    'apps/admin-content/src/species-groups.generated.json',
    'package.json',
    'scripts/release/care-image-publication-guard.ts',
    'scripts/release/species-media-safe-preview-guard.ts',
    'scripts/test-published-content-isolation.ts',
    'scripts/test-species-media-safe-preview-guard.mjs',
    'tsconfig.json',
    'vite.config.ts',
    'scripts/aqua-scoped-release-verifier.mjs',
    'scripts/test-aqua-scoped-release-verifier.mjs',
  ].includes(path)) return 'T6';
  // 2026-12-17: exact c075acae Preview scope owner registration only; no release grant.
  if (path === "40-DOCS/CHANGELOG.md") return "T0";
  if (path === "scripts/test-catalog-life-type-consistency.ts") return "T1";
  if (path === "apps/api/src/aquarium-surface-gasping-scope.ts") return "T3";
  if (path === "scripts/test-aquarium-creation-semantics.ts") return "T4";
  if (path === "scripts/test-aquarium-water-parameters.ts") return "T4";
  if (path === "docs/03-development/SETUP.md") return "T6";
  // Exact T3 reviewed household reference data and its derived vector cache.
  if (path === 'src/data/reviewedProfessionalIssueFacts.ts') return 'T3';
  if (path === '.cache/canonical_embeddings_qwen3_0.6b.json') return 'T3';
  // Exact T3 RAG source registry ownership; no publication or review grant.
  if (path === 'src/modules/knowledge/knowledgeSources.ts') return 'T3';
  return null; // new/overlapping paths require T0 to classify first
};
export function verifyAquaChatTaskOwnership(taskId, paths) {
  if (!AQUA_CHAT_TASK_IDS.includes(taskId)) return ['UNKNOWN_CHAT_TASK_ID:' + taskId];
  const issues=[];
  for (const path of paths) {
    if (!inside('/__aqua_path_owner__',path) ||
        ['*','?','[',']','\\'].some(c=>path.includes(c))) {
      issues.push('INVALID_CHAT_TASK_PATH:' + path);
      continue;
    }
    const owner = taskPathOwner(path);
    if (!owner) issues.push('CHAT_TASK_OWNER_UNASSIGNED:' + path);
    else if (owner === 'T0/T6' && !['T0','T6'].includes(taskId))
      issues.push('CHAT_TASK_OWNER_MISMATCH:' + taskId + ':' + path + ':T0/T6');
    else if (owner.startsWith('T') && owner !== 'T0/T6' && owner !== taskId)
      issues.push('CHAT_TASK_OWNER_MISMATCH:' + taskId + ':' + path + ':' + owner);
  }
  return issues;
}

export function validateStatic(docs, workspace) {
  const issues = [];
  for (const name of FILES) if (typeof docs[name] !== 'string') issues.push('AUTHORITY_FILE_MISSING:' + name);
  if (issues.length) return issues;
  const index = docs['docs/PROJECT_FILE_AUTHORITY_INDEX.md'];
  const pin = index.match(/Canonical local workspace:\s*`([^`]+)`/);
  if (!pin) issues.push('WORKSPACE_PIN_MISSING');
  else if (pin[1] !== workspace) issues.push('WRONG_WORKSPACE:' + workspace);
  const product = docs['PRODUCT.md'].slice(0, 1300);
  const decisions = docs['DECISIONS.md'].slice(0, 1500);
  if (!product.includes('混养 M1→M2') || !hasCurrentDeclaration(docs['CURRENT_STATE.md'], 'COMPATIBILITY_M1_PASS') ||
      !hasCurrentDeclaration(docs['BACKLOG.md'], 'CURRENT PRODUCT P0') ||
      !decisions.includes('Decision-ID: AQUA-P0-M1M2-20261121') ||
      !decisions.includes('Supersedes (priority only):') ||
      !hasCurrentDeclaration(docs['ACCEPTANCE.md'], 'ACTIVE CURRENT P0')) issues.push('P0_OR_SUPERSESSION_CONFLICT');
  if (!docs['.ai/WORK_PROTOCOL.md'].includes('AQUA-P0-M1M2-20261121') ||
      !docs['.ai/WORK_PROTOCOL.md'].includes('RAG M0只保留独立未通过门禁')) issues.push('STALE_EXECUTION_POLICY');
  if (!docs['.ai/ACTIVE_STAGE_CONTRACT.md'].slice(0, 700).includes('本轮不操作RAG Runner')) issues.push('RAG_GATE_ROLE_CONFLICT');
  for (const path of ['AGENTS.md', '.ai/BOOTSTRAP.md', '.ai/CROSS_SESSION_START.md'])
    if (!docs[path].includes('test-documentation-authority.mjs --preflight')) issues.push('START_GATE_NOT_LINKED:' + path);
  if (!docs['FROZEN.yaml'].includes('Dirty worktree must be preserved') ||
      !docs['CONSTRAINTS.yaml'].includes('user_explicit_production_authorization_required: true')) issues.push('SAFETY_CONSTRAINT_MISSING');
  return issues;
}

function fileHash(path) {
  const meta = lstatSync(path);
  if (meta.isSymbolicLink()) return { kind: 'link', sha256: sha(readlinkSync(path)), bytes: 0 };
  if (!meta.isFile()) return { kind: 'special', sha256: null, bytes: 0 };
  const hash = createHash('sha256'), fd = openSync(path, 'r'), chunk = Buffer.allocUnsafe(1024 * 1024);
  try { let n; while ((n = readSync(fd, chunk, 0, chunk.length, null)) > 0) hash.update(chunk.subarray(0, n)); }
  finally { closeSync(fd); }
  return { kind: 'file', sha256: hash.digest('hex'), bytes: meta.size };
}

export function collectSnapshot(root) {
  const data = git(root, 'status', '--porcelain=v1', '-z', '--untracked-files=all');
  const fields = data.split('\0');
  const files = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    if (!field) continue;
    const status = field.slice(0, 2), path = field.slice(3);
    if (/[RC]/.test(status)) i++; // NUL porcelain rename/copy carries a second source path.
    if (OMIT.has(path)) continue;
    if (!inside(root, path)) throw Error('UNSAFE_DIRTY_PATH:' + path);
    const absolute = join(root, path);
    files.push({ path, status, ...(existsSync(absolute) ? fileHash(absolute) : {kind:'deleted',sha256:null,bytes:0}) });
  }
  files.sort((a,b) => a.path.localeCompare(b.path, 'en'));
  return { version: 1, root, branch: git(root, 'branch', '--show-current'), head: git(root, 'rev-parse', 'HEAD'), files };
}

export function compareSnapshots(a, b) {
  if (!a || !b) return ['BASELINE_MISSING'];
  const problems = [];
  if (a.root !== b.root) problems.push('WORKSPACE_CHANGED');
  if (a.branch !== b.branch) problems.push('BRANCH_CHANGED');
  if (a.head !== b.head) problems.push('HEAD_CHANGED');
  const lhs = new Map((a.files ?? []).map(f => [f.path, f]));
  const rhs = new Map((b.files ?? []).map(f => [f.path, f]));
  for (const name of new Set([...lhs.keys(), ...rhs.keys()])) {
    if (JSON.stringify(lhs.get(name)) !== JSON.stringify(rhs.get(name))) problems.push('UNREGISTERED_DIRTY_CHANGE:' + name);
  }
  return problems;
}


// This controlled, explicit HEAD transition is separate from the normal Dirty reseal.
// It never commits, stages, resets, force-pushes or approves arbitrary existing Dirty.
const exactPaths = (raw, label) => {
  const values = (raw ?? '').split(';').filter(Boolean);
  if (!values.length || values.some(p => !inside('/__aqua_path_validation__', p) ||
      ['*', '?', '[', ']', '\\'].some(mark => p.includes(mark))) ||
      new Set(values).size !== values.length)
    throw Error('INVALID_EXPLICIT_' + label);
  return new Set(values);
};
const sameSet = (a, b) => a.size === b.size && [...a].every(p => b.has(p));

export function verifyControlledHeadTransition(root, previous, current, meta = {}) {
  const from = meta.from, to = meta.to;
  if (!/^[0-9a-f]{40}$/.test(from ?? '') || !/^[0-9a-f]{40}$/.test(to ?? '') ||
      from === to || previous.head !== from || current.head !== to)
    throw Error('HEAD_TRANSITION_SHA_OR_BASELINE_MISMATCH');
  if (previous.root !== current.root || current.root !== root ||
      previous.branch !== 'main' || current.branch !== 'main')
    throw Error('HEAD_TRANSITION_WORKSPACE_OR_BRANCH_CHANGED');
  if (git(root, 'rev-parse', 'HEAD') !== to)
    throw Error('HEAD_TRANSITION_NOT_CURRENT_HEAD');
  const lineage = git(root, 'rev-list', '--parents', '-n', '1', to).split(/\s+/);
  if (lineage.length !== 2 || lineage[0] !== to || lineage[1] !== from)
    throw Error('HEAD_TRANSITION_NOT_ONE_DIRECT_PARENT');
  const committed = new Set(git(root, 'diff-tree', '--no-commit-id', '--name-only',
    '--no-renames', '-r', '-z', to).split('\0').filter(Boolean));
  const requestedCommits = exactPaths(meta.committed, 'COMMITTED_PATHS');
  if (committed.has(BASELINE) || committed.has(RECEIPT))
    throw Error('HEAD_TRANSITION_CANNOT_COMMIT_DERIVED_RECEIPTS');
  if (!sameSet(committed, requestedCommits))
    throw Error('HEAD_TRANSITION_UNAPPROVED_COMMIT_PATH');
  const allowedDirty = exactPaths(meta.dirty, 'DIRTY_PATHS');
  const delta = compareSnapshots(previous, current);
  if (!delta.includes('HEAD_CHANGED')) throw Error('HEAD_TRANSITION_MISSING_HEAD_CHANGE');
  const changes = delta.filter(x => x.startsWith('UNREGISTERED_DIRTY_CHANGE:'))
    .map(x => x.slice('UNREGISTERED_DIRTY_CHANGE:'.length));
  const other = delta.filter(x => x !== 'HEAD_CHANGED' &&
    !x.startsWith('UNREGISTERED_DIRTY_CHANGE:'));
  if (other.length || !sameSet(new Set(changes), allowedDirty))
    throw Error('HEAD_TRANSITION_UNAPPROVED_DIRTY_OR_OTHER_CHANGE:' + other.join(','));
  if (!meta.evidence || !inside(root, meta.evidence) ||
      !existsSync(join(root, meta.evidence)))
    throw Error('HEAD_TRANSITION_MISSING_INSIDE_EVIDENCE');
  const evidenceHash = fileHash(join(root, meta.evidence)).sha256;
  if (!/^[0-9a-f]{64}$/.test(meta.evidenceSha ?? '') ||
      evidenceHash !== meta.evidenceSha)
    throw Error('HEAD_TRANSITION_EVIDENCE_SHA_CHANGED');
  return {
    fromHead: from, toHead: to, committedPaths: [...committed].sort(),
    approvedDirtyChanges: [...allowedDirty].sort(), evidence: meta.evidence,
    evidenceSha256: evidenceHash, verifiedDirectParent: true,
  };
}

function atomicJson(path, body, writer = writeFileSync) {
  mkdirSync(dirname(path), { recursive: true });
  const temp = path + '.new-' + process.pid;
  // If a write fails, no claim of successful receipt is permitted.
  writer(temp, JSON.stringify(body, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  renameSync(temp, path);
}

export function recordHandoff(root, snapshot, meta, writer = writeFileSync) {
  const valid = ['未执行', '执行中', '待验收', '已验收', '已发布'];
  if (!valid.includes(meta.status)) throw Error('INVALID_LIFECYCLE');
  if (meta.status === '已发布') throw Error('RELEASE_REQUIRES_SEPARATE_AUTHORIZATION');
  if (!meta.evidence || !inside(root, meta.evidence) || !existsSync(join(root, meta.evidence))) throw Error('EVIDENCE_REQUIRED');
  if (!meta.next || !meta.scope) throw Error('HANDOFF_SCOPE_AND_NEXT_REQUIRED');
  const digest = sha(JSON.stringify(snapshot));
  const receipt = {
    schemaVersion: 1, kind: 'derived_non_authoritative_receipt',
    root, branch: snapshot.branch, head: snapshot.head,
    dirtyPaths: snapshot.files.length, dirtyBaselineSha256: digest,
    activeAuthority: 'docs/PROJECT_FILE_AUTHORITY_INDEX.md -> root Authority',
    activeProductP0: '混养 M1→M2（最近交付P0-2已本地验收；Safari Preview待验收）',
    independentBlocks: ['RAG G3/M0 BLOCKED', 'Production BLOCKED'],
    status: meta.status, blocker: meta.blocker ?? '跨独立ChatGPT会话的真实恢复验证OPEN',
    changeScope: meta.scope, validationEvidence: meta.evidence, nextExecution: meta.next,
    published: false,
    ...(meta.headTransition ? { headTransition: meta.headTransition } : {}),
    ...(meta.ownerForwardRecovery ? { ownerForwardRecovery: meta.ownerForwardRecovery } : {}),
  };
  atomicJson(join(root, BASELINE), snapshot, writer);
  atomicJson(join(root, RECEIPT), receipt, writer);
  return receipt;
}

export function verifyReceipt(root, snapshot) {
  const path = join(root, RECEIPT);
  if (!existsSync(path)) return ['HANDOFF_RECEIPT_MISSING'];
  try {
    const receipt = JSON.parse(readFileSync(path, 'utf8'));
    if (receipt.root !== root || receipt.branch !== snapshot.branch ||
        receipt.head !== snapshot.head || receipt.dirtyPaths !== snapshot.files.length)
      return ['HANDOFF_RECEIPT_SCOPE_OR_HEAD_MISMATCH'];
    if (receipt.dirtyBaselineSha256 !== sha(JSON.stringify(snapshot))) return ['HANDOFF_BASELINE_MISMATCH'];
    if (receipt.published !== false || receipt.status === '已发布') return ['UNAUTHORIZED_RELEASE_CLAIM'];
    if (!receipt.nextExecution || !receipt.validationEvidence || !existsSync(join(root, receipt.validationEvidence))) return ['HANDOFF_EVIDENCE_INCOMPLETE'];
    return [];
  } catch { return ['HANDOFF_RECEIPT_INVALID']; }
}

export function inspect(root, { requireBaseline = true } = {}) {
  const cwd = resolve(root);
  const docs = Object.fromEntries(FILES.map(f => [f, existsSync(join(cwd,f)) ? readFileSync(join(cwd,f),'utf8') : undefined]));
  const issues = validateStatic(docs, cwd);
  let snapshot, baselineSha256;
  if (issues.some(s => s.startsWith('WRONG_WORKSPACE') || s === 'WORKSPACE_PIN_MISSING')) return { ok:false, issues, snapshot:null };
  try {
    if (git(cwd,'rev-parse','--show-toplevel') !== cwd) issues.push('NOT_GIT_ROOT');
    snapshot = collectSnapshot(cwd);
    if (snapshot.branch !== 'main') issues.push('NOT_MAIN_BRANCH');
    if (requireBaseline) {
      let baseline; try { baseline = JSON.parse(readFileSync(join(cwd, BASELINE),'utf8')); } catch {}
      issues.push(...compareSnapshots(baseline, snapshot));
      if (baseline) {
        issues.push(...verifyReceipt(cwd, baseline));
        baselineSha256 = sha(JSON.stringify(baseline));
      }
    }
  } catch (error) { issues.push('GIT_OR_STATUS_UNAVAILABLE:' + error.message); }
  return { ok: issues.length === 0, issues: [...new Set(issues)], snapshot, baselineSha256 };
}

// Reusable targeted registrar maintenance. Explicit owner decision and exact
// byte/range pins are inputs, not a new publication grant. Preserve unrelated Dirty.
async function acceptExactOwnerMap(root, snapshot, option, dryRun) {
  const registry = 'scripts/aqua-authority-preflight.mjs';
  const shaOK = x => /^[0-9a-f]{64}$/.test(x || '');
  const headOK = x => /^[0-9a-f]{40}$/.test(x || '');
  const evidence = option('evidence'), recoveryArg = option('recovery-dir');
  if (!inside(root,evidence) || !existsSync(join(root,evidence)) || !shaOK(option('evidence-sha256')))
    throw Error('EXACT_OWNER_EVIDENCE_REQUIRED');
  const evidenceBytes=readFileSync(join(root,evidence));
  if (sha(evidenceBytes)!==option('evidence-sha256')) throw Error('EXACT_OWNER_EVIDENCE_SHA_CHANGED');
  const m=JSON.parse(evidenceBytes), proposal=m.ownerMaintenanceEvidence;
  const candidateInfo=m.mvpCalendarSingleFileFollowup || m.supersedingCandidate;
  if (!proposal || !candidateInfo || ![m.releaseRestrictions,proposal,candidateInfo].every(x =>
    x?.releaseAuthorized===false && x?.protectedPreviewGrant===false && x?.productionApproval===false))
    throw Error('EXACT_OWNER_EVIDENCE_SCOPE_INVALID');
  const ownerRows=Object.entries(proposal.ownerPaths || {}).flatMap(([owner,paths])=>
    Array.isArray(paths)?paths.map(path=>({path,owner,maintenance:false})):[]);
  const maintenance=(proposal.maintenanceOwnerPaths || []).map(path=>({path,owner:'T6',maintenance:true}));
  const rows=[...ownerRows,...maintenance], paths=new Set(rows.map(x=>x.path));
  if (!rows.length || paths.size!==rows.length || rows.some(({path,owner})=>
    !AQUA_CHAT_TASK_IDS.includes(owner) || !/^[a-zA-Z0-9_.\/-]+$/.test(path) ||
    path.split('/').some(x=>!x||x==='.'||x==='..') || !inside(root,path)))
    throw Error('EXACT_OWNER_INVALID_MAP');
  const mapSha=sha(JSON.stringify(rows));
  if (option('owner-map-sha256')!==mapSha) throw Error('EXACT_OWNER_APPROVED_MAP_MISMATCH');
  const previous=JSON.parse(readFileSync(join(root,BASELINE),'utf8'));
  if (sha(JSON.stringify(previous))!==option('expected-baseline-sha') ||
      verifyReceipt(root,previous).length || previous.root!==root ||
      previous.branch!=='main' || previous.head!==snapshot.head)
    throw Error('EXACT_OWNER_PRIOR_BASELINE_OR_RECEIPT_INVALID');
  if (!recoveryArg || !isAbsolute(recoveryArg) || !existsSync(recoveryArg))
    throw Error('EXACT_OWNER_EXTERNAL_BACKUP_REQUIRED');
  const recovery=realpathSync(recoveryArg);
  if (recovery===root || recovery.startsWith(root+sep)) throw Error('EXACT_OWNER_BACKUP_INSIDE_REPO');
  const backup=(name,expected)=>{
    const path=join(recovery,name);
    if(!shaOK(expected)||!lstatSync(path).isFile()||realpathSync(path)!==path)throw Error('EXACT_OWNER_BACKUP_INVALID:'+name);
    const bytes=readFileSync(path);
    if(sha(bytes)!==expected)throw Error('EXACT_OWNER_BACKUP_SHA_CHANGED:'+name);
    return bytes;
  };
  const oldSource=backup('aqua-authority-preflight.mjs',option('old-registrar-sha'));
  const oldBaseline=backup('original-baseline.json',option('backup-baseline-sha'));
  const oldReceipt=backup('original-receipt.json',option('backup-receipt-sha'));
  const oldSnapshot=JSON.parse(backup('original-workspace-snapshot.json',option('backup-snapshot-sha')));
  if(sha(readFileSync(join(root,BASELINE)))!==sha(oldBaseline) ||
     sha(readFileSync(join(root,RECEIPT)))!==sha(oldReceipt))
    throw Error('EXACT_OWNER_PRIOR_RECEIPT_RACE');
  const oldRow=previous.files.filter(x=>x.path===registry), newRow=snapshot.files.filter(x=>x.path===registry);
  if(oldRow.length!==1||newRow.length!==1||oldRow[0].kind!=='file'||newRow[0].kind!=='file'||
     oldRow[0].sha256!==sha(oldSource)||oldRow[0].status!==newRow[0].status||
     newRow[0].sha256!==option('expected-registrar-sha')||oldRow[0].sha256===newRow[0].sha256)
    throw Error('EXACT_OWNER_REGISTRAR_CAS_MISMATCH');
  const drift=compareSnapshots(oldSnapshot,snapshot);
  if(drift.length!==1||drift[0]!=='UNREGISTERED_DIRTY_CHANGE:'+registry)
    throw Error('EXACT_OWNER_UNRELATED_WORKSPACE_CHANGE:'+drift.slice(0,5).join(','));
  const prior=await import(pathToFileURL(join(recovery,'aqua-authority-preflight.mjs')).href);
  const candidateArg=option('candidate-root'), head=candidateInfo.commit;
  if(!candidateArg||!isAbsolute(candidateArg)||!headOK(head)||option('candidate-sha')!==head)
    throw Error('EXACT_OWNER_CANDIDATE_REQUIRED');
  const candidate=realpathSync(candidateArg);
  if(candidate===root||git(candidate,'rev-parse','--show-toplevel')!==candidate||
     realpathSync(resolve(candidate,git(candidate,'rev-parse','--git-common-dir')))!==
       realpathSync(resolve(root,git(root,'rev-parse','--git-common-dir')))||
     git(candidate,'rev-parse','HEAD')!==head||git(candidate,'status','--porcelain=v1','--untracked-files=all'))
    throw Error('EXACT_OWNER_CANDIDATE_NOT_CLEAN_OR_WRONG_REPO');
  execFileSync('git',['merge-base','--is-ancestor',previous.head,head],{cwd:candidate});
  // One exact accepted-production increment. Ordinary canonical-HEAD
  // maintenance retains its existing behavior; this only changes owner scope.
  const acceptedDelta = candidateInfo.acceptedProductionDelta;
  let comparisonBase = previous.head;
  const verifyAcceptedBase = () => {
    if (!acceptedDelta) return;
    if (sha(evidenceBytes) !== 'ff917dedd085c01a111d15f1f0a140902e83c81a92197fec807c0aad90e8c03b' ||
        head !== '84bdcbcdf738e568cf7daf20b5afc709f6f42d2d' ||
        candidateInfo.base !== FIXED_RELEASE.head ||
        acceptedDelta.count !== 25 ||
        acceptedDelta.sha256NameStatus !== 'e51340b1929643814d656ba6a419fe356cf28a6825b33f73d69bb32ce690274f' ||
        maintenance.length !== 0 || ownerRows.length !== 1 ||
        ownerRows[0].path !== 'src/modules/knowledge/knowledgeSources.ts' || ownerRows[0].owner !== 'T3')
      throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_SCOPE_MISMATCH');
    const admissionBytes=readFileSync('/Users/chuchu/Documents/New project/aqua-release-entry-20261222/installed-admission.json');
    if (sha(admissionBytes) !== 'a7ffbeac4844c532c75acc9e5fbceeaeb5ebb2e3bf1412fe6b43851ad64e5e7d')
      throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_RECEIPT_CHANGED');
    const admission=JSON.parse(admissionBytes);
    if (admission.gate !== 'PASS_FIXED_TREE_ADMISSION' || admission.sourceAccepted !== true ||
        admission.head !== FIXED_RELEASE.head || admission.tree !== FIXED_RELEASE.tree ||
        admission.canonical !== root ||
        git(candidate,'rev-parse',admission.head+'^{tree}') !== admission.tree ||
        git(candidate,'rev-parse',head+'^{tree}') !== 'de0a285d9bb5e8fd2a9773f6ef9fd3bbe9b60f62' ||
        git(candidate,'rev-list','--parents','-n','1',head) !== head+' '+admission.head ||
        git(candidate,'rev-parse','HEAD') !== head ||
        git(candidate,'status','--porcelain=v1','--untracked-files=all'))
      throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_TREE_MISMATCH');
    const refs=Object.fromEntries(git(candidate,'ls-remote','--heads','origin','refs/heads/main','refs/heads/release/production')
      .split('\n').filter(Boolean).map(line=>{const [id,ref]=line.split(/\s+/);return [ref,id];}));
    if (refs['refs/heads/main'] !== admission.head || refs['refs/heads/release/production'] !== admission.head)
      throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_REFS_CHANGED');
    comparisonBase=admission.head;
  };
  verifyAcceptedBase();
  const diff=execFileSync('git',['diff','--name-status','--no-renames',comparisonBase,head],{cwd:candidate,maxBuffer:32*1024*1024});
  const changes=diff.toString('utf8').trim().split('\n').filter(Boolean);
  const expectedDelta=acceptedDelta || candidateInfo.canonicalDelta;
  if(changes.length!==expectedDelta.count||sha(diff)!==expectedDelta.sha256NameStatus)
    throw Error('EXACT_OWNER_CANDIDATE_SCOPE_CHANGED');
  if (acceptedDelta) {
    const entries=candidateInfo.files;
    const exactPaths=changes.map(row=>row.split('\t')[1]);
    if (!Array.isArray(entries) || entries.length!==exactPaths.length ||
        !sameSet(new Set(entries.map(x=>x.path)),new Set(exactPaths)))
      throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_PATHS_CHANGED');
    for (const row of entries) {
      const source=join(candidate,row.path);
      if (!inside(candidate,row.path) || !lstatSync(source).isFile() || realpathSync(source)!==source ||
          fileHash(source).sha256!==row.sha256 ||
          sha(execFileSync('git',['show',head+':'+row.path],{cwd:candidate,maxBuffer:32*1024*1024}))!==row.sha256 ||
          !changes.includes(row.status+'\t'+row.path))
        throw Error('EXACT_OWNER_ACCEPTED_PRODUCTION_BLOB_MISMATCH:'+row.path);
    }
  }
  const changed=new Set(changes.map(line=>{const x=/^([AM])\t([a-zA-Z0-9_.\/-]+)$/.exec(line);
    if(!x)throw Error('EXACT_OWNER_UNSUPPORTED_CANDIDATE_CHANGE');return x[2];}));
  const oldOwners=path=>AQUA_CHAT_TASK_IDS.filter(id=>prior.verifyAquaChatTaskOwnership(id,[path]).length===0);
  const newOwners=path=>AQUA_CHAT_TASK_IDS.filter(id=>verifyAquaChatTaskOwnership(id,[path]).length===0);
  const missing=new Set([...changed].filter(path=>oldOwners(path).length===0));
  if(!sameSet(missing,new Set(ownerRows.map(x=>x.path)))) throw Error('EXACT_OWNER_MISSING_SCOPE_MISMATCH');
  const affected=new Map(rows.map(x=>[x.path,x]));
  const universe=new Set([...previous.files.map(x=>x.path),...snapshot.files.map(x=>x.path),
    ...git(root,'ls-tree','-r','--name-only',previous.head).split('\n'),...changed,...paths]);
  for(const path of universe){
    if(!path)continue;
    const before=oldOwners(path), after=newOwners(path), row=affected.get(path);
    if(row){
      if(before.length!==0||after.length!==1||after[0]!==row.owner)
        throw Error('EXACT_OWNER_MAP_NOT_EXACT:'+path);
      const source=join(row.maintenance?root:candidate,path);
      if(!lstatSync(source).isFile()||realpathSync(source)!==source)throw Error('EXACT_OWNER_SOURCE_INVALID:'+path);
      row.sha256=fileHash(source).sha256;
    }else if(JSON.stringify(before)!==JSON.stringify(after))throw Error('EXACT_OWNER_UNRELATED_OWNER_CHANGE:'+path);
  }
  const updated={...previous,files:previous.files.map(x=>x.path===registry?newRow[0]:x)};
  if(compareSnapshots(previous,updated).join('')!=='UNREGISTERED_DIRTY_CHANGE:'+registry)
    throw Error('EXACT_OWNER_NON_TARGET_BASELINE_CHANGE');
  const {checkLocalDevelopment}=await import('./local-development-authority.mjs');
  const check=()=>checkLocalDevelopment({root,canonicalRoot:root,baselineHead:previous.head,
    expectedFiles:Object.fromEntries(updated.files.map(x=>[x.path,x]))});
  if(!check().ok||compareSnapshots(snapshot,collectSnapshot(root)).length)
    throw Error('EXACT_OWNER_PROTECTED_OR_CONCURRENT_CHANGE');
  verifyAcceptedBase();
  if(dryRun)return {gate:'PASS_EXACT_OWNER_MAP_DRY_RUN',ownerRows:rows.length,candidateOwners:ownerRows.length,
    maintenanceOwners:maintenance.length,checkedOwnerPaths:universe.size,releaseAuthorized:false};
  const result=recordHandoff(root,updated,{
    status:'待验收',evidence,scope:'Exact owner maintenance only; '+rows.length+' paths; only registrar baseline row updated',
    next:'Review exact candidate differences and original protected Preview release gate',
    blocker:'Owner registration accepted; technical release acceptance and protected Preview pending',
    ownerForwardRecovery:{kind:'EXACT_OWNER_MAP_PROTECTED_MAINTENANCE_V1',oldProtectedSha256:oldRow[0].sha256,
      newProtectedSha256:newRow[0].sha256,ownerMapSha256:mapSha,exactOwnerPaths:rows,
      candidateCommit:head,candidateEvidenceSha256:sha(evidenceBytes),otherDirtySealed:false,
      ...(acceptedDelta ? {comparisonBase,acceptedProductionDeltaCount:changes.length,acceptedProductionDeltaSHA256:sha(diff),technicalReleaseAccepted:false} : {}),
      externalRecoveryDirectory:recovery,scientificApproval:false,productionRelease:false}
  });
  if(verifyReceipt(root,updated).length||!check().ok)
    throw Error('EXACT_OWNER_POST_WRITE_VERIFY_FAILED_EXTERNAL_BACKUP_AVAILABLE');
  return {gate:'ACCEPTED_EXACT_OWNER_MAP_PROTECTED',ownerRows:rows.length,candidateOwners:ownerRows.length,
    maintenanceOwners:maintenance.length,baselineSha256:result.dirtyBaselineSha256,
    checkedOwnerPaths:universe.size,candidateCommit:head,otherDirtySealed:false,
    published:false,releaseAuthorized:false,recoveryDirectory:recovery};
}

// One accepted 2026-12-22 release decision, not a general strict-gate override.
const FIXED_RELEASE = Object.freeze({
  canonical: '/Users/chuchu/aquaguide-admin-content-v0',
  head: 'd08ecd9e99bff0687fe03b309cc4c50d9b09e21e',
  testedHead: 'de84a9b52fd0be46ce48915e444a752c0727f7e7',
  tree: '710cd4affe197f0a6b6633185a75fba9e75cb45c',
  main: 'e446d9876714898e6aca72c83b09154abd9db3d2',
  production: '5f573a7d1ce7540fbef56b6c3d53e51916171b85',
  paths: '7e3a988461299d8a6541ad9defec464d4aae108a9e3e34fbca278ee320db6a40',
  formatting: 'b28950ff266d6ab0e0da0801738adf21bc4c60d089c98f9ed8e878a2f92c36be',
  decision: '68d6f0358e32f8abeda3748608bf92a3274845405d63898987e019afc7eccb09',
  ledger: 'fc9f8bf59b6c2a430efcfe8eb9715af0f3598b24a2adb900b9b8055393319614',
});

export async function inspectFixedTreeRelease(root, evidenceFile) {
  const p = FIXED_RELEASE, canonical = realpathSync(p.canonical);
  root = realpathSync(root);
  const require = (ok, issue) => { if (!ok) throw Error(issue); };
  const common = cwd => realpathSync(resolve(cwd, git(cwd, 'rev-parse', '--git-common-dir')));
  require(root !== canonical && common(root) === common(canonical), 'FIXED_TREE_UNRELATED_OR_CANONICAL_WORKSPACE');
  require(git(root, 'rev-parse', '--show-toplevel') === root, 'FIXED_TREE_REQUIRES_WORKTREE_ROOT');
  const registered = git(canonical, 'worktree', 'list', '--porcelain', '-z').split('\0');
  require(registered.includes('worktree ' + root), 'FIXED_TREE_UNREGISTERED_WORKTREE');
  require(git(root, 'rev-parse', 'HEAD') === p.head, 'FIXED_TREE_HEAD_CHANGED');
  require(git(root, 'rev-parse', 'HEAD^{tree}') === p.tree &&
    git(root, 'rev-parse', p.testedHead + '^{tree}') === p.tree, 'FIXED_TREE_SOURCE_CHANGED');
  require(!git(root, 'status', '--porcelain=v1', '--untracked-files=no'), 'FIXED_TREE_TRACKED_OR_INDEX_DIRTY');
  require(git(root, 'rev-list', '--parents', '-n', '1', p.head) ===
    [p.head, p.testedHead, p.production].join(' '), 'FIXED_TREE_HISTORY_CHANGED');
  for (const parent of [p.main, p.production])
    git(root, 'merge-base', '--is-ancestor', parent, p.head);
  require(git(root, 'rev-parse', 'refs/remotes/origin/main') === p.main &&
    git(root, 'rev-parse', 'refs/remotes/origin/release/production') === p.production,
    'FIXED_TREE_LOCAL_REMOTE_REF_CHANGED');
  const docs = Object.fromEntries(FILES.map(f => [f, readFileSync(join(canonical, f), 'utf8')]));
  require(!validateStatic(docs, canonical).length, 'FIXED_TREE_CANONICAL_AUTHORITY_CONFLICT');
  const decision = docs['DECISIONS.md'].split('## 2026-12-22 · 固定发布 SHA 的一次性用户裁决\n')[1]?.split('\n\n')[0];
  require(typeof decision === 'string' && sha(decision) === p.decision, 'FIXED_TREE_ACCEPTED_DECISION_CHANGED');
  const baselineBytes = readFileSync(join(canonical, BASELINE));
  const receiptBytes = readFileSync(join(canonical, RECEIPT));
  const baseline = JSON.parse(baselineBytes);
  require(baseline.root === canonical && baseline.branch === 'main' &&
    baseline.head === git(canonical, 'rev-parse', 'HEAD') && !verifyReceipt(canonical, baseline).length,
    'FIXED_TREE_CANONICAL_RECEIPT_INVALID');
  const { checkLocalDevelopment } = await import('./local-development-authority.mjs');
  const local = checkLocalDevelopment({ root: canonical, canonicalRoot: canonical, baselineHead: baseline.head,
    expectedFiles: Object.fromEntries(baseline.files.map(f => [f.path, f])) });
  require(local.ok, 'FIXED_TREE_PROTECTED_CANONICAL_DRIFT:' + local.issues.join(','));
  const paths = execFileSync('git', ['diff', '--name-only', '-z', p.main, p.head], { cwd:root });
  require(sha(paths) === p.paths, 'FIXED_TREE_ACCEPTED_PATHS_CHANGED');
  let formatting;
  try { formatting = execFileSync('git', ['diff', '--check', p.main, p.head], { cwd:root, stdio:['ignore','pipe','pipe'] }); }
  catch (error) { require(error.status === 2 && !error.stderr.length, 'FIXED_TREE_DIFF_CHECK_FAILED'); formatting = error.stdout; }
  require(sha(formatting) === p.formatting, 'FIXED_TREE_FORMATTING_EXCEPTION_CHANGED');
  require(isAbsolute(evidenceFile || ''), 'FIXED_TREE_EVIDENCE_REQUIRED');
  const raw = readFileSync(evidenceFile);
  require(sha(raw) === p.ledger, 'FIXED_TREE_EVIDENCE_CHANGED');
  const evidence = JSON.parse(raw), events = evidence.validation?.events || [];
  require(evidence.session_id === 'wc_sess_xgPwPqrYrnCbf5zG', 'FIXED_TREE_EVIDENCE_SESSION_CHANGED');
  const required = ['5186efbdc7a0b1ff05c1a37c', 'c0d3a695d9609b5f6afe5563',
    '6ff2d51f06e96828f0b527fa', 'e596d24f05f28d6496c38969', '6d99e019d7c9920fe746a3b8'];
  require(required.every(id => events.some(e => e.identity === 'assertion:' + id &&
    e.exit_code === 0 && e.validation_passed === true)), 'FIXED_TREE_SUCCESS_EVIDENCE_MISSING');
  // Recheck after reading evidence. Admission is observational; it writes no baseline or Git refs.
  require(git(root, 'rev-parse', 'HEAD') === p.head &&
    !git(root, 'status', '--porcelain=v1', '--untracked-files=no'), 'FIXED_TREE_CONCURRENT_SOURCE_CHANGE');
  require(FILES.every(f => readFileSync(join(canonical, f), 'utf8') === docs[f]) &&
    readFileSync(join(canonical, BASELINE)).equals(baselineBytes) &&
    readFileSync(join(canonical, RECEIPT)).equals(receiptBytes) &&
    git(canonical, 'rev-parse', 'HEAD') === baseline.head &&
    git(root, 'rev-parse', 'refs/remotes/origin/main') === p.main &&
    git(root, 'rev-parse', 'refs/remotes/origin/release/production') === p.production,
    'FIXED_TREE_CONCURRENT_AUTHORITY_OR_REF_CHANGE');
  const finalLocal = checkLocalDevelopment({ root: canonical, canonicalRoot: canonical, baselineHead: baseline.head,
    expectedFiles: Object.fromEntries(baseline.files.map(f => [f.path, f])) });
  require(finalLocal.ok, 'FIXED_TREE_CONCURRENT_PROTECTED_CHANGE');
  return { gate:'PASS_FIXED_TREE_ADMISSION', mode:'exact-fixed-tree-release', head:p.head, tree:p.tree,
    testedHead:p.testedHead, canonical, evidenceSha256:p.ledger, sourceAccepted:true,
    historicalEvidenceReused:true, historicalLedgerStatus:evidence.validation.status,
    limitations:['Historical tests used private local inputs; not pure-Git remote CI or Safari acceptance.',
      'Untracked local dependencies are excluded from the accepted Git tree.',
      'Remote refs above are local observations; re-read live refs before any push.',
      'This receipt does not execute promotion or replace live database/deployment verification.'],
    releaseAuthorized:false, productionChanged:false };
}

export async function runPreflightCli(args = process.argv.slice(2)) {
  const root = process.cwd();
  if (args.includes('--accept-fixed-tree-release')) {
    try {
      if (args.some(arg => ['--seal','--seal-head-transition','--seal-owner-forward','--check-task-scope',
        '--accept-t3-care5-owner-map','--accept-exact-owner-map'].includes(arg)))
        throw Error('CONFLICTING_AUTHORITY_MODES');
      const evidenceFile = args.find(arg => arg.startsWith('--evidence='))?.slice(11);
      console.log(JSON.stringify(await inspectFixedTreeRelease(root, evidenceFile), null, 2));
      return 0;
    } catch (error) {
      console.error(JSON.stringify({ gate:'BLOCK', issues:[error.message] }));
      return 2;
    }
  }
  const acceptCare5 = args.includes('--accept-t3-care5-owner-map');
  const acceptExact = args.includes('--accept-exact-owner-map');
  const registrationMode = ['--seal', '--seal-head-transition', '--seal-owner-forward', '--check-task-scope', '--strict', '--accept-t3-care5-owner-map', '--accept-exact-owner-map'].some(flag => args.includes(flag));
  if (!registrationMode) {
    try {
      const toolRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
      const index = readFileSync(join(toolRoot, 'docs/PROJECT_FILE_AUTHORITY_INDEX.md'), 'utf8');
      const pin = index.match(/Canonical local workspace:\s*`([^`]+)`/);
      if (!pin) throw Error('WORKSPACE_PIN_MISSING');
      const canonicalRoot = resolve(pin[1]);
      const baseline = JSON.parse(readFileSync(join(canonicalRoot, BASELINE), 'utf8'));
      const receiptIssues = verifyReceipt(canonicalRoot, baseline);
      if (receiptIssues.length) throw Error(receiptIssues.join(','));
      const docs = Object.fromEntries(FILES.map(f => [f, readFileSync(join(canonicalRoot, f), 'utf8')]));
      const staticIssues = validateStatic(docs, canonicalRoot);
      const { checkLocalDevelopment } = await import('./local-development-authority.mjs');
      const local = checkLocalDevelopment({ root, canonicalRoot, baselineHead: baseline.head,
        expectedFiles: resolve(root) === canonicalRoot ? Object.fromEntries(baseline.files.map(f => [f.path, f])) : {} });
      local.issues.push(...staticIssues);
      local.ok = local.issues.length === 0;
      console.log(JSON.stringify({ gate: local.ok ? 'PASS' : 'BLOCK', ...local }));
      return local.ok ? 0 : 2;
    } catch (error) {
      console.error(JSON.stringify({ gate: 'BLOCK', issues: [error.message] }));
      return 2;
    }
  }
  const seal = args.includes('--seal'), transition = args.includes('--seal-head-transition');
  const forward = args.includes('--seal-owner-forward');
  const taskScope = args.includes('--check-task-scope');
  const option = k => args.find(s => s.startsWith('--' + k + '='))?.slice(k.length + 3);
  if ([seal, transition, taskScope, forward, acceptCare5, acceptExact].filter(Boolean).length > 1) { console.error('CONFLICTING_AUTHORITY_MODES'); return 2; }
  const check = inspect(root, { requireBaseline: !(seal || transition || taskScope || forward || acceptCare5 || acceptExact) });
  if (!check.ok || !check.snapshot) {
    console.error(JSON.stringify({ gate: 'BLOCK', issues: check.issues },null,2));
    return 2;
  }
  if (acceptExact) {
    try {
      console.log(JSON.stringify(await acceptExactOwnerMap(root,check.snapshot,option,args.includes('--dry-run'))));
      return 0;
    } catch (error) { console.error('EXACT_OWNER_PROTECTED_REJECTED:'+error.message); return 2; }
  }
  if (acceptCare5) {
    try {
      // User-authorized T0/T6 exact protected-owner maintenance, NOT full Dirty sealing.
      // All unrelated baseline entries remain byte-for-byte unchanged.
      const sourcePath = 'scripts/aqua-authority-preflight.mjs';
      const evidence = 'evals/aquarium-qa/t3-t5-clean-head-global-qa-verified-20261215.tar.gz';
      const ownerProof = 'evals/aquarium-qa/AQUA_T6_T3_FIVE_EXACT_OWNERS_20261214.patch';
      const expectedHead = '500e60f9f84b5a9591f9e24e3c7267028fd05f5a';
      const expectedBase = '81ae9d2a46431bfc35c6623fd93e6696c52826415f2228d400a569bf7121f474';
      const oldRegistrarSha = '3cbad518429e5f0e3ce93555ef1b554ad6b8baf9787cb2a74c80bc1e080701f2';
      const expectedProofSha = '024e35ebd91764cf331d69f76b26c922a363bf88fbc945bc5e56af138c5bc79d';
      const expectedEvidenceSha = '89b64b7ecf5ea6b61b94e9ddc6a584350df3731b5090cf9dadf2a279cbf28a31';
      const five = [
        'src/data/careEvidence.ts',
        'src/data/careActionEvidenceBindings.generated.ts',
        'src/data/careGuideVersionManifest.generated.ts',
        'src/modules/assistant/care-readonly-reference.ts',
        'scripts/test-aqua-care-readonly-reference-native-local.ts',
      ];
      const original = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      if (sha(JSON.stringify(original)) !== expectedBase ||
          option('expected-baseline-sha') !== expectedBase)
        throw Error('CARE5_BASELINE_VERSION_CONFLICT');
      if (verifyReceipt(root, original).length)
        throw Error('CARE5_PREVIOUS_RECEIPT_INVALID');
      if (original.root !== root || original.branch !== 'main' ||
          original.head !== expectedHead || check.snapshot?.head !== expectedHead)
        throw Error('CARE5_WRONG_WORKSPACE_OR_HEAD');
      if (fileHash(join(root, evidence)).sha256 !== expectedEvidenceSha ||
          fileHash(join(root, ownerProof)).sha256 !== expectedProofSha)
        throw Error('CARE5_FROZEN_CANDIDATE_OR_OWNER_PROOF_CHANGED');
      const registry = join(root, sourcePath);
      const currentSha = fileHash(registry).sha256;
      if (currentSha !== option('expected-registrar-sha'))
        throw Error('CARE5_REGISTRAR_CAS_MISMATCH');
      const oldRecord = original.files.filter(x => x.path === sourcePath);
      const updatedRecord = check.snapshot.files.filter(x => x.path === sourcePath);
      if (oldRecord.length !== 1 || updatedRecord.length !== 1 ||
          oldRecord[0].sha256 !== oldRegistrarSha ||
          oldRecord[0].kind !== 'file' || updatedRecord[0].kind !== 'file' ||
          updatedRecord[0].sha256 !== currentSha ||
          oldRecord[0].status !== updatedRecord[0].status)
        throw Error('CARE5_PROTECTED_SOURCE_RECORD_MISMATCH');
      for (const file of five)
        if (verifyAquaChatTaskOwnership('T3', [file]).length)
          throw Error('CARE5_OWNER_NOT_ACTUALLY_MAPPED:' + file);
      const recovery = option('recovery-dir');
      if (!recovery || !isAbsolute(recovery) || !existsSync(recovery))
        throw Error('CARE5_EXTERNAL_RECOVERY_REQUIRED');
      const proofDir = realpathSync(recovery);
      if (proofDir === root || proofDir.startsWith(root + sep))
        throw Error('CARE5_RECOVERY_MUST_BE_OUTSIDE_PROJECT');
      const expectedBackups = [
        [sourcePath, 'aqua-authority-preflight.mjs', oldRegistrarSha],
        [BASELINE, 'AQUA_AUTHORITY_DIRTY_BASELINE.json',
          '918e722d8df60d4a59f72b85c87cda0854eabe0e3a5c5a78705be213d5ac1f3b'],
        [RECEIPT, 'AQUA_AUTHORITY_TASK_RECEIPT.json',
          '82480c1b0b23733c3c2d12c321d62a92116bc4a74608706a8d823e2832b46530'],
      ];
      for (const [relative, backupName, expectedSha] of expectedBackups) {
        const backup = join(proofDir, backupName);
        if (!existsSync(backup) || sha(readFileSync(backup)) !== expectedSha)
          throw Error('CARE5_EXTERNAL_BACKUP_INTEGRITY_FAILED:' + relative);
        if (relative !== sourcePath &&
            sha(readFileSync(join(root, relative))) !== expectedSha)
          throw Error('CARE5_CURRENT_PROTECTED_RECEIPT_RACE:' + relative);
      }
      const updated = { ...original, files: original.files.map(file =>
        file.path === sourcePath ? updatedRecord[0] : file) };
      const exactDiff = compareSnapshots(original, updated);
      if (exactDiff.length !== 1 ||
          exactDiff[0] !== 'UNREGISTERED_DIRTY_CHANGE:' + sourcePath)
        throw Error('CARE5_UPDATE_NOT_EXACT_SINGLE_PROTECTED_FILE');
      const { checkLocalDevelopment } = await import('./local-development-authority.mjs');
      const expectedFiles = Object.fromEntries(updated.files.map(x => [x.path, x]));
      const local = checkLocalDevelopment({ root, canonicalRoot: root,
        baselineHead: expectedHead, expectedFiles });
      if (!local.ok) throw Error('CARE5_OTHER_PROTECTED_PATH_UNEXPECTED:' +
        local.issues.join(','));
      if (compareSnapshots(check.snapshot, collectSnapshot(root)).length)
        throw Error('CARE5_CONCURRENT_WORKSPACE_CHANGE');
      const receipt = recordHandoff(root, updated, {
        status: '待验收', evidence,
        scope: 'T0/T6 only: register five exact T3 Care source/test owners; no other Dirty accepted',
        next: 'T6 integrate fixed T3+T5 candidate and separately verify SSO Preview',
        blocker: 'Protected owner mapping accepted; source integration and protected Preview pending',
        ownerForwardRecovery: {
          kind: 'T3_CARE5_EXACT_PROTECTED_OWNER_MAINTENANCE_20261215',
          oldProtectedSha256: oldRegistrarSha,
          newProtectedSha256: currentSha,
          ownerPatchSha256: expectedProofSha,
          candidateSha256: expectedEvidenceSha,
          exactOwnerPaths: five,
          otherDirtySealed: false,
          externalRecoveryDirectory: proofDir,
          scientificApproval: false,
          productionRelease: false,
        },
      });
      const after = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      if (verifyReceipt(root, after).length ||
          !checkLocalDevelopment({ root, canonicalRoot: root,
            baselineHead: expectedHead,
            expectedFiles: Object.fromEntries(after.files.map(x => [x.path, x])) }).ok)
        throw Error('CARE5_POST_WRITE_VERIFICATION_FAILED_EXTERNAL_BACKUP_AVAILABLE');
      console.log(JSON.stringify({ gate: 'ACCEPTED_EXACT_CARE5_OWNER_PROTECTED',
        head: receipt.head, baselineSha256: receipt.dirtyBaselineSha256,
        ownerPaths: five, protectedRegistrarSha256: currentSha,
        otherDirtySealed: false, published: false, scientificApproval: false,
        receiptPath: RECEIPT, recoveryDirectory: proofDir }));
      return 0;
    } catch (error) {
      console.error('CARE5_OWNER_EXACT_PROTECTED_REJECTED:' + error.message);
      return 2;
    }
  }
  if (forward) {
    try {
      // A one-off, exact T0/T6 recovery path; never relax ordinary --seal.
      const previous = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      const baselineHash = sha(JSON.stringify(previous));
      if (option('expected-baseline-sha') !== baselineHash) throw Error('FORWARD_BASELINE_PIN_MISMATCH');
      if (verifyReceipt(root, previous).length) throw Error('FORWARD_ORIGINAL_RECEIPT_INVALID');
      if (previous.root !== root || previous.branch !== 'main' ||
          previous.head !== check.snapshot.head) throw Error('FORWARD_WORKSPACE_OR_HEAD_CHANGED');

      const evidence = option('evidence');
      if (!evidence || !inside(root, evidence) || !existsSync(join(root, evidence)))
        throw Error('FORWARD_EVIDENCE_REQUIRED');
      const evidenceHash = sha(readFileSync(join(root, evidence)));
      if (evidenceHash !== option('evidence-sha256')) throw Error('FORWARD_EVIDENCE_SHA_CHANGED');

      const proofArg = option('external-proof-dir');
      if (!proofArg || !isAbsolute(proofArg) || !existsSync(proofArg))
        throw Error('FORWARD_EXTERNAL_PROOF_REQUIRED');
      const proofDir = realpathSync(proofArg);
      if (proofDir === root || proofDir.startsWith(root + sep))
        throw Error('FORWARD_PROOF_MUST_BE_OUTSIDE_REPO');
      const proofFile = join(proofDir, 'owner-forward-manifest.json');
      const proofBytes = readFileSync(proofFile);
      if (sha(proofBytes) !== option('proof-sha256')) throw Error('FORWARD_PROOF_SHA_CHANGED');
      const manifest = JSON.parse(proofBytes.toString('utf8'));
      // One additional T0/T6 recovery type. This is EXACTLY the pending
      // T3 typed Runner + three T5 UI files + this T6 registrar, not a new
      // general multi-owner or publishing authorization.
      const t35 = manifest.exactRecoveryKind === 'T3_T5_OWNER_SOURCE_ONLY_20261207';
      const qualityGate = t35
        ? (manifest.qa?.T3 === 'PASS' &&
           manifest.qa?.T5 === 'PARTIAL_CHROME_PASS' &&
           manifest.qa?.typedAuthority === 'PASS' &&
           manifest.qa?.careBrowser === 'PASS' &&
           manifest.qa?.domain === 'PASS')
        : (manifest.qa?.T1 === 'PASS' &&
           manifest.qa?.T5 === 'PENDING_BROWSER_ACCEPTANCE');
      if (manifest.kind !== 'AQUA_OWNER_FORWARD_RECONCILIATION_V1' ||
          manifest.originalBaselineSha256 !== baselineHash ||
          manifest.head !== previous.head || manifest.root !== root ||
          manifest.qa?.typescript !== 'PASS' ||
          manifest.qa?.governance !== 'PASS' || !qualityGate)
        throw Error('FORWARD_MANIFEST_IDENTITY_OR_QA_INVALID');
      if (t35) {
        const ownerProofPaths = {
          T3: 'scripts/test-aqua-m0-typed-authority-20261109.ts',
          T5: 'evals/AQUA_T5_RELATION_GRAPH_TRUTHFULNESS_20261207.json',
          T6: 'scripts/test-documentation-authority.mjs',
        };
        for (const [owner, path] of Object.entries(ownerProofPaths)) {
          const proof = manifest.ownerEvidence?.[owner];
          if (proof?.path !== path || proof.result !== 'PASS' ||
              proof.sha256 !== sha(readFileSync(join(root, path))))
            throw Error('FORWARD_T35_OWNER_EVIDENCE_INVALID:' + owner);
        }
      }
      for (const [currentPath, backupName] of [
        [BASELINE, 'original-baseline.json'],
        [RECEIPT, 'original-receipt.json'],
      ]) {
        if (sha(readFileSync(join(root, currentPath))) !==
            sha(readFileSync(join(proofDir, backupName))))
          throw Error('FORWARD_ORIGINAL_AUTHORITY_BACKUP_MISMATCH:' + currentPath);
      }
      const delta = compareSnapshots(previous, check.snapshot);
      const prefix = 'UNREGISTERED_DIRTY_CHANGE:';
      if (delta.some(x => !x.startsWith(prefix))) throw Error('FORWARD_NON_DIRTY_VERSION_CONFLICT');
      const exactDelta = new Set(delta.map(x => x.slice(prefix.length)));
      const approved = exactPaths(option('allow-changed'), 'FORWARD_PATHS');
      if (!sameSet(exactDelta, approved) || !Array.isArray(manifest.entries) ||
          manifest.entries.length !== approved.size)
        throw Error('FORWARD_UNEXPECTED_CHANGE_SET');
      if (t35) {
        const exactT35Paths = new Set([
          'scripts/aqua-rag-m0-typed-runner.ts',
          'src/components/care/CareQaExecutionTimeline.tsx',
          'src/components/compatibility/CompatibilityStageView.tsx',
          'src/components/CompatibilityRiskCalculator.tsx',
          'scripts/aqua-authority-preflight.mjs',
        ]);
        if (!sameSet(approved, exactT35Paths))
          throw Error('FORWARD_T35_EXACT_PATHS_INVALID');
      }
      const currentPaths = new Map(check.snapshot.files.map(x => [x.path, x]));
      const seen = new Set(), counts = {T1:0,T3:0,T5:0,T6:0};
      const handoffPaths = new Set([
        'CURRENT_STATE.md','BACKLOG.md','ACCEPTANCE.md','.ai/CHANGELOG.md'
      ]);
      for (const entry of manifest.entries) {
        const path = entry.sourcePath;
        if (!approved.has(path) || seen.has(path)) throw Error('FORWARD_UNKNOWN_OR_DUPLICATE_PATH');
        seen.add(path);
        const item = currentPaths.get(path);
        if (!item || item.kind !== 'file' ||
            item.sha256 !== entry.sha256 || item.bytes !== entry.bytes ||
            !/^[0-9a-f]{64}$/.test(entry.sha256))
          throw Error('FORWARD_SOURCE_CAS_MISMATCH:' + path);
        const owner = entry.owner;
        if (owner === 'T3') {
          if (!t35 || path !== 'scripts/aqua-rag-m0-typed-runner.ts' ||
              verifyAquaChatTaskOwnership('T3', [path]).length)
            throw Error('FORWARD_T35_T3_SCOPE_MISMATCH:' + path);
          counts.T3++;
        } else if (owner === 'T1' || owner === 'T5' || owner === 'T6') {
          if (verifyAquaChatTaskOwnership(owner, [path]).length)
            throw Error('FORWARD_OWNER_SCOPE_MISMATCH:' + path);
          if (t35 && owner !== 'T5' && owner !== 'T6')
            throw Error('FORWARD_T35_UNEXPECTED_OWNER:' + owner);
          if (t35 && owner === 'T5' && !new Set([
              'src/components/care/CareQaExecutionTimeline.tsx',
              'src/components/compatibility/CompatibilityStageView.tsx',
              'src/components/CompatibilityRiskCalculator.tsx',
            ]).has(path)) throw Error('FORWARD_T35_T5_SCOPE_MISMATCH:' + path);
          if (owner === 'T6' && path !== 'scripts/aqua-authority-preflight.mjs')
            throw Error('FORWARD_T6_SCOPE_MISMATCH');
          counts[owner]++;
        } else if (owner === 'T1-evidence') {
          if (path !== evidence) throw Error('FORWARD_NON_T1_EVIDENCE');
          counts.T1++;
        } else if (owner === 'shared-handoff') {
          if (!handoffPaths.has(path)) throw Error('FORWARD_NON_HANDOFF_PATH');
          counts.T1++;
        } else throw Error('FORWARD_OWNER_UNKNOWN:' + path);
        if (!/^\d{2}-[a-f0-9]{16}\.source$/.test(entry.savedName))
          throw Error('FORWARD_BACKUP_NAME_INVALID');
        const preserved = readFileSync(join(proofDir, entry.savedName));
        if (sha(preserved) !== entry.sha256 || preserved.length !== entry.bytes)
          throw Error('FORWARD_EXTERNAL_BACKUP_MISMATCH:' + path);
      }
      const exactT5Count = manifest.exactRecoveryKind === 'T5_GLOBAL_CSS_LAYOUT_PENDING_20261207' ? 4 : 2;
      const ownerCountsValid = t35
        ? (counts.T1 === 0 && counts.T3 === 1 && counts.T5 === 3 && counts.T6 === 1)
        : (counts.T1 > 0 && counts.T3 === 0 && counts.T5 === exactT5Count && counts.T6 === 1);
      if (!ownerCountsValid || seen.size !== approved.size)
        throw Error('FORWARD_OWNER_COUNTS_INVALID');
      // A T5 UI regression remains unresolved. The receipt registers bytes only:
      // no science approval, UI acceptance, Preview or Production authorization.
      if (option('status') !== '待验收' || !option('scope') || !option('next') ||
          !option('blocker')) throw Error('FORWARD_PENDING_ACCEPTANCE_REQUIRED');
      const fresh = collectSnapshot(root);
      if (compareSnapshots(check.snapshot, fresh).length)
        throw Error('FORWARD_CONCURRENT_SOURCE_MUTATION');
      if (sha(readFileSync(proofFile)) !== option('proof-sha256'))
        throw Error('FORWARD_MANIFEST_CHANGED_BEFORE_SEAL');
      const receipt = recordHandoff(root, fresh, {
        status: '待验收', evidence, scope: option('scope'),
        next: option('next'), blocker: option('blocker'),
        ownerForwardRecovery: {
          kind: 'source_integrity_only_not_quality_approval',
          originalBaselineSha256: baselineHash, proofSha256: option('proof-sha256'),
          proofDirectory: proofDir, ownerCounts: counts,
          t5BrowserAcceptance: t35 ? 'PARTIAL_CHROME_ONLY' : 'PENDING',
          t3ProductionApiAcceptance: 'NOT_VERIFIED',
          scientificApproval: false,
        },
      });
      console.log(JSON.stringify({gate:'SEALED_OWNER_FORWARD_LOCAL',head:receipt.head,
        baselineSha256:receipt.dirtyBaselineSha256,ownerCounts:counts,
        receipt:RECEIPT,qualityAcceptance:'PENDING',published:false}));
      return 0;
    } catch (error) {
      console.error('OWNER_FORWARD_RECOVERY_REJECTED:' + error.message);
      return 2;
    }
  }
  if (taskScope) {
    try {
      const baseline = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      const digest = sha(JSON.stringify(baseline));
      if (option('expected-baseline-sha') !== digest) throw Error('TASK_BASELINE_CHANGED');
      const receiptIssues = verifyReceipt(root, baseline);
      if (receiptIssues.length) throw Error(receiptIssues.join(','));
      const allowed = exactPaths(option('allow-changed'), 'TASK_PATHS');
      if (option('task-id')) {
        const issues=verifyAquaChatTaskOwnership(option('task-id'),allowed);
        if (issues.length) throw Error(issues.join(','));
      }
      const differences = compareSnapshots(baseline, check.snapshot);
      const prefix = 'UNREGISTERED_DIRTY_CHANGE:';
      const outOfScope = differences.filter(issue => !issue.startsWith(prefix) || !allowed.has(issue.slice(prefix.length)));
      if (outOfScope.length) throw Error(outOfScope.join(','));
      console.log(JSON.stringify({ gate: 'PASS_TASK_SCOPE', head: baseline.head, baselineSha256: digest }));
      return 0;
    } catch (error) {
      console.error(JSON.stringify({ gate: 'BLOCK', issues: [error.message] }));
      return 2;
    }
  }
  if (transition) {
    try {
      const previous = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      if (verifyReceipt(root, previous).length) throw Error('PREVIOUS_BASELINE_RECEIPT_INVALID');
      const previousReceipt = JSON.parse(readFileSync(join(root, RECEIPT), 'utf8'));
      if (previousReceipt.root !== root || previousReceipt.head !== previous.head ||
          previousReceipt.branch !== previous.branch)
        throw Error('PREVIOUS_RECEIPT_HEAD_NOT_AUTHENTICATED');
      const proof = verifyControlledHeadTransition(root, previous, check.snapshot, {
        from: option('from-head'), to: option('to-head'),
        dirty: option('allow-changed'), committed: option('allow-committed'),
        evidence: option('evidence'), evidenceSha: option('evidence-sha256'),
      });
      const fresh = collectSnapshot(root);
      if (compareSnapshots(check.snapshot, fresh).length)
        throw Error('CONCURRENT_CHANGE_DURING_HEAD_TRANSITION');
      // Retain both original derived records outside the Git root before any mutation.
      // A crash between baseline/receipt renames must remain fail-closed and recoverable.
      const backupRoot = option('recovery-dir');
      if (!backupRoot || !isAbsolute(backupRoot) || !existsSync(backupRoot))
        throw Error('HEAD_TRANSITION_EXTERNAL_RECOVERY_DIRECTORY_REQUIRED');
      const backupBase = realpathSync(backupRoot);
      if (backupBase === root || backupBase.startsWith(root + sep))
        throw Error('HEAD_TRANSITION_RECOVERY_MUST_BE_OUTSIDE_REPO');
      const backup = mkdtempSync(join(backupBase,
        'aqua-head-' + proof.fromHead.slice(0, 9) + '-' + proof.toHead.slice(0, 9) + '-'));
      const originals = [
        [BASELINE, 'previous-dirty-baseline.json'],
        [RECEIPT, 'previous-task-receipt.json'],
      ];
      const preserved = [];
      for (const [relativePath, archivedName] of originals) {
        const bytes = readFileSync(join(root, relativePath));
        writeFileSync(join(backup, archivedName), bytes, { flag:'wx', mode:0o600 });
        preserved.push({ path: relativePath, file: archivedName, sha256: sha(bytes) });
      }
      writeFileSync(join(backup, 'recovery-manifest.json'),
        JSON.stringify({ kind:'aqua_head_transition_recovery_v1',
          oldHead:proof.fromHead, newHead:proof.toHead, preserved },null,2),
        { flag:'wx', mode:0o600 });
      if (compareSnapshots(check.snapshot, collectSnapshot(root)).length)
        throw Error('CONCURRENT_CHANGE_AFTER_HEAD_TRANSITION_BACKUP');
      const receipt = recordHandoff(root, fresh, {
        status: option('status') ?? '待验收', evidence: option('evidence'),
        scope: option('scope'), next: option('next'),
        blocker: option('blocker'),
        headTransition: { ...proof, externalRecoveryArchive: backup },
      });
      console.log(JSON.stringify({ gate: 'SEALED_HEAD_TRANSITION_LOCAL', root,
        head: receipt.head, parent: proof.fromHead, recoveryArchive: backup,
        committedPaths: proof.committedPaths.length, dirtyChanges: proof.approvedDirtyChanges.length }));
      return 0;
    } catch (error) { console.error('HEAD_TRANSITION_REJECTED:' + error.message); return 2; }
  }
  if (seal) {
    try {
      const baselinePath = join(root, BASELINE);
      const hasBaseline = existsSync(baselinePath);
      if (!hasBaseline && !args.includes('--initialize')) throw Error('BASELINE_MISSING_INITIALIZATION_REQUIRES_EXPLICIT_FLAG');
      if (hasBaseline && args.includes('--initialize')) throw Error('BASELINE_ALREADY_EXISTS_NO_REINITIALIZATION');
      if (hasBaseline) {
        const previous = JSON.parse(readFileSync(baselinePath,'utf8'));
        const pinned = option('expected-baseline-sha');
        if (pinned !== undefined && pinned !== sha(JSON.stringify(previous))) throw Error('TASK_BASELINE_CHANGED');
        if (pinned !== undefined && verifyReceipt(root, previous).length) throw Error('PREVIOUS_BASELINE_RECEIPT_INVALID');
        const differences = compareSnapshots(previous, check.snapshot);
        if (differences.some(s => !s.startsWith('UNREGISTERED_DIRTY_CHANGE:'))) throw Error('VERSION_CONFLICT:' + differences.slice(0,5).join(','));
        const approved = pinned === undefined
          ? new Set((option('allow-changed') ?? '').split(';').filter(Boolean))
          : exactPaths(option('allow-changed'), 'TASK_PATHS');
        if (option('task-id')) {
          const issues=verifyAquaChatTaskOwnership(option('task-id'),approved);
          if (issues.length) throw Error(issues.join(','));
        }
        const unapproved = differences.map(s=>s.slice('UNREGISTERED_DIRTY_CHANGE:'.length)).filter(s=>!approved.has(s));
        if (unapproved.length) throw Error('CHANGES_NOT_APPROVED_FOR_RESEAL:' + unapproved.slice(0,8).join(','));
      }
      // Re-observe immediately before sealing, so another writer cannot silently slip into this receipt.
      const fresh = collectSnapshot(root);
      const drift = compareSnapshots(check.snapshot, fresh);
      if (drift.length) throw Error('CONCURRENT_CHANGE_DURING_SEAL:' + drift.slice(0,5).join(','));
      const receipt = recordHandoff(root, fresh, {
        status: option('status') ?? '待验收', evidence: option('evidence'),
        scope: option('scope'), next: option('next'), blocker: option('blocker'),
      });
      console.log(JSON.stringify({ gate:'SEALED_LOCAL', root, head:receipt.head, dirtyPaths:receipt.dirtyPaths, status:receipt.status, receipt: RECEIPT }));
      return 0;
    } catch (error) { console.error('HANDOFF_WRITE_FAILED:' + error.message); return 2; }
  }
  // Report the last verified handoff instead of a stale hard-coded next step.
  // The receipt has already passed baseline/receipt integrity checks above.
  const currentHandoff = JSON.parse(readFileSync(join(root, RECEIPT), 'utf8'));
  console.log(JSON.stringify({ gate:'PASS', root, baselineSha256:check.baselineSha256, branch:check.snapshot.branch, head:check.snapshot.head, registeredDirtyPaths:check.snapshot.files.length, activeProductP0:'混养 M1→M2', next:currentHandoff.nextExecution }));
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = await runPreflightCli();
