import type { Aquarium, MemorialCauseCode } from '../../types';
import { normalizeSpeciesBatches } from '../aquarium/species-batches.service';
import type { AquaGuideRepository } from '../repository/aquaguide.repository';

export type CollectionMemorialInput = {
  speciesCatalogKey: string;
  date: string;
  causeCodes?: MemorialCauseCode[];
  reason?: string;
  operationId: string;
  batchId?: string;
};

type MemorialRepository = Pick<AquaGuideRepository,
  'getAquariums' | 'getMemorials' | 'saveMemorial' | 'saveLivestockMemorial'>;

type SpeciesBatchChoice = {
  aquariumId: string;
  aquariumFishId: string;
  batchId: string;
};

/** Fail closed for ambiguous owned livestock: a memorial must not decrement an arbitrary tank or batch. */
export const resolveCollectionMemorialSource = (
  aquariums: Aquarium[],
  speciesCatalogKey: string,
  requestedBatchId?: string,
): { kind: 'historical' } | { kind: 'livestock'; choice: SpeciesBatchChoice } => {
  const matches = aquariums.flatMap(aquarium => aquarium.fishes
    .filter(record => record.fishId === speciesCatalogKey && record.quantity > 0)
    .flatMap(record => normalizeSpeciesBatches(record)
      .filter(batch => batch.quantity > 0)
      .map(batch => ({
        aquariumId: aquarium.id,
        aquariumFishId: record.id,
        batchId: batch.id,
      }))));
  if (!matches.length) {
    if (requestedBatchId) throw new Error('指定的缸内批次已不存在，请刷新鱼缸后重新选择。');
    return { kind: 'historical' };
  }
  const resolved = requestedBatchId
    ? matches.filter(item => item.batchId === requestedBatchId)
    : matches;
  if (resolved.length !== 1) {
    throw new Error(
      '该物种在多个鱼缸或多个批次中仍有存量。请进入对应鱼缸选择具体批次登记，避免错误扣减。',
    );
  }
  return { kind: 'livestock', choice: resolved[0] };
};

const speciesQuantity = (aquariums: Aquarium[], speciesId: string) => aquariums.reduce(
  (sum, aquarium) => sum + aquarium.fishes
    .filter(record => record.fishId === speciesId)
    .reduce((count, record) => count + Math.max(0, record.quantity), 0),
  0,
);

/** Only the repository can apply the transactional inventory decrement and persistent memorial write. */
export async function saveCollectionMemorialWithInventory(
  repository: MemorialRepository,
  input: CollectionMemorialInput,
): Promise<{
  kind: 'historical' | 'livestock';
  verified: boolean;
  quantityBefore: number;
  quantityAfter: number;
  recordId: string;
}> {
  const before = await repository.getAquariums();
  const destination = resolveCollectionMemorialSource(
    before,
    input.speciesCatalogKey,
    input.batchId,
  );
  const quantityBefore = speciesQuantity(before, input.speciesCatalogKey);
  const fields = {
    speciesCatalogKey: input.speciesCatalogKey,
    date: input.date,
    causeCodes: input.causeCodes,
    reason: input.reason,
  };
  const saved = destination.kind === 'livestock'
    ? (await repository.saveLivestockMemorial({
      ...fields,
      ...destination.choice,
      operationId: input.operationId,
    })).record
    : await repository.saveMemorial(fields);
  // A successful write is not enough. Read back both resources without issuing another write.
  // A delayed read-back does not authorize a duplicate submission.
  let verified = false;
  let quantityAfter = quantityBefore;
  try {
    const [aquariums, memorials] = await Promise.all([
      repository.getAquariums(),
      repository.getMemorials(),
    ]);
    quantityAfter = speciesQuantity(aquariums, input.speciesCatalogKey);
    verified = memorials.some(item => item.id === saved.id)
      && quantityAfter === quantityBefore - (destination.kind === 'livestock' ? 1 : 0);
  } catch {
    // Unknown read-back status: the earlier write might have succeeded, so do not retry it.
  }
  return {
    kind: destination.kind,
    verified,
    quantityBefore,
    quantityAfter,
    recordId: saved.id,
  };
}
