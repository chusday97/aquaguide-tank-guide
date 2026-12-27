import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

class MemoryStorage {
  private values = new Map<string, string>();
  failWrites = false;
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.failWrites) throw new Error('quota exceeded');
    this.values.set(key, value);
  }
  removeItem(key: string) { this.values.delete(key); }
}

const localStorage = new MemoryStorage();
const eventTarget = new EventTarget();
const fakeWindow = Object.assign(eventTarget, { localStorage, setTimeout, clearTimeout });
Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });

const { LocalAquaGuideRepository } = await import('../src/services/repository/local-aquaguide.repository');
const { selectRepositoryMode } = await import('../src/services/repository/repository-mode');
const repository = new LocalAquaGuideRepository();

const aquarium = await repository.saveAquarium({ id: 'local-tank', name: '本地测试缸', fishes: [], waterType: 'Freshwater' });
assert.equal(aquarium.id, 'local-tank');
assert.equal((await repository.getAquariums()).length, 1);
const stateWithLocalTank = JSON.parse(localStorage.getItem('aquarium_app_state_v1') || '{}');
assert.equal(selectRepositoryMode(true, stateWithLocalTank), 'local', 'login must not bypass local migration confirmation');
assert.equal(selectRepositoryMode(true, { ...stateWithLocalTank, cloudMigrationConfirmed: true }), 'cloud');
assert.equal(selectRepositoryMode(true, { ...stateWithLocalTank, aquariums: [], feedingRecords: [{ id: 'feed-1' }] }), 'local', 'feeding history must keep the local repository until migration');
assert.equal(selectRepositoryMode(true, { ...stateWithLocalTank, aquariums: [], observationRecords: [{ id: 'observe-1' }] }), 'local', 'observation history must keep the local repository until migration');
assert.equal(selectRepositoryMode(true, { ...stateWithLocalTank, aquariums: [], riskOverrideRecords: [{ id: 'risk-1' }] }), 'local', 'risk override history must keep the local repository until migration');
assert.equal(selectRepositoryMode(true, { ...stateWithLocalTank, aquariums: [] }, true), 'local', 'care data stored under compatibility keys must keep the local repository until migration');

await repository.updateFavorite({ type: 'species', catalogKey: 'sp_0001', favorite: true });
assert.deepEqual(JSON.parse(localStorage.getItem('wishlistFishIds') || '[]'), ['sp_0001']);
assert.deepEqual(await repository.getFavorites('species'), [{ catalogKey: 'sp_0001' }]);
await repository.updateFavorite({ type: 'species', catalogKey: 'sp_0001', favorite: false });
assert.deepEqual(JSON.parse(localStorage.getItem('wishlistFishIds') || '[]'), []);
assert.deepEqual(await repository.getFavorites('species'), []);
await repository.updateFavorite({ type: 'care', catalogKey: 'care_21', title: '鱼缸日常科学换水', favorite: true });
const localCareFavorites = await repository.getFavorites('care');
assert.equal(localCareFavorites[0]?.catalogKey, 'care_21');
assert.equal(localCareFavorites[0]?.title, '鱼缸日常科学换水');
assert.equal(typeof localCareFavorites[0]?.favoritedAt, 'string');

const diagnosis = await repository.saveDiagnosis({
  diagnosisId: 'daily-local',
  createdAt: '2026-07-16T08:00:00.000Z',
  aquariumId: aquarium.id,
  problemType: '巡检',
  answers: {},
  resultSummary: '状态正常',
  riskLevel: '低风险',
  suggestedActions: [],
  missingInfo: [],
  followUpNotes: [],
});
assert.equal(diagnosis.diagnosisId, 'daily-local');
const reloadedDiagnosis = await repository.getDailyCheck(aquarium.id, '2026-07-16');
assert.equal(reloadedDiagnosis?.diagnosisId, 'daily-local');
const issueDiagnosis = await repository.saveDiagnosis({
  diagnosisId: 'issue-local',
  createdAt: '2026-07-16T09:00:00.000Z',
  aquariumId: aquarium.id,
  problemType: '鱼只异常',
  answers: { symptom: '呼吸急促' },
  resultSummary: '需要继续观察',
  riskLevel: '中风险',
  riskCode: 'medium',
  suggestedActions: ['继续观察'],
  missingInfo: [],
  followUpNotes: [],
});
assert.equal(issueDiagnosis.diagnosisId, 'issue-local');
const diagnosisHistory = await repository.getDiagnosisRecords(aquarium.id, 10);
assert.deepEqual(diagnosisHistory.map(record => record.diagnosisId), ['issue-local', 'daily-local']);
assert.deepEqual((await repository.getDiagnosisRecords(aquarium.id, 1)).map(record => record.diagnosisId), ['issue-local']);
const updatedIssueDiagnosis = await repository.updateDiagnosis({
  ...issueDiagnosis,
  followUpNotes: ['复查：没变化；下一步：继续观察'],
});
assert.equal(updatedIssueDiagnosis.version, 2);
assert.deepEqual(updatedIssueDiagnosis.followUpNotes, ['复查：没变化；下一步：继续观察']);
const diagnosisHistoryAfterUpdate = await repository.getDiagnosisRecords(aquarium.id, 10);
assert.equal(diagnosisHistoryAfterUpdate.filter(record => record.diagnosisId === 'issue-local').length, 1, 'diagnosis update must not append a duplicate record');
assert.deepEqual(diagnosisHistoryAfterUpdate.find(record => record.diagnosisId === 'issue-local')?.followUpNotes, ['复查：没变化；下一步：继续观察']);

