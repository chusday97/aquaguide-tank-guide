import fs from 'node:fs';
import assert from 'node:assert/strict';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';

type QueueName = 'manual_label_disambiguation' | 'trade_name_disambiguation' | 'hybrid_object_hold';

type IdentityReviewItem = {
  speciesId: string;
  name: string;
  scientificName: string;
  lifeType: string;
  boundaryCode: string;
  queue: string;
  gate: string;
  candidateTaxa: string[];
  readyBaseSpeciesIds?: string[];
  reopenRequirement?: string;
  promotionAllowed: boolean;
  writesAuthority: boolean;
  requiresHumanReview: boolean;
  automatedResearchAllowed: boolean;
  soleBoundaryIdentityUnknownPairs?: number;
};

type IdentityReviewQueue = {
  promotionAllowed: boolean;
  writesAuthority: boolean;
  items: IdentityReviewItem[];
};

const inputPath = 'evaluation/product/compatibility-identity-review-queue.v1.json';
const outputPath = 'evaluation/product/identity-review-effective-targets.v1.json';
const humanReviewPath = 'evaluation/product/identity-review-human-pack.v1.md';
const source = JSON.parse(fs.readFileSync(inputPath, 'utf8')) as IdentityReviewQueue;
const historicalSnapshotPath = 'evaluation/product/identity-review-reviewed-supersessions.v1.json';
const historicalSnapshot = JSON.parse(fs.readFileSync(historicalSnapshotPath, 'utf8')) as {
  kind: string;
  originalCohort: { catalogRows: number; effectiveTargets: number };
  rows: Array<{ speciesId: string; name: string; scientificName: string; lifeType: string;
    queue: string; historicalBoundaryCode: string; candidateTaxa: string[];
    reopenRequirement: string | null; soleBoundaryIdentityUnknownPairs: number;
    sourceQueueDisposition: string[]; resolvedIdentity: { scientificName: string; sourceIds: string[] } }>;
};
assert.equal(historicalSnapshot.kind, 'identity_review_reviewed_supersessions');
assert.equal(historicalSnapshot.originalCohort.catalogRows, 28);
assert.equal(historicalSnapshot.originalCohort.effectiveTargets, 26);
const activeQueues = new Set<QueueName>([
  'manual_label_disambiguation',
  'trade_name_disambiguation',
  'hybrid_object_hold',
]);

const sourceActionable = source.items.filter(item => activeQueues.has(item.queue as QueueName));
// The live queue intentionally excludes reviewed identities. The original P0.2
// cohort is preserved by an immutable adjudication snapshot, not by replaying
// an old identity hold into current research.
const supersededByReviewedAuthority = historicalSnapshot.rows;
for (const reviewed of supersededByReviewedAuthority) {
  assert.equal(source.items.some(item => item.speciesId === reviewed.speciesId), false,
    `${reviewed.speciesId}: reviewed identity must not reenter the live queue`);
  assert.equal(Boolean(getCatalogIdentityBoundary(reviewed.speciesId)), false,
    `${reviewed.speciesId}: old identity hold must remain retired`);
  assert.ok(reviewed.resolvedIdentity.sourceIds.length > 0,
    `${reviewed.speciesId}: historical confirmed identity requires provenance`);
  assert.ok(reviewed.sourceQueueDisposition.length > 0,
    `${reviewed.speciesId}: historical source disposition must remain traceable`);
}
const active = sourceActionable.filter(item => Boolean(getCatalogIdentityBoundary(item.speciesId)));
assert.equal(sourceActionable.length + supersededByReviewedAuthority.length, historicalSnapshot.originalCohort.catalogRows,
  'live unresolved rows plus immutable reviewed supersessions must reconstruct the original P0.2 cohort');
const normalize = (value: string | undefined) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const sortedNormalized = (values: string[] | undefined) => [...(values ?? [])].map(normalize).sort();

const exactTargetSignature = (item: IdentityReviewItem) => JSON.stringify({
  queue: item.queue,
  boundaryCode: item.boundaryCode,
  lifeType: item.lifeType,
  scientificName: normalize(item.scientificName),
  candidateTaxa: sortedNormalized(item.candidateTaxa),
  reopenRequirement: normalize(item.reopenRequirement),
  requiresHumanReview: item.requiresHumanReview,
  automatedResearchAllowed: item.automatedResearchAllowed,
});

const targetGroups = new Map<string, IdentityReviewItem[]>();
for (const item of active) {
  const signature = exactTargetSignature(item);
  const group = targetGroups.get(signature) ?? [];
  group.push(item);
  targetGroups.set(signature, group);
}

