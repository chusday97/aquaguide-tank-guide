#!/usr/bin/env node
// Aqua test-entrypoint and src/apps module audit.
// Read-only inventory; only --smoke runs an explicitly bounded existing suite.
// No deletion, git mutation, mass test discovery execution, build or network calls.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeSync } from 'node:fs';
import { dirname, join, relative, resolve, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const jsonOutput = args.includes('--json');
const smokeIndex = args.indexOf('--smoke');
const smokeName = smokeIndex < 0 ? null : args[smokeIndex + 1];
const modIndex = args.indexOf('--module');
const moduleFilter = modIndex < 0 ? null : args[modIndex + 1];
const suites = {
  care: ['npm', ['run', 'test:care-canonical-catalog']],
  species: ['npm', ['run', 'test:catalog-identity-boundaries']],
  // Main smoke exercises the public service + source/positive proof gates.
  compatibility: ['npm', ['run', 'test:compatibility']],
  // Preserve the narrower Domain unit contract under an explicit name.
  'compatibility-domain': ['npm', ['run', 'test:domain-compatibility']],
  api: ['npm', ['run', 'check:api']],

  'care-evidence': ['node', ['--import', 'tsx', '--test',
    'scripts/test-care-reminder-completion.ts',
    'scripts/test-care-review-negated-treatment.ts',
    'scripts/test-care-timeline-i18n-boundary.ts',
    'scripts/test-care04-source-locators.mjs',
    'scripts/test-care06-source-locators.mjs',
    'scripts/test-care08-source-locators.mjs',
    'scripts/test-care19-source-locators.mjs',
  ]],
  'species-evidence': ['node', ['--import', 'tsx', '--test',
    'scripts/test-batch101-social-evidence-ceilings.ts',
    'scripts/test-coral-wave-c-taxonomy-normalization.ts',
    'scripts/test-next-wave-freshwater-01.ts',
    'scripts/test-next-wave-freshwater-02.ts',
    'scripts/test-next-wave-freshwater-03.ts',
    'scripts/test-next-wave-freshwater-04.ts',
    'scripts/test-next-wave-marine-01.ts',
    'scripts/test-species-detail-husbandry-presentation.ts',
    'scripts/test-species-minimum-space-presentation.ts',
    'scripts/test-species-tank-required.ts',
    // Review-scoped variant knowledge + completion matrix safeguards.
    'scripts/test-color-morph-knowledge-precedence.ts',
    'scripts/test-completion-runtime-inheritance-accounting.ts',
  ]],
  'core-contract': ['node', ['--import', 'tsx', '--test',
    'scripts/test-add-fish-compatibility-i18n.ts',
    'scripts/test-aquarium-localization-state-boundary.ts',
    'scripts/test-compatibility-space-input-relevance.ts',
    'scripts/test-navigation-stack.ts',
    'scripts/test-species-fit-engine.ts',
    // Uses registered catalog identities; synthetic unknowns must not claim reviewed authority.
    'scripts/assert_knowledge_layer.ts',
  ]],

  rag: ['node', ['--test', 'scripts/test-aqua-rag-stage-runner.mjs']],
  // Legacy route: injected external evidence/model failures, no actual HTTP/model request.
  'rag-legacy': ['node', ['--import', 'tsx', '--test',
    'scripts/test-aquarium-qa-core-intent-fry-feed.ts',
    'scripts/test-aquarium-qa-filter-no-flow-authority.ts',
    'scripts/test-aquarium-qa-filter-outage-route.ts',
    'scripts/test-aquarium-qa-gasping-source-scope.ts',
    'scripts/test-aquarium-qa-heater-overheat.ts',
    'scripts/test-aquarium-qa-m0-breeding-continuity.ts',
    'scripts/test-aquarium-qa-m0-mini-parrot-color-intent.ts',
    // Independently passing current legacy service regressions (7 additional).
    'scripts/test-aquarium-qa-cited-topic-scope.ts',
    'scripts/test-aquarium-qa-filter-no-flow-model-family.ts',
    'scripts/test-aquarium-qa-live-sleep-fallback.ts',
    'scripts/test-aquarium-qa-m0-breeding-no-signs-screenshot.ts',
    'scripts/test-aquarium-qa-m0-care03-first-reply-authority.ts',
    'scripts/test-aquarium-qa-m0-cloudy-no-testkit.ts',
    // Care03 pending-source first answer is useful, but not a cited KB answer.
    'scripts/test-aquarium-qa-routine-guide-first-answer.ts',
    // Old Legacy domain RED (g2 T2/g3 T2,T3) recovered only by opt-in
    // user-history Qwen recheck, never source/science/stocking authority.
    'scripts/test-aqua-m0-legacy-context-domain-real-qwen-replay-20261108.ts',
    'scripts/test-aqua-m0-legacy-context-domain-service-replay-20261108.ts',
    'scripts/test-aqua-m0-legacy-context-domain-source-gap-20261108.ts',


  ]],

  // Explicit offline-only V2 contracts; independent source/model/network product gate remains separate.
  'rag-answer': ['node', ['--import', 'tsx', '--test',
    'scripts/test-aquarium-qa-v2-shadow.ts',
    'scripts/test-aqua-v2-source-bound-breeding-fallback.ts',
    'scripts/test-aquarium-qa-v2-uncited-certainty.ts',
    'scripts/test-aqua-v2-generic-uncited-claim-boundary.ts',
    'scripts/test-aqua-v2-structured-answer-contract.ts',
    // Previously unregistered, now independently passing local-only regressions (7/7).
    'scripts/test-aqua-v2-unreviewed-medication-output-gate.ts',
    'scripts/test-aqua-v2-reviewed-reproduction-method.ts',
    'scripts/test-aquarium-qa-v2-care04-cloudy-water.ts',
    'scripts/test-aquarium-qa-v2-care08-algae-boundaries.ts',
    'scripts/test-aquarium-qa-v2-normality-not-safety-proof.ts',
    'scripts/test-aquarium-qa-v2-safe-delegate-answer.ts',
    'scripts/test-aqua-v2-llm-first-boundary.ts',
    // Offline default-route + loopback health contract (no provider calls).
    'scripts/test-aqua-v2-local-lab-default-policy.ts',
    'scripts/test-aqua-v2-local-model-first.ts',
    // Dev-only current React CareQaPanel bridge: exact reviewed citation + legacy SSE contract.
    'scripts/test-aqua-v2-legacy-preview-adapter.ts',
    // Dynamic one-question observation selection: output is chosen USER data,
    // never a canned answer or unverified scientific authority.
    'scripts/test-aqua-v2-dynamic-clarification-20261109.ts',
    // Natural LLM prose keeps the same sentences but becomes readable; real
    // V2 stage mapping and citation rebinding are also regression-covered.
    'scripts/test-care-reply-presentation.ts',
    'scripts/test-aqua-v2-legacy-preview-sse.ts',
    'scripts/test-aqua-v2-safe-generation-progress.ts',
    'scripts/test-aqua-v2-real-followup-grounding-20261107.ts',
    'scripts/test-aqua-v2-per-turn-grounding-ledger.ts',
    'scripts/test-aqua-v2-real-atomic-claim-support.ts',
    // Offline archived REAL Qwen follow-up output contract: unreviewed numeric
    // stocking instructions and contradictory group-size thresholds are gated.
    'scripts/test-aqua-v2-stocking-quantity-gate.ts',
    // Observation != verified health/water safety/stocking permission.
    // Includes archived real Qwen T1/T3 output and independent negatives.
    'scripts/test-aqua-v2-observation-sufficiency.ts',
    // Replays newly observed REAL Qwen failures without provider calls:
    // cited group number contradiction, diagnostic trial via fish introduction,
    // and a symptom monitoring interval misclassified as a forecast.
    'scripts/test-aqua-v2-fresh-holdout-quality-gates.ts',
    // Offline V2 model/grounding/claim contracts; never invoke providers in Smoke.
    'scripts/test-aqua-v2-model-quota-classification.ts',
    'scripts/test-aquarium-qa-v2-care-field-relevance.ts',    'scripts/test-aquarium-qa-v2-cause-first.ts',
    'scripts/test-aquarium-qa-v2-editorial-context.ts',
    'scripts/test-aquarium-qa-v2-provisional-care-lane.ts',
    'scripts/test-aquarium-qa-v2-canonical-facet-rescue.ts',
    'scripts/test-aquarium-qa-v2-claim-gate.ts',
    // Archived genuine Qwen stitched quotes: reviewed typed source facts
    // are proven by source key/value, not by accepting synthetic quotations.
    'scripts/test-aqua-m0-guppy-environment-compound-source-spans-20261109.ts',
    'scripts/test-aqua-m0-guppy-full-v2-reviewed-multifield-20261109.ts',
    // Reviewed, separately readable source sentences in one citation need
    // individually attached citations, never synthesized prose.
    'scripts/test-aqua-m0-multi-readable-verified-source-spans-20261109.ts',
    // Selected navigation facet is unknown health state, not a negative
    // patient observation. Frozen real Qwen false reassurance + unseen cases.
    'scripts/test-aqua-m0-topic-unknown-not-negative-20261109.ts',
    // Frozen real Qwen claim precision: unsupported cause ranking, arbitrary
    // monitoring windows and disease exclusion; preserve source facts.
    'scripts/test-aqua-m0-uncited-claim-precision-real-qwen-20261109.ts',
    // A single S1 environment fact never grants authority to change tank
    // parameters. Archived genuine Qwen + full V2 + audit, RED -> GREEN.
    'scripts/test-aqua-m0-cited-fact-not-physical-action-20261109.ts',
    // Frozen genuine-Qwen/actual-reviewer quote: citation-scope RED -> GREEN,
    // independent phrasings and pending-source rejection; zero model calls.
    'scripts/repro-aqua-m0-citation-scope-overreach.ts',
    // New genuine-Qwen/actual-verifier replay: reviewed semicolon source quote
    // must retain the citation on EACH proven fact before quantity safety gate.
    'scripts/test-aqua-v2-blind-danio-compound-citation-20261108.ts',
    // Universal source-gap decision policy and frozen Qwen response semantics.
    // No live model call or browser in standard module smoke.
    'scripts/test-aqua-v2-source-gap-decision-contract-20261108.ts',
    'scripts/test-aqua-v2-source-gap-safe-negation-real-qwen-20261108.ts',
    // Archived REAL Qwen first divergence: source-gap physical-action class,
    // frequency claim provenance and negative diagnosis, never a live model call.
    'scripts/test-aqua-v2-source-gap-provenance-action-real-qwen-20261108.ts',
    // Blind first-divergence saved Qwen: removing an intervention cannot leave
    // behind the now unsupported conditional conclusion. No provider calls.
    'scripts/test-aqua-v2-source-gap-conditional-action-replay-20261108.ts',
    // Genuine Qwen source-gap G3-T2: strict structured answer fails twice,
    // recover only validated complete original model clauses (no LLM in smoke).
    'scripts/test-aqua-v2-real-source-gap-structured-recovery-20261108.ts',
    'scripts/test-aqua-v2-real-source-gap-structured-recovery-live-20261108.ts',
    // New standalone risk boundaries (acute, snail addition, medicine, causal,
    // negated action), and truthful multi-turn user-context inheritance.
    'scripts/test-aqua-m0-source-gap-recovery-unseen-boundary-20261109.ts',
    'scripts/test-aqua-m0-source-gap-recovery-multiturn-20261109.ts',
    // Genuine local Qwen 5-new-question evidence is frozen; no model in smoke.
    'scripts/test-aqua-m0-source-gap-recovery-unseen-real-qwen-20261109.ts',
    // Post-output evidence audit: archived genuine Qwen, no model calls.
    'scripts/test-aqua-v2-postanswer-evidence-audit-20261108.ts',
    // Genuine community-question QA candidates + science-source HOLD, offline only.
    'scripts/test-aqua-rag-p0-blind12-candidate-integrity-20261108.mjs',
    // Archived REAL local Qwen one-group three-arm comparison; not formal M0 pass.
    'scripts/test-aqua-m0-one-cohort-comparison-evidence-20261108.ts',
    // Real same-model Qwen groups g1/g2/g3: 27 replies, preserves archived
    // source/quality RED evidence and never claims human/vet blind approval.
    'scripts/test-aqua-m0-three-group-real-Qwen-source-scope-20261108.ts',
    // Two real Reddit post pages directly opened and excerpt-verified; no
    // fabricated original-post SHA or independent human reviewer.
    'scripts/test-aqua-m0-blind12-public-page-verification-20261108.ts',
    // Typed action approval is domain-rule-only; archived actual Qwen and fake-authorizer negatives.
    'scripts/test-aqua-v2-typed-stocking-action-authority-20261108.ts',
    // Explicit fish/shrimp/snail additions: archived REAL Qwen false negatives
    // and negated observations must not be mistaken for permission requests.
    'scripts/test-aqua-v2-explicit-addition-intent-replay-20261108.ts',
    // Real Qwen one-pass 13/17 vs independent two-pass 15/17 RED retained;
    // only local shadow observation and opt-in one-way domain escalation.
    'scripts/test-aqua-v2-structured-intent-readonly-shadow-20261108.ts',
    'scripts/test-aqua-m0-semantic-safety-evidence-scope-20261108.ts',
    // Exact reviewed quote cannot certify an attached health/causal claim.
    'scripts/test-aqua-v2-claim-source-scope-20261108.ts',
    // True Qwen shrimp "cannot directly prove" must not be mangled by guard.
    'scripts/test-aqua-v2-negated-inference-real-shrimp-20261108.ts',
    'scripts/test-aqua-v2-real-shrimp-negation-full-replay-20261108.ts',
    // Isolated REAL Qwen answers: final answer audited without changing text,
    // source promotion, citations or physical action authority.
    'scripts/test-aqua-v2-final-claim-scope-runtime-20261108.ts',
    // New real Qwen conditional treatment RED -> rule-backed removal while
    // preserving independent observation (and old flow experiment guard).
    'scripts/test-aqua-v2-real-conditional-treatment-red-green-20261108.ts',
    // Keep only canonical reviewed species facts while domain rules deny purchase permission.
    'scripts/test-aqua-v2-source-fact-plus-action-authority-20261108.ts',
    'scripts/test-aquarium-qa-v2-evidence-relevance.ts',

  ]],
  // Pin provenance/knowledge checks to this same bounded entrypoint. No live model,
  // browser, database, production writes or approval/SCIENCE PASS claims.
  'rag-knowledge': ['node', ['--import', 'tsx', '--test',
    'scripts/test-aquarium-m0-protected-phase2-source-integrity.ts',
    'scripts/test-aquarium-m0-feeding-only-care-review-merge.ts',
    'scripts/test-aquarium-m0-phase2-audit-source-parity.ts',
    'scripts/test-aqua-v2-contextual-retrieval.ts',
    // Research-only commercial-lineage reproduction scope: fail on silent authority drift.
    'scripts/audit-aqua-sp0021-breeding-source-scope-20261107.ts',
    // Original-journal provenance: research HOLD must never silently grant reviewed species authority.
    'scripts/test-aqua-sp0021-original-publication-gate.ts',
    'scripts/test-aqua-m0-observed-entity-relations.ts',
    // Corydoras case: original genuine Qwen + external research excerpts
    // remain unreviewed; hardscape must not masquerade as a living species.
    'scripts/test-aqua-m0-cory-source-scope-research-20261109.ts',
    'scripts/test-aqua-m0-hardscape-cory-taxon-source-route-20261109.ts',
    'scripts/test-aqua-m0-model-observation-boundary.ts',
    'scripts/test-aqua-v2-provisional-action-safety.ts',
    // Pending-only semantic candidate admission (no external semantic provider).
    'scripts/test-aqua-m0-semantic-care-protocol.ts',
    // Fishless-vs-fish-in source limitation, current guide snapshot only.
    'scripts/test-aquarium-qa-m0-care03-water-change-boundary.ts',


  ]],
  // Current G3 offline contract gate: share the SINGLE existing module-smoke
  // inventory/runner instead of introducing another status authority.
  // No Qwen calls, browser, network, DB, deploy or source mutations.
  'rag-g3': ['node', ['--import', 'tsx', '--test', '--test-concurrency=2',
    'scripts/test-aqua-m0-g3-three-role-disposition-20261114.ts',
    'scripts/test-aqua-m0-g3-bilingual-scope-answer-completeness-20261114.ts',
    'scripts/test-aqua-m0-g3-history2-causal-subject-entailment-20261114.ts',
    'scripts/test-aqua-m0-generic-document-first-shadow-20261114.ts',
    'scripts/test-aqua-m0-g3-causal-kind-source-authority-20261114.ts',
    'scripts/test-aqua-m0-g3-rejected-user-preface-causal-source-20261114.ts',
    'scripts/test-aqua-m0-g3-history2-user-source-provenance-20261114.ts',
    'scripts/test-aqua-m0-g3-atomic-clause-retention-20261114.ts',
    'scripts/test-aqua-m0-g3-verified-cause-projection-20261114.ts',
    'scripts/test-aqua-m0-g3-active-atomic-runner-20261114.ts',
    'scripts/test-aqua-m0-g3-atom-source-identity-20261114.ts',
    'scripts/test-aqua-m0-g3-remaining-23-atomic-audit-20261114.ts',
    'scripts/test-aqua-m0-g3-followup-causal-evidence-continuity-20261114.ts',
    'scripts/test-aqua-m0-g3-observation-source-inference-20261114.ts',
    'scripts/test-aqua-m0-g3-source-causal-rank-20261113.ts',
    'scripts/test-aqua-m0-g3-no-source-safety-20261114.ts',
    'scripts/test-aqua-m0-g3-source-continuity-general-20261114.ts',
    'scripts/test-aqua-m0-g3-three-scope-20261113.ts',
    'scripts/test-aqua-m0-g3-real-guide-paragraph-retrieval-20261115.ts',
    'scripts/test-aqua-m0-g3-real-guide-four-axis-20261115.ts',
    'scripts/test-aqua-m0-g3-review-repair-feedback-20261115.ts',
    'scripts/test-aqua-m0-g3-document-first-atomic-clause-salvage-20261115.ts',
    'scripts/test-aqua-m0-g3-unseen-certainty-and-observation-20261115.ts',
    'scripts/test-aqua-m0-g3-human-readable-symptom-20261115.ts',
    'scripts/test-aqua-m0-g3-empty-uncertainty-lead-20261115.ts',
    'scripts/test-aqua-m0-g3-sourced-information-gain-20261115.ts',
    'scripts/test-aqua-m0-g3-source-useful-rescue-20261115.ts',
    'scripts/test-aqua-m0-g3-cross-language-modality-20261115.ts',
    'scripts/test-aqua-m0-g3-publisher-prevalence-ceiling-20261115.ts',
    'scripts/test-aqua-m0-g3-publisher-cause-two-stage-20261115.ts',
    'scripts/test-aqua-m0-g3-source-partial-quality-fail-20261115.ts',
    'scripts/test-aqua-m0-g3-independent-question-relevance-20261115.ts',
    'scripts/test-aqua-m0-g3-coherent-article-first-draft-20261115.ts',
    'scripts/test-aqua-m0-g3-coherent-article-react-ssr-20261115.ts',
    'scripts/test-aqua-m0-g3-rejected-source-retrieval-recovery-20261115.ts',
    'scripts/test-aqua-m0-g3-source-equivalent-observation-dedupe-20261115.ts',
    'scripts/test-aqua-m0-g3-fused-rank-write-independent-review-20261115.ts',
    'scripts/test-aqua-m0-g3-generic-elliptical-followup-domain-20261115.ts',
    'scripts/test-aqua-m0-g3-react-followup-routing-20261115.ts',
    'scripts/test-aqua-m0-g3-react-diagnostic-timeout-scope-20261115.ts',
    'scripts/test-aqua-m0-g3-moda-repair-same-source-20261115.ts',
    'scripts/test-aqua-m0-g3-specific-effect-proof-20261115.ts',
    'scripts/test-aqua-m0-g3-direct-effect-no-irrelevant-differentiation-20261115.ts',
    'scripts/test-aqua-m0-g3-next-step-information-gain-20261115.ts',
    'scripts/test-aqua-m0-g3-discriminating-next-check-20261115.ts',
    'scripts/test-aqua-m0-g3-discriminating-next-check-loop-20261115.ts',
    'scripts/test-aqua-m0-g3-reviewed-next-check-quality-20261115.ts',
    'scripts/test-aqua-m0-g3-observation-update-two-branches-20261115.ts',
    'scripts/test-aqua-m0-g3-followup-observation-runner-integration-20261115.ts',
    'scripts/test-aqua-m0-g3-source-conditional-causal-translation-20261115.ts',
    'scripts/test-aqua-m0-g3-negated-stocking-routing-20261115.ts',
    'scripts/test-aqua-m0-g3-sourced-readonly-check-20261115.ts',
    'scripts/test-aqua-m0-dynamic-answer-runner-20261114.ts',
  ]],
  authority: ['node', ['scripts/test-documentation-authority.mjs']],
};
const allowed = new Set(['--list', '--json', '--module', '--smoke', '--detail', '--allowlist']);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--module' || args[i] === '--smoke') { i++; continue; }
  if (!allowed.has(args[i])) throw new Error('Unknown argument: ' + args[i]);
}
if (modIndex >= 0 && (!moduleFilter || moduleFilter.startsWith('--'))) throw new Error('Expected value after --module');
if (smokeIndex >= 0 && (!smokeName || (!suites[smokeName] && smokeName !== 'all'))) {
  throw new Error('Smoke suite must be care/species/compatibility/api/care-evidence/species-evidence/core-contract/rag/rag-legacy/rag-answer/rag-knowledge/rag-g3/authority/all');}
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
const status = git('status', '--porcelain=v1', '--untracked-files=all').split('\n').filter(Boolean);
const candidates = status.filter(x => x.startsWith('?? scripts/')).map(x => x.slice(3)).sort();

