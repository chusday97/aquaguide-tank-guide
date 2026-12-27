import type { Fish } from '../../types';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { resolveSpeciesFeedingPresentation } from './speciesFeedingPresentation';
import { getReviewedSpeciesKnowledgeForFish } from './speciesKnowledge';

export type CareSourceStatus = 'verified' | 'derived' | 'generic' | 'pending';

export type CarePresentationItem = {
  label: string;
  value: string;
};

export type SpeciesCarePresentation = {
  sourceStatus: CareSourceStatus;
  sourceLabel: string;
  sourceDetail: string;
  feedingItems: CarePresentationItem[];
  environmentItems: CarePresentationItem[];
  hasStructuredProfile: boolean;
};

const clean = (value?: string) => value?.trim() || '';

// A generated search-results URL is an investigation lead, not a publisher
// source for a fish-specific ration or feeding schedule.
const hasSearchOnlyFeedingSource = (profile: Fish['feedingProfile']) =>
  /^https?:\/\/(?:www\.)?google\.com\/search\?/i.test(clean(profile?.sourceUrl));

const getSourcePresentation = (fish: Fish) => {
  const reviewedFeeding = resolveSpeciesFeedingPresentation(fish);
  if (reviewedFeeding) {
    return {
      sourceStatus: 'verified' as const,
      sourceLabel: reviewedFeeding.sourceLabel,
      sourceDetail: reviewedFeeding.sourceDetail,
    };
  }

  // A legacy seed identity without evidence cannot certify an unrelated
  // cultivar's feeding details, regardless of old needsReview flags.
  if (getCatalogIdentityBoundary(fish.id)) {
    return {
      sourceStatus: 'pending' as const,
      sourceLabel: '资料待核验',
      sourceDetail: '物种或品系身份未确认，未接纳专属投喂来源。',
    };
  }

  const profile = fish.feedingProfile;
  if (!profile) {
    return {
      sourceStatus: 'pending' as const,
      sourceLabel: '资料待核验',
      sourceDetail: '暂无经过复核的物种专属喂养资料。',
    };
  }

  if (hasSearchOnlyFeedingSource(profile)) {
    return {
      sourceStatus: 'pending' as const,
      sourceLabel: '资料待核验',
      sourceDetail: '原始条目只记录了 Google 搜索查询，尚无可直接核对的物种专属投喂原件。',
    };
  }

  if (profile.needsReview) {
    return {
      sourceStatus: 'pending' as const,
      sourceLabel: '资料待核验',
      sourceDetail: clean(profile.reviewReason) || '当前资料仍在人工复核队列中。',
    };
  }

  const sourceName = clean(profile.sourceName).toLowerCase();
  if (!sourceName || sourceName.includes('fallback') || sourceName.includes('template')) {
    return {
      sourceStatus: 'generic' as const,
      sourceLabel: '通用参考',
      sourceDetail: '当前内容来自类别规则模板，不代表物种专属事实。',
    };
  }

  if (sourceName.includes('manual') || sourceName.includes('verified') || sourceName.includes('reviewed')) {
    return {
      sourceStatus: 'verified' as const,
      sourceLabel: '已核验资料',
      sourceDetail: '当前内容来自人工核验资料。',
    };
  }

  return {
    sourceStatus: 'derived' as const,
    sourceLabel: '资料字段整理',
    sourceDetail: '当前内容由本地资料字段整理，仍应结合个体状态观察。',
  };
};

const pushIfPresent = (items: CarePresentationItem[], label: string, value?: string) => {
  const cleaned = clean(value);
  if (cleaned) items.push({ label, value: cleaned });
};

export const buildSpeciesCarePresentation = (fish: Fish): SpeciesCarePresentation => {
  const profile = fish.feedingProfile;
  const reviewedFeeding = resolveSpeciesFeedingPresentation(fish);
  const searchOnlyFeeding = hasSearchOnlyFeedingSource(profile);
  const identityHeld = Boolean(getCatalogIdentityBoundary(fish.id));
  const reviewedKnowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const reviewedEnvironment = reviewedKnowledge?.environment?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.environment
    : undefined;
  const feedingItems: CarePresentationItem[] = [];
  const environmentItems: CarePresentationItem[] = [];

  if (reviewedFeeding) {
    pushIfPresent(feedingItems, '食性', reviewedFeeding.feedingType);
    pushIfPresent(feedingItems, '推荐食物', reviewedFeeding.recommendedFoods);
    pushIfPresent(feedingItems, '投喂频率', reviewedFeeding.feedingFrequency);
    pushIfPresent(feedingItems, '单次份量', reviewedFeeding.portionRule);
    pushIfPresent(feedingItems, '投喂水层', reviewedFeeding.feedingLayer);
    pushIfPresent(feedingItems, '避免食物', reviewedFeeding.avoidFoods);
    pushIfPresent(feedingItems, '特别提醒', reviewedFeeding.specialNotes);
  } else if (profile && !searchOnlyFeeding && !identityHeld) {
    pushIfPresent(feedingItems, '推荐食物', profile.recommendedFoods);
    pushIfPresent(feedingItems, '投喂频率', profile.feedingFrequency);
    pushIfPresent(feedingItems, '单次份量', profile.portionRule);
    pushIfPresent(feedingItems, '投喂水层', profile.feedingLayer);
    pushIfPresent(feedingItems, '避免食物', profile.avoidFoods);
    pushIfPresent(feedingItems, '特别提醒', profile.specialNotes);
  } else if (!profile && !identityHeld) {
    pushIfPresent(feedingItems, '基础资料', fish.diet);
  }

  const reviewedTemperature = reviewedEnvironment?.temperatureRangeC;
  environmentItems.push(
    {
      label: '换水周期',
      value: identityHeld
        ? '待核验（物种／品系身份未确认）'
        : `约 ${fish.waterChangeCycle} 天，根据实际水质稳定调整。`,
    },
    {
      label: '温度范围',
      value: reviewedTemperature
        ? `${reviewedTemperature.min}–${reviewedTemperature.max}°C`
        : identityHeld ? '待核验（物种／品系身份未确认）' : fish.waterTemperature,
    },
  );

  return {
    ...getSourcePresentation(fish),
    feedingItems,
    environmentItems,
    hasStructuredProfile: Boolean(reviewedFeeding || (profile && !searchOnlyFeeding && !identityHeld)),
  };
};