const effectiveTargets = [...targetGroups.values()].map((group, index) => ({
  targetId: `identity-target-${String(index + 1).padStart(2, '0')}`,
  speciesIds: group.map(item => item.speciesId),
  names: group.map(item => item.name),
  scientificName: group[0].scientificName,
  lifeType: group[0].lifeType,
  queue: group[0].queue,
  boundaryCode: group[0].boundaryCode,
  candidateTaxa: group[0].candidateTaxa,
  reopenRequirement: group[0].reopenRequirement ?? null,
  requiresHumanReview: group[0].requiresHumanReview,
  automatedResearchAllowed: group[0].automatedResearchAllowed,
  promotionAllowed: group.every(item => item.promotionAllowed),
  writesAuthority: group.every(item => item.writesAuthority),
  sharedEvidenceTarget: group.length > 1,
  rowCount: group.length,
  soleBoundaryIdentityUnknownPairs: group.reduce((sum, item) => sum + (item.soleBoundaryIdentityUnknownPairs ?? 0), 0),
  recommendation: group.length > 1
    ? 'Review the identical unresolved identity evidence target once, then apply the same adjudication outcome to each catalog object only after confirming the object labels/candidates still match. This does not authorize parent-species or variant authority inheritance.'
    : 'Review this catalog-object identity target independently inside its root-cause cohort. Do not promote without the required human/object-level evidence.',
}));

const rootCauseMap = new Map<string, IdentityReviewItem[]>();
for (const item of active) {
  const list = rootCauseMap.get(item.boundaryCode) ?? [];
  list.push(item);
  rootCauseMap.set(item.boundaryCode, list);
}

const rootCauseCohorts = [...rootCauseMap.entries()]
  .map(([boundaryCode, items]) => ({
    boundaryCode,
    rowCount: items.length,
    speciesIds: items.map(item => item.speciesId),
    queues: [...new Set(items.map(item => item.queue))],
    effectiveTargetCount: new Set(items.map(exactTargetSignature)).size,
    requiresHumanReview: items.every(item => item.requiresHumanReview),
    automatedResearchAllowed: items.some(item => item.automatedResearchAllowed),
    recommendation: 'Batch the human review by this root-cause class, but keep object-level evidence/provenance separate unless exact target signatures match. Do not reopen automated research or promotion without new qualifying provenance.',
  }))
  .sort((a, b) => b.rowCount - a.rowCount || a.boundaryCode.localeCompare(b.boundaryCode));

const sharedGroups = effectiveTargets.filter(target => target.sharedEvidenceTarget);

const result = {
  version: 1,
  kind: 'identity_review_effective_targets',
  generatedAt: new Date().toISOString(),
  generatedFrom: inputPath,
  immutableReviewedSupersessionSource: historicalSnapshotPath,
  policy: {
    unitOfWork: 'effective_unresolved_identity_target',
    workflowBatchingAllowed: true,
    crossSpeciesFactProjectionAllowed: false,
    automaticPromotionAllowed: false,
    humanReviewRequired: true,
    exactSignatureShareRequirements: [
      'same queue',
      'same boundary code',
      'same life type',
      'same normalized scientific label',
      'same candidate taxa',
      'same reopen requirement',
      'same human/automation gate',
    ],
  },
  summary: {
    actionableRows: active.length,
    effectiveReviewTargets: effectiveTargets.length,
    avoidableDuplicateReviewSlots: active.length - effectiveTargets.length,
    sharedEvidenceTargetGroups: sharedGroups.length,
    rootCauseCohorts: rootCauseCohorts.length,
    sourcePromotionAllowed: source.promotionAllowed,
    sourceWritesAuthority: source.writesAuthority,
    historicalActionableRows: sourceActionable.length + supersededByReviewedAuthority.length,
    supersededByReviewedAuthorityRows: supersededByReviewedAuthority.length,
  },
  supersededByReviewedAuthority: supersededByReviewedAuthority.map(item => ({
    speciesId: item.speciesId,
    name: item.name,
    scientificName: item.scientificName,
    lifeType: item.lifeType,
    queue: item.queue,
    historicalBoundaryCode: item.historicalBoundaryCode,
    candidateTaxa: item.candidateTaxa,
    reopenRequirement: item.reopenRequirement ?? null,
    soleBoundaryIdentityUnknownPairs: item.soleBoundaryIdentityUnknownPairs ?? 0,
    sourceQueueDisposition: item.sourceQueueDisposition,
  })),
  sharedEvidenceTargetGroups: sharedGroups.map(target => ({
    speciesIds: target.speciesIds,
    names: target.names,
    scientificName: target.scientificName,
    boundaryCode: target.boundaryCode,
    candidateTaxa: target.candidateTaxa,
  })),
  rootCauseCohorts,
  effectiveTargets,
};

