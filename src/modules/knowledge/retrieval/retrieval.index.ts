import { careTopicsData } from '../../../data/careTopicsData';
import { careGuideVersionManifest } from '../../../data/careGuideVersionManifest.generated';
import { getCareActionEvidence } from '../../../data/careEvidence';
import { reviewedProfessionalIssueFacts, householdReferenceFacts } from '../../../data/reviewedProfessionalIssueFacts';
import { fishData } from '../../../data/fishData';
import { getCompatibilityEvidenceAudit } from '../../../data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../speciesKnowledge';
import { getKnowledgeSource } from '../knowledgeSources';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from '../knowledge.types';
import type {
  AquariumRetrievalUnit,
  AquariumRetrievalWaterType,
  AquariumQaRisk,
} from './retrieval.types';

type SpeciesFactKind = keyof SpeciesKnowledgeProfile['knowledge'];

const speciesFactLabels: Record<SpeciesFactKind, string[]> = {
  sexIdentification: ['公母辨别', '性别', '雌雄', '公鱼', '母鱼'],
  reproduction: ['繁殖', '生育', '产卵', '产仔', '怀孕', '鱼苗'],
  environment: ['环境', '水质', '温度', 'pH', '硬度', '淡水', '海水', '半咸水'],
  socialBehavior: ['社交', '群养', '单养', '群游', '性情', '追逐', '领地', '同伴', '混养'],
  spaceAndGrowth: ['空间', '鱼缸', '缸大小', '体长', '成体', '水体', '缸长', '成长'],
};

const careRisk = (urgency: string): AquariumQaRisk => {
  if (urgency === '高优先级') return 'high';
  if (urgency === '尽快处理') return 'medium';
  return 'low';
};

const collectText = (value: unknown, keyPrefix = ''): string[] => {
  if (value === null || value === undefined) return [];
  if (typeof value === 'string' || typeof value === 'number') return [String(value)];
  if (typeof value === 'boolean') return [value ? 'true' : 'false'];
  if (Array.isArray(value)) return value.flatMap(item => collectText(item, keyPrefix));
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== 'evidence' && key !== 'source')
      .flatMap(([key, item]) => [keyPrefix ? keyPrefix + '.' + key : key, ...collectText(item, key)]);
  }
  return [];
};

export const getFishRetrievalAliases = (name: string, scientificName?: string): string[] => {
  const aliases = new Set<string>();
  const trimmed = name.trim();
  if (trimmed) aliases.add(trimmed);
  const outside = trimmed.replace(/[（(][^）)]+[）)]/g, '').trim();
  if (outside) aliases.add(outside);
  for (const match of trimmed.matchAll(/[（(]([^）)]+)[）)]/g)) {
    match[1].split(/[\/、,，]/).map(item => item.trim()).filter(Boolean).forEach(item => aliases.add(item));
  }
  if (scientificName?.trim()) aliases.add(scientificName.trim());
  return [...aliases];
};

const toWaterTypes = (knowledge?: SpeciesKnowledgeProfile['knowledge']['environment']): AquariumRetrievalWaterType[] | undefined => {
  if (!knowledge) return undefined;
  if (knowledge.waterTypes?.length) return knowledge.waterTypes;
  if (knowledge.waterType) return [knowledge.waterType];
  return undefined;
};

const hasReviewedEvidence = (evidence?: KnowledgeFieldEvidence) => (
  evidence?.reviewStatus === 'reviewed' && evidence.confidence !== 'unknown' && evidence.sourceIds.length > 0
);

type EvidenceSeed = {
  id: string;
  title: string;
  publisher?: string;
  url?: string;
  sourceType?: string;
  supports?: string;
  reviewStatus?: string;
};

const addEvidenceSeed = (map: Map<string, EvidenceSeed>, source: EvidenceSeed | undefined) => {
  if (!source?.id || !source.title) return;
  const current = map.get(source.id);
  map.set(source.id, {
    ...current,
    ...source,
    supports: [current?.supports, source.supports].filter(Boolean).join(' '),
  });
};

