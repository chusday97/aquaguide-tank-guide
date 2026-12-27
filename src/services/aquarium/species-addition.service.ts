import type { Aquarium, Fish, LifeStage, SpeciesAdditionPolicy } from '../../types';
import { appendSpeciesBatch, createSpeciesBatch } from './species-batches.service';
import {
  evaluateTankCompatibility,
  getCompatibilityDecision,
  type TankCompatibilityResult,
  type TankCompatibilityRule,
  type TankCompatibilityStatus,
  type CompatibilityEvidenceProvider,
} from '../compatibility/compatibility.service';
import { getSpeciesAdditionPolicy } from './species-addition-policy';
import { evaluateCompatibilityDecision } from '../../modules/knowledge/compatibilityKnowledge';
import type { CompatibilityDecision } from '../../modules/knowledge/knowledge.types';
import { getCompatibilityDecisionDisplayRules } from '../compatibility/compatibility-action.service';

export type SpeciesAdditionItem = {
  fishId: string;
  quantity: number;
  entryDate?: string;
  /** Only user-confirmed already-in-tank stage; defaults to unknown. */
  lifeStage?: LifeStage;
};

export type SpeciesAdditionEvaluation = {
  fish: Fish;
  quantity: number;
  result: TankCompatibilityResult;
};

export type SpeciesAdditionReview = {
  status: TankCompatibilityStatus;
  policy: SpeciesAdditionPolicy;
  items: SpeciesAdditionItem[];
  evaluations: SpeciesAdditionEvaluation[];
  keyRules: TankCompatibilityRule[];
  decision: CompatibilityDecision;
};

export type SpeciesAdditionAssessment = Omit<SpeciesAdditionReview, 'policy'> & {
  warnings: TankCompatibilityRule[];
  missingInformation: TankCompatibilityRule[];
};

export type PlannedAdditionResult = {
  assessment: SpeciesAdditionAssessment | null;
  policy: ReturnType<typeof getSpeciesAdditionPolicy> | null;
};

export type ReviewSpeciesAdditionsInput = {
  aquarium: Aquarium;
  items: SpeciesAdditionItem[];
  speciesCatalog: Fish[];
  intent?: 'record_existing' | 'planned_addition';
  evidenceProvider?: CompatibilityEvidenceProvider;
};

type ExecuteSpeciesAdditionInput = ReviewSpeciesAdditionsInput & {
  aquariums: Aquarium[];
  confirmedCaution?: boolean;
  now?: string;
};

export type SpeciesAdditionExecution = {
  added: boolean;
  review: SpeciesAdditionReview | null;
  aquariums: Aquarium[];
  reason?: 'no_valid_species' | 'confirmation_required' | 'missing_information' | 'blocked';
};

export const normalizeSpeciesAdditionItems = (items: SpeciesAdditionItem[], speciesCatalog: Fish[]) => {
  const knownIds = new Set(speciesCatalog.map(fish => fish.id));
  const grouped = new Map<string, SpeciesAdditionItem>();

  items.forEach(item => {
    if (!knownIds.has(item.fishId)) return;
    const quantity = Math.max(1, Math.round(Number(item.quantity) || 1));
    const existing = grouped.get(item.fishId);
    if (existing?.lifeStage && item.lifeStage && existing.lifeStage !== item.lifeStage) {
      throw new Error('同一物种的不同生命阶段必须分别记录批次，不能合并丢失阶段。');
    }
    grouped.set(item.fishId, {
      fishId: item.fishId,
      quantity: (existing?.quantity || 0) + quantity,
      entryDate: item.entryDate || existing?.entryDate,
      lifeStage: item.lifeStage ?? existing?.lifeStage,
    });
  });

  return Array.from(grouped.values());
};

export const reviewSpeciesAdditions = ({
  aquarium,
  items,
  speciesCatalog,
  intent = 'planned_addition',
  evidenceProvider,
}: ReviewSpeciesAdditionsInput): SpeciesAdditionReview | null => {
  const assessment = assessSpeciesAddition({ aquarium, items, speciesCatalog, intent, evidenceProvider });
  if (!assessment) return null;
  const statusPolicy = getSpeciesAdditionPolicy({ intent, status: assessment.status });
  // A yellow/green risk label is not sufficient for planned stocking:
  // the canonical per-candidate positive PairRule gate may still be held.
  // Actual resident record_existing remains an independent factual path.
  const evaluatedPolicies = intent === 'planned_addition'
    ? assessment.evaluations.map(item => getCompatibilityDecision(item.result, 'planned_addition').addPolicy)
    : [];
  const policy: SpeciesAdditionPolicy = statusPolicy === 'block'
    || evaluatedPolicies.includes('block')
    ? 'block'
    : evaluatedPolicies.includes('complete_information')
      ? 'complete_information'
      : statusPolicy === 'allow' && evaluatedPolicies.includes('confirm')
        ? 'confirm'
        : statusPolicy;
  return { ...assessment, policy };
};

