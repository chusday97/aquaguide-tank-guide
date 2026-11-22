import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'batch23-worms-euphyllia-divisa';
const coralTraitsSource = 'coraltraits-fimbriaphyllia-divisa';
const coralsWorldSource = 'corals-world-fimbriaphyllia-divisa';
const phylogenySource = 'peerj-euphyllia-fimbriaphyllia-2017';
const lpsCultureSource = 'vietnam-lps-culture-2014';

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

export const phase2Batch89ProfileIds = ['sp_0322'] as const;

export const phase2Batch89Knowledge = {
  sp_0322: {
    sexIdentification: {
      title: '本轮不提供肉眼性别判断',
      summary: '本批次只验收 taxonomy、摄食、栖地、群体形态和相邻接触防御；不把生殖分类信息扩展成水族箱内可操作的公母识别。',
      points: ['如需繁殖或配子层面的判断，应使用 Fimbriaphyllia divisa 的专门生殖研究。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([wormsSource, phylogenySource], 'Batch89 does not promote a visual sex-identification protocol from taxonomy, colony morphology or phylogeny evidence.'),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 将旧组合 Euphyllia divisa 接到 accepted Fimbriaphyllia divisa；taxonomy bridge 仅用于确认来源指向同一物种。',
        'Coral Trait Database 的 exact-species 记录为附着型、zooxanthellate，常见于约 2–35 m、浑浊且较受保护的环境。',
        'Corals of the World 记录大型群体常见于浅水、浑浊环境，并常附着在垂直表面。',
        '不把遗留 23–26°C、pH 8.1–8.4 或属级培养实验数值升级为该物种的固定 aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, coralTraitsSource, coralsWorldSource],
        'Accepted-name taxonomy plus exact-species trait/habitat sources establish marine, attached, shallow/turbid/protected reef context without promoting legacy aquarium chemistry thresholds.',
      ),
    },
    socialBehavior: {
      mode: 'variable',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      swimmingPace: 'unknown',
      summary: '这里不是鱼类“领地性”问题，而是相邻珊瑚的接触竞争：Fimbriaphyllia 组可形成用于防御的扫帚触手，属级培养研究也记录 Euphyllia 对其他海水无脊椎具有攻击性。摆位应避免组织/触手直接接触，但本轮不生成固定厘米间距。',
      evidence: evidence(
        [phylogenySource, lpsCultureSource],
        'Peer-reviewed Fimbriaphyllia phylogeny/morphology records sweeper tentacles used for defense against adjacent corals; genus-level culture evidence supports contact aggression toward other marine aquarium invertebrates. This is coral contact-competition semantics, not fish territoriality.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'Corals of the World 记录群体可超过 1 m，呈 flabello-meandroid 形态，并在浅水浑浊环境中常附着于垂直表面。',
        '空间判断应围绕附着面、组织/触手完整伸展，以及与相邻珊瑚避免接触蛰伤；不使用鱼类式最低缸长/最低升数。',
        'PeerJ 的 Fimbriaphyllia 研究支持扫帚触手可显著延伸用于相邻防御，但不把“能延伸很远”换算成固定安全厘米值。',
      ],
      evidence: evidence(
        [coralsWorldSource, coralTraitsSource, phylogenySource],
        'Exact-species colony/habitat traits plus peer-reviewed Fimbriaphyllia sweeper-tentacle evidence support attachment, expansion and contact-clearance semantics without a fixed aquarium volume or spacing distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch89ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch89Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0322: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, coralTraitsSource, lpsCultureSource, phylogenySource],
      factEvidence: 'WoRMS and the 2017 phylogeny bridge historical Euphyllia divisa to accepted Fimbriaphyllia divisa. Coral Trait Database records the exact taxon as zooxanthellate. Peer-reviewed Euphyllia-group culture evidence supports mixed autotrophic photosynthesis plus heterotrophic prey capture, mucus filtering and dissolved-organic-matter uptake. The genus-level feeding evidence is used only for feeding-mode semantics; it does not authorize a fixed target-feeding frequency, portion rule or universal food menu for F. divisa.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, coralTraitsSource, coralsWorldSource],
      factEvidence: 'Accepted-name taxonomy plus exact-species professional trait/habitat sources establish a marine, attached coral occurring in shallow turbid/protected environments and commonly on vertical surfaces. Legacy 23–26°C, pH 8.1–8.4, 200 L and genus culture chemistry remain unpromoted.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [coralTraitsSource, coralsWorldSource, phylogenySource, lpsCultureSource],
      factEvidence: 'Batch89 does not infer one universal household care protocol, fixed feeding schedule, target-feeding quantity, numeric light/flow target, fixed coral spacing distance or minimum aquarium volume from trait, habitat, phylogeny or genus-level culture evidence.',
    },
  },
};