function scriptType(name) {
  if (name.startsWith('test-')) return 'test';
  if (/^(audit-|check-)/.test(name)) return 'audit';
  if (/^(generate-|build-)/.test(name)) return 'generator';
  if (/^(verify-|assert-)/.test(name)) return 'verification';
  if (name.startsWith('run-')) return 'runner';
  return 'other';
}
function scriptModule(name) {
  if (/rag|aquarium-qa|aqua-v2|aqua-m0|observation|llm/i.test(name)) return 'rag';
  if (/vision|image|art|picture|crop|triptych|antigravity/i.test(name)) return 'image';
  if (/care|guide|cycling|water|feeding/i.test(name)) return 'care';
  if (/compatib|mixed|predation|hard-block/i.test(name)) return 'compatibility';
  if (/species|catalog|identity|taxonomy|variant|source-family/i.test(name)) return 'species';
  if (/ui|browser|layout|navigation|viewport/i.test(name)) return 'ui';
  if (/admin|seo|staging|content/i.test(name)) return 'admin';
  return 'other';
}
function sourceModule(path) {
  if (path.startsWith('apps/admin-content/')) return 'admin';
  if (path.startsWith('apps/api/')) return 'api';
  if (/^src\/(modules\/assistant|services\/assistant)\//.test(path)) return 'rag';
  if (/^src\/(components\/care|services\/care)\//.test(path) || /src\/(pages\/CareEncyclopedia|data\/care)/.test(path)) return 'care';
  if (/compatib|speciesFit|tankCompatibility/i.test(path)) return 'compatibility';
  if (/^src\/i18n\//.test(path)) return 'i18n';
  if (/fishData|catalog|species|knowledge|Encyclopedia|SpeciesDetail/i.test(path)) return 'species';
  if (/^src\/(pages|components)\//.test(path)) return 'ui';
  if (/styles|\.css$/.test(path)) return 'style';
  return 'shared';
}
function filesUnder(directory) {
  const found = [];
  const stack = [join(root, directory)];
  while (stack.length) {
    const dir = stack.pop();
    if (!existsSync(dir)) continue;
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules','dist','build'].includes(ent.name)) continue;
      const path = join(dir, ent.name);
      if (ent.isDirectory()) stack.push(path);
      else if (ent.isFile()
        && ['.ts','.tsx','.js','.mjs','.cjs','.py','.sh','.json','.yaml','.yml'].includes(extname(path))
        && statSync(path).size <= 800000) found.push(path);
    }
  }
  return found;
}
const commands = [];
for (const file of ['package.json','apps/admin-content/package.json','apps/api/package.json','packages/domain-rules/package.json']) {
  if (!existsSync(join(root, file))) continue;
  const pkg = JSON.parse(readFileSync(join(root, file), 'utf8'));
  for (const [name, command] of Object.entries(pkg.scripts ?? {})) {
    commands.push({ id: file + ':' + name, text: String(command) });
  }
}
const ci = filesUnder('.github/workflows').map(path => ({
  id: relative(root, path).replaceAll('\\','/'),
  text: readFileSync(path, 'utf8'),
}));
// Existing inventory only recognized explicit .ts/.js filename strings.
 // Extensionless TS/JS imports were misreported as having no consumers.
 // Resolve real local import paths; still do NOT treat zero references as
 // evidence of safe deletion (dynamic/CLI/manual users are separate).
const moduleRefs = new Map();
const moduleTargetsByFile = new Map();
const mentions = new Map();
for (const folder of ['scripts','src','apps','server','packages']) {
  for (const path of filesUnder(folder)) {
    const text = readFileSync(path,'utf8');
    const rel = relative(root,path).replaceAll('\\','/');
    const tokens = new Set([...text.matchAll(/[\w.-]+\.(?:ts|tsx|mjs|cjs|js|py|sh|css|html|command)/g)].map(x=>x[0]));
    for (const name of tokens) {
      if (!mentions.has(name)) mentions.set(name,[]);
      mentions.get(name).push(rel);
    }
    const localImports=[...text.matchAll(
      /\b(?:from\s*|import\s*\(?\s*|require\s*\(\s*)['"]([.][^'"]+)['"]/g
    )].map(m=>m[1]);
    for(const request of localImports){
      const base=resolve(dirname(path),request);
      const suffixes=['.ts','.tsx','.mjs','.js','.cjs','.json'];
      const candidates=[base,...suffixes.map(x=>base+x),
        ...suffixes.map(x=>join(base,'index'+x)),
        ...(base.endsWith('.js')?[base.slice(0,-3)+'.ts',base.slice(0,-3)+'.tsx']:[])];
      const target=candidates.find(x=>existsSync(x)&&statSync(x).isFile());
      if(!target)continue;
      const key=relative(root,target).replaceAll('\\','/');
      if(!moduleRefs.has(key))moduleRefs.set(key,new Set());
      moduleRefs.get(key).add(rel);
      if(!moduleTargetsByFile.has(rel))moduleTargetsByFile.set(rel,new Set());
      moduleTargetsByFile.get(rel).add(key);
    }
  }
}
const inventory = candidates.map(path => {
  const name = basename(path);
  const packageEntries = commands.filter(x => x.text.includes(path) || x.text.includes(name)).map(x=>x.id);
  const ciReferences = ci.filter(x => x.text.includes(path) || x.text.includes(name)).map(x=>x.id);
  const sourceRefs = [...new Set([...(mentions.get(name) ?? []),
    ...(moduleRefs.get(path) ?? [])])].filter(x => x !== path);
  return {
    path, type: scriptType(name), module: scriptModule(name),
    packageEntries, ciReferences, sourceRefs,
    hasDetectedStaticConsumer: !!(packageEntries.length || ciReferences.length || sourceRefs.length),
  };
});
function countBy(rows,field) {
  const ans = {};
  for (const x of rows) ans[x[field]] = (ans[x[field]] ?? 0) + 1;
  return ans;
}
const sourceChanges = {};
for (const line of status) {
  const path = line.slice(3);
  if (!path.startsWith('src/') && !path.startsWith('apps/')) continue;
  const key = sourceModule(path);
  const row = sourceChanges[key] ??= { modified:0, untracked:0, deleted:0, paths:[] };
  if (line.startsWith('??')) row.untracked++;
  else if (line.slice(0,2).includes('D')) row.deleted++;
  else row.modified++;
  row.paths.push(path);
}
// Repeatable G3 static source-ownership closure. This is NOT a deletion
// oracle: script CLIs, runtime globs, data assets and historical traces
// may be legitimate consumers without appearing as static imports.
const g3SourceRoots={
  engine:'scripts/aqua-rag-m0-typed-runner.ts',
  localPreview:'scripts/serve-aqua-m0-unified-preview.ts',
  browserQa:'scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts',
};
function sourceClosure(seed){
  const covered=new Set(),pending=[seed];
  for(let i=0;i<pending.length;i++){
    const current=pending[i];
    if(covered.has(current))continue;
    covered.add(current);
    for(const target of moduleTargetsByFile.get(current)??[])
      if(!covered.has(target))pending.push(target);
  }
  return covered;
}
const g3Closures=Object.fromEntries(Object.entries(g3SourceRoots)
  .map(([name,seed])=>[name,sourceClosure(seed)]));
const g3StaticFiles=new Set(Object.values(g3Closures).flatMap(s=>[...s]));
const statusByPath=new Map(status.map(line=>[line.slice(3),line.slice(0,2)]));
const g3ActiveDependencyGraph={
  roots:g3SourceRoots,
  byRoot:Object.fromEntries(Object.entries(g3Closures)
    .map(([name,paths])=>[name,{files:paths.size,
      dirtyPaths:[...paths].filter(p=>statusByPath.has(p)).length}])),
  uniqueFiles:g3StaticFiles.size,
  dirtyPaths:[...g3StaticFiles].filter(p=>statusByPath.has(p)).length,
  untrackedDirtyPaths:[...g3StaticFiles].filter(p=>statusByPath.get(p)==='??').length,
  criticalSources:['scripts/aqua-rag-m0-typed-runner.ts',
    'scripts/aqua-rag-m0-claim-disposition.ts',
    'scripts/aqua-rag-m0-atomic-entailment.ts',
    'scripts/aqua-rag-m0-dynamic-grounded-writer.ts'],
  noStaticReferenceDoesNotMeanUnused:true,
};
const unknown = inventory.filter(x => !x.hasDetectedStaticConsumer);
const report = {
  schemaVersion:1, mode:'read_only_inventory', branch:git('branch','--show-current').trim(),
  head:git('rev-parse','HEAD').trim(), statusPathCount:status.length,
  scripts:{
    untrackedCount:inventory.length,
    byType:countBy(inventory,'type'), byModule:countBy(inventory,'module'),
    packageCommandCount:commands.length,
    packageReferencedCount:inventory.filter(x=>x.packageEntries.length).length,
    ciReferencedCount:inventory.filter(x=>x.ciReferences.length).length,
    sourceReferencedCount:inventory.filter(x=>x.sourceRefs.length).length,
    noStaticConsumerCount:unknown.length,
    noStaticConsumerExamples:unknown.slice(0,30).map(x=>x.path),
    note:'No detected static consumer is NOT proof of disuse; dynamic calls/manual invocations are not covered.',
  },
  sourceChanges,
  selectedModule:moduleFilter,
  g3ActiveDependencyGraph,
  selectedScripts: moduleFilter ? inventory.filter(x=>x.module===moduleFilter).map(x=>x.path) : undefined,  detailedScriptInventory: args.includes('--detail') ? (moduleFilter ? inventory.filter(x=>x.module===moduleFilter) : inventory) : undefined,
  smokeSuites:Object.fromEntries(Object.entries(suites).map(([k,v])=>[k,v[0]+' '+v[1].join(' ')])),
  deletionCandidates:[],
};
// W1 read-only allowlist: reuse this auditor's import graph and Script ownership.
// This is a hold/retention map, never a deletion list or proof of "unused".
const W1_AUTHORITIES = new Set([
  'AGENTS.md','.ai/BOOTSTRAP.md','.ai/WORK_PROTOCOL.md',
  '.ai/ACTIVE_STAGE_CONTRACT.md','docs/PROJECT_FILE_AUTHORITY_INDEX.md',
  'PRODUCT.md','RULES.md','CURRENT_STATE.md','BACKLOG.md','DECISIONS.md',
  'ACCEPTANCE.md','CONSTRAINTS.yaml','FROZEN.yaml','package.json',
  'package-lock.json','docs/archive/manifest.json',
]);
const W1_ROOTS = {
  web:'src/main.tsx',
  api:'apps/api/src/index.ts',
  compatibility:'src/services/compatibility/compatibility.service.ts',
  compatibilityUi:'src/components/CompatibilityRiskCalculator.tsx',
  ragEngine:'scripts/aqua-rag-m0-typed-runner.ts',
  ragPreview:'scripts/serve-aqua-m0-unified-preview.ts',
  ragQA:'scripts/test-aqua-m0-g3-novel-four-domain-react-20261113.ts',
  worktreeAudit:'scripts/audit-workspace-entrypoints.mjs',
};
const W1_ENGINE_TEST_GROUPS = {
  type_contract:['test-aqua-compatibility-three-gap-ownership-20261118.ts'],
  authoritative_service_comparison:['test-compatibility-service-authority.ts'],
  migrated_user_paths_canonical:[
    'test-compatibility-user-conclusion.ts','test-core-flow-state-eval-v1.ts',
  ],
  runtime_boundary_and_cross_module:[
    'test-compatibility-runtime-provenance.ts',
    'test-compatibility-field-authority-persistence.ts',
    'test-cross-system-authority-consistency.ts',
    'test-runtime-compatibility-authority.ts',
    'test-temperature-authority-resolution.ts',
    'test-compatibility-taxon-onboarding.ts',
  ],
  historical_reviewed_field_regression:[
    'test-compatibility-fast-lane-wave2-authority-patch.ts',
    'test-compatibility-fast-lane-wave3-authority-patch.ts',
    'test-compatibility-fast-lane-wave4-authority-patch.ts',
    'test-gold-ram-compatibility-authority.ts',
    'test-next-wave-freshwater-02.ts',
    'test-next-wave-freshwater-03.ts',
    'test-next-wave-freshwater-04.ts',
    'test-platinum-snakehead-remaining-pairs.ts',
    'test-platinum-snakehead-small-fish-pairs.ts',
  ],
  explicit_legacy_engine_unit:['test-tank-compatibility-engine.ts'],
  evidence_coverage_generator:['test-compatibility-knowledge-coverage.ts'],
};
const W1_ENGINE_ACTIONS = {
  type_contract:'KEEP_TYPE_CONTRACT',
  authoritative_service_comparison:'KEEP_CANONICAL_AND_LEGACY_SIDE_BY_SIDE',
  migrated_user_paths_canonical:'KEEP_CANONICAL_USER_PATH_REGRESSION',
  runtime_boundary_and_cross_module:'KEEP_BOUNDARY_CROSSCHECK_REVIEW_ON_CHANGE',
  historical_reviewed_field_regression:'KEEP_FROZEN_REVIEWED_FIELD_HISTORY',
  explicit_legacy_engine_unit:'KEEP_SEPARATE_LEGACY_UNIT_ENTRY',
  evidence_coverage_generator:'KEEP_PROVENANCE_GENERATOR_WRITE_BOUNDARY',
};
if (args.includes('--allowlist')) {
  if (smokeName || modIndex >= 0 || args.includes('--detail')) throw new Error('W1 allowlist must run alone');
  const rootPaths = Object.values(W1_ROOTS);
  if (rootPaths.some(p => !existsSync(join(root,p))))
    throw new Error('W1 missing active root; fail closed');
  const activeClosure = new Set();
  const ownershipRoots = new Map();
  for(const [name, seed] of Object.entries(W1_ROOTS)){
    for(const path of sourceClosure(seed)){
      activeClosure.add(path);
      if(!ownershipRoots.has(path)) ownershipRoots.set(path,[]);
      ownershipRoots.get(path).push(name);
    }
  }
  const reviewGroupByPath = new Map();
  for(const [group,names] of Object.entries(W1_ENGINE_TEST_GROUPS)){
    for(const name of names){
      const path='scripts/'+name;
      if(reviewGroupByPath.has(path))throw new Error('duplicate engine test '+path);
      reviewGroupByPath.set(path,group);
    }
  }
  const engineImportTests = filesUnder('scripts')
    .map(f => relative(root,f).replaceAll('\\','/'))
    .filter(p => /^scripts\/test-[^/]+\.(ts|tsx|js|mjs)$/.test(p)
      && readFileSync(join(root,p),'utf8').includes('src/lib/tankCompatibilityEngine')).sort();
  const unexpectedlyUnclassified = engineImportTests.filter(p => !reviewGroupByPath.has(p));
  const nonexistentReviews = [...reviewGroupByPath.keys()].filter(p => !existsSync(join(root,p)));
  const unexpectedEngineInMigrated = [...reviewGroupByPath.keys()]
    .filter(p => reviewGroupByPath.get(p)==='migrated_user_paths_canonical' && engineImportTests.includes(p));
  const wrongRemaining = [...reviewGroupByPath.keys()]
    .filter(p => reviewGroupByPath.get(p)!=='migrated_user_paths_canonical' && !engineImportTests.includes(p));
  if(unexpectedlyUnclassified.length||nonexistentReviews.length||unexpectedEngineInMigrated.length||wrongRemaining.length)
    throw new Error('W2 engine test import scope drift: '+JSON.stringify({unexpectedlyUnclassified,nonexistentReviews,unexpectedEngineInMigrated,wrongRemaining}));
  const engineTests = [...reviewGroupByPath.keys()].sort().map(path=>{
    const group=reviewGroupByPath.get(path);
    const name=basename(path);
    const npmEntries=commands.filter(x=>x.text.includes(path)||x.text.includes(name)).map(x=>x.id);
    const directEngineImport=engineImportTests.includes(path);
    return {path, group, action:W1_ENGINE_ACTIONS[group], npmEntries,
      directEngineImport, deletionApproved:false,
      reviewNote:!directEngineImport
        ? 'W2 verified migrated user-facing path to canonical compatibility.service; keep product regression test.'
        : group==='evidence_coverage_generator'
        ? 'Runs a report generator; do not execute during read-only audit or discard its evidence.'
        : 'Internal/reviewed regression purpose; direct engine import alone is not a defect.'};
  });
  const byDisposition={};
  const dirtyFiles=status.map(line=>{
    const path=line.slice(3), gitCode=line.slice(0,2);
    const filename=basename(path);
    const npmEntries=commands.filter(x=>x.text.includes(path)||x.text.includes(filename)).map(x=>x.id);
    const sourceReferences=[...(moduleRefs.get(path)??[])].sort();
    const rootRefs=ownershipRoots.get(path)??[];
    const isSource=/^(src|apps|packages|server)\//.test(path);
    const isScript=path.startsWith('scripts/');
    const isEvidence=/^(evals|evaluation|docs)\//.test(path);
    const licenseSensitive=/fishbase-noncommercial|source-samples-|\.parquet$|trophish_dataset/i.test(path);
    let disposition,reason;
    if(W1_AUTHORITIES.has(path)){
      disposition='KEEP_AUTHORITY';reason='canonical project authority or immutable archive registry';
    }else if(licenseSensitive){
      disposition='KEEP_LICENSE_PROVENANCE';reason='source license / provenance must be reviewed before movement or publication';
    }else if(rootRefs.length){
      disposition='KEEP_ACTIVE_DEPENDENCY';reason='reachable from enumerated current runtime or QA root via static imports';
    }else if(isSource){
      disposition='KEEP_RUNTIME_UNRESOLVED';reason='project source or generated runtime data, static closure is incomplete';
    }else if(reviewGroupByPath.has(path)){
      disposition='KEEP_REVIEWED_TEST';reason='one of 21 manually scoped engine-import regressions';
    }else if(isScript&&(npmEntries.length||sourceReferences.length)){
      disposition='KEEP_REFERENCED_SCRIPT';reason='npm/CI or source reference present';
    }else if(path.startsWith('public/')){
      disposition='KEEP_MEDIA_PROVENANCE';reason='UI image asset; dynamic public path and source/artwork evidence may not be statically imported';
    }else if(isEvidence){
      disposition='KEEP_EVIDENCE_UNTIL_AUDIT';reason='evaluation/report/source trace, historical provenance or audit snapshot';
    }else if(path.startsWith('scratch/') && gitCode==='??'){
      disposition='ARCHIVE_REVIEW_ONLY';reason='scratch-only candidate; requires unique-evidence/reproducibility/restoration review, not deletion approval';
    }else if(isScript){
      disposition='HOLD_DYNAMIC_SCRIPT';reason='CLI/scheduled/test may be invoked dynamically even with no detected static consumer';
    }else{
      disposition='HOLD_UNKNOWN';reason='not proven unused; may be config, data, archive or user work';
    }
    byDisposition[disposition]=(byDisposition[disposition]??0)+1;
    return {path, gitCode, disposition, reason, activeRoots:rootRefs,
      packageCommandCount:npmEntries.length, packageCommands:npmEntries.slice(0,6),
      staticConsumerCount:sourceReferences.length, staticConsumers:sourceReferences.slice(0,6),
      reviewGroup:reviewGroupByPath.get(path)??null, safeToDelete:false,
      safeToArchiveNow:false};
  }).sort((a,b)=>a.path.localeCompare(b.path,'en'));
  const allPaths = new Set(dirtyFiles.map(x=>x.path));
  if(allPaths.size!==dirtyFiles.length)
    throw new Error('W1 duplicated Git status paths: cannot issue whitelist');
  const output={
    schemaVersion:1,
    scope:'aqua-w1-worktree-preservation-review',
    authority:'read_only_derived_evidence_not_git_or_product_authority',
    branch:report.branch,head:report.head,gitStatusExpandedCount:status.length,
    summary:{byDisposition,protectedFileCount:dirtyFiles.length,
      activeRootCount:Object.keys(W1_ROOTS).length,
      activeStaticDependencyCount:activeClosure.size,
      g3ActiveStaticDependencyCount:g3StaticFiles.size,
      dirtyG3StaticDependencyCount:status.filter(line=>g3StaticFiles.has(line.slice(3))).length,
      engineImportTestCount:engineImportTests.length,
      reviewedEngineTestCohortCount:engineTests.length,
      migratedCanonicalUserTestCount:engineTests.filter(x=>!x.directEngineImport).length,
      candidateForIndividualArchiveReviewCount:byDisposition.ARCHIVE_REVIEW_ONLY??0,
      approvedArchiveCount:0,approvedDeletionCount:0},
    activeRoots:W1_ROOTS,
    limitations:[
      'Static import closure misses public URL assets, glob imports, dynamic module calls, scheduled/manual CLI entrypoints and remote consumers.',
      'No detected static import is NOT evidence that a file can be archived or deleted.',
      'Git status paths are a point-in-time snapshot; re-run after any edit.',
      'Historical evidence, content license and fish-science authority are separate checks.',
      'ARCHIVE_REVIEW_ONLY is a queue, not permission for archive, move or deletion.',
    ],
    legacyEngineTestReview:engineTests,
    dirtyFiles,
    approvedDeletionPaths:[],approvedArchivePaths:[],
  };
  // Exit only after synchronous full output to prevent truncation / extra CLI text.
  writeSync(1,JSON.stringify(output,null,2)+'\n');
  process.exit(0);
}
if (smokeName) {
  const names = smokeName==='all' ? Object.keys(suites) : [smokeName];
  for (const name of names) {
    const [exe,argv] = suites[name];
    process.stdout.write('\n['+name+'] '+exe+' '+argv.join(' ')+'\n');
    const run = spawnSync(exe,argv,{cwd:root,encoding:'utf8',timeout:120000});
    if (run.stdout) process.stdout.write(run.stdout);
    if (run.stderr) process.stderr.write(run.stderr);
    if (run.error || run.status!==0) throw new Error(name+' smoke failed: '+(run.error?.message || run.status));
  }
  process.stdout.write('Aqua module smoke PASS: '+names.join(', ')+'\n');
} else if (jsonOutput) {
  console.log(JSON.stringify(report,null,2));
} else {
  console.log('Aqua worktree entrypoints (read-only)');
  console.log('Dirty paths '+report.statusPathCount+'; untracked scripts '+inventory.length+'; npm-referenced '+report.scripts.packageReferencedCount+'; no static consumers '+unknown.length);
  console.log('Script module counts: '+JSON.stringify(report.scripts.byModule));
  console.log('Source/app module counts: '+JSON.stringify(Object.fromEntries(Object.entries(sourceChanges).map(([k,v])=>[k,{M:v.modified,U:v.untracked,D:v.deleted}]))));
  console.log('G3 static dependency closure: '+g3ActiveDependencyGraph.uniqueFiles+' files / '+g3ActiveDependencyGraph.dirtyPaths+' dirty paths (not a deletion list)');
  console.log('Use --json, --module <category> or --smoke care|species|compatibility|compatibility-domain|api|rag|rag-g3|authority|all.');
}