const memorial = await repository.saveMemorial({ speciesCatalogKey: 'sp_0001', date: '2026-07-16', reason: '完成复盘' });
assert.equal(memorial.fishId, 'sp_0001');

const stocked = await repository.saveAquarium({
  ...aquarium,
  fishes: [{
    id: 'local-stock-1', fishId: 'sp_0001', quantity: 2,
    entryDate: '2026-07-16T00:00:00.000Z', lastWaterChangeDate: '2026-07-16T00:00:00.000Z',
    batches: [{ id: 'local-batch-1', quantity: 2, entryDate: '2026-07-16T00:00:00.000Z', lifeStage: 'adult', reproductiveState: 'normal', stateUpdatedAt: '2026-07-16T00:00:00.000Z' }],
  }],
});
const memorialUpdate = await repository.saveLivestockMemorial({ aquariumId: stocked.id, aquariumFishId: 'local-stock-1', batchId: 'local-batch-1', speciesCatalogKey: 'sp_0001', date: '2026-07-17', reason: '批次复盘', operationId: 'local-op-1' });
assert.equal(memorialUpdate.aquarium.fishes[0].quantity, 1, 'memorial and batch decrement must commit together');
await assert.rejects(
  repository.saveLivestockMemorial({ aquariumId: stocked.id, aquariumFishId: 'local-stock-1', batchId: 'local-batch-1', speciesCatalogKey: 'sp_wrong', date: '2026-07-17', reason: '错误物种', operationId: 'local-op-wrong' }),
  /物种与缸内记录不一致/,
);

const { patchLocalAppState } = await import('../src/services/storage/local-app-state');
patchLocalAppState({ currentAquariumId: stocked.id }, { debounce: true });
await repository.saveAquarium({ ...memorialUpdate.aquarium, name: '立即保存优先' });
await new Promise(resolve => setTimeout(resolve, 750));
assert.equal((await repository.getAquariums())[0].name, '立即保存优先', 'a queued stale snapshot must not overwrite a later immediate save');

const reminder = await repository.updateCareReminder({
  action: 'upsert',
  record: {
    sourceTopicId: 'guide_water',
    title: '换水',
    type: 'water_change',
    scheduledFor: '2026-07-17T08:00:00.000Z',
  },
});
assert.equal(reminder?.sourceTopicId, 'guide_water');
assert.equal((await repository.getCareReminders()).length, 1);

const careEvent = await repository.saveCareEvent({
  aquariumId: stocked.id,
  eventType: 'feeding',
  title: '记录喂食',
  payload: {},
  occurredAt: '2026-07-17T09:00:00.000Z',
  sourceType: 'feeding_record',
  sourceId: 'feed-1',
  isInferred: false,
  operationId: 'care-event:feed-1',
});
assert.equal((await repository.getCareEvents(stocked.id))[0].id, careEvent.id);
await repository.removeCareEventBySource({ aquariumId: stocked.id, sourceType: 'feeding_record', sourceId: 'feed-1', operationId: 'care-event-delete:feed-1' });
assert.equal((await repository.getCareEvents(stocked.id)).length, 0);

