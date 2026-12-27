import { Router } from 'express';
import {
  aquariumComponentCreateSchema,
  aquariumComponentUpdateSchema,
  aquariumCreateSchema,
  aquariumEquipmentUpsertSchema,
  aquariumSpeciesCreateSchema,
  aquariumSpeciesBatchCreateSchema,
  aquariumSpeciesBatchSplitSchema,
  aquariumSpeciesBatchMergeSchema,
  aquariumSpeciesBatchRemovalSchema,
  livestockMemorialCreateSchema,
  aquariumSpeciesBatchUpdateSchema,
  aquariumSpeciesUpdateSchema,
  aquariumUpdateSchema,
  uuidSchema,
  versionSchema,
} from '../../../../packages/contracts/src/index';
import { requireAuth } from '../auth';
import {
  authenticatedRequest,
  beginIdempotentWrite,
  camelize,
  deterministicUuid,
  finishIdempotentWrite,
  getRequestHash,
  requireIdempotencyKey,
  snakeize,
  throwDatabaseError,
  throwMissingOrVersionConflict,
  userClientFor,
} from '../data-utils';
import { ApiError, asyncRoute, sendData } from '../http';
import { resolveLivestockMemorialReplay } from '../livestock-memorial-replay';
import { throwLivestockAdditionRpcError } from '../livestock-addition-error';
import type { DomainSpeciesFact } from '../../../../packages/domain-rules/src';
import { fishData } from '../../../../src/data/fishData';
import { LOCAL_CATALOG_VERSION } from '../../../../src/data/catalogVersion';
import { evaluateTankCompatibility, getCompatibilityDecision } from '../../../../src/services/compatibility/compatibility.service';
import { evaluateCompatibilityDecision } from '../../../../src/modules/knowledge/compatibilityKnowledge';
import { buildCompatibilityResolutionTargets } from '../../../../src/services/compatibility/compatibility-decision-plan.service';
import {
  createCompatibilityAiCombinationAssessment,
  createCompatibilityAiShadowAssessment,
  getCompatibilityAiProviderReadiness,
} from '../compatibility-ai-reasoner';
import { buildCompatibilityProductAssessment } from '../compatibility-ai-product';
import type { Aquarium } from '../../../../src/types';

type DbRow = Record<string, any>;

const parseId = (value: string, label: string) => {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', `${label}无效。`);
  return parsed.data;
};

const mapAquarium = (row: DbRow) => ({
  ...camelize<DbRow>(row),
  species: (row.aquarium_species || []).filter((item: DbRow) => !item.deleted_at).map(mapAquariumSpecies),
  equipment: (row.aquarium_equipment || []).find((item: DbRow) => !item.deleted_at)
    ? camelize((row.aquarium_equipment || []).find((item: DbRow) => !item.deleted_at))
    : undefined,
  components: (row.aquarium_components || []).filter((item: DbRow) => !item.deleted_at).map((item: DbRow) => camelize(item)),
  aquariumSpecies: undefined,
  aquariumEquipment: undefined,
  aquariumComponents: undefined,
});

const mapAquariumSpecies = (row: DbRow) => ({
  ...camelize<DbRow>(row),
  batches: (row.aquarium_species_batches || [])
    .filter((item: DbRow) => !item.deleted_at)
    .map((item: DbRow) => camelize(item)),
  aquariumSpeciesBatches: undefined,
});

const aquariumSpeciesSelect = '*,aquarium_species_batches(*)';
const aquariumSelect = `*,aquarium_species(${aquariumSpeciesSelect}),aquarium_equipment(*),aquarium_components(*)`;

const getOwnedSpeciesRecord = async (client: ReturnType<typeof userClientFor>, aquariumId: string, recordId: string) => {
  const { data, error } = await client
    .from('aquarium_species')
    .select(aquariumSpeciesSelect)
    .eq('id', recordId)
    .eq('aquarium_id', aquariumId)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throwDatabaseError(error, '暂时无法读取缸内物种。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到这条缸内物种记录。');
  return data as DbRow;
};

export const normalizeCatalogWaterType = (value: unknown): DomainSpeciesFact['waterType'] => {
  if (typeof value !== 'string') return 'unknown';
  const normalized = value.trim().toLowerCase();
  return normalized === 'freshwater' || normalized === 'saltwater' || normalized === 'brackish' ? normalized : 'unknown';
};

