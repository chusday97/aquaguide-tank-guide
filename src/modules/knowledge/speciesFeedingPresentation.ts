import type { Fish } from '../../types';
import { fishData } from '../../data/fishData';
import { getCatalogCanonicalIdentity } from '../../data/catalogCanonicalIdentity';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getKnowledgeEvidenceCeiling } from '../../data/knowledgeEvidenceCeilings';
import { getLifeType } from '../species/species.service';
import { getBestPhase2AuthorityField, getPhase2Authority } from './phase2AuthorityRegistry';
import { getKnowledgeSource } from './knowledgeSources';
import { getSpeciesFeedingTaxonBridgeAuthority } from './speciesFeedingTaxonBridge';

export type SpeciesFeedingPresentationMode = 'direct' | 'inherited';

export type SpeciesFeedingPresentation = {
  mode: SpeciesFeedingPresentationMode;
  status: 'reviewed_supported' | 'inherited_reviewed';
  feedingType?: string;
  recommendedFoods?: string;
  feedingFrequency?: string;
  portionRule?: string;
  feedingLayer?: string;
  avoidFoods?: string;
  specialNotes?: string;
  sourceIds: string[];
  sourceNames: string[];
  sourceLabel: string;
  sourceDetail: string;
  inheritedFromSpeciesId?: string;
  inheritedFromSpeciesName?: string;
  canonicalRelationship?: string;
  inheritedFromTaxonScientificName?: string;
};

const clean = (value?: string) => value?.trim() || '';
const normalizeField = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');

const unique = <T>(values: T[]) => [...new Set(values)];

const isWeakLegacyFeedingProfile = (profile: NonNullable<Fish['feedingProfile']>) => {
  const sourceName = clean(profile.sourceName).toLowerCase();
  const sourceUrl = clean(profile.sourceUrl).toLowerCase();
  return Boolean(
    profile.needsReview
    || sourceUrl.includes('google.com/search')
    || sourceName.includes('template')
    || sourceName.includes('fallback')
    || sourceName.includes('aquapedia_master'),
  );
};

const fieldSetFor = (profile: NonNullable<Fish['feedingProfile']>) => new Set(
  (profile.sourceFields ?? []).map(normalizeField),
);

const hasAnyField = (fields: Set<string>, aliases: string[]) => aliases.some(alias => fields.has(alias));

const sourceNamesFor = (sourceIds: string[]) => unique(
  sourceIds
    .map(sourceId => getKnowledgeSource(sourceId)?.publisher)
    .filter((publisher): publisher is string => Boolean(publisher)),
);

