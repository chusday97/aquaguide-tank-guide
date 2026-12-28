import assert from 'node:assert/strict';
import type { AquaGuideRepository } from '../src/services/repository/aquaguide.repository';
import { loadCollectionOverviewFromRepository } from '../src/services/collection/collection.service';

const speciesFavorites = Array.from({ length: 5 }, (_, index) => ({
  id: `species-favorite-${index}`,
  type: 'species' as const,
  catalogKey: `sp_00${11 + index}`,
  title: `species-${index}`,
  favoritedAt: `2026-10-${String(10 + index).padStart(2, '0')}T08:00:00.000Z`,
  version: 1,
}));
const careFavorites = Array.from({ length: 3 }, (_, index) => ({
  id: `care-favorite-${index}`,
  type: 'care' as const,
  catalogKey: `care-${index}`,
  title: `care-${index}`,
  favoritedAt: `2026-10-${String(20 + index).padStart(2, '0')}T08:00:00.000Z`,
  version: 1,
}));

const repository = {
  async getFavorites(type: 'species' | 'care') {
    return type === 'species' ? speciesFavorites : careFavorites;
  },
  async getAquariums() {
    return [{
      id: 'cloud-overview-tank',
      name: '云端收藏测试缸',
      fishes: [{
        id: 'cloud-overview-stock',
        fishId: 'sp_0011',
        quantity: 1,
        entryDate: '2026-10-01T08:00:00.000Z',
      }],
      dimensions: { length: '60', width: '35', height: '35' },
      waterType: 'Freshwater' as const,
      targetTemperature: '24',
      waterChangeHistory: ['2026-10-01', '2026-10-08', '2026-10-15'],
      equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
    }];
  },
  async getCareReminders() { return []; },
  async getCareEvents() { return []; },
  async getDiagnosisRecords(aquariumId: string) {
    if (aquariumId !== 'cloud-overview-tank') return [];
    return [{
      id: 'cloud-overview-diagnosis-row',
      diagnosisId: 'cloud-overview-diagnosis',
      createdAt: '2026-10-20T08:00:00.000Z',
      aquariumId,
      source: { type: 'home' as const },
      problemType: '巡检',
      answers: {},
      resultSummary: '状态稳定',
      riskLevel: '低风险',
      riskCode: 'low' as const,
      suggestedActions: ['继续观察'],
      missingInfo: [],
      followUpNotes: [],
    }];
  },
  async getMemorials() {
    return [{
      id: 'cloud-overview-memorial',
      fishId: 'sp_0012',
      date: '2026-10-18T12:00:00.000Z',
      reason: '云端纪念复盘',
      causeCodes: ['water_quality_change'] as const,
      version: 2,
    }];
  },
} as unknown as AquaGuideRepository;

const overview = await loadCollectionOverviewFromRepository(repository, 'cloud');

assert.equal(overview.source, 'cloud');
assert.equal(overview.wishlistIds.length, 5);
assert.equal(Object.keys(overview.careFavorites).length, 3);
assert.deepEqual(overview.memorials.map(record => record.id), ['cloud-overview-memorial']);
assert.equal(overview.history.events.some(event => event.sourceId === 'cloud-overview-memorial'), true);
assert.equal(overview.achievements.find(item => item.id === 'wishlist_collector')?.unlocked, true, 'cloud wishlist must drive wishlist milestone');
assert.equal(overview.achievements.find(item => item.id === 'care_learner')?.unlocked, true, 'cloud saved guides must drive care milestone');
assert.equal(overview.achievements.find(item => item.id === 'life_reflection')?.unlocked, true, 'cloud memorial must drive reflection milestone');
assert.equal(overview.achievements.find(item => item.id === 'first_daily_check')?.unlocked, true, 'cloud diagnosis records must drive patrol milestone');
assert.equal(overview.achievements.find(item => item.id === 'water_change_routine')?.unlocked, true, 'cloud aquarium history must drive water-change milestone');

console.log('collection overview repository boundary PASS: favorites, history, memorials and milestones are derived from one repository-backed source');
