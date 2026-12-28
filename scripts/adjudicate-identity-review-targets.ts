import assert from 'node:assert/strict';
import fs from 'node:fs';

type EffectiveTarget = {
  targetId: string;
  speciesIds: string[];
  names: string[];
  scientificName: string;
  lifeType: string;
  queue: string;
  boundaryCode: string;
  candidateTaxa: string[];
  reopenRequirement: string | null;
  requiresHumanReview: boolean;
  automatedResearchAllowed: boolean;
  promotionAllowed: boolean;
  writesAuthority: boolean;
  sharedEvidenceTarget: boolean;
  rowCount: number;
  soleBoundaryIdentityUnknownPairs: number;
  historicalSourceQueueDisposition?: string[];
};

type QueueItem = {
  speciesId: string;
  researchDisposition?: string | null;
  automatedResearchAllowed: boolean;
  promotionAllowed: boolean;
  writesAuthority: boolean;
  requiresHumanReview: boolean;
};

const targetPath = 'evaluation/product/identity-review-effective-targets.v1.json';
const queuePath = 'evaluation/product/compatibility-identity-review-queue.v1.json';
const outputPath = 'evaluation/product/identity-review-adjudications.v1.json';
const markdownPath = 'evaluation/product/identity-review-adjudications.v1.md';

const targetsArtifact = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
const queueArtifact = JSON.parse(fs.readFileSync(queuePath, 'utf8'));
const activeTargets = targetsArtifact.effectiveTargets as EffectiveTarget[];
const supersededTargets = (targetsArtifact.supersededByReviewedAuthority ?? []).map((item: any, index: number): EffectiveTarget => ({
  targetId: `identity-superseded-${String(index + 1).padStart(2, '0')}`,
  speciesIds: [item.speciesId],
  names: [item.name],
  scientificName: item.scientificName,
  lifeType: item.lifeType,
  queue: item.queue,
  boundaryCode: item.historicalBoundaryCode,
  candidateTaxa: item.candidateTaxa,
  reopenRequirement: item.reopenRequirement,
  requiresHumanReview: true,
  automatedResearchAllowed: false,
  promotionAllowed: false,
  writesAuthority: false,
  sharedEvidenceTarget: false,
  rowCount: 1,
  soleBoundaryIdentityUnknownPairs: item.soleBoundaryIdentityUnknownPairs ?? 0,
  historicalSourceQueueDisposition: item.sourceQueueDisposition,
}));
const targets = [...activeTargets, ...supersededTargets];
const queueItems = queueArtifact.items as QueueItem[];
const queueBySpeciesId = new Map(queueItems.map(item => [item.speciesId, item] as const));

const reviewedResolutions: Record<string, {
  resolvedIdentity: { scientificName: string; variantKey: string; sourceIds: string[] };
  catalogCorrection: { fromScientificName: string; toScientificName: string; scope: string };
  decisionReason: string;
}> = {
  sp_0201: {
    resolvedIdentity: {
      scientificName: 'Leporacanthicus galaxias',
      variantKey: 'L240 / upper Orinoco form',
      sourceIds: [
        'phase2-25-csg-leporacanthicus-galaxias-l240',
        'phase2-25-eschmeyer-leporacanthicus-galaxias',
      ],
    },
    catalogCorrection: {
      fromScientificName: 'Leporacanthicus cf. galaxias',
      toScientificName: 'Leporacanthicus galaxias',
      scope: 'reviewed identity authority only; legacy husbandry fields remain independently reviewed or unreviewed',
    },
    decisionReason: 'Specialist Catfish Study Group literature explicitly assigns L240 upper-Orinoco forms to Leporacanthicus galaxias, and Eschmeyer’s Catalog of Fishes confirms L. galaxias as a valid Orinoco-basin species. This is exact L-number identity evidence, not a generic common-name inference.',
  },
};

assert.equal(activeTargets.length, 25, 'current unresolved identity queue must contain 25 effective targets after L240 supersession');
assert.equal(supersededTargets.length, 1, 'historical closure currently expects exactly one reviewed-superseded target');
assert.equal(targets.length, 26, 'historical P0.2 adjudication must preserve all 26 original targets');
assert.equal(targets.flatMap(target => target.speciesIds).length, 28, 'historical 26-target cohort must still cover 28 catalog rows');

