import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch70ProfileIds = ['sp_0318','sp_0319'] as const;

const reviewedAt = '2026-10-23';
const evidence = (sourceIds: string[], note: string, confidence: 'verified' | 'derived' = 'verified') => ({
  confidence,
  reviewStatus: 'reviewed' as const,
  sourceIds,
  reviewedAt,
  note,
});

const unknownSex = (sourceIds: string[]): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供外观性别判断',
  summary: '本轮来源用于珊瑚的培养环境、营养方式和相邻生物交互，不把繁殖研究扩展成肉眼公母判断。',
  points: ['需要繁殖或配子层面的判断时，应使用物种专属生殖资料。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '性别字段未纳入本轮', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: evidence(sourceIds, 'LPS Culture Wave does not promote sex-identification claims from husbandry/culture evidence.', 'derived'),
});

const aggressiveLpsSocial = (
  exactSourceIds: string[],
  exactNote: string,
): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'variable',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  swimmingPace: 'unknown',
  summary: '不是“群游/独居”问题，而是相邻无脊椎的接触竞争。培养研究将该属描述为会攻击其他海水无脊椎；摆位必须为组织和触手伸展留下隔离空间。' + exactNote,
  evidence: evidence(
    ['vietnam-lps-culture-2014', ...exactSourceIds],
    'Peer-reviewed culture evidence supports aggressive interaction with other marine aquarium invertebrates; exact-species evidence supplies morphology/habitat context. No fish-like territoriality score is inferred.',
    'derived',
  ),
});

const lpsSpace = (
  exactSourceIds: string[],
  notes: string[],
): SpeciesKnowledgeProfile['knowledge']['spaceAndGrowth'] => ({
  activityLevel: 'unknown',
  spaceNotes: [
    ...notes,
    '空间判断以组织/触手完整伸展、合适水流与光照、以及避免接触蛰伤为核心；没有物种级最小缸体证据时不生成固定“最低升数”。',
  ],
  evidence: evidence(
    ['vietnam-lps-culture-2014', ...exactSourceIds],
    'Culture and exact-species morphology/habitat evidence support placement and clearance semantics. No legacy tank-liter template is promoted.',
    'derived',
  ),
});

export const phase2Batch70Knowledge: Record<string, SpeciesKnowledgeProfile['knowledge']> = {
  sp_0318: {
    sexIdentification: unknownSex(['corals-world-plerogyra-sinuosa']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Plerogyra 属培养研究记录 pH 8.1–8.4、盐度 33–34‰、特定光照与水流等成功培养条件；这些是培养上下文，不直接定义全球通用最适值。',
        'Corals of the World 记录 Plerogyra sinuosa 常见于受保护的礁环境，尤其可见于较浑浊水体；摆位不应套用“强流越好”的模板。',
      ],
      evidence: evidence(
        ['vietnam-lps-culture-2014', 'corals-world-plerogyra-sinuosa'],
        'Genus-level peer-reviewed culture conditions are paired with exact-species habitat evidence. Numeric culture conditions remain contextual.',
        'derived',
      ),
    },
    socialBehavior: aggressiveLpsSocial(
      ['corals-world-plerogyra-sinuosa'],
      ' P. sinuosa 的 exact habitat 资料支持受保护礁区背景，因此相邻珊瑚的接触风险应通过摆位隔离而不是用“领地鱼”模型表达。',
    ),
    spaceAndGrowth: lpsSpace(
      ['corals-world-plerogyra-sinuosa'],
      ['P. sinuosa 白天具有明显膨大的泡状组织；受保护礁环境背景与属级攻击性共同支持留出伸展/接触缓冲空间。'],
    ),
  },
  sp_0319: {
    sexIdentification: unknownSex(['wa-museum-euphyllia-glabrescens']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Euphyllia 属培养研究记录 pH 8.1–8.4、盐度 33–34‰及特定光照/水流条件；exact-species 长期培养在约 26.5±1°C 流通海水中维持，2023 繁殖实验在 26–27°C 循环系统中进行。',
        '这些温度是成功培养/实验上下文，不自动升级为唯一最适温度范围。',
      ],
      evidence: evidence(
        ['vietnam-lps-culture-2014', 'pmc-euphyllia-glabrescens-husbandry', 'jfst-euphyllia-glabrescens-propagation-2023'],
        'Peer-reviewed genus culture plus exact-species long-term husbandry/propagation establish marine culture context without asserting a universal optimum.',
        'derived',
      ),
    },
    socialBehavior: aggressiveLpsSocial(
      ['wa-museum-euphyllia-glabrescens', 'peerj-euphyllia-fimbriaphyllia-2017'],
      ' WA Museum 记录 E. glabrescens 有带刺细胞的长扫帚触手；系统发育研究也记录 Euphyllia 的扫帚触手可向邻近珊瑚伸展用于防御。',
    ),
    spaceAndGrowth: lpsSpace(
      ['wa-museum-euphyllia-glabrescens', 'peerj-euphyllia-fimbriaphyllia-2017'],
      ['E. glabrescens 具有长触手和可用于相邻防御的扫帚触手；摆位需预留接触缓冲，但本轮不虚构固定厘米距离或最低升数。'],
    ),
  },
};

export const phase2Batch70Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0318: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['vietnam-lps-culture-2014'],
      factEvidence: 'Peer-reviewed Plerogyra genus culture evidence describes both autotrophic photosynthesis via symbiotic zooxanthellae and heterotrophic nutrition through prey capture, mucus-net filtering and dissolved organic matter uptake; cultured corals were also fed appropriately sized processed seafood.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: ['vietnam-lps-culture-2014', 'corals-world-plerogyra-sinuosa'],
      factEvidence: 'The sources support feeding mode, habitat and culture context but do not establish one universal aquarium maintenance schedule or fixed tank volume for P. sinuosa.',
    },
  },
  sp_0319: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['vietnam-lps-culture-2014', 'jfst-euphyllia-glabrescens-propagation-2023'],
      factEvidence: 'Peer-reviewed Euphyllia culture evidence supports photosymbiotic autotrophy plus heterotrophic feeding; an exact E. glabrescens propagation experiment used commercial SPS coral food after initial recovery, confirming acceptance of particulate supplemental food in culture.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: ['pmc-euphyllia-glabrescens-husbandry', 'jfst-euphyllia-glabrescens-propagation-2023'],
      factEvidence: 'Long-term and propagation studies provide successful culture context, but experimental temperature, feeding frequency and system size are not promoted as universal household care rules.',
    },
  },
};
