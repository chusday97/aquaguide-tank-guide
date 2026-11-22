import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const ocaSource = 'taiwan-oca-lysmata-amboinensis';
const georgiaSource = 'georgia-aquarium-lysmata-amboinensis';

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

export const phase2Batch80ProfileIds = ['sp_0188'] as const;

export const phase2Batch80Knowledge = {
  sp_0188: {
    sexIdentification: {
      title: '本轮不扩展性别识别协议',
      summary: '现有来源可说明该种的基础生物学，但本批次不把生殖资料扩展成用户可操作的性别识别规则。',
      points: ['如需性别识别，应单独验收特征、适用阶段与误判边界。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([ocaSource, georgiaSource], 'Batch80 does not promote a sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: 'exact-species 资料明确其会建立清洁站并与多种鱼类形成清洁互利关系，但不足以建立同种群体数量或库存规则。',
      evidence: unknownEvidence(
        [ocaSource, georgiaSource],
        'Cleaning symbiosis is directly supported; it does not establish a universal conspecific group-size, pair, solitary or stocking rule.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Taiwan Ocean Conservation Administration records the species from rocky reef habitat at about 20–30 m, especially lower-flow areas.',
        'Georgia Aquarium records rocky crevices and holes, with a broad 1–40 m depth context.',
        'These exact-species institutional sources establish marine reef habitat, not numeric aquarium temperature, pH, hardness or salinity optima.',
      ],
      evidence: evidence(
        [ocaSource, georgiaSource],
        'Independent exact-species institutional sources support saltwater rocky-reef/crevice habitat and cleaning-station ecology without inventing aquarium water-chemistry thresholds.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { min: 5, max: 6.4, measurement: 'unknown' },
      activityLevel: 'unknown',
      spaceNotes: [
        'Taiwan OCA reports total length about 5 cm; Georgia Aquarium reports a common length of 2.5 inches (6.4 cm).',
        'Rock crevices/holes and cleaning-station structure are directly supported habitat features.',
        'No minimum aquarium liters or tank length is inferred from adult size, depth or reef habitat.',
      ],
      evidence: evidence(
        [ocaSource, georgiaSource],
        'Exact-species institutional sources support adult size and crevice/cleaning-station habitat structure only; no household-aquarium minimum volume is established.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch80ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch80Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0188: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [ocaSource, georgiaSource],
      factEvidence: 'Exact-species institutional sources directly record feeding by cleaning parasites, dead/old skin or injured tissue from fish, with Georgia Aquarium also listing small crustaceans and worms. This supports animal-based cleaner/scavenger feeding, not the legacy algae + cooked-vegetable menu or fixed feeding schedule.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [ocaSource, georgiaSource],
      factEvidence: 'The species is directly documented in Indo-Pacific marine rocky-reef crevices/holes and cleaning stations. No numeric aquarium temperature, pH, hardness, salinity or minimum liters is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [ocaSource, georgiaSource],
      factEvidence: 'Batch80 does not infer a complete captive-care protocol, numeric water chemistry, minimum aquarium volume, fixed feeding schedule or conspecific stocking rule.',
    },
  },
};
