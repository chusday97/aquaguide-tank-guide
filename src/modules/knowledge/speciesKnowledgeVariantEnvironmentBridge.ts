import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';
import type { CatalogCanonicalIdentity } from '../../data/catalogCanonicalIdentity';
import { reviewVariantEnvironmentFieldBridge } from '../../data/compatibilityVariantEnvironmentBridgePolicy';

type EnvironmentBridgeField = 'water' | 'ph' | 'temperature';

type SpeciesKnowledgeVariantEnvironmentBridgePolicy = {
  speciesId: string;
  fields: EnvironmentBridgeField[];
  reviewedAt: string;
  rationale: string;
};

const waterOnly = [
  'sp_0063','sp_0066','sp_0067','sp_0068','sp_0149',
  'sp_0180','sp_0348','sp_0349','sp_0351','sp_0386','sp_0407',
] as const;

const waterAndPh = [
  'sp_0221','sp_0240','sp_0272','sp_0155','sp_0361',
] as const;

/**
 * Explicit Species Knowledge field bridges.
 *
 * These are intentionally separate from Compatibility runtime inheritance.
 * A reviewed identity + reviewed parent taxon + biological bridge gate is
 * required before a subfield is listed here. Space/social are never projected
 * by this module, and temperature is absent from the current reviewed set.
 */
export const speciesKnowledgeVariantEnvironmentBridgePolicies: Record<string, SpeciesKnowledgeVariantEnvironmentBridgePolicy> = Object.fromEntries([
  ...waterOnly.map(speciesId => [speciesId, {
    speciesId,
    fields: ['water'] as EnvironmentBridgeField[],
    reviewedAt: '2026-10-25',
    rationale: 'Reviewed object identity and parent taxon support coarse water class only; morphology/strain-sensitive temperature, space and social fields stay object-scoped.',
  }]),
  ...waterAndPh.map(speciesId => [speciesId, {
    speciesId,
    fields: ['water','ph'] as EnvironmentBridgeField[],
    reviewedAt: '2026-10-25',
    rationale: 'Reviewed object identity and parent taxon support coarse water class and pH bridge; temperature, space and social fields stay object-scoped.',
  }]),
]);

export const reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds = new Set(
  Object.keys(speciesKnowledgeVariantEnvironmentBridgePolicies),
);

const hasSupportedEvidence = (evidence?: KnowledgeFieldEvidence) => (
  evidence?.reviewStatus === 'reviewed' && evidence.confidence !== 'unknown'
);

export const buildSpeciesKnowledgeVariantEnvironmentBridge = (input: {
  identity: CatalogCanonicalIdentity;
  directEnvironment?: SpeciesKnowledgeProfile['knowledge']['environment'];
  baseEnvironment?: SpeciesKnowledgeProfile['knowledge']['environment'];
}) => {
  const { identity, directEnvironment, baseEnvironment } = input;
  const policy = speciesKnowledgeVariantEnvironmentBridgePolicies[identity.catalogSpeciesId];
  if (!policy) return undefined;
  if (identity.registrySource !== 'reviewed_variant_field_policy') return undefined;
  if (hasSupportedEvidence(directEnvironment?.evidence)) return undefined;
  if (!baseEnvironment || !hasSupportedEvidence(baseEnvironment.evidence)) return undefined;

  const projected: NonNullable<SpeciesKnowledgeProfile['knowledge']['environment']> = {
    evidence: {
      confidence: 'verified',
      reviewStatus: 'reviewed',
      sourceIds: Array.from(new Set([
        ...baseEnvironment.evidence.sourceIds,
        ...identity.identityEvidenceSourceIds,
      ])),
      reviewedAt: policy.reviewedAt,
      note: policy.rationale,
    },
    notes: [
      '仅继承已通过字段级 bridge review 的环境事实；未列出的温度、空间与社交字段继续按对象级证据处理。',
    ],
  };

  const inheritedFields: string[] = [];

  for (const field of policy.fields) {
    const gate = reviewVariantEnvironmentFieldBridge(identity.relationshipType, field);
    if (!gate.supported) continue;

    if (field === 'water') {
      const hasSingleWaterType = Boolean(baseEnvironment.waterType && baseEnvironment.waterType !== 'unknown');
      const hasReviewedWaterTypes = Boolean(baseEnvironment.waterTypes?.length);
      if (hasSingleWaterType || hasReviewedWaterTypes) {
        if (hasSingleWaterType) projected.waterType = baseEnvironment.waterType;
        if (hasReviewedWaterTypes) projected.waterTypes = [...baseEnvironment.waterTypes!];
        inheritedFields.push('water');
      }
      continue;
    }

    if (field === 'ph') {
      if (baseEnvironment.phRange) {
        projected.phRange = { ...baseEnvironment.phRange };
        inheritedFields.push('ph');
      }
      continue;
    }

    if (field === 'temperature' && baseEnvironment.temperatureRangeC) {
      projected.temperatureRangeC = { ...baseEnvironment.temperatureRangeC };
      inheritedFields.push('temperature');
    }
  }

  if (!inheritedFields.length) return undefined;

  projected.evidence.note = [
    policy.rationale,
    `Inherited Species Knowledge environment subfields: ${inheritedFields.join(', ')}.`,
    'No Compatibility inheritance policy is changed by this bridge.',
  ].join(' ');

  return projected;
};
