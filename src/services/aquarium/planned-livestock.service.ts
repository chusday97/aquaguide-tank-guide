import type { Aquarium, Fish } from '../../types';
import type { AquaGuideRepository } from '../repository/aquaguide.repository';
import { getCompatibilityDecision } from '../compatibility/compatibility.service';
import {
  normalizeSpeciesAdditionItems,
  reviewSpeciesAdditions,
  type SpeciesAdditionItem,
  type SpeciesAdditionReview,
} from './species-addition.service';

export type PlannedLivestockFailure = SpeciesAdditionItem & { message: string };

export type PlannedLivestockResult = {
  aquarium: Aquarium;
  review: SpeciesAdditionReview;
  savedItems: SpeciesAdditionItem[];
  failedItems: PlannedLivestockFailure[];
};

/** Plan-only compatibility is NOT an observed-stock fact. This is the sole
 * T4 client-side transport for a user-confirmed planned livestock addition.
 * It never silently falls back to record_existing. */
export const addPlannedLivestock = async (input: {
  repository: Pick<AquaGuideRepository, 'addLivestock'>;
  aquarium: Aquarium;
  items: SpeciesAdditionItem[];
  speciesCatalog: Fish[];
  operationId: string;
  confirmedCaution?: boolean;
  confirmedAt?: string;
}): Promise<PlannedLivestockResult> => {
  const items = normalizeSpeciesAdditionItems(input.items, input.speciesCatalog);
  if (!items.length) throw new Error('请先选择需要规划加入的物种。');
  const review = reviewSpeciesAdditions({
    aquarium: input.aquarium,
    items,
    speciesCatalog: input.speciesCatalog,
    intent: 'planned_addition',
  });
  if (!review) throw new Error('当前没有足够物种信息来评估新增方案。');
  if (review.policy === 'block') throw new Error('该组合有明确混养风险，不能直接加入鱼缸。');
  if (review.policy === 'complete_information') throw new Error('此组合仍缺必要的混养依据，请先保留为备选。');

  // Check the REAL canonical admission decision for EVERY prospective addition.
  // Checking only the yellow/red risk label would miss the direct PairRule gate.
  const decisions = new Map(review.evaluations.map(evaluation => [
    evaluation.fish.id,
    getCompatibilityDecision(evaluation.result, 'planned_addition'),
  ]));
  for (const item of items) {
    const decision = decisions.get(item.fishId);
    if (!decision || decision.addPolicy === 'complete_information') {
      throw new Error('当前缺少已审核的直接配对证据，请保留为备选，不会记录为已入缸。');
    }
    if (decision.addPolicy === 'block') {
      throw new Error('当前混养条件不推荐加入该物种。');
    }
    if (decision.addPolicy !== 'allow' && decision.addPolicy !== 'confirm') {
      throw new Error('尚未取得有效的混养新增许可，不能保存为已养鱼。');
    }
    if (decision.addPolicy === 'confirm' && !input.confirmedCaution) {
      throw new Error('该组合需要明确确认风险后才可申请加入。');
    }
  }

  const confirmedAt = input.confirmedAt || new Date().toISOString();
  let savedAquarium = input.aquarium;
  const savedItems: SpeciesAdditionItem[] = [];
  const failedItems: PlannedLivestockFailure[] = [];
  for (const [index, item] of items.entries()) {
    const decision = decisions.get(item.fishId)!;
    try {
      savedAquarium = await input.repository.addLivestock({
        aquariumId: savedAquarium.id,
        speciesCatalogKey: item.fishId,
        quantity: item.quantity,
        entryDate: item.entryDate || confirmedAt.slice(0, 10),
        operationId: input.operationId + ':' + item.fishId,
        intent: 'planned_addition',
        catalogVersion: decision.catalogVersion,
        compatibilityConfirmation: {
          status: decision.status,
          catalogVersion: decision.catalogVersion,
          confirmedAt,
        },
        lifeStage: item.lifeStage ?? 'unknown',
      });
      savedItems.push(item);
    } catch {
      // A later server rejection must not be treated as a complete success.
      // Do not auto-retry with record_existing or attempt subsequent items.
      failedItems.push({ ...item, message: '计划新增未通过服务器复核，没有保存成功。' });
      for (const pending of items.slice(index + 1)) {
        failedItems.push({ ...pending, message: '前一项未保存，剩余物种尚未尝试写入。' });
      }
      break;
    }
  }
  if (!savedItems.length) {
    throw new Error(failedItems[0]?.message || '本次规划加入未保存。');
  }
  return { aquarium: savedAquarium, review, savedItems, failedItems };
};
