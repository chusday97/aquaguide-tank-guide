import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'batch34-worms-protula-bispiralis';
const zootaxaSource = 'zootaxa-protula-bispiralis-2012';
const afcdSource = 'afcd-protula-bispiralis';
const seaLifeBaseSource = 'sealifebase-protula-bispiralis';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

export const phase2Batch95ProfileIds = ['sp_0194'] as const;

export const phase2Batch95Knowledge = {
  sp_0194: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 保持 Protula bispiralis 为 accepted species；当前 catalog 已正确归入珊瑚/海水无脊椎，因此历史 review 文案中的“海水鱼”只作为旧审计背景，不是当前 identity 问题。',
        'Zootaxa 的香港标本来自约 6 m 深岩缝；AFCD 将其列为热带太平洋珊瑚礁常见的管栖多毛类。',
        '不把遗留 23–26°C、pH 8.1–8.4、80 L 或通用珊瑚光照/水流模板升级为 exact-species aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, zootaxaSource, afcdSource],
        'Accepted identity plus exact-species field/government records support a marine reef-associated, rock-crevice tube worm. Legacy aquarium chemistry and minimum-volume values are not promoted.',
      ),
    },
    socialBehavior: {
      mode: 'solitary',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      summary: 'AFCD 的 exact-species 页面明确写明 Protula bispiralis 通常独居。这里仅保留自然独居语义，不把它转换成鱼类式 Peaceful/Aggressive 等级，也不推导固定混养数量或间距。',
      evidence: evidence(
        [afcdSource],
        'Government exact-species record directly supports usually-solitary occurrence; it does not establish fish-style aggression, territory or a household stocking rule.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: [
        'Zootaxa 的 exact-species 标本记录于岩缝，并描述其分泌/居住于白色钙质管；Serpulidae 本身是固着管栖多毛类。',
      ],
      spaceNotes: [
        'AFCD 记录该物种的大型钙质管可达约 20 cm 长、1 cm 宽；这用于描述结构占位，不换算成家庭水族箱最低升数。',
        '空间判断应优先保留稳定管体附着/容纳位置以及羽冠完全伸展的余量，而不是沿用遗留 80 L。',
      ],
      evidence: evidence(
        [zootaxaSource, afcdSource],
        'Exact-species peer-reviewed/government records support calcareous-tube occupancy, rock-crevice placement and tube scale without authorizing a fixed aquarium volume, tank length or clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch95ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch95Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0194: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [afcdSource, seaLifeBaseSource],
      factEvidence: 'AFCD explains that serpulid tentacle crowns perform ciliary suspension feeding and places P. bispiralis explicitly in that family context; SeaLifeBase records exact-species filter feeding. Batch95 therefore supports suspension/filter feeding but removes the coral-template implication that light itself is food and does not invent a fixed commercial food, 1–2 week schedule, portion rule, feeding layer or avoid-food list.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, zootaxaSource, afcdSource],
      factEvidence: 'Exact-species authority establishes a marine reef-associated serpulid recorded from rock crevices, with a calcareous tube and tropical-Pacific reef occurrence. Legacy 23–26°C, pH 8.1–8.4 and 80 L are not promoted as reviewed aquarium thresholds.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [zootaxaSource, afcdSource, seaLifeBaseSource],
      factEvidence: 'Available exact-species and family-mechanism evidence does not establish one universal household feeding frequency, particle size/menu, numeric light/flow target, minimum aquarium volume or spacing rule. Those fields remain absent rather than inheriting the generic coral template.',
    },
  },
};