const escapeCell = (value: unknown) => String(value ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const sortedHumanTargets = [...effectiveTargets].sort((a, b) =>
  b.soleBoundaryIdentityUnknownPairs - a.soleBoundaryIdentityUnknownPairs
  || a.boundaryCode.localeCompare(b.boundaryCode)
  || a.targetId.localeCompare(b.targetId),
);
const humanReviewLines = [
  '# Identity Review Human Pack',
  '',
  `Generated from \`${outputPath}\`. This is a **human-review packet only**; it does not authorize automated research, promotion, or authority writes.`,
  '',
  '## Gate summary',
  '',
  `- Catalog rows: **${result.summary.actionableRows}**`,
  `- Historical actionable rows before reviewed supersession: **${result.summary.historicalActionableRows}**`,
  `- Rows removed from the current queue by later reviewed authority: **${result.summary.supersededByReviewedAuthorityRows}**`,
  `- Effective human review targets: **${result.summary.effectiveReviewTargets}**`,
  `- Duplicate review slots removed: **${result.summary.avoidableDuplicateReviewSlots}**`,
  `- Shared evidence-target groups: **${result.summary.sharedEvidenceTargetGroups}**`,
  `- Root-cause cohorts: **${result.summary.rootCauseCohorts}**`,
  '- Automated research: **forbidden**',
  '- Automatic promotion: **forbidden**',
  '- Authority writes: **forbidden**',
  '',
  '## Human adjudication rule',
  '',
  'For each target, the reviewer may only: (1) confirm one exact catalog-object identity with qualifying object/lineage provenance, (2) explicitly correct the catalog identity, or (3) keep the target fail-closed. Candidate taxa are hypotheses, not promotion authority.',
  '',
  'Two catalog rows may share one evidence review only when the exact-signature requirements in the JSON artifact still match. Shared review never authorizes cross-object husbandry or Compatibility fact projection.',
  '',
  '## Review targets',
  '',
  '| Priority | Target | Catalog object(s) | Boundary | Current label | Candidate taxa | Reopen requirement | Pair impact | Shared |',
  '| ---: | --- | --- | --- | --- | --- | --- | ---: | --- |',
  ...sortedHumanTargets.map((target, index) => [
    index + 1,
    target.targetId,
    target.speciesIds.map((id, i) => `${id} ${target.names[i] ?? ''}`.trim()).join('; '),
    target.boundaryCode,
    target.scientificName,
    target.candidateTaxa.join('; '),
    target.reopenRequirement ?? 'New qualifying object-level provenance or an explicit catalog identity correction.',
    target.soleBoundaryIdentityUnknownPairs,
    target.sharedEvidenceTarget ? 'yes' : 'no',
  ].map(escapeCell).join(' | ').replace(/^/, '| ').replace(/$/, ' |')),
  '',
  '## Root-cause cohorts',
  '',
  ...rootCauseCohorts.flatMap(cohort => [
    `### ${cohort.boundaryCode}`,
    '',
    `- Rows: **${cohort.rowCount}**; effective targets: **${cohort.effectiveTargetCount}**.`,
    `- Queues: ${cohort.queues.join(', ')}.`,
    `- Review mode: ${cohort.recommendation}`,
    '',
  ]),
  '## Stop condition',
  '',
  'If no new qualifying object-level provenance is available, stop. Keep the identity boundary fail-closed; do not compensate by repeated web research, parent-species projection, inferred trade-name mapping, or manual pair-rule authoring.',
  '',
];

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
fs.writeFileSync(humanReviewPath, humanReviewLines.join('\n'));
console.log(JSON.stringify({
  outputPath,
  humanReviewPath,
  actionableRows: result.summary.actionableRows,
  historicalActionableRows: result.summary.historicalActionableRows,
  supersededByReviewedAuthorityRows: result.summary.supersededByReviewedAuthorityRows,
  effectiveReviewTargets: result.summary.effectiveReviewTargets,
  avoidableDuplicateReviewSlots: result.summary.avoidableDuplicateReviewSlots,
  sharedEvidenceTargetGroups: result.summary.sharedEvidenceTargetGroups,
  rootCauseCohorts: rootCauseCohorts.map(item => ({
    boundaryCode: item.boundaryCode,
    rowCount: item.rowCount,
    effectiveTargetCount: item.effectiveTargetCount,
  })),
}, null, 2));
