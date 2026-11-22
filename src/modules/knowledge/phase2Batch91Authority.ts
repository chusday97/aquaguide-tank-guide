import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'worms-radianthus-crispa';
const zootaxaSource = 'zootaxa-radianthus-crispa-2024';
const churaumiSource = 'churaumi-heteractis-crispa';
const feedingStudySource = 'bms-heteractis-crispa-feeding-2012';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

const unknownEvidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'unknown',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

export const phase2Batch91ProfileIds = ['sp_0325'] as const;

export const phase2Batch91Knowledge = {
  sp_0325: {
    sexIdentification: {
      title: '外观不能可靠区分雌雄',
      summary: '冲绳美丽海水族馆的 exact-species 记录明确指出，本种仅凭外观难以区分雌雄；馆方使用专门方法识别并完成繁殖。',
      points: ['不要根据体色、触手颜色或体型直接判断性别。'],
      confidence: 'verified',
      source: { type: 'species_data', label: '冲绳美丽海水族馆繁殖记录', confidence: 'verified' },
      reliableFromLifeStage: 'unknown',
      evidence: evidence(
        [wormsSource, churaumiSource],
        'WoRMS bridges the accepted Radianthus crispa identity to historical Heteractis crispa usage; Okinawa Churaumi Aquarium explicitly states that sex is difficult to distinguish from external appearance.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 与 2024 Zootaxa 修订将当前 accepted name 记录为 Radianthus crispa；历史 Heteractis crispa 资料仅在该 taxonomy bridge 下使用。',
        '2024 Zootaxa 的 exact-species field guide 显示不同海域微栖地存在差异：印度洋个体常把足盘/柱体埋入邻近硬礁的沙穴，太平洋个体更常直接位于前礁硬底。',
        '冲绳美丽海水族馆记录其广布于印度洋—西太平洋珊瑚礁，并与体内虫黄藻共生。',
        '不把遗留 24–27°C、pH 8.1–8.4、所谓“必须强光”或实验培养水温升级为 exact-species 通用 aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, zootaxaSource, churaumiSource],
        'Accepted-name taxonomy plus exact-species field and institutional records establish marine reef habitat, geographically variable sand/hard-substrate microhabitats and photosymbiosis without promoting legacy aquarium chemistry or lighting thresholds.',
      ),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '本种是多种小丑鱼的宿主，太平洋野外个体也可与石珊瑚发生空间竞争；但这些事实不足以建立家庭水族箱中的同种群养、鱼式领地性、固定攻击距离或通用混养规则。',
      evidence: unknownEvidence(
        [zootaxaSource, churaumiSource],
        'Exact-species host associations and field space-competition observations do not establish a universal aquarium conspecific social mode, territoriality score, contact-aggression distance or stocking rule.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        '冲绳美丽海水族馆记录本种口盘直径可达约 50 cm，是大型宿主海葵。',
        '2024 Zootaxa 记录触手可延长至约 200 mm，并显示其可根据海域占据沙穴邻硬礁或前礁硬底两类典型微栖地。',
        '空间判断应围绕足盘可稳定附着/埋藏、口盘与触手完整展开，以及避免把周围空间压缩到组织持续接触；不使用鱼类式最低缸长或最低升数。',
        '50 cm 野外/展示体型和实验容器尺寸均不自动换算成固定家庭水族箱最低体积。',
      ],
      evidence: evidence(
        [zootaxaSource, churaumiSource],
        'Exact-species body size, tentacle morphology and sand/hard-substrate microhabitat evidence support placement and expansion semantics, not a household-aquarium minimum volume or fixed clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch91ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch91Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0325: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, churaumiSource, feedingStudySource],
      factEvidence: 'The accepted Radianthus crispa identity is bridged to historical Heteractis crispa sources. Okinawa Churaumi Aquarium confirms endosymbiotic zooxanthellae and photosynthate uptake. A peer-reviewed 12-week exact-species experiment on captive-bred juveniles found that supplemental heterotrophic feeding increased growth relative to unfed juveniles, while feeding three times weekly did not outperform weekly feeding. This supports mixed photosymbiotic plus heterotrophic nutrition, but the juvenile experiment does not authorize the legacy adult shrimp/fish menu, 1–2-week schedule, portion rule or feeding-layer template.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, zootaxaSource, churaumiSource],
      factEvidence: 'Current taxonomy and exact-species field/institutional evidence establish an Indo-West Pacific marine reef anemone occupying both sandy pockets adjacent to hard reef and hard fore-reef substrate depending on region. Legacy 24–27°C, pH 8.1–8.4, 320 L and generic strong-light claims remain unpromoted.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [zootaxaSource, churaumiSource, feedingStudySource],
      factEvidence: 'Batch91 does not infer one universal household care protocol, adult feeding frequency/menu/portion, numeric light or flow target, fixed spacing distance, or minimum aquarium volume from field microhabitat, institutional display records or a juvenile feeding experiment.',
    },
  },
};