const buildDirectReviewedPresentation = (fish: Fish): SpeciesFeedingPresentation | null => {
  const bestAuthority = getBestPhase2AuthorityField(fish.id, 'feeding');
  if (bestAuthority?.status !== 'reviewed_supported') return null;

  const profile = fish.feedingProfile;
  if (!profile) return null;

  // A later supported feeding review can cite the actual source of the
  // displayed profile even when the legacy best-field selector returns an
  // earlier supported citation. Prefer the later record ONLY when the
  // current profile URL exactly matches a registered reviewed source.
  // This changes attribution, not which feeding fields are admissible.
  const latestAuthority = getPhase2Authority(fish.id)?.feeding;
  const profileSourceUrl = clean(profile.sourceUrl).replace(/\/+$/, '');
  const matchesReviewedSource = (citationIds: string[]) => Boolean(profileSourceUrl)
    && citationIds.some(id => {
      const source = getKnowledgeSource(id);
      return source?.reviewStatus === 'reviewed'
        && clean(source.url).replace(/\/+$/, '') === profileSourceUrl;
    });
  const authority = latestAuthority?.status === 'reviewed_supported'
    && !matchesReviewedSource(bestAuthority.citationIds)
    && matchesReviewedSource(latestAuthority.citationIds)
    ? latestAuthority
    : bestAuthority;

  const strict = isWeakLegacyFeedingProfile(profile);
  const fields = fieldSetFor(profile);
  const canUse = (aliases: string[]) => !strict || hasAnyField(fields, aliases);

  const feedingType = canUse(['diet', 'feedingtype', 'naturaldiet', 'adultdiet'])
    ? clean(profile.feedingType)
    : '';
  const recommendedFoods = canUse(['recommendedfoods', 'fooditems', 'foodtypes', 'aquariumfoods', 'captivefoods'])
    ? clean(profile.recommendedFoods)
    : '';
  const feedingFrequency = canUse(['feedingfrequency', 'frequency'])
    ? clean(profile.feedingFrequency)
    : '';
  const portionRule = canUse(['portionrule', 'portion'])
    ? clean(profile.portionRule)
    : '';
  const feedingLayer = canUse(['feedinglayer'])
    ? clean(profile.feedingLayer)
    : '';
  const avoidFoods = canUse(['avoidfoods', 'foodstoavoid'])
    ? clean(profile.avoidFoods)
    : '';
  const specialNotes = canUse(['specialnotes', 'feedingnotes'])
    ? clean(profile.specialNotes)
    : '';

  if (!feedingType && !recommendedFoods && !feedingFrequency && !portionRule && !feedingLayer && !avoidFoods && !specialNotes) {
    return null;
  }

  const sourceIds = unique(authority.citationIds);
  const sourceNames = sourceNamesFor(sourceIds);
  return {
    mode: 'direct',
    status: 'reviewed_supported',
    feedingType: feedingType || undefined,
    recommendedFoods: recommendedFoods || undefined,
    feedingFrequency: feedingFrequency || undefined,
    portionRule: portionRule || undefined,
    feedingLayer: feedingLayer || undefined,
    avoidFoods: avoidFoods || undefined,
    specialNotes: specialNotes || undefined,
    sourceIds,
    sourceNames,
    sourceLabel: '已核验喂养资料',
    sourceDetail: sourceNames.length
      ? `当前展示字段仅保留已核验来源支持的内容：${sourceNames.join('、')}。`
      : '当前展示字段仅保留 reviewed feeding authority 支持的内容。',
  };
};

const buildTaxonBridgePresentation = (fish: Fish): SpeciesFeedingPresentation | null => {
  if (getLifeType(fish) !== 'fish') return null;
  if (getCatalogIdentityBoundary(fish.id)) return null;

  const canonical = getCatalogCanonicalIdentity(fish.id);
  if (!canonical) return null;

  const authority = getSpeciesFeedingTaxonBridgeAuthority(
    fish.id,
    canonical.canonicalScientificName,
  );
  if (!authority) return null;

  const feedingCeiling = getKnowledgeEvidenceCeiling(fish.id, 'feeding');
  if (feedingCeiling && feedingCeiling.code !== 'variant_husbandry_not_established') return null;

  const sourceIds = unique([
    ...authority.sourceIds,
    ...canonical.identityEvidenceSourceIds,
  ]);
  const sourceNames = sourceNamesFor(sourceIds);

  return {
    mode: 'inherited',
    status: 'inherited_reviewed',
    feedingType: authority.feedingType,
    recommendedFoods: authority.recommendedFoods,
    sourceIds,
    sourceNames,
    sourceLabel: '已核验物种级喂养资料',
    sourceDetail: `仅桥接 ${authority.canonicalScientificName} 已核验的 feeding 核心食性；频率、份量、水层、空间、社交、护理及形态相关觅食限制仍需对象级证据。`,
    inheritedFromSpeciesName: authority.canonicalScientificName,
    inheritedFromTaxonScientificName: authority.canonicalScientificName,
    canonicalRelationship: canonical.relationshipType,
  };
};

const safeFeedingRelationships = new Set(['color_morph', 'same_taxon_catalog_alias']);

const resolveCanonicalParentCandidates = (fish: Fish) => {
  const canonical = getCatalogCanonicalIdentity(fish.id);
  if (!canonical) return { canonical: null, parents: [] as Fish[] };

  if (canonical.canonicalSpeciesId) {
    const parent = fishData.find(item => item.id === canonical.canonicalSpeciesId);
    return { canonical, parents: parent ? [parent] : [] };
  }

  const normalizedScientificName = canonical.canonicalScientificName.trim().toLowerCase();
  return {
    canonical,
    parents: fishData.filter(item => (
      item.id !== fish.id
      && item.scientificName.trim().toLowerCase() === normalizedScientificName
    )),
  };
};