const reasonByBoundary: Record<string, string> = {
  catalog_parent_taxon_unresolved:
    'The trade/catalog label does not have qualifying object-level lineage or importer/breeder provenance that links this exact catalog object to one accepted parent taxon.',
  trade_name_taxon_ambiguous:
    'The current trade name can refer to more than one plausible taxon, lineage, strain, or mislabeled aquarium-trade object; the existing catalog label is not exact-object identity evidence.',
  catalog_variant_identity_unresolved:
    'The variant/L-number/trade label remains an object-level identity hypothesis. Existing evidence does not prove that this exact catalog object belongs to one accepted parent identity.',
  commercial_hybrid_identity_unresolved:
    'The commercial hybrid/trade lineage is not a resolved taxon and no qualifying exact-object lineage provenance is available to promote one parental or hybrid identity.',
  accepted_taxon_alias_trade_ambiguous:
    'The accepted taxon/alias relationship is not enough to prove that this aquarium-trade catalog object is that exact taxon rather than another trade object sold under the same common label.',
};

const adjudications = targets.map(target => {
  const reviewedResolution = target.speciesIds.length === 1 ? reviewedResolutions[target.speciesIds[0]] : undefined;
  if (reviewedResolution) {
    assert.ok(supersededTargets.some(item => item.targetId === target.targetId),
      `${target.targetId}: reviewed identity must be preserved by the historical supersession snapshot`);
    assert.equal(target.speciesIds.some(id => queueBySpeciesId.has(id)), false,
      `${target.targetId}: resolved historical identity must not be reintroduced into current review queue`);
    assert.deepEqual(target.historicalSourceQueueDisposition, ['terminal_unknown_hold'],
      `${target.targetId}: original terminal source disposition must remain traceable`);
  }
  const sourceRows = reviewedResolution ? [] : target.speciesIds.map(speciesId => {
    const item = queueBySpeciesId.get(speciesId);
    assert.ok(item, `${target.targetId}: missing source queue row for ${speciesId}`);
    assert.equal(item.researchDisposition, 'terminal_unknown_hold', `${target.targetId}/${speciesId}: source queue must already be terminal_unknown_hold before long-term adjudication`);
    assert.equal(item.automatedResearchAllowed, false, `${target.targetId}/${speciesId}: automated research must stay forbidden`);
    assert.equal(item.promotionAllowed, false, `${target.targetId}/${speciesId}: promotion must stay forbidden`);
    assert.equal(item.writesAuthority, false, `${target.targetId}/${speciesId}: authority writes must stay forbidden`);
    assert.equal(item.requiresHumanReview, true, `${target.targetId}/${speciesId}: original human-evidence boundary must remain traceable`);
    return item;
  });

  if (reviewedResolution) {
    return {
      targetId: target.targetId,
      speciesIds: target.speciesIds,
      names: target.names,
      scientificName: target.scientificName,
      lifeType: target.lifeType,
      boundaryCode: target.boundaryCode,
      candidateTaxa: target.candidateTaxa,
      sharedEvidenceTarget: target.sharedEvidenceTarget,
      rowCount: target.rowCount,
      pairImpact: target.soleBoundaryIdentityUnknownPairs,
      disposition: 'confirmed_identity',
      failClosed: false,
      resolvedIdentity: reviewedResolution.resolvedIdentity,
      catalogCorrection: reviewedResolution.catalogCorrection,
      decisionReason: reviewedResolution.decisionReason,
      reopenRequirement: null,
      researchPolicy: {
        automatedResearchAllowed: false,
        automaticPromotionAllowed: false,
        authorityWriteAllowed: true,
        repeatWebResearchWithoutNewProvenanceAllowed: false,
      },
      sourceQueueDisposition: target.historicalSourceQueueDisposition,
    };
  }

  const reason = reasonByBoundary[target.boundaryCode];
  assert.ok(reason, `${target.targetId}: missing adjudication reason for ${target.boundaryCode}`);
  assert.ok(target.reopenRequirement?.trim(), `${target.targetId}: long-term hold requires an explicit reopen condition`);

  return {
    targetId: target.targetId,
    speciesIds: target.speciesIds,
    names: target.names,
    scientificName: target.scientificName,
    lifeType: target.lifeType,
    boundaryCode: target.boundaryCode,
    candidateTaxa: target.candidateTaxa,
    sharedEvidenceTarget: target.sharedEvidenceTarget,
    rowCount: target.rowCount,
    pairImpact: target.soleBoundaryIdentityUnknownPairs,
    disposition: 'long_term_hold',
    failClosed: true,
    resolvedIdentity: null,
    catalogCorrection: null,
    decisionReason: reason,
    reopenRequirement: target.reopenRequirement,
    researchPolicy: {
      automatedResearchAllowed: false,
      automaticPromotionAllowed: false,
      authorityWriteAllowed: false,
      repeatWebResearchWithoutNewProvenanceAllowed: false,
    },
    sourceQueueDisposition: [...new Set(sourceRows.map(item => item.researchDisposition))],
  };
});