export const readPublishedCatalogCompatibilityContext = async ({
  client,
  aquariumId,
  speciesCatalogKey,
  catalogVersion,
}: {
  client: Pick<ReturnType<typeof userClientFor>, 'from'>;
  aquariumId: string;
  speciesCatalogKey: string;
  catalogVersion: string;
}) => {
  if (catalogVersion !== LOCAL_CATALOG_VERSION) {
    throw new ApiError(409, 'VERSION_CONFLICT', '混养复核使用的 Catalog 已过期，请刷新后重新判断。');
  }

  const { data: aquarium, error: aquariumError } = await client
    .from('aquariums')
    .select('water_type,length_cm,width_cm,height_cm,target_temperature_c,ph,hardness_dgh,aquarium_species(species_catalog_key,quantity,deleted_at)')
    .eq('id', aquariumId)
    .is('deleted_at', null)
    .maybeSingle();
  if (aquariumError || !aquarium) {
    throw new ApiError(
      aquariumError ? 503 : 404,
      aquariumError ? 'COMPATIBILITY_INFORMATION_REQUIRED' : 'NOT_FOUND',
      aquariumError ? '鱼缸事实暂时无法用于混养复核。' : '没有找到这个鱼缸。',
    );
  }

  const catalogByKey = new Map(fishData.map(species => [species.id, species]));
  const candidateSpecies = catalogByKey.get(speciesCatalogKey);
  if (!candidateSpecies) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '当前物种不在已审核 Catalog 中，请刷新后重新判断。');
  }

  const existingRows = (aquarium.aquarium_species || [])
    .filter((item: DbRow) => !item.deleted_at && typeof item.species_catalog_key === 'string');
  const unresolvedExisting = existingRows.find((item: DbRow) => !catalogByKey.has(item.species_catalog_key));
  if (unresolvedExisting) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '鱼缸中存在未能映射到当前 Catalog 的物种，请先确认物种信息。');
  }

  const waterType = normalizeCatalogWaterType(aquarium.water_type);
  const length = Number(aquarium.length_cm);
  const width = Number(aquarium.width_cm);
  const height = Number(aquarium.height_cm);
  const tank: Aquarium = {
    id: aquariumId,
    name: 'server-compatibility-check',
    fishes: [],
    ...(waterType === 'freshwater' ? { waterType: 'Freshwater' as const } : {}),
    ...(waterType === 'saltwater' ? { waterType: 'Saltwater' as const } : {}),
    ...(length > 0 && width > 0 && height > 0 ? {
      dimensions: { length: String(length), width: String(width), height: String(height) },
    } : {}),
    ...(aquarium.target_temperature_c != null ? { targetTemperature: String(aquarium.target_temperature_c) } : {}),
    ...(aquarium.ph != null ? { ph: String(aquarium.ph) } : {}),
    ...(aquarium.hardness_dgh != null ? { hardnessDgh: String(aquarium.hardness_dgh) } : {}),
  };

  const existingSpecies = existingRows.map((item: DbRow) => ({
    species: catalogByKey.get(item.species_catalog_key)!,
    quantity: Number(item.quantity) > 0 ? Number(item.quantity) : 1,
  }));
  const result = evaluateTankCompatibility({
    tank,
    existingSpecies: existingSpecies.map(item => ({
      species: item.species,
      record: { quantity: item.quantity },
    })),
    candidateSpecies,
    intent: 'planned_addition',
  });
  return {
    tank,
    candidateSpecies,
    existingSpecies,
    result,
    decision: getCompatibilityDecision(result, 'planned_addition'),
  };
};

export const readPublishedCatalogDecision = async (
  input: Parameters<typeof readPublishedCatalogCompatibilityContext>[0],
) => (await readPublishedCatalogCompatibilityContext(input)).decision;

/** Planned stocking is a separate permission from the visible risk verdict.
 * Evaluate this BEFORE add_aquarium_livestock RPC. Existing livestock recording
 * remains factual and does not invoke planned-addition authorisation. */
export const assertPlannedAdditionServerPolicy = (
  addPolicy: ReturnType<typeof getCompatibilityDecision>['addPolicy'],
): void => {
  if (addPolicy === 'complete_information') {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED',
      '缺少已审核的直接配对依据；请保留为备选，不能直接记录为已入缸。');
  }
  if (addPolicy === 'block') {
    throw new ApiError(409, 'COMPATIBILITY_BLOCKED', '当前混养判断禁止规划加入该物种。');
  }
  if (addPolicy !== 'allow' && addPolicy !== 'confirm') {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '混养新增许可状态未知，请重新复核。');
  }
};

export type PlannedCompatibilityItem = {
  speciesCatalogKey: string;
  quantity: number;
};

export const parseCompatibilityPlannedItems = (value: unknown): PlannedCompatibilityItem[] => {
  const raw = (Array.isArray(value) ? value : [value])
    .flatMap(item => typeof item === 'string' ? item.split(',') : [])
    .map(item => item.trim())
    .filter(Boolean);
  if (raw.length > 12) {
    throw new ApiError(400, 'VALIDATION_ERROR', '一次最多评估 12 个规划物种。');
  }
  const grouped = new Map<string, number>();
  for (const token of raw) {
    const separator = token.lastIndexOf(':');
    const speciesCatalogKey = (separator >= 0 ? token.slice(0, separator) : token).trim();
    const quantityRaw = separator >= 0 ? token.slice(separator + 1).trim() : '1';
    const quantity = Number(quantityRaw);
    if (!speciesCatalogKey || !Number.isInteger(quantity) || quantity < 1 || quantity > 500) {
      throw new ApiError(400, 'VALIDATION_ERROR', '规划物种参数无效，请使用 speciesCatalogKey:quantity。');
    }
    const combinedQuantity = (grouped.get(speciesCatalogKey) || 0) + quantity;
    if (combinedQuantity > 500) {
      throw new ApiError(400, 'VALIDATION_ERROR', '同一规划物种的合计数量不能超过 500。');
    }
    grouped.set(speciesCatalogKey, combinedQuantity);
  }
  return Array.from(grouped, ([speciesCatalogKey, quantity]) => ({ speciesCatalogKey, quantity }));
};

