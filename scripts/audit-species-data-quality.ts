import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getApprovedCatalogFieldReviews, type CatalogFieldReview } from '../src/data/catalogFieldReviews';
import { getKnowledgeEvidenceCeilings } from '../src/data/knowledgeEvidenceCeilings';
import { getCompatibilityDomainBoundary } from '../src/data/compatibilityDomainBoundaries';
import { getHardscapeProvenance } from '../src/data/hardscapeProvenance';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';
import { resolveKnowledgeSources } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority } from '../src/modules/knowledge/phase2AuthorityRegistry';

type QualityStatus = 'VERIFIED' | 'PARTIAL' | 'TEMPLATE_DERIVED' | 'CONFLICT' | 'AMBIGUOUS' | 'MISSING';
type EffectiveFieldStatus = QualityStatus | 'NOT_APPLICABLE';
type AuditedField = 'identity' | 'water' | 'temperature' | 'ph' | 'evidence';
type EffectiveAuthorityKind =
  | 'reviewed_exact_field'
  | 'reviewed_species_knowledge'
  | 'reviewed_canonical_identity'
  | 'active_identity_boundary'
  | 'reviewed_public_provenance'
  | 'legacy_raw_fallback'
  | 'not_applicable'
  | 'missing';

type EffectiveFieldResult = {
  status: EffectiveFieldStatus;
  authority: EffectiveAuthorityKind;
  sourceIds: string[];
};

const checkMode = process.argv.includes('--check');

const binomialOf = (scientificName: string) => {
  const match = scientificName.trim().match(/^([A-Z][A-Za-z-]+)\s+([a-z][A-Za-z-]+)/);
  return match ? `${match[1]} ${match[2]}` : null;
};

const sourceDomainOf = (url?: string) => {
  if (!url) return 'missing';
  try { return new URL(url).hostname; } catch { return 'invalid'; }
};

const isPlaceholderScientificName = (scientificName: string) => (
  /\b(?:sp\.|spp\.|var\.)\s*$/i.test(scientificName.trim())
);

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

const groupsBy = (key: 'name' | 'scientificName') => {
  const groups = new Map<string, string[]>();
  for (const species of fishData) {
    const value = species[key].trim();
    const ids = groups.get(value) || [];
    ids.push(species.id);
    groups.set(value, ids);
  }
  return [...groups].filter(([, ids]) => ids.length > 1);
};

/**
 * Historical/raw catalog quality only.
 *
 * This intentionally preserves the old audit semantics so legacy cleanup debt
 * remains observable. It must not be treated as current product authority.
 */
const rawStatusOf = (species: typeof fishData[number]): QualityStatus => {
  const scientificName = species.scientificName.trim();
  const profile = species.feedingProfile;
  if (!scientificName || /^(?:unknown|待定|未定)$/i.test(scientificName)) return 'MISSING';
  if (isPlaceholderScientificName(scientificName)) return 'AMBIGUOUS';
  if (species.housingReason?.includes('斗鱼') && !/斗鱼|Betta/i.test(`${species.name} ${species.scientificName}`)) return 'CONFLICT';
  if (profile?.sourceUrl?.includes('google.com/search') || profile?.sourceName?.toLowerCase().includes('template')) return 'TEMPLATE_DERIVED';
  if (!species.waterType || profile?.needsReview || !profile?.sourceUrl) return 'PARTIAL';
  return 'VERIFIED';
};

const rawFieldStatusOf = (species: typeof fishData[number], field: AuditedField): QualityStatus => {
  if (field === 'identity') {
    if (!species.scientificName.trim() || /^(?:unknown|待定|未定)$/i.test(species.scientificName.trim())) return 'MISSING';
    if (isPlaceholderScientificName(species.scientificName)) return 'AMBIGUOUS';
    return 'VERIFIED';
  }
  if (field === 'water') return species.waterType ? 'VERIFIED' : 'MISSING';
  if (field === 'temperature') return species.waterTemperature?.trim() ? 'PARTIAL' : 'MISSING';
  if (field === 'ph') return species.phLevel?.trim() ? 'PARTIAL' : 'MISSING';
  const source = species.feedingProfile;
  if (!source?.sourceUrl) return 'MISSING';
  if (source.sourceUrl.includes('google.com/search') || source.sourceName?.toLowerCase().includes('template')) return 'TEMPLATE_DERIVED';
  return source.needsReview ? 'PARTIAL' : 'VERIFIED';
};