export const assessSpeciesAddition = ({
  aquarium,
  items,
  speciesCatalog,
  intent = 'planned_addition',
  evidenceProvider,
}: ReviewSpeciesAdditionsInput): SpeciesAdditionAssessment | null => {
  const normalizedItems = normalizeSpeciesAdditionItems(items, speciesCatalog);
  if (normalizedItems.length === 0) return null;

  const catalogById = new Map(speciesCatalog.map(fish => [fish.id, fish]));
  const existingFromTank = aquarium.fishes.flatMap(record => {
    const species = catalogById.get(record.fishId);
    return species ? [{ species, record: { quantity: Math.max(1, record.quantity || 1), batches: record.batches ?? [] } }] : [];
  });
  const wholeTankItems = [
    ...existingFromTank.map(item => ({
      species: item.species,
      quantity: item.record.quantity,
      existingBatches: item.record.batches,
      origin: 'existing' as const,
    })),
    ...normalizedItems.flatMap(item => {
      const species = catalogById.get(item.fishId);
      return species ? [{ species, quantity: item.quantity, origin: 'candidate' as const, candidateLifeStage: item.lifeStage }] : [];
    }),
  ];
  const decision = evaluateCompatibilityDecision({ tank: aquarium, items: wholeTankItems, evidenceProvider });

  const evaluations = normalizedItems.flatMap(item => {
    const fish = catalogById.get(item.fishId);
    if (!fish) return [];
    const otherAdditions = normalizedItems.flatMap(other => {
      if (other.fishId === item.fishId) return [];
      const species = catalogById.get(other.fishId);
      return species ? [{ species, record: { quantity: other.quantity } }] : [];
    });
    return [{
      fish,
      quantity: item.quantity,
      result: evaluateTankCompatibility({
        tank: aquarium,
        existingSpecies: [...existingFromTank, ...otherAdditions],
        candidateSpecies: fish,
        candidateQuantity: item.quantity,
        candidateLifeStage: item.lifeStage,
        plannedPeerLifeStages: Object.fromEntries(normalizedItems
          .filter(other => other.fishId !== item.fishId && other.lifeStage)
          .map(other => [other.fishId, other.lifeStage!])),
        intent,
        evidenceProvider,
      }),
    }];
  });

  if (evaluations.length === 0) return null;
  const keyRules = getCompatibilityDecisionDisplayRules(
    decision,
    intent === 'planned_addition' ? 'planned_addition' : 'current_tank',
  )
    .filter((rule, index, rules) => rules.findIndex(candidate => (
      `${candidate.code}-${candidate.title}-${candidate.evidence}` === `${rule.code}-${rule.title}-${rule.evidence}`
    )) === index)
    .slice(0, 4);

  return {
    status: decision.status,
    items: normalizedItems,
    evaluations,
    keyRules,
    decision,
    warnings: decision.warningRules,
    missingInformation: decision.missingData,
  };
};

export const preparePlannedAddition = (input: ReviewSpeciesAdditionsInput): PlannedAdditionResult => {
  const review = reviewSpeciesAdditions({ ...input, intent: 'planned_addition' });
  if (!review) return { assessment: null, policy: null };
  const { policy, ...assessment } = review;
  return {
    assessment: {
      ...assessment,
      warnings: review.decision.warningRules,
      missingInformation: review.decision.missingData,
    },
    policy,
  };
};

export const executeSpeciesAddition = ({
  aquariums,
  aquarium,
  items,
  speciesCatalog,
  evidenceProvider,
  confirmedCaution = false,
  now = new Date().toISOString(),
}: ExecuteSpeciesAdditionInput): SpeciesAdditionExecution => {
  const review = reviewSpeciesAdditions({ aquarium, items, speciesCatalog, intent: 'planned_addition', evidenceProvider });
  if (!review) return { added: false, review, aquariums, reason: 'no_valid_species' };
  if (review.policy === 'block') return { added: false, review, aquariums, reason: 'blocked' };
  if (review.policy === 'complete_information') {
    return { added: false, review, aquariums, reason: 'missing_information' };
  }
  if (review.policy === 'confirm' && !confirmedCaution) {
    return { added: false, review, aquariums, reason: 'confirmation_required' };
  }

  const updatedAquariums = aquariums.map(item => {
    if (item.id !== aquarium.id) return item;
    const nextFishes = [...item.fishes];
    review.items.forEach(addition => {
      const existingIndex = nextFishes.findIndex(record => record.fishId === addition.fishId);
      if (existingIndex >= 0) {
        const entryDate = addition.entryDate ? new Date(addition.entryDate).toISOString() : now;
        nextFishes[existingIndex] = appendSpeciesBatch(nextFishes[existingIndex], {
          quantity: addition.quantity,
          entryDate,
          lifeStage: addition.lifeStage,
        });
        return;
      }
      const entryDate = addition.entryDate ? new Date(addition.entryDate).toISOString() : now;
      nextFishes.push({
        id: Math.random().toString(36).substring(2, 9),
        fishId: addition.fishId,
        quantity: addition.quantity,
        entryDate,
        batches: [createSpeciesBatch({ quantity: addition.quantity, entryDate, lifeStage: addition.lifeStage })],
      });
    });
    return { ...item, fishes: nextFishes };
  });

  return { added: true, review, aquariums: updatedAquariums };
};