export const readPublishedCatalogCombinationContext = async ({
  client,
  aquariumId,
  catalogVersion,
  plannedItems,
}: {
  client: Pick<ReturnType<typeof userClientFor>, 'from'>;
  aquariumId: string;
  catalogVersion: string;
  plannedItems: PlannedCompatibilityItem[];
}) => {
  if (catalogVersion !== LOCAL_CATALOG_VERSION) {
    throw new ApiError(409, 'VERSION_CONFLICT', '混养复核使用的 Catalog 已过期，请刷新后重新判断。');
  }

  const { data: aquarium, error: aquariumError } = await client
    .from('aquariums')
    .select('water_type,length_cm,width_cm,height_cm,target_temperature_c,ph,hardness_dgh,aquarium_species(species_catalog_key,quantity,deleted_at)')
    .eq('id', aquariumId)
    .is('deleted_at', null)
    .maybeSingle();
  if (aquariumError || !aquarium) {
    throw new ApiError(
      aquariumError ? 503 : 404,
      aquariumError ? 'COMPATIBILITY_INFORMATION_REQUIRED' : 'NOT_FOUND',
      aquariumError ? '鱼缸事实暂时无法用于混养复核。' : '没有找到这个鱼缸。',
    );
  }

  const catalogByKey = new Map(fishData.map(species => [species.id, species]));
  const existingRows = (aquarium.aquarium_species || [])
    .filter((item: DbRow) => !item.deleted_at && typeof item.species_catalog_key === 'string');
  const unresolvedExisting = existingRows.find((item: DbRow) => !catalogByKey.has(item.species_catalog_key));
  if (unresolvedExisting) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '鱼缸中存在未能映射到当前 Catalog 的物种，请先确认物种信息。');
  }
  const unresolvedPlanned = plannedItems.find(item => !catalogByKey.has(item.speciesCatalogKey));
  if (unresolvedPlanned) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '规划列表中存在不在当前 Catalog 的物种，请刷新后重新判断。');
  }

  const waterType = normalizeCatalogWaterType(aquarium.water_type);
  const length = Number(aquarium.length_cm);
  const width = Number(aquarium.width_cm);
  const height = Number(aquarium.height_cm);
  const tank: Aquarium = {
    id: aquariumId,
    name: 'server-compatibility-combination-check',
    fishes: [],
    ...(waterType === 'freshwater' ? { waterType: 'Freshwater' as const } : {}),
    ...(waterType === 'saltwater' ? { waterType: 'Saltwater' as const } : {}),
    ...(length > 0 && width > 0 && height > 0 ? {
      dimensions: { length: String(length), width: String(width), height: String(height) },
    } : {}),
    ...(aquarium.target_temperature_c != null ? { targetTemperature: String(aquarium.target_temperature_c) } : {}),
    ...(aquarium.ph != null ? { ph: String(aquarium.ph) } : {}),
    ...(aquarium.hardness_dgh != null ? { hardnessDgh: String(aquarium.hardness_dgh) } : {}),
  };

  const combined = new Map<string, {
    species: (typeof fishData)[number];
    existingQuantity: number;
    plannedQuantity: number;
  }>();
  for (const row of existingRows) {
    const species = catalogByKey.get(row.species_catalog_key)!;
    const quantity = Number(row.quantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ApiError(
        400,
        'COMPATIBILITY_INFORMATION_REQUIRED',
        '鱼缸中存在无效的生物数量，请先修正记录后再判断。',
      );
    }
    const current = combined.get(species.id);
    combined.set(species.id, {
      species,
      existingQuantity: (current?.existingQuantity || 0) + quantity,
      plannedQuantity: current?.plannedQuantity || 0,
    });
  }
  for (const planned of plannedItems) {
    const species = catalogByKey.get(planned.speciesCatalogKey)!;
    const current = combined.get(species.id);
    combined.set(species.id, {
      species,
      existingQuantity: current?.existingQuantity || 0,
      plannedQuantity: (current?.plannedQuantity || 0) + planned.quantity,
    });
  }
  const items = Array.from(combined.values()).map(item => ({
    ...item,
    quantity: item.existingQuantity + item.plannedQuantity,
    origin: item.existingQuantity > 0 && item.plannedQuantity > 0
      ? 'mixed' as const
      : item.plannedQuantity > 0
        ? 'planned' as const
        : 'existing' as const,
  }));
  if (items.length === 0) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '当前鱼缸和规划列表都没有可评估物种。');
  }
  if (items.length > 24) {
    throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '当前组合超过单次评估上限，请分批复核。');
  }

  const decision = evaluateCompatibilityDecision({
    tank,
    items: items.map(item => ({
      species: item.species,
      quantity: item.quantity,
      origin: item.origin === 'existing' ? 'existing' : 'candidate',
    })),
  });

  return { tank, items, decision };
};

