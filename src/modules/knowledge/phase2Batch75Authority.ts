import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-23';
const fishbase = 'batch39-fishbase-nannostomus-beckfordi';
const fishipedia = 'fishipedia-nannostomus-beckfordi-husbandry';
const seriouslyFish = 'seriouslyfish-nannostomus-beckfordi-husbandry';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

const unknownEvidence = (sourceId: string, note: string): KnowledgeFieldEvidence => ({
  confidence: 'unknown',
  reviewStatus: 'reviewed',
  sourceIds: [sourceId],
  reviewedAt,
  note,
});

const unknownSex: SpeciesKnowledgeProfile['knowledge']['sexIdentification'] = {
  title: '本轮不提供稳定的公母辨别规则',
  summary: 'Batch75 只裁决环境、空间和喂食来源冲突，不把外观描述扩展成稳定性别判断。',
  points: ['不凭未复核的外观差异推断性别。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence(fishbase, 'Batch75 does not promote a sex-identification rule.'),
};

const unknownSocial: SpeciesKnowledgeProfile['knowledge']['socialBehavior'] = {
  mode: 'unknown',
  summary: '本轮不把群养数量或雄鱼互动扩展成新的 Compatibility 社会行为权威。',
  evidence: unknownEvidence(
    seriouslyFish,
    'Group/community observations are retained in source context only; Batch75 does not add a new social-behavior authority surface.',
  ),
};

export const phase2Batch75ProfileIds = ['sp_0473'] as const;

export const phase2Batch75Knowledge = {
  sp_0473: {
    sexIdentification: unknownSex,
    socialBehavior: unknownSocial,
    environment: {
      waterType: 'freshwater',
      temperatureRangeC: { min: 24, max: 26 },
      phRange: { min: 6, max: 6.8 },
      notes: [
        'Fishipedia aquarium-maintenance guidance supplies the 24–26°C and pH 6.0–6.8 core husbandry range; this remains aligned with the existing reviewed Compatibility authority.',
        'Seriously Fish records a broader 21–27°C and pH 5.0–8.0 husbandry envelope. Temperature is retained through the existing contextual-caution mechanism rather than replacing the core range.',
        'The broader pH envelope is recorded as context only. Batch75 does not introduce a new global contextual-pH architecture because pH range disagreement is already cautionary rather than a hard pair block.',
      ],
      evidence: evidence(
        [fishipedia, seriouslyFish, fishbase],
        'The apparent source conflict is resolved as core aquarium-maintenance guidance versus a broader tolerated husbandry envelope, not as mutually exclusive facts.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 6.5, measurement: 'SL' },
      minVolumeLiters: 80,
      activityLevel: 'unknown',
      spaceNotes: [
        'Fishipedia recommends 80 L for aquarium maintenance in a group context; Batch75 keeps that reviewed group-aware minimum.',
        'Seriously Fish gives a 45 × 30 cm minimum aquarium base. That footprint is retained as contextual husbandry information and is not converted into or substituted for the 80 L group recommendation.',
      ],
      evidence: evidence(
        [fishipedia, seriouslyFish, fishbase],
        'FishBase supports 6.5 cm maximum SL; Fishipedia supplies the reviewed 80 L group-aware maintenance recommendation; Seriously Fish supplies contextual minimum footprint only.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch75ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch75Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0473: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [seriouslyFish, fishbase, fishipedia],
      factEvidence: 'Exact-species sources agree on a small-animal/micropredatory diet: tiny invertebrates, zooplankton, worms/crustaceans/insects, with suitable dried foods plus small live/frozen foods in aquaria. Batch75 removes the generic omnivore schedule/template and promotes only directly supported food types.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [seriouslyFish, fishipedia],
      factEvidence: 'Batch75 resolves environment/space/feeding source semantics but does not infer a universal feeding frequency, portion rule, feeding layer, avoid-food list or broader care protocol.',
    },
  },
};