const approvedReviewFor = (
  reviews: CatalogFieldReview[],
  field: CatalogFieldReview['field'],
) => reviews.find(review => review.field === field);

const reviewedKnowledgeSourceIds = (
  knowledge: ReturnType<typeof getReviewedSpeciesKnowledgeForFish>,
) => unique([
  ...(knowledge?.sexIdentification?.evidence?.sourceIds ?? []),
  ...(knowledge?.reproduction?.evidence?.sourceIds ?? []),
  ...(knowledge?.environment?.evidence?.sourceIds ?? []),
  ...(knowledge?.socialBehavior?.evidence?.sourceIds ?? []),
  ...(knowledge?.spaceAndGrowth?.evidence?.sourceIds ?? []),
]);

const effectivePageEvidenceSourceIds = (species: typeof fishData[number]) => {
  const feeding = resolveSpeciesFeedingPresentation(species);
  const knowledge = getReviewedSpeciesKnowledgeForFish(species);
  const identityBoundary = getCatalogIdentityBoundary(species.id);
  const phase2 = getPhase2Authority(species.id);
  const phase2ReviewedUnknownSourceIds = phase2
    ? Object.values(phase2).flatMap(field => field?.status === 'reviewed_unknown' ? field.citationIds : [])
    : [];

  return unique([
    ...(feeding?.sourceIds ?? []),
    ...reviewedKnowledgeSourceIds(knowledge),
    ...(identityBoundary?.sourceIds ?? []),
    ...getKnowledgeEvidenceCeilings(species.id).flatMap(item => item.sourceIds),
    ...(getCompatibilityDomainBoundary(species.id)?.sourceIds ?? []),
    ...phase2ReviewedUnknownSourceIds,
    ...(getHardscapeProvenance(species.id)?.sourceIds ?? []),
  ]);
};

const effectiveIdentityOf = (
  species: typeof fishData[number],
  reviews: CatalogFieldReview[],
): EffectiveFieldResult => {
  const boundary = getCatalogIdentityBoundary(species.id);
  if (boundary) {
    return {
      status: 'AMBIGUOUS',
      authority: 'active_identity_boundary',
      sourceIds: unique(boundary.sourceIds ?? []),
    };
  }

  const canonical = getCatalogCanonicalIdentity(species.id);
  if (canonical) {
    return {
      status: 'VERIFIED',
      authority: 'reviewed_canonical_identity',
      sourceIds: unique(canonical.identityEvidenceSourceIds),
    };
  }

  const identityReview = approvedReviewFor(reviews, 'identity');
  if (identityReview) {
    return {
      status: 'VERIFIED',
      authority: 'reviewed_exact_field',
      sourceIds: unique(identityReview.citationIds),
    };
  }

  const scientificName = species.scientificName.trim();
  if (!scientificName || /^(?:unknown|待定|未定)$/i.test(scientificName)) {
    return { status: 'MISSING', authority: 'missing', sourceIds: [] };
  }
  if (isPlaceholderScientificName(scientificName)) {
    return { status: 'AMBIGUOUS', authority: 'legacy_raw_fallback', sourceIds: [] };
  }
  return { status: 'PARTIAL', authority: 'legacy_raw_fallback', sourceIds: [] };
};