export const aquariumsRouter = Router();
aquariumsRouter.use((request, response, next) => (
  request.path.startsWith('/aquariums') ? requireAuth(request, response, next) : next()
));
aquariumsRouter.use((request, _response, next) => {
  if (request.path.startsWith('/aquariums') && request.method !== 'GET') requireIdempotencyKey(request);
  next();
});

aquariumsRouter.get('/aquariums', asyncRoute(async (request, response) => {
  const client = userClientFor(request);
  const { data, error } = await client
    .from('aquariums')
    .select(aquariumSelect)
    .is('deleted_at', null)
    .order('created_at');
  if (error) throwDatabaseError(error, '鱼缸数据暂时无法加载。');
  return sendData(request, response, (data || []).map(mapAquarium));
}));

aquariumsRouter.post('/aquariums', asyncRoute(async (request, response) => {
  const parsed = aquariumCreateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '鱼缸信息不完整。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  const userId = authenticatedRequest(request).authUser.id;

  if (idempotency.replay?.resourceId) {
    const { data } = await client.from('aquariums').select(aquariumSelect).eq('id', idempotency.replay.resourceId).maybeSingle();
    if (data) return sendData(request, response, mapAquarium(data));
  }

  const id = deterministicUuid(`${userId}:aquarium:${idempotency.key}`);
  const { data, error } = await client
    .from('aquariums')
    .insert({ id, owner_id: userId, ...snakeize(parsed.data) })
    .select(aquariumSelect)
    .single();
  if (error || !data) throwDatabaseError(error, '鱼缸没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'aquarium', id, 201);
  return sendData(request, response, mapAquarium(data), 201);
}));

aquariumsRouter.get('/aquariums/compatibility-ai-readiness', (request, response) => (
  sendData(request, response, {
    mode: 'shadow',
    ...getCompatibilityAiProviderReadiness(),
  })
));

aquariumsRouter.get('/aquariums/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id, '鱼缸标识');
  const client = userClientFor(request);
  const { data, error } = await client.from('aquariums').select(aquariumSelect).eq('id', id).is('deleted_at', null).maybeSingle();
  if (error) throwDatabaseError(error, '鱼缸数据暂时无法加载。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到这个鱼缸。');
  return sendData(request, response, mapAquarium(data));
}));

aquariumsRouter.get('/aquariums/:id/compatibility-ai-shadow/:speciesCatalogKey', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const catalogVersion = typeof request.query.catalogVersion === 'string' ? request.query.catalogVersion : '';
  const context = await readPublishedCatalogCompatibilityContext({
    client: userClientFor(request),
    aquariumId,
    speciesCatalogKey: request.params.speciesCatalogKey,
    catalogVersion,
  });
  const shadow = await createCompatibilityAiShadowAssessment({
    deterministicResult: context.result,
    tank: context.tank,
    existingSpecies: context.existingSpecies,
    candidateSpecies: context.candidateSpecies,
  });
  return sendData(request, response, shadow);
}));

aquariumsRouter.get('/aquariums/:id/compatibility-assessment', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const catalogVersion = typeof request.query.catalogVersion === 'string' ? request.query.catalogVersion : '';
  const plannedItems = parseCompatibilityPlannedItems(request.query.planned);
  const context = await readPublishedCatalogCombinationContext({
    client: userClientFor(request),
    aquariumId,
    catalogVersion,
    plannedItems,
  });
  const assessmentMode = context.items.some(item => item.plannedQuantity > 0)
    ? 'planned_addition' as const
    : 'current_tank' as const;
  const shadow = await createCompatibilityAiCombinationAssessment({
    deterministicResult: context.decision.aggregateResult,
    tank: context.tank,
    items: context.items,
    assessmentMode,
    resolutionTargets: buildCompatibilityResolutionTargets(context.decision, assessmentMode),
  });
  const assessment = buildCompatibilityProductAssessment(context.decision, shadow, assessmentMode);
  return sendData(request, response, {
    ...assessment,
    species: context.items.map(item => ({
      catalogKey: item.species.id,
      name: item.species.name,
      quantity: item.quantity,
      origin: item.origin,
      existingQuantity: item.existingQuantity,
      plannedQuantity: item.plannedQuantity,
    })),
  });
}));

aquariumsRouter.patch('/aquariums/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id, '鱼缸标识');
  const parsed = aquariumUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '鱼缸更新内容无效。', parsed.error.flatten());
  const { version, ...updates } = parsed.data;
  const client = userClientFor(request);
  const { data, error } = await client
    .from('aquariums')
    .update(snakeize(updates))
    .eq('id', id)
    .eq('version', version)
    .is('deleted_at', null)
    .select(aquariumSelect)
    .maybeSingle();
  if (error) throwDatabaseError(error, '鱼缸没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquariums', id);
  return sendData(request, response, mapAquarium(data));
}));

aquariumsRouter.delete('/aquariums/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id, '鱼缸标识');
  const parsed = versionSchema.safeParse(Number(request.query.version));
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '删除鱼缸需要当前版本。');
  const client = userClientFor(request);
  const { data, error } = await client
    .from('aquariums')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('version', parsed.data)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle();
  if (error) throwDatabaseError(error, '鱼缸没有删除成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquariums', id);
  return sendData(request, response, { deleted: true });
}));

