import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch100ProfileIds = [
  'sp_0007','sp_0008','sp_0009','sp_0026','sp_0187','sp_0427','sp_0454',
] as const;

const reviewed = (sourceIds: string[], note: string) => ({
  confidence: 'verified' as const,
  reviewStatus: 'reviewed' as const,
  sourceIds,
  reviewedAt: '2026-10-25',
  note,
});

export const phase2Batch100KnowledgeOverrides: Record<string, Partial<SpeciesKnowledgeProfile['knowledge']>> = {
  sp_0007: {
    environment: {
      waterType: 'freshwater',
      notes: ['六角恐龙是终生水生的淡水有尾两栖类，原生于墨西哥城谷地索奇米尔科湖区。','本批只保留淡水/全水生环境事实，不从旧模板继承通用热带鱼温度、pH 或换水阈值。'],
      evidence: reviewed(['adw-ambystoma-mexicanum','caudata-ambystoma-mexicanum'],'Exact-species ecology and husbandry establish a fully aquatic freshwater adult life stage.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 30, measurement: 'TL' },
      activityLevel: 'low',
      needsHidingPlaces: true,
      spaceNotes: ['ADW 与 Caudata Culture 均支持 20 多厘米级成体体长，部分个体可超过 30 cm。','空间重点是足够底面积、躲避/视觉屏障与全水生结构；本层不把单一养护示例换算为通用最低升数。'],
      evidence: reviewed(['adw-ambystoma-mexicanum','caudata-ambystoma-mexicanum'],'Exact-species adult size and fully aquatic space structure are supported without promoting one universal aquarium volume.'),
    },
    socialBehavior: {
      mode: 'solitary',
      territoriality: 'unknown',
      finNipping: 'unknown',
      swimmingPace: 'unknown',
      predationRisk: 'medium',
      summary: 'Animal Diversity Web 将六角恐龙记录为 solitary；其自然食性也可包含同类，因此不把合养视为默认社交需求。',
      evidence: reviewed(['adw-ambystoma-mexicanum'],'Exact-species behavior supports solitary mode; no aquarium minimum group size is inferred.'),
    },
  },
  sp_0008: {
    environment: {
      waterType: 'freshwater',
      temperatureRangeC: { min: 14, max: 20 },
      notes: ['东方蝾螈自然见于冷而安静的池塘、水井、梯田、沟渠等淡水环境。','成体高度水栖，适合冷凉、植被丰富、低流速的水域；Caudata Culture 明确建议避免长期高于约 23°C。'],
      evidence: reviewed(['caudata-cynops-orientalis','taipei-zoo-cynops-orientalis'],'Exact-species zoo and husbandry sources support cool, quiet freshwater habitat and highly aquatic adults.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 10.3, measurement: 'TL' },
      activityLevel: 'medium',
      needsCover: true,
      spaceNotes: ['台北市立动物园记录体长约 6–10 cm；Caudata Culture 记录成体约 6–10.3 cm。','成体以水域空间为主，同时保留少量可离水区域、密集水草和浮水植物；本层不设统一最低升数。'],
      evidence: reviewed(['caudata-cynops-orientalis','taipei-zoo-cynops-orientalis'],'Exact-species adult size and aquatic/limited-land structure are supported; no fish-style volume threshold is promoted.'),
    },
  },
  sp_0009: {
    environment: {
      waterType: 'unknown',
      notes: ['角蛙是大型地表性、掘穴型两栖类，生活在热带草地或森林的一时性水体附近。','关键是湿润可掘底材、陆栖空间与可进入的浅水区；不套鱼类 water-type husbandry。'],
      evidence: reviewed(['gex-ceratophrys-ornata'],'Exact-species husbandry establishes terrestrial/burrowing habitat near temporary water rather than a fish-style aquatic water class.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 18, measurement: 'TL' },
      activityLevel: 'low',
      needsCover: true,
      substrateNotes: ['使用可保持湿润且允许掘穴的底材，并提供浅水区/水盆；避免把本种按鱼缸升数表达空间。'],
      spaceNotes: ['GEX 记录雌体约 12–18 cm、雄体约 8–10 cm；以地表面积、底材深度和掘穴结构表达空间。'],
      evidence: reviewed(['gex-ceratophrys-ornata'],'Exact-species adult size and terrestrial burrowing enclosure structure are supported.'),
    },
    socialBehavior: {
      mode: 'solitary',
      territoriality: 'high',
      finNipping: 'unknown',
      swimmingPace: 'unknown',
      predationRisk: 'high',
      summary: 'GEX 明确记录本种领地意识强、会发生共食，除繁殖外应单独饲养。',
      evidence: reviewed(['gex-ceratophrys-ornata','doi-ceratophryidae-diet-2014'],'Exact-species husbandry plus ceratophryid diet evidence support strong conspecific predation/cannibalism risk and solitary default housing.'),
    },
  },
  sp_0026: {
    socialBehavior: {
      mode: 'variable',
      territoriality: 'medium',
      finNipping: 'unknown',
      swimmingPace: 'unknown',
      predationRisk: 'unknown',
      summary: 'Common pleco 幼体常显得温和，但成体会明显增强同类领地性；不把本种简单归为和平群游，也不设置硬性群体数量。',
      evidence: reviewed(['tfh-hypostomus-plecostomus'],'Exact-species husbandry notes that adults become quite territorial as they grow.'),
    },
  },
  sp_0187: {
    spaceAndGrowth: {
      adultLengthCm: { max: 8, measurement: 'TL' },
      activityLevel: 'medium',
      needsCover: true,
      spaceNotes: ['Quality Marine 记录成体略超过 3 英寸，并建议 30 US gallons 或更大的成熟海水缸。','保留原始 30-gallon 指导和“开放游动区 + 岩石躲避”结构，不强行转换成新的硬性升数阈值。'],
      evidence: reviewed(['quality-marine-chrysiptera-cyanea'],'Exact-species husbandry supports adult scale and a 30 US gallon minimum recommendation.'),
    },
  },
  sp_0427: {
    environment: {
      waterType: 'freshwater',
      notes: ['成虾是淡水两侧回游型虾类；幼体会经历需要盐分的海/河口阶段，但这不把成虾日常环境改写成汽水缸。','野外中上游微生境偏好松散巨砾/卵石间隙；2025 行为研究还记录其偏好水流、回避强光。'],
      evidence: reviewed(['nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025','jstage-caridina-multidentata-reproduction-2024'],'Exact-species adult freshwater amphidromous habitat and river microhabitat are supported; larval saline phase is life-cycle context only.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 5, measurement: 'TL' },
      activityLevel: 'medium',
      needsHidingPlaces: true,
      substrateNotes: ['优先提供卵石/石块间隙、附着面与可躲避结构；植被可作为间隙不足时的替代微生境。'],
      spaceNotes: ['成虾体长约 3–5 cm；本层不把观赏虾按鱼类最低升数表达空间。'],
      evidence: reviewed(['ada-caridina-multidentata','nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025'],'Exact-species adult size and microhabitat structure are supported; no fish-style minimum liters are promoted.'),
    },
  },
  sp_0454: {
    environment: {
      waterType: 'freshwater',
      notes: ['成虾是淡水两侧回游型虾类；幼体会经历需要盐分的海/河口阶段，但这不把成虾日常环境改写成汽水缸。','野外中上游微生境偏好松散巨砾/卵石间隙；2025 行为研究还记录其偏好水流、回避强光。'],
      evidence: reviewed(['nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025','jstage-caridina-multidentata-reproduction-2024'],'Duplicate catalog object shares the same exact-species adult freshwater amphidromous evidence set.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 5, measurement: 'TL' },
      activityLevel: 'medium',
      needsHidingPlaces: true,
      substrateNotes: ['优先提供卵石/石块间隙、附着面与可躲避结构；植被可作为间隙不足时的替代微生境。'],
      spaceNotes: ['成虾体长约 3–5 cm；本层不把观赏虾按鱼类最低升数表达空间。'],
      evidence: reviewed(['ada-caridina-multidentata','nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025'],'Duplicate catalog object shares the same exact-species adult size and microhabitat evidence set.'),
    },
  },
};

export const phase2Batch100Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0007: { environment: { status:'reviewed_supported', citationIds:['adw-ambystoma-mexicanum','caudata-ambystoma-mexicanum'], factEvidence:'Exact-species freshwater, fully aquatic adult ecology is established.' } },
  sp_0008: { environment: { status:'reviewed_supported', citationIds:['caudata-cynops-orientalis','taipei-zoo-cynops-orientalis'], factEvidence:'Exact-species cool, quiet freshwater habitat and highly aquatic adult ecology are established.' } },
  sp_0009: { environment: { status:'reviewed_supported', citationIds:['gex-ceratophrys-ornata'], factEvidence:'Exact-species terrestrial/burrowing environment near temporary water is established without forcing a fish-style water class.' } },
  sp_0427: {
    feeding: { status:'reviewed_supported', citationIds:['ada-caridina-multidentata'], factEvidence:'Exact-species adult aquarium record supports grazing algae/biofilm and scavenging leftovers/organic material; no fixed schedule, portion or feeding layer is inferred.' },
    environment: { status:'reviewed_supported', citationIds:['nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025','jstage-caridina-multidentata-reproduction-2024'], factEvidence:'Adult freshwater amphidromous habitat and exact river microhabitat are established; saline larval phase is life-cycle context only.' },
  },
  sp_0454: {
    feeding: { status:'reviewed_supported', citationIds:['ada-caridina-multidentata'], factEvidence:'Duplicate exact-species catalog object shares the same reviewed adult feeding evidence; no fixed schedule, portion or feeding layer is inferred.' },
    environment: { status:'reviewed_supported', citationIds:['nfu-caridina-multidentata-microhabitat-2023','jcb-caridina-multidentata-habitat-selection-2025','jstage-caridina-multidentata-reproduction-2024'], factEvidence:'Duplicate exact-species catalog object shares the same reviewed adult freshwater amphidromous habitat evidence.' },
  },
};