const effectiveEnvironmentOf = (
  species: typeof fishData[number],
  reviews: CatalogFieldReview[],
  field: 'water' | 'temperature' | 'ph',
): EffectiveFieldResult => {
  const lifeType = getLifeType(species);
  if (lifeType === 'hardscape') {
    return { status: 'NOT_APPLICABLE', authority: 'not_applicable', sourceIds: [] };
  }

  const directReview = approvedReviewFor(reviews, field);
  if (directReview) {
    return {
      status: 'VERIFIED',
      authority: 'reviewed_exact_field',
      sourceIds: unique(directReview.citationIds),
    };
  }

  const environment = getReviewedSpeciesKnowledgeForFish(species)?.environment;
  const hasReviewedEvidence = environment?.evidence?.reviewStatus === 'reviewed'
    && environment.evidence.confidence !== 'unknown';
  const hasReviewedValue = field === 'water'
    ? Boolean(environment?.waterType && environment.waterType !== 'unknown') || Boolean(environment?.waterTypes?.length)
    : field === 'temperature'
      ? Boolean(environment?.temperatureRangeC)
      : Boolean(environment?.phRange);

  if (hasReviewedEvidence && hasReviewedValue) {
    return {
      status: 'VERIFIED',
      authority: 'reviewed_species_knowledge',
      sourceIds: unique(environment?.evidence?.sourceIds ?? []),
    };
  }

  const rawPresent = field === 'water'
    ? Boolean(species.waterType)
    : field === 'temperature'
      ? Boolean(species.waterTemperature?.trim())
      : Boolean(species.phLevel?.trim());

  return rawPresent
    ? { status: 'PARTIAL', authority: 'legacy_raw_fallback', sourceIds: [] }
    : { status: 'MISSING', authority: 'missing', sourceIds: [] };
};

const effectiveEvidenceOf = (species: typeof fishData[number]): EffectiveFieldResult => {
  const candidateSourceIds = effectivePageEvidenceSourceIds(species);
  const resolved = resolveKnowledgeSources(candidateSourceIds);
  const resolvedSourceIds = unique(resolved.map(source => source.id));
  return resolved.length > 0
    ? { status: 'VERIFIED', authority: 'reviewed_public_provenance', sourceIds: resolvedSourceIds }
    : { status: 'MISSING', authority: 'missing', sourceIds: [] };
};

const statusCountsOf = <T extends string>(values: T[]) => Object.fromEntries(
  [...new Set(values)].sort().map(value => [value, values.filter(item => item === value).length]),
);

assert.equal(fishData.length, 486, 'catalog audit expects all 486 catalog rows');
assert.equal(new Set(fishData.map(species => species.id)).size, fishData.length, 'catalog IDs must be unique');

const records = fishData.map(species => {
  const reviews = getApprovedCatalogFieldReviews(species.id);
  const rawFields = Object.fromEntries(
    (['identity', 'water', 'temperature', 'ph', 'evidence'] as const)
      .map(field => [field, rawFieldStatusOf(species, field)]),
  ) as Record<AuditedField, QualityStatus>;

  const effectiveFields = {
    identity: effectiveIdentityOf(species, reviews),
    water: effectiveEnvironmentOf(species, reviews, 'water'),
    temperature: effectiveEnvironmentOf(species, reviews, 'temperature'),
    ph: effectiveEnvironmentOf(species, reviews, 'ph'),
    evidence: effectiveEvidenceOf(species),
  };

  const effectiveSources = resolveKnowledgeSources(effectiveFields.evidence.sourceIds);
  const effectiveSourceDomains = unique(effectiveSources.map(source => sourceDomainOf(source.url)));
  const rawSourceDomain = sourceDomainOf(species.feedingProfile?.sourceUrl);

  return {
    speciesId: species.id,
    name: species.name,
    scientificName: species.scientificName,
    lifeType: getLifeType(species),
    raw: {
      overallStatus: rawStatusOf(species),
      fields: rawFields,
      sourceDomain: rawSourceDomain,
    },
    effective: {
      fields: effectiveFields,
      activeIdentityBoundary: Boolean(getCatalogIdentityBoundary(species.id)),
      canonicalIdentity: getCatalogCanonicalIdentity(species.id) ?? null,
      approvedCatalogReviewFields: reviews.map(review => review.field),
      publicProvenanceSourceCount: effectiveSources.length,
      publicProvenanceDomains: effectiveSourceDomains,
    },
    reconciliation: {
      rawPlaceholderResolvedByReviewedIdentity: (
        isPlaceholderScientificName(species.scientificName)
        && effectiveFields.identity.status === 'VERIFIED'
      ),
      rawIdentityLookedVerifiedButEffectiveBoundary: (
        rawFields.identity === 'VERIFIED'
        && effectiveFields.identity.authority === 'active_identity_boundary'
      ),
      rawGoogleSearchMetadataIgnoredByEffectiveAuthority: (
        rawSourceDomain === 'www.google.com'
        && !effectiveSourceDomains.includes('www.google.com')
        && !effectiveSourceDomains.includes('google.com')
      ),
      rawMissingWaterButReviewedAuthorityExists: (
        !species.waterType
        && effectiveFields.water.status === 'VERIFIED'
      ),
    },
  };
});