aquariumsRouter.post('/aquariums/:id/species', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const parsed = aquariumSpeciesCreateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '入缸物种信息无效。', parsed.error.flatten());
  const client = userClientFor(request);
  if (parsed.data.intent === 'planned_addition') {
    const confirmation = parsed.data.compatibilityConfirmation;
    if (!confirmation || !parsed.data.catalogVersion || confirmation.catalogVersion !== parsed.data.catalogVersion) {
      throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '规划加入前需要同一 Catalog 版本的混养复核结果。');
    }
    const serverDecision = await readPublishedCatalogDecision({
      client,
      aquariumId,
      speciesCatalogKey: parsed.data.speciesCatalogKey,
      catalogVersion: parsed.data.catalogVersion,
    });
    if (serverDecision.status !== confirmation.status) {
      throw new ApiError(409, 'VERSION_CONFLICT', '混养复核结果已变化，请刷新后重新判断。');
    }
    // Even an explicitly confirmed caution cannot bypass the reviewed
    // direct-positive PairRule gate. Risk status and stocking policy differ.
    assertPlannedAdditionServerPolicy(serverDecision.addPolicy);
    if (serverDecision.status === 'not_recommended') {
      throw new ApiError(409, 'COMPATIBILITY_BLOCKED', '当前混养复核阻止规划加入该物种。');
    }
    if (serverDecision.status === 'insufficient_data') {
      throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '当前混养资料不足，请补充信息后重新判断。');
    }
    if (serverDecision.status === 'caution' && !confirmation.confirmedAt) {
      throw new ApiError(400, 'COMPATIBILITY_INFORMATION_REQUIRED', '谨慎混养需要明确确认后才能加入。');
    }
  }
  const userId = authenticatedRequest(request).authUser.id;
  const operationKey = requireIdempotencyKey(request);
  const recordId = deterministicUuid(`${userId}:${aquariumId}:species:${operationKey}`);
  const batchId = deterministicUuid(`${userId}:${aquariumId}:${parsed.data.speciesCatalogKey}:batch:${operationKey}`);
  const { data: operationRows, error: operationError } = await client.rpc('add_aquarium_livestock', {
    target_aquarium_id: aquariumId,
    target_species_catalog_key: parsed.data.speciesCatalogKey,
    target_quantity: parsed.data.quantity,
    target_entry_date: parsed.data.entryDate,
    target_last_water_change_at: parsed.data.lastWaterChangeAt ?? null,
    target_life_stage: parsed.data.lifeStage,
    target_reproductive_state: parsed.data.reproductiveState,
    new_species_record_id: recordId,
    new_batch_id: batchId,
    operation_key: operationKey,
    operation_request_hash: getRequestHash(request),
  });
  if (operationError) throwLivestockAdditionRpcError(operationError);
  const savedRecordId = operationRows?.[0]?.species_record_id as string | undefined;
  if (!savedRecordId) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种记录已经提交，但暂时无法确认保存结果。');

  const created = await getOwnedSpeciesRecord(client, aquariumId, savedRecordId);
  return sendData(request, response, mapAquariumSpecies(created), 201);
}));

aquariumsRouter.patch('/aquariums/:id/species/:recordId', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const parsed = aquariumSpeciesUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种更新内容无效。', parsed.error.flatten());
  const { version, quantity, ...updates } = parsed.data;
  const client = userClientFor(request);
  const current = await getOwnedSpeciesRecord(client, aquariumId, recordId);
  if (current.version !== version) throw new ApiError(409, 'VERSION_CONFLICT', '这条物种记录已更新，请刷新后重试。');

  let parentVersion = version;
  if (quantity !== undefined) {
    const activeBatches = (current.aquarium_species_batches || []).filter((item: DbRow) => !item.deleted_at);
    if (activeBatches.length !== 1) {
      throw new ApiError(409, 'VERSION_CONFLICT', '这个物种已有多个批次，请调整具体批次的数量。');
    }
    const batch = activeBatches[0];
    const { data: updatedBatch, error: batchError } = await client
      .from('aquarium_species_batches')
      .update({ quantity })
      .eq('id', batch.id)
      .eq('version', batch.version)
      .is('deleted_at', null)
      .select('id')
      .maybeSingle();
    if (batchError) throwDatabaseError(batchError, '物种数量没有更新成功。');
    if (!updatedBatch) throw new ApiError(409, 'VERSION_CONFLICT', '这个体态批次已更新，请刷新后重试。');
    const refreshed = await getOwnedSpeciesRecord(client, aquariumId, recordId);
    parentVersion = refreshed.version;
    if (Object.keys(updates).length === 0) return sendData(request, response, mapAquariumSpecies(refreshed));
  }

  const { data, error } = await client.from('aquarium_species').update(snakeize(updates)).eq('id', recordId).eq('aquarium_id', aquariumId).eq('version', parentVersion).is('deleted_at', null).select('*').maybeSingle();
  if (error) throwDatabaseError(error, '物种数量没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_species', recordId);
  return sendData(request, response, mapAquariumSpecies(await getOwnedSpeciesRecord(client, request.params.id, recordId)));
}));