const { getRiskOverrideRecords, recordRiskOverride, LEGACY_RISK_OVERRIDE_STORAGE_KEY } = await import('../src/services/compatibility/risk-override-records.service');
localStorage.setItem(LEGACY_RISK_OVERRIDE_STORAGE_KEY, JSON.stringify([{
  id: 'legacy-risk-1',
  aquariumId: stocked.id,
  species: [{ fishId: 'sp_0001', name: '测试鱼', quantity: 1 }],
  status: 'not_recommended',
  reasons: [{ code: 'legacy-risk', title: '旧风险记录' }],
  ruleVersion: 'legacy-v1',
  confirmedAt: '2026-07-17T10:00:00.000Z',
}]));
const migratedRiskOverrides = getRiskOverrideRecords();
assert.equal(migratedRiskOverrides.length, 1);
assert.equal(migratedRiskOverrides[0].id, 'legacy-risk-1');
assert.equal(localStorage.getItem(LEGACY_RISK_OVERRIDE_STORAGE_KEY), null, 'legacy risk overrides must migrate into canonical App State');
assert.equal(JSON.parse(localStorage.getItem('aquarium_app_state_v1') || '{}').riskOverrideRecords.length, 1);

const recordedRiskOverride = recordRiskOverride({
  aquariumId: stocked.id,
  species: [{ fishId: 'sp_0001', name: '测试鱼', quantity: 2 }],
  status: 'caution',
  reasons: [{ code: 'manual-risk', title: '明确确认风险' }],
  ruleVersion: 'test-v1',
});
assert.equal(getRiskOverrideRecords()[0].id, recordedRiskOverride.id, 'new risk override must be written through canonical App State');

localStorage.failWrites = true;
await assert.rejects(
  repository.saveAquarium({ ...aquarium, name: '不应伪成功' }),
  /quota exceeded/,
  'local repository must reject when storage writes fail',
);
localStorage.failWrites = false;