const rawStatusCounts = statusCountsOf(records.map(record => record.raw.overallStatus));
const effectiveFieldStatusCounts = Object.fromEntries(
  (['identity', 'water', 'temperature', 'ph', 'evidence'] as const).map(field => [
    field,
    statusCountsOf(records.map(record => record.effective.fields[field].status)),
  ]),
);

const runtimeEmittedSourceIds = unique(fishData.flatMap(species => {
  const feeding = resolveSpeciesFeedingPresentation(species);
  const knowledge = getReviewedSpeciesKnowledgeForFish(species);
  return [
    ...(feeding?.sourceIds ?? []),
    ...reviewedKnowledgeSourceIds(knowledge),
  ];
}));
const unresolvedRuntimeEmittedSourceIds = runtimeEmittedSourceIds
  .filter(sourceId => resolveKnowledgeSources([sourceId]).length !== 1);
const effectiveGoogleSearchAuthorityRecords = records.filter(record => (
  record.effective.publicProvenanceDomains.includes('www.google.com')
  || record.effective.publicProvenanceDomains.includes('google.com')
)).length;

const summary = {
  total: fishData.length,
  rawLegacy: {
    statusCounts: rawStatusCounts,
    missingExplicitWaterType: fishData.filter(species => !species.waterType).length,
    googleSearchSourceCount: fishData.filter(species => sourceDomainOf(species.feedingProfile?.sourceUrl) === 'www.google.com').length,
    googleSearchMarkedReviewed: fishData.filter(species => (
      sourceDomainOf(species.feedingProfile?.sourceUrl) === 'www.google.com'
      && species.feedingProfile?.needsReview === false
    )).length,
    placeholderScientificNames: records.filter(record => isPlaceholderScientificName(record.scientificName)).length,
  },
  effectiveAuthority: {
    fieldStatusCounts: effectiveFieldStatusCounts,
    activeIdentityBoundaries: records.filter(record => record.effective.activeIdentityBoundary).length,
    canonicalIdentityRecords: records.filter(record => Boolean(record.effective.canonicalIdentity)).length,
    reviewedPublicProvenanceRecords: records.filter(record => record.effective.fields.evidence.status === 'VERIFIED').length,
    effectiveGoogleSearchAuthorityRecords,
    runtimeEmittedSourceIds: runtimeEmittedSourceIds.length,
    unresolvedRuntimeEmittedSourceReferences: unresolvedRuntimeEmittedSourceIds.length,
  },
  reconciliation: {
    rawPlaceholderResolvedByReviewedIdentity: records.filter(record => record.reconciliation.rawPlaceholderResolvedByReviewedIdentity).length,
    rawIdentityLookedVerifiedButEffectiveBoundary: records.filter(record => record.reconciliation.rawIdentityLookedVerifiedButEffectiveBoundary).length,
    rawGoogleSearchMetadataIgnoredByEffectiveAuthority: records.filter(record => record.reconciliation.rawGoogleSearchMetadataIgnoredByEffectiveAuthority).length,
    rawMissingWaterButReviewedAuthorityExists: records.filter(record => record.reconciliation.rawMissingWaterButReviewedAuthorityExists).length,
  },
  duplicates: {
    duplicateNameGroups: groupsBy('name'),
    duplicateScientificNameGroups: groupsBy('scientificName'),
  },
  researchKeys: new Set(fishData.map(species => binomialOf(species.scientificName)).filter(Boolean)).size,
};