aquariumsRouter.delete('/aquariums/:id/species/:recordId', asyncRoute(async (request, response) => {
  parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const parsed = versionSchema.safeParse(Number(request.query.version));
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '删除物种需要当前版本。');
  const client = userClientFor(request);
  const { data, error } = await client.from('aquarium_species').update({ deleted_at: new Date().toISOString() }).eq('id', recordId).eq('aquarium_id', request.params.id).eq('version', parsed.data).is('deleted_at', null).select('id').maybeSingle();
  if (error) throwDatabaseError(error, '物种没有移出鱼缸。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_species', recordId);
  return sendData(request, response, { deleted: true });
}));

aquariumsRouter.post('/aquariums/:id/species/:recordId/batches', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const parsed = aquariumSpeciesBatchCreateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '体态批次信息无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  const userId = authenticatedRequest(request).authUser.id;
  await getOwnedSpeciesRecord(client, aquariumId, recordId);

  if (idempotency.replay?.resourceId) {
    const { data } = await client.from('aquarium_species_batches').select('*').eq('id', idempotency.replay.resourceId).maybeSingle();
    if (data) return sendData(request, response, camelize(data));
  }

  const id = deterministicUuid(`${userId}:${recordId}:batch:${idempotency.key}`);
  const { data, error } = await client.from('aquarium_species_batches').insert({
    id,
    aquarium_species_id: recordId,
    ...snakeize(parsed.data),
    state_updated_at: new Date().toISOString(),
  }).select('*').single();
  if (error || !data) throwDatabaseError(error, '体态批次没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'aquarium_species_batch', id, 201);
  return sendData(request, response, camelize(data), 201);
}));

aquariumsRouter.patch('/aquariums/:id/species/:recordId/batches/:batchId', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const batchId = parseId(request.params.batchId, '批次标识');
  const parsed = aquariumSpeciesBatchUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '体态更新内容无效。', parsed.error.flatten());
  const client = userClientFor(request);
  await getOwnedSpeciesRecord(client, aquariumId, recordId);
  const { version, ...updates } = parsed.data;
  const stateChanged = updates.lifeStage !== undefined || updates.reproductiveState !== undefined;
  const { data, error } = await client.from('aquarium_species_batches').update({
    ...snakeize(updates),
    ...(stateChanged ? { state_updated_at: new Date().toISOString() } : {}),
  }).eq('id', batchId).eq('aquarium_species_id', recordId).eq('version', version).is('deleted_at', null).select('*').maybeSingle();
  if (error) throwDatabaseError(error, '体态批次没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_species_batches', batchId);
  return sendData(request, response, camelize(data));
}));

aquariumsRouter.post('/aquariums/:id/species/:recordId/batches/:batchId/split', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const batchId = parseId(request.params.batchId, '批次标识');
  const parsed = aquariumSpeciesBatchSplitSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '拆分批次信息无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  const userId = authenticatedRequest(request).authUser.id;
  await getOwnedSpeciesRecord(client, aquariumId, recordId);

  if (idempotency.replay?.resourceId) {
    const { data } = await client.from('aquarium_species_batches').select('*').eq('aquarium_species_id', recordId).is('deleted_at', null).order('created_at');
    return sendData(request, response, (data || []).map(item => camelize(item)));
  }

  const newId = deterministicUuid(`${userId}:${recordId}:split:${idempotency.key}`);
  const { data, error } = await client.rpc('split_aquarium_species_batch', {
    source_batch_id: batchId,
    expected_species_record_id: recordId,
    source_version: parsed.data.sourceVersion,
    split_quantity: parsed.data.quantity,
    split_entry_date: parsed.data.entryDate ?? null,
    split_life_stage: parsed.data.lifeStage,
    split_reproductive_state: parsed.data.reproductiveState,
    new_batch_id: newId,
  });
  if (error?.message?.includes('BATCH_VERSION_CONFLICT')) throw new ApiError(409, 'VERSION_CONFLICT', '这个批次已更新，请刷新后再拆分。');
  if (error?.message?.includes('INVALID_SPLIT_QUANTITY')) throw new ApiError(400, 'VALIDATION_ERROR', '拆分数量必须小于原批次数量。');
  if (error) throwDatabaseError(error, '批次没有拆分成功，数量保持不变。');
  await finishIdempotentWrite(request, idempotency, 'aquarium_species_batch', newId, 201);
  return sendData(request, response, (data || []).map(item => camelize(item)), 201);
}));