const buildInheritedReviewedPresentation = (fish: Fish): SpeciesFeedingPresentation | null => {
  if (getLifeType(fish) !== 'fish') return null;
  if (getCatalogIdentityBoundary(fish.id)) return null;
  if (getKnowledgeEvidenceCeiling(fish.id, 'feeding')) return null;

  const { canonical, parents } = resolveCanonicalParentCandidates(fish);
  if (!canonical || !safeFeedingRelationships.has(canonical.relationshipType)) return null;

  const reviewedParents = parents.filter(parent => (
    !getCatalogIdentityBoundary(parent.id)
    && getBestPhase2AuthorityField(parent.id, 'feeding')?.status === 'reviewed_supported'
  ));
  if (reviewedParents.length !== 1) return null;

  const parent = reviewedParents[0];
  const parentPresentation = buildDirectReviewedPresentation(parent);
  if (!parentPresentation) return null;

  const feedingType = clean(parentPresentation.feedingType);
  const recommendedFoods = clean(parentPresentation.recommendedFoods);
  const avoidFoods = clean(parentPresentation.avoidFoods);
  if (!feedingType && !recommendedFoods && !avoidFoods) return null;

  const variantDirect = getBestPhase2AuthorityField(fish.id, 'feeding');
  const sourceIds = unique([
    ...parentPresentation.sourceIds,
    ...canonical.identityEvidenceSourceIds,
    ...(variantDirect?.status === 'reviewed_supported' ? variantDirect.citationIds : []),
  ]);
  const sourceNames = sourceNamesFor(sourceIds);

  return {
    mode: 'inherited',
    status: 'inherited_reviewed',
    feedingType: feedingType || undefined,
    recommendedFoods: recommendedFoods || undefined,
    avoidFoods: avoidFoods || undefined,
    sourceIds,
    sourceNames,
    sourceLabel: '已核验继承资料',
    sourceDetail: `仅继承已核验母种“${parent.name}”的 feeding 核心字段；频率、份量、水层、空间、社交和护理不会随此规则继承。`,
    inheritedFromSpeciesId: parent.id,
    inheritedFromSpeciesName: parent.name,
    canonicalRelationship: canonical.relationshipType,
  };
};

export const resolveSpeciesFeedingPresentation = (fish: Fish): SpeciesFeedingPresentation | null => (
  buildInheritedReviewedPresentation(fish)
  ?? buildTaxonBridgePresentation(fish)
  ?? buildDirectReviewedPresentation(fish)
);

export const hasReviewedFeedingPresentation = (fish: Fish) => Boolean(resolveSpeciesFeedingPresentation(fish));

const INTERNAL_AUDIT_NOTE_PATTERN = /身份桥|reviewed|exact-species|本条仅|本批|本轮不|不推导|不自动继承|不自动导入|不自动等于|不把[^。；]+升级为|feeding bridge|husbandry|taxonomy bridge|SeaLifeBase|Coral Trait Database|AFCD|CMFRI|FishBase|Seriously Fish|Loaches Online|Eschmeyer|历史组合名|同行评议|同一来源支持|不支持固定|通用禁食清单|不设固定|删除[^。；]+模板|无统一权威|生命周期边界|品系身份已有|对象身份已有/i;

export const formatUserFacingFeedingText = (
  value?: string,
  mode: 'food' | 'note' = 'food',
): string => {
  const raw = clean(value);
  if (!raw) return '';

  if (mode === 'note') {
    if (INTERNAL_AUDIT_NOTE_PATTERN.test(raw)) return '';
    return raw;
  }

  let text = raw
    .replace(/^沿用已审核\s+[^：:；;]+[：:；;]\s*/u, '')
    .replace(/^exact-species\s*资料确认/i, '')
    .replace(/^自然资料支持/u, '')
    .replace(
      /[；;，,]\s*(?:不因|不为|本批不|本轮不|这里不把|不把通用|不把海水鱼颗粒|不指定固定|现有来源不支持|不设固定|以缸内自然附着物为基础，本批不|补充性海洋动物组织仅作为来源支持的喂养上下文)[^。]*$/u,
      '',
    )
    .replace(/[；;，,]\s*$/u, '')
    .trim();

  if (!text || INTERNAL_AUDIT_NOTE_PATTERN.test(text)) {
    return '';
  }

  return text;
};