if (checkMode) {
  assert.equal(summary.total, 486);
  assert.equal(summary.effectiveAuthority.reviewedPublicProvenanceRecords, 486, 'every catalog object must retain one reviewed public provenance path');
  assert.equal(summary.effectiveAuthority.effectiveGoogleSearchAuthorityRecords, 0, 'Google search-result pages must not enter effective reviewed authority');
  assert.equal(summary.effectiveAuthority.unresolvedRuntimeEmittedSourceReferences, 0, 'every source id actually emitted by reviewed Species Knowledge or Feeding must resolve exactly once');
  assert.ok(summary.rawLegacy.googleSearchSourceCount > 0, 'raw legacy layer should continue exposing historical Google-search debt');
  assert.ok(summary.reconciliation.rawPlaceholderResolvedByReviewedIdentity > 0, 'audit must distinguish reviewed identity corrections from raw placeholder metadata');
  assert.ok(summary.reconciliation.rawIdentityLookedVerifiedButEffectiveBoundary > 0, 'audit must surface active identity boundaries that a syntactically complete raw name would miss');

  const redGrass = records.find(record => record.speciesId === 'sp_0143');
  assert.ok(redGrass);
  assert.equal(redGrass.raw.fields.identity, 'AMBIGUOUS');
  assert.equal(redGrass.effective.fields.identity.status, 'VERIFIED');
  assert.equal(redGrass.effective.fields.water.status, 'VERIFIED');
  assert.equal(redGrass.effective.fields.temperature.status, 'VERIFIED');
  assert.equal(redGrass.effective.fields.ph.status, 'VERIFIED');

  const goldLongfinAncistrus = records.find(record => record.speciesId === 'sp_0230');
  assert.ok(goldLongfinAncistrus);
  assert.equal(goldLongfinAncistrus.raw.fields.identity, 'VERIFIED');
  assert.equal(goldLongfinAncistrus.effective.fields.identity.status, 'AMBIGUOUS');
  assert.equal(goldLongfinAncistrus.effective.fields.identity.authority, 'active_identity_boundary');

  console.log('Species data quality dual-layer audit PASS:', JSON.stringify({
    total: summary.total,
    rawGoogleSearchSourceCount: summary.rawLegacy.googleSearchSourceCount,
    rawGoogleSearchMarkedReviewed: summary.rawLegacy.googleSearchMarkedReviewed,
    effectiveGoogleSearchAuthorityRecords: summary.effectiveAuthority.effectiveGoogleSearchAuthorityRecords,
    reviewedPublicProvenanceRecords: summary.effectiveAuthority.reviewedPublicProvenanceRecords,
    runtimeEmittedSourceIds: summary.effectiveAuthority.runtimeEmittedSourceIds,
    unresolvedRuntimeEmittedSourceReferences: summary.effectiveAuthority.unresolvedRuntimeEmittedSourceReferences,
    rawPlaceholderResolvedByReviewedIdentity: summary.reconciliation.rawPlaceholderResolvedByReviewedIdentity,
    rawIdentityLookedVerifiedButEffectiveBoundary: summary.reconciliation.rawIdentityLookedVerifiedButEffectiveBoundary,
    rawMissingWaterButReviewedAuthorityExists: summary.reconciliation.rawMissingWaterButReviewedAuthorityExists,
  }));
} else {
  const auditOutput = process.env.CATALOG_AUDIT_OUTPUT || 'build/catalog/audit/species-quality.json';
  await mkdir(dirname(auditOutput), { recursive: true });
  await writeFile(auditOutput, `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    schemaVersion: 2,
    interpretation: {
      rawLegacy: 'Historical catalog metadata debt only; do not use as current product authority.',
      effectiveAuthority: 'Current reviewed/canonical runtime authority and public provenance.',
    },
    summary,
    records,
  }, null, 2)}\n`, 'utf8');

  console.log(JSON.stringify({
    total: summary.total,
    rawLegacy: summary.rawLegacy,
    effectiveAuthority: summary.effectiveAuthority,
    reconciliation: summary.reconciliation,
    duplicateNameGroupCount: summary.duplicates.duplicateNameGroups.length,
    duplicateScientificNameGroupCount: summary.duplicates.duplicateScientificNameGroups.length,
    researchKeys: summary.researchKeys,
    reportPath: auditOutput,
  }, null, 2));
}