const buildCareUnits = (evidenceSeeds: Map<string, EvidenceSeed>): AquariumRetrievalUnit[] => {
  const units: AquariumRetrievalUnit[] = [];
  for (const topic of careTopicsData) {
    const risk = careRisk(topic.urgency);
    const version = careGuideVersionManifest[topic.id as keyof typeof careGuideVersionManifest];
    if (!version) throw new Error('Care Guide missing current content-version manifest: ' + topic.id);
    const aliases = Array.from(new Set([
      topic.title,
      ...topic.keywords,
      ...topic.symptoms,
    ].filter(Boolean)));

    units.push({
      id: 'care:' + topic.id + ':summary',
      parentId: topic.id,
      title: topic.title,
      content: topic.summary,
      searchText: [
        topic.title,
        topic.category,
        topic.summary,
        ...topic.symptoms,
        ...topic.keywords,
      ].join(' '),
      aliases,
      metadata: {
        domain: 'aquarium',
        corpus: 'care_guide_summary',
        locale: 'zh-CN',
        topicTags: [topic.category, topic.interactionType || 'procedure', ...topic.keywords],
        risk,
        sourceOrigin: 'canonical',
        reviewStatus: 'pending',
        authorityUse: 'direct_answer',
        executionStatus: 'not_applicable',
        careGuideId: topic.id,
        careGuideTextSha256: version.textSha256,
        compatibilityVerdictAuthority: 'not_applicable',
      },
    });

    for (const action of getCareActionEvidence(topic)) {
      for (const citation of action.citations) addEvidenceSeed(evidenceSeeds, citation);
      units.push({
        id: 'care:' + action.id,
        parentId: topic.id,
        title: topic.title + '｜' + action.kind,
        content: action.text,
        searchText: [
          topic.title,
          topic.category,
          ...topic.keywords,
          action.kind,
          action.text,
        ].join(' '),
        aliases: Array.from(new Set([topic.title, ...topic.keywords])),
        metadata: {
          domain: 'aquarium',
          corpus: 'care_action',
          locale: 'zh-CN',
          topicTags: [topic.category, action.kind, ...topic.keywords],
          risk,
          sourceOrigin: 'canonical',
          reviewStatus: action.reviewStatus === 'reviewed' ? 'reviewed' : 'pending',
          authorityUse: action.executionStatus === 'review_required' ? 'supporting_only' : 'direct_answer',
          executionStatus: action.executionStatus,
          careGuideId: topic.id,
          careGuideTextSha256: version.textSha256,
          careActionKind: action.kind,
          evidenceSourceIds: action.citations.map(citation => citation.id),
          compatibilityVerdictAuthority: 'not_applicable',
        },
      });
    }
  }
  return units;
};

const buildSpeciesUnits = (evidenceSeeds: Map<string, EvidenceSeed>): AquariumRetrievalUnit[] => {
  const units: AquariumRetrievalUnit[] = [];
  for (const fish of fishData) {
    const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
    if (!knowledge) continue;
    const aliases = getFishRetrievalAliases(fish.name, fish.scientificName);
    const blocks = [
      ['sexIdentification', knowledge.sexIdentification],
      ['reproduction', knowledge.reproduction],
      ['environment', knowledge.environment],
      ['socialBehavior', knowledge.socialBehavior],
      ['spaceAndGrowth', knowledge.spaceAndGrowth],
    ] as const;

    for (const [kind, block] of blocks) {
      if (!block || !hasReviewedEvidence(block.evidence)) continue;
      const content = collectText(block).join(' ');
      const labels = speciesFactLabels[kind];
      const waterTypes = kind === 'environment' ? toWaterTypes(knowledge.environment) : undefined;
      for (const sourceId of block.evidence.sourceIds) {
        const source = getKnowledgeSource(sourceId);
        if (source) addEvidenceSeed(evidenceSeeds, source);
      }
      units.push({
        id: 'species:' + fish.id + ':' + kind,
        parentId: fish.id,
        title: fish.name + '｜' + labels[0],
        content,
        searchText: [fish.name, fish.scientificName, ...aliases, ...labels, content].join(' '),
        aliases,
        metadata: {
          domain: 'aquarium',
          corpus: 'species_fact',
          locale: 'zh-CN',
          topicTags: labels,
          risk: 'low',
          sourceOrigin: 'canonical',
          reviewStatus: 'reviewed',
          // Preserve the date of THIS reviewed field, not an invented article date.
          ...(block.evidence.reviewedAt ? { reviewedAt: block.evidence.reviewedAt } : {}),
          authorityUse: 'direct_answer',
          executionStatus: 'not_applicable',
          speciesIds: [fish.id],
          scientificNames: fish.scientificName ? [fish.scientificName] : undefined,
          waterTypes,
          evidenceSourceIds: block.evidence.sourceIds,
          compatibilityVerdictAuthority: 'not_applicable',
        },
      });
    }
  }
  return units;
};