const apiRepositorySource = readFileSync(resolve(import.meta.dirname, '../src/services/repository/api-aquaguide.repository.ts'), 'utf8');
const apiClientSource = readFileSync(resolve(import.meta.dirname, '../src/services/api/api-client.ts'), 'utf8');
const aquariumApiSource = readFileSync(resolve(import.meta.dirname, '../apps/api/src/routes/aquariums.ts'), 'utf8');
const atomicSplitMigration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/202607220002_atomic_livestock_batch_split.sql'), 'utf8');
const atomicMemorialMigration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/202607220003_atomic_livestock_memorial.sql'), 'utf8');
const atomicMergeMigration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/202607220004_atomic_livestock_batch_merge.sql'), 'utf8');
const mergeSignatureFixMigration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/202607220005_fix_livestock_batch_merge_signature.sql'), 'utf8');
const aquariumPageSource = readFileSync(resolve(import.meta.dirname, '../src/pages/Aquarium.tsx'), 'utf8');
const encyclopediaPageSource = readFileSync(resolve(import.meta.dirname, '../src/pages/Encyclopedia.tsx'), 'utf8');
const carePageSource = readFileSync(resolve(import.meta.dirname, '../src/pages/CareEncyclopedia.tsx'), 'utf8');
const atomicCareCompletionMigration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/202608090002_atomic_care_reminder_completion.sql'), 'utf8');
assert.doesNotMatch(apiRepositorySource, /supabase\.from\(/);
assert.match(apiRepositorySource, /apiRequest/);
assert.match(apiClientSource, /Bearer/);
assert.match(apiClientSource, /Idempotency-Key/);
assert.match(apiRepositorySource, /syncSpeciesBatches/);
assert.match(apiRepositorySource, /livestockMemorialAttempts/);
assert.match(apiRepositorySource, /this\.livestockMemorialAttempts\.get\(input\.operationId\)/);
assert.match(apiRepositorySource, /aquarium-species-batch-update/);
assert.match(apiRepositorySource, /aquarium-species-batch-split/);
assert.match(apiRepositorySource, /care-reminder-\$\{input\.action\}:\$\{input\.id\}:v\$\{version\}/);
assert.match(apiRepositorySource, /saveCareEvent/);
assert.match(apiRepositorySource, /removeCareEventBySource/);
assert.match(aquariumApiSource, /rpc\('split_aquarium_species_batch'/);
assert.doesNotMatch(aquariumApiSource, /原数量已尝试恢复/);
assert.match(atomicSplitMigration, /for update/);
assert.match(atomicSplitMigration, /new_batch_id/);
assert.match(atomicSplitMigration, /aquarium_species_id = expected_species_record_id/);
assert.match(atomicSplitMigration, /BATCH_VERSION_CONFLICT/);
assert.match(aquariumApiSource, /rpc\('record_livestock_memorial'/);
assert.match(atomicMemorialMigration, /for update/);
assert.match(atomicMemorialMigration, /insert into public\.memorial_records/);
assert.match(atomicMemorialMigration, /species_record\.species_catalog_key/);
assert.doesNotMatch(atomicMemorialMigration, /target_species_catalog_key/);
assert.match(apiRepositorySource, /aquarium-species-batch-merge/);
assert.match(aquariumApiSource, /rpc\('merge_aquarium_species_batches'/);
assert.match(atomicMergeMigration, /for update/);
assert.match(atomicMergeMigration, /final_life_stage/);
assert.match(atomicMergeMigration, /final_life_stage public\.aquarium_life_stage/);
assert.match(atomicMergeMigration, /final_reproductive_state public\.aquarium_reproductive_state/);
assert.match(mergeSignatureFixMigration, /drop function if exists public\.merge_aquarium_species_batches\(uuid, uuid, uuid, date, text, text, integer, integer\)/);
assert.match(apiRepositorySource, /targetLifeStage: increased\[0\]\.desired\.lifeStage/);
assert.match(atomicCareCompletionMigration, /complete_care_reminder_with_recurrence/);
assert.match(atomicCareCompletionMigration, /pg_advisory_xact_lock/);
assert.match(atomicCareCompletionMigration, /insert into public\.care_reminders/);
assert.match(atomicCareCompletionMigration, /insert into public\.idempotency_records/);
assert.ok(
  atomicCareCompletionMigration.indexOf('update public.care_reminders') < atomicCareCompletionMigration.indexOf('insert into public.idempotency_records'),
  'completion and next reminder must commit before the replay record in one transaction',
);
assert.match(aquariumPageSource, /getCurrentAquaGuideRepository/);
assert.match(aquariumPageSource, /recordExistingLivestock/);
assert.match(aquariumPageSource, /recordRiskOverride/);
assert.doesNotMatch(aquariumPageSource, /aquaguide:risk-overrides:v1/);
assert.doesNotMatch(aquariumPageSource, /commitAddFishItems/);
assert.doesNotMatch(encyclopediaPageSource, /persistAquariums/);
assert.doesNotMatch(encyclopediaPageSource, /loadAppStateFromStorage/);
assert.match(encyclopediaPageSource, /repository\.getAquariums\(\)/);
assert.match(encyclopediaPageSource, /action=plan-species/);
const buildTemplateHandler = aquariumPageSource.slice(
  aquariumPageSource.indexOf('const handleApplyBuildTemplate'),
  aquariumPageSource.indexOf('const handleToggleWaterChangeDate'),
);
assert.doesNotMatch(buildTemplateHandler, /saveAquariums|persistAquariums|appendSpeciesBatch|createSpeciesBatch/);
assert.match(buildTemplateHandler, /setAdditionIntent\('planned_addition'\)/);
assert.match(aquariumPageSource, /createAquariumOperationIdRef\.current/);
assert.match(aquariumPageSource, /compatibilityRecordOperationRef\.current/);
assert.match(aquariumPageSource, /smartSimulationOperationRef\.current/);
assert.match(encyclopediaPageSource, /calculatorRecordOperationRef\.current/);
assert.match(aquariumPageSource, /result\.failedItems\.length > 0/);
assert.match(encyclopediaPageSource, /recorded\.failedItems\.length > 0/);
assert.doesNotMatch(aquariumPageSource, /repositoryAquariums\.length === 0\) return/);
assert.match(aquariumPageSource, /if \(!active \|\| mode === 'cloud'\) return/);
assert.match(aquariumPageSource, /setActiveId\(current => normalized\.some[\s\S]{0,160}normalized\[0\]\?\.id \|\| ''/);
assert.match(aquariumPageSource, /生物已经记录；时间线暂未更新/);
assert.match(encyclopediaPageSource, /recorded\.savedItems\.forEach\(item => next\.add\(item\.fishId\)\)/);
assert.match(aquariumPageSource, /subscribeToRepositoryMode/);
assert.doesNotMatch(aquariumPageSource, /recordCareTimelineEvent\(/);
assert.doesNotMatch(aquariumPageSource, /completeCareReminder\(/);
assert.match(carePageSource, /getCurrentAquaGuideRepository/);
assert.match(carePageSource, /repository\.updateCareReminder\(\{ action: 'upsert'/);
assert.doesNotMatch(carePageSource, /upsertCareReminder\(/);
assert.match(aquariumPageSource, /if \(mode === 'local'\) setCareRemindersState\(getCareReminders\(\)\)/);

console.log('repository boundary verified: local compatibility and cloud API-only access');