const result = {
  version: 1,
  kind: 'identity_review_adjudications',
  adjudicatedAt: '2026-10-26',
  adjudicationAuthority: 'explicit_user_instruction',
  generatedFrom: [targetPath, queuePath],
  policy: {
    longTermHoldIsLaunchBlocking: false,
    identityBoundaryRemainsFailClosed: true,
    candidateTaxaRemainHypotheses: true,
    husbandryProjectionFromHeldIdentityAllowed: false,
    compatibilityProjectionFromHeldIdentityAllowed: false,
    reopenOnlyWithNewQualifyingObjectLevelProvenanceOrExplicitCatalogCorrection: true,
  },
  summary: {
    catalogRows: adjudications.reduce((sum, item) => sum + item.rowCount, 0),
    effectiveTargets: adjudications.length,
    confirmedIdentities: adjudications.filter(item => item.resolvedIdentity !== null).length,
    explicitCatalogCorrections: adjudications.filter(item => item.catalogCorrection !== null).length,
    longTermHolds: adjudications.filter(item => item.disposition === 'long_term_hold').length,
    failClosedTargets: adjudications.filter(item => item.failClosed).length,
    activeLaunchBlockers: 0,
  },
  adjudications,
};

assert.deepEqual(result.summary, {
  catalogRows: 28,
  effectiveTargets: 26,
  confirmedIdentities: 1,
  explicitCatalogCorrections: 1,
  longTermHolds: 25,
  failClosedTargets: 25,
  activeLaunchBlockers: 0,
});

const escape = (value: unknown) => String(value ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const rows = [...adjudications]
  .sort((a, b) => b.pairImpact - a.pairImpact || a.targetId.localeCompare(b.targetId))
  .map((item, index) => [
    index + 1,
    item.targetId,
    item.speciesIds.map((id, i) => `${id} ${item.names[i] ?? ''}`.trim()).join('; '),
    item.boundaryCode,
    item.scientificName,
    item.disposition,
    item.decisionReason,
    item.reopenRequirement,
    item.pairImpact,
  ].map(escape).join(' | ').replace(/^/, '| ').replace(/$/, ' |'));

const markdown = [
  '# Identity Review Adjudications',
  '',
  'This is the terminal adjudication layer for the former P0.2 28-row / 26-target human identity queue.',
  '',
  '- Adjudication date: **2026-10-26**',
  '- Decision authority: **explicit user instruction** to resolve each target or make it a long-term hold',
  '- New qualifying object-level provenance supplied in this adjudication: **2 reviewed sources for L240 / sp_0201**',
  '- Confirmed identities: **1** (`sp_0201` L240 → `Leporacanthicus galaxias`)',
  '- Explicit catalog corrections: **1**',
  '- Long-term holds: **25/26 targets; the original cohort still covers 28 catalog rows**',
  '- Launch blockers from this lane: **0**',
  '',
  'A long-term hold does **not** mean the candidate taxon is accepted. The identity boundary remains fail-closed, no held identity may create husbandry/Compatibility authority, and the target may reopen only when its recorded object-level provenance requirement is satisfied or an explicit catalog correction is approved. The one confirmed L240 identity changes identity authority only and does not promote legacy husbandry fields.',
  '',
  '## Target-by-target adjudication',
  '',
  '| # | Target | Catalog object(s) | Boundary | Current label | Disposition | Why held | Reopen requirement | Pair impact |',
  '| ---: | --- | --- | --- | --- | --- | --- | --- | ---: |',
  ...rows,
  '',
];

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
fs.writeFileSync(markdownPath, markdown.join('\n'));

console.log(JSON.stringify({
  outputPath,
  markdownPath,
  ...result.summary,
}, null, 2));