const buildCompatibilityUnits = (evidenceSeeds: Map<string, EvidenceSeed>): AquariumRetrievalUnit[] => {
  const units: AquariumRetrievalUnit[] = [];
  const fishById = new Map(fishData.map(fish => [fish.id, fish]));
  const audit = getCompatibilityEvidenceAudit();

  for (const profile of audit.reviewedProfiles) {
    if (profile.reviewStatus !== 'reviewed') continue;
    const fish = fishById.get(profile.speciesId);
    const aliases = fish ? getFishRetrievalAliases(fish.name, fish.scientificName) : [profile.speciesId];
    for (const citation of profile.citations) addEvidenceSeed(evidenceSeeds, citation);
    const content = [
      ...profile.behaviorTraits,
      'minimumGroupSize', profile.minimumGroupSize,
      ...profile.predationTargets,
      ...collectText(profile.stockingGuidance),
      ...collectText(profile.requiredFacts),
    ].filter(value => value !== undefined).join(' ');
    units.push({
      id: 'compatibility:profile:' + profile.speciesId,
      parentId: profile.speciesId,
      title: (fish?.name || profile.speciesId) + '｜混养事实',
      content,
      searchText: [
        fish?.name,
        fish?.scientificName,
        ...aliases,
        '混养 同缸 兼容 群体 捕食 领地 空间',
        content,
      ].filter(Boolean).join(' '),
      aliases,
      metadata: {
        domain: 'aquarium',
        corpus: 'compatibility_fact',
        locale: 'zh-CN',
        topicTags: ['混养', '兼容', ...profile.behaviorTraits, ...profile.predationTargets],
        risk: 'medium',
        sourceOrigin: 'canonical',
        reviewStatus: 'reviewed',
        authorityUse: 'supporting_only',
        executionStatus: 'not_applicable',
        speciesIds: [profile.speciesId],
        scientificNames: fish?.scientificName ? [fish.scientificName] : undefined,
        waterTypes: profile.waterTypes || (profile.waterType ? [profile.waterType] : undefined),
        compatibilityRuleCodes: profile.requiredFacts,
        evidenceSourceIds: profile.citations.map(citation => citation.id),
        compatibilityVerdictAuthority: 'deterministic_only',
      },
    });
  }

  for (const rule of audit.reviewedPairRules) {
    if (rule.reviewStatus !== 'reviewed') continue;
    const members = rule.speciesIds.map(id => fishById.get(id));
    for (const citation of rule.citations) addEvidenceSeed(evidenceSeeds, citation);
    const memberAliases = members.flatMap(fish => fish ? getFishRetrievalAliases(fish.name, fish.scientificName) : []);
    const id = [...rule.speciesIds].sort().join(':');
    units.push({
      id: 'compatibility:pair:' + id + ':' + rule.riskType,
      parentId: id,
      title: members.map(fish => fish?.name).filter(Boolean).join(' × ') + '｜' + rule.riskType,
      content: [rule.reason, ...rule.mitigation].join(' '),
      searchText: [
        ...memberAliases,
        rule.riskType,
        rule.reason,
        ...rule.mitigation,
        '混养 同缸 兼容 风险',
      ].join(' '),
      aliases: memberAliases,
      metadata: {
        domain: 'aquarium',
        corpus: 'compatibility_fact',
        locale: 'zh-CN',
        topicTags: ['混养', '兼容', rule.riskType],
        risk: rule.verdict === 'not_recommended' ? 'high' : 'medium',
        sourceOrigin: 'canonical',
        reviewStatus: 'reviewed',
        authorityUse: 'supporting_only',
        executionStatus: 'not_applicable',
        speciesIds: [...rule.speciesIds],
        scientificNames: members.map(fish => fish?.scientificName).filter((value): value is string => Boolean(value)),
        compatibilityRuleCodes: [rule.riskType],
        evidenceSourceIds: rule.citations.map(citation => citation.id),
        compatibilityVerdictAuthority: 'deterministic_only',
      },
    });
  }

  for (const rule of audit.reviewedStageRiskProfiles) {
    if (rule.reviewStatus !== 'reviewed') continue;
    const fish = fishById.get(rule.speciesId);
    for (const citation of rule.citations) addEvidenceSeed(evidenceSeeds, citation);
    units.push({
      id: 'compatibility:stage:' + rule.speciesId + ':' + rule.riskType,
      parentId: rule.speciesId,
      title: (fish?.name || rule.speciesId) + '｜' + rule.riskType,
      content: [rule.reason, ...rule.mitigation, ...rule.youngerStages, ...rule.olderStages].join(' '),
      searchText: [
        fish?.name,
        fish?.scientificName,
        rule.riskType,
        rule.reason,
        ...rule.mitigation,
        ...rule.youngerStages,
        ...rule.olderStages,
        '混养 同种 幼鱼 成鱼 捕食',
      ].filter(Boolean).join(' '),
      aliases: fish ? getFishRetrievalAliases(fish.name, fish.scientificName) : [rule.speciesId],
      metadata: {
        domain: 'aquarium',
        corpus: 'compatibility_fact',
        locale: 'zh-CN',
        topicTags: ['混养', '生命阶段', rule.riskType],
        risk: 'high',
        sourceOrigin: 'canonical',
        reviewStatus: 'reviewed',
        authorityUse: 'supporting_only',
        executionStatus: 'not_applicable',
        speciesIds: [rule.speciesId],
        scientificNames: fish?.scientificName ? [fish.scientificName] : undefined,
        compatibilityRuleCodes: [rule.riskType],
        evidenceSourceIds: rule.citations.map(citation => citation.id),
        compatibilityVerdictAuthority: 'deterministic_only',
      },
    });
  }

  return units;
};