aquariumsRouter.post('/aquariums/:id/species/:recordId/batches/:batchId/merge', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const targetBatchId = parseId(request.params.batchId, '目标批次标识');
  const parsed = aquariumSpeciesBatchMergeSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '合并批次信息无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  await getOwnedSpeciesRecord(client, aquariumId, recordId);
  if (idempotency.replay?.resourceId) {
    const { data } = await client.from('aquarium_species_batches').select('*').eq('aquarium_species_id', recordId).is('deleted_at', null).order('created_at');
    return sendData(request, response, (data || []).map(item => camelize(item)));
  }
  const { data, error } = await client.rpc('merge_aquarium_species_batches', {
    expected_species_record_id: recordId,
    target_batch_id: targetBatchId,
    source_batch_id: parsed.data.sourceBatchId,
    final_entry_date: parsed.data.targetEntryDate,
    final_life_stage: parsed.data.targetLifeStage,
    final_reproductive_state: parsed.data.targetReproductiveState,
    target_version: parsed.data.targetVersion,
    source_version: parsed.data.sourceVersion,
  });
  if (error?.message?.includes('BATCH_VERSION_CONFLICT')) throw new ApiError(409, 'VERSION_CONFLICT', '批次已更新，请刷新后再合并。');
  if (error) throwDatabaseError(error, '批次没有合并成功，数量保持不变。');
  await finishIdempotentWrite(request, idempotency, 'aquarium_species_batch', targetBatchId, 200);
  return sendData(request, response, (data || []).map(item => camelize(item)));
}));

aquariumsRouter.delete('/aquariums/:id/species/:recordId/batches/:batchId', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const batchId = parseId(request.params.batchId, '批次标识');
  const parsed = versionSchema.safeParse(Number(request.query.version));
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '删除批次需要当前版本。');
  const client = userClientFor(request);
  const parent = await getOwnedSpeciesRecord(client, aquariumId, recordId);
  const activeBatches = (parent.aquarium_species_batches || []).filter((item: DbRow) => !item.deleted_at);
  const { data, error } = await client.from('aquarium_species_batches').update({ deleted_at: new Date().toISOString() }).eq('id', batchId).eq('aquarium_species_id', recordId).eq('version', parsed.data).is('deleted_at', null).select('id').maybeSingle();
  if (error) throwDatabaseError(error, '批次没有删除成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_species_batches', batchId);
  return sendData(request, response, { deleted: true, speciesRemoved: activeBatches.length === 1 });
}));

aquariumsRouter.post('/aquariums/:id/species/:recordId/batches/:batchId/remove', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const batchId = parseId(request.params.batchId, '批次标识');
  const parsed = aquariumSpeciesBatchRemovalSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '移出数量必须是正整数。', parsed.error.flatten());
  const client = userClientFor(request);
  const operationKey = requireIdempotencyKey(request);
  const { error } = await client.rpc('remove_aquarium_species_batch_quantity', {
    expected_aquarium_id: aquariumId,
    expected_species_record_id: recordId,
    target_batch_id: batchId,
    removal_quantity: parsed.data.quantity,
    operation_key: operationKey,
    operation_request_hash: getRequestHash(request),
  });
  if (error?.message?.includes('INVALID_REMOVAL_QUANTITY')) throw new ApiError(400, 'VALIDATION_ERROR', '移出数量超出当前批次范围。');
  if (error?.message?.includes('INVALID_OPERATION_KEY') || error?.message?.includes('INVALID_REQUEST_HASH')) throw new ApiError(400, 'VALIDATION_ERROR', '移出操作标识无效。');
  if (error?.message?.includes('DUPLICATE_OPERATION_KEY')) throw new ApiError(409, 'DUPLICATE_RESOURCE', '这个操作号已经用于另一项移出操作。');
  if (error?.message?.includes('BATCH_NOT_FOUND')) throw new ApiError(404, 'NOT_FOUND', '没有找到需要移出的批次。');
  if (error) throwDatabaseError(error, '缸内物种数量没有更新成功。');
  const { data: aquarium, error: aquariumError } = await client
    .from('aquariums')
    .select(aquariumSelect)
    .eq('id', aquariumId)
    .is('deleted_at', null)
    .maybeSingle();
  if (aquariumError) throwDatabaseError(aquariumError, '鱼缸数据暂时无法刷新。');
  if (!aquarium) throw new ApiError(404, 'NOT_FOUND', '没有找到当前鱼缸。');
  return sendData(request, response, mapAquarium(aquarium));
}));