const buildEvidenceUnits = (seeds: Map<string, EvidenceSeed>): AquariumRetrievalUnit[] => (
  [...seeds.values()]
    .filter(source => source.reviewStatus === 'reviewed')
    .sort((left, right) => left.id.localeCompare(right.id))
    .map(source => ({
      id: 'evidence:' + source.id,
      parentId: source.id,
      title: source.title,
      content: [source.publisher, source.supports, source.sourceType].filter(Boolean).join(' '),
      searchText: [source.title, source.publisher, source.supports, source.sourceType, source.url].filter(Boolean).join(' '),
      aliases: [source.title, source.publisher || ''].filter(Boolean),
      metadata: {
        domain: 'aquarium' as const,
        corpus: 'evidence' as const,
        locale: 'zh-CN' as const,
        topicTags: [source.sourceType || 'evidence', source.publisher || 'source'].filter(Boolean),
        risk: 'low' as const,
        sourceOrigin: 'canonical' as const,
        reviewStatus: 'reviewed' as const,
        authorityUse: 'citation_only' as const,
        executionStatus: 'not_applicable' as const,
        evidenceSourceIds: [source.id],
        compatibilityVerdictAuthority: 'not_applicable' as const,
      },
    }))
);

/** Only independently excerpt-checked atomic facts, never entire pending Care Guides. */
const buildReviewedProfessionalIssueUnits = (seeds: Map<string, EvidenceSeed>): AquariumRetrievalUnit[] => (
  [...reviewedProfessionalIssueFacts, ...householdReferenceFacts].map(fact => {
    const informationOnly = 'informationalReference' in fact && fact.informationalReference === true;
    const guideId = 'careGuideId' in fact ? fact.careGuideId ?? undefined : 'care_18';
    if (!fact.positiveEntailed || !fact.falseAbsoluteRejected || !fact.originalQuote
      || !fact.sourceUrl.startsWith('https://') || !fact.locator) {
      throw new Error('Professional evidence atom lacks independent scope review: ' + fact.id);
    }
    addEvidenceSeed(seeds, {
      id: fact.sourceId,
      title: fact.sourceTitle,
      publisher: fact.publisher,
      url: fact.sourceUrl,
      sourceType: 'primary_professional_source',
      supports: fact.contentZh,
      reviewStatus: 'reviewed',
    });
    return {
      id: 'care:professional:' + fact.id,
       parentId: guideId ?? fact.sourceId,
       title: 'topicTitle' in fact ? fact.topicTitle : '已核原始专业行为证据｜' + fact.publisher,
      content: fact.contentZh,
      searchText: [...fact.searchTerms, fact.contentZh].join(' '),
      aliases: [...fact.searchTerms],
      metadata: {
        domain: 'aquarium' as const,
        corpus: 'care_action' as const,
        locale: 'zh-CN' as const,
        topicTags: [...fact.searchTerms],
         risk: informationOnly ? 'low' as const : 'medium' as const,
        sourceOrigin: 'canonical' as const,
        reviewStatus: 'reviewed' as const,
        reviewedAt: fact.reviewedAt,
        authorityUse: 'direct_answer' as const,
        // Does not grant blanket isolation / stocking permission. The
        // independent final answer reviewer must enforce the source condition.
         executionStatus: informationOnly ? 'not_applicable' as const : 'review_required' as const,
         ...(guideId ? {careGuideId: guideId} : {}),
        evidenceSourceIds: [fact.sourceId],
        compatibilityVerdictAuthority: 'not_applicable' as const,
      },
    };
  })
);

export const buildCanonicalAquariumRetrievalIndex = (): AquariumRetrievalUnit[] => {
  const evidenceSeeds = new Map<string, EvidenceSeed>();
  const units = [
    ...buildCareUnits(evidenceSeeds),
    ...buildSpeciesUnits(evidenceSeeds),
    ...buildCompatibilityUnits(evidenceSeeds),
    ...buildReviewedProfessionalIssueUnits(evidenceSeeds),
  ];
  units.push(...buildEvidenceUnits(evidenceSeeds));
  const ids = new Set<string>();
  for (const unit of units) {
    if (ids.has(unit.id)) throw new Error('Duplicate Aquarium Retrieval Unit id: ' + unit.id);
    ids.add(unit.id);
  }
  return units;
};

export const canonicalAquariumRetrievalIndex = buildCanonicalAquariumRetrievalIndex();