aquariumsRouter.post('/aquariums/:id/species/:recordId/batches/:batchId/memorial', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const recordId = parseId(request.params.recordId, '物种记录标识');
  const batchId = parseId(request.params.batchId, '批次标识');
  const parsed = livestockMemorialCreateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '生命纪念内容无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  const userId = authenticatedRequest(request).authUser.id;
  const memorialId = deterministicUuid(`${userId}:${recordId}:memorial:${idempotency.key}`);
  const replay = await resolveLivestockMemorialReplay({
    resourceId: idempotency.replay?.resourceId || memorialId,
    replayRequired: Boolean(idempotency.replay?.resourceId),
    loadReplay: async (resourceId) => {
      const { data, error } = await client.from('memorial_records').select('*').eq('id', resourceId).maybeSingle();
      if (error) throwDatabaseError(error, '已保存的生命纪念暂时无法读取。');
      if (data && (
        data.species_catalog_key !== parsed.data.speciesCatalogKey
        || data.memorial_date !== parsed.data.memorialDate
        || JSON.stringify(data.cause_codes || []) !== JSON.stringify(parsed.data.causeCodes)
        || (data.reason || undefined) !== parsed.data.reason
        || (data.observation || undefined) !== parsed.data.observation
        || (data.improvement || undefined) !== parsed.data.improvement
      )) throw new ApiError(409, 'DUPLICATE_RESOURCE', '这个操作号已经用于另一条生命纪念。');
      return data;
    },
    assertOwnedSpecies: async () => { await getOwnedSpeciesRecord(client, aquariumId, recordId); },
  });
  if (replay) return sendData(request, response, camelize(replay), idempotency.replay?.responseStatus || 201);
  const { data, error } = await client.rpc('record_livestock_memorial', {
    target_aquarium_id: aquariumId,
    target_species_record_id: recordId,
    target_batch_id: batchId,
    target_batch_version: parsed.data.batchVersion,
    target_memorial_date: parsed.data.memorialDate,
    target_cause_codes: parsed.data.causeCodes,
    target_observation: parsed.data.observation ?? null,
    target_reason: parsed.data.reason ?? null,
    target_improvement: parsed.data.improvement ?? null,
    new_memorial_id: memorialId,
  }).single();
  if (error?.message?.includes('BATCH_VERSION_CONFLICT')) throw new ApiError(409, 'VERSION_CONFLICT', '这个批次已更新，请刷新后再记录。');
  if (error || !data) throwDatabaseError(error, '生命纪念没有保存成功，缸内数量保持不变。');
  await finishIdempotentWrite(request, idempotency, 'memorial_record', memorialId, 201);
  return sendData(request, response, camelize(data), 201);
}));

aquariumsRouter.put('/aquariums/:id/equipment', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const parsed = aquariumEquipmentUpsertSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '设备信息无效。', parsed.error.flatten());
  const client = userClientFor(request);
  const { version, ...updates } = parsed.data;

  if (version) {
    const { data, error } = await client.from('aquarium_equipment').update(snakeize(updates)).eq('aquarium_id', aquariumId).eq('version', version).is('deleted_at', null).select('*').maybeSingle();
    if (error) throwDatabaseError(error, '设备信息没有更新成功。');
    if (!data) {
      const { data: existing } = await client.from('aquarium_equipment').select('id').eq('aquarium_id', aquariumId).is('deleted_at', null).maybeSingle();
      if (!existing) throw new ApiError(404, 'NOT_FOUND', '没有找到鱼缸设备记录。');
      throw new ApiError(409, 'VERSION_CONFLICT', '设备信息已更新，请刷新后重试。');
    }
    return sendData(request, response, camelize(data));
  }

  const { data, error } = await client.from('aquarium_equipment').insert({ aquarium_id: aquariumId, ...snakeize(updates) }).select('*').single();
  if (error || !data) throwDatabaseError(error, '设备信息没有保存成功。');
  return sendData(request, response, camelize(data), 201);
}));

aquariumsRouter.post('/aquariums/:id/components', asyncRoute(async (request, response) => {
  const aquariumId = parseId(request.params.id, '鱼缸标识');
  const parsed = aquariumComponentCreateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '环境配置无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = userClientFor(request);
  const userId = authenticatedRequest(request).authUser.id;
  if (idempotency.replay?.resourceId) {
    const { data } = await client.from('aquarium_components').select('*').eq('id', idempotency.replay.resourceId).maybeSingle();
    if (data) return sendData(request, response, camelize(data));
  }
  const id = deterministicUuid(`${userId}:${aquariumId}:component:${idempotency.key}`);
  const { data, error } = await client.from('aquarium_components').insert({ id, aquarium_id: aquariumId, ...snakeize(parsed.data) }).select('*').single();
  if (error || !data) throwDatabaseError(error, '环境配置没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'aquarium_component', id, 201);
  return sendData(request, response, camelize(data), 201);
}));

aquariumsRouter.patch('/aquariums/:id/components/:componentId', asyncRoute(async (request, response) => {
  parseId(request.params.id, '鱼缸标识');
  const componentId = parseId(request.params.componentId, '配置标识');
  const parsed = aquariumComponentUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '环境配置更新无效。', parsed.error.flatten());
  const { version, ...updates } = parsed.data;
  const client = userClientFor(request);
  const { data, error } = await client.from('aquarium_components').update(snakeize(updates)).eq('id', componentId).eq('aquarium_id', request.params.id).eq('version', version).is('deleted_at', null).select('*').maybeSingle();
  if (error) throwDatabaseError(error, '环境配置没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_components', componentId);
  return sendData(request, response, camelize(data));
}));

aquariumsRouter.delete('/aquariums/:id/components/:componentId', asyncRoute(async (request, response) => {
  parseId(request.params.id, '鱼缸标识');
  const componentId = parseId(request.params.componentId, '配置标识');
  const parsed = versionSchema.safeParse(Number(request.query.version));
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '删除配置需要当前版本。');
  const client = userClientFor(request);
  const { data, error } = await client.from('aquarium_components').update({ deleted_at: new Date().toISOString() }).eq('id', componentId).eq('aquarium_id', request.params.id).eq('version', parsed.data).is('deleted_at', null).select('id').maybeSingle();
  if (error) throwDatabaseError(error, '环境配置没有删除成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'aquarium_components', componentId);
  return sendData(request, response, { deleted: true });
}));
