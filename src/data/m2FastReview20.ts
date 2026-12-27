import { fishData } from './fishData';
import { getCatalogFieldReviews, getApprovedCatalogFieldReviews } from './catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from './catalogReviewSourceCandidates';

/**
 * Read-only projection of the ORIGINAL CatalogFieldReviews.
 * One 20-field review batch: 9 already-drafted exact fields + 11 reviewed_unknown.
 * Not a second Reviewer, approval queue, database table, or new scientific source.
 *
 * Do not expose numeric advice as a stocking threshold. The original canonical
 * Field Authority remains the sole way to promote any field.
 */
export type M2FastReviewRow = {
  speciesId: string;
  scientificName: string;
  commonName: string;
  field: string;
  lane: 'draft' | 'reviewed_unknown' | 'approved_or_changed';
  reasons: string[];
  proposedValue: unknown;
  citationIds: string[];
  sourceLinks: Array<{ id: string; title: string; url: string; reviewStatus: string }>;
  citationWithoutCandidateLink: number;
  nextStep: string;
  mayPublish: false;
  mayApprove: false;
  mayWriteAquarium: false;
};

const draftKeys = [
  'sp_0025/territoriality',
  'sp_0060/social_behavior',
  'sp_0061/social_behavior',
  'sp_0106/social_behavior',
  'sp_0134/social_behavior',
  'sp_0458/social_behavior',
  'sp_0470/social_behavior',
  'sp_0472/social_behavior',
  'sp_0473/social_behavior',
] as const;

const unknownKeys = [
  'sp_0024/ph',
  'sp_0047/ph',
  'sp_0129/ph',
  'sp_0185/ph',
  'sp_0452/ph',
  'sp_0047/social_behavior',
  'sp_0038/tank_size',
  'sp_0047/tank_size',
  'sp_0051/tank_size',
  'sp_0129/tank_size',
  'sp_0130/tank_size',
] as const;

/** Prioritize already-collected review evidence; never create another review task. */
export const M2_FAST_REVIEW_20_KEYS = [...draftKeys, ...unknownKeys] as const;

const draftNextStep: Record<string, string> = {
  'sp_0025/territoriality': '核原动物园养殖手册的条件、权利与繁殖期适用范围，禁止泛化为永久领地规则',
  'sp_0060/social_behavior': '核圈养繁殖观察的适用范围；实验每组数量不得当成最低饲养数',
  'sp_0061/social_behavior': '仅保留野外群游研究观察；补充独立家庭缸养护依据前，不批准最低群数或入缸建议',
  'sp_0106/social_behavior': '独立资料不支持最低两尾；仅可待审可变社会行为，不得设置数值硬限',
  'sp_0134/social_behavior': '存在 5／6／8 尾建议差异，先确认群居性质与性别、缸体条件，暂不设最低数',
  'sp_0458/social_behavior': '原始出版论文 PDF 两份 SHA 2/2 已核，出版社 CC BY 声明已核；不要再重复下载。剩余独立科学／字段使用权签核，且不能将实验数量误作最低饲养数',
  'sp_0470/social_behavior': 'Zenodo 群游实验可作研究观察，不得把实验 N=16 变成饲养最低数量',
  'sp_0472/social_behavior': '优先复核 6 尾家庭养护建议及更理想 8–10 尾的范围、可复用来源原件',
  'sp_0473/social_behavior': '网站称 6 尾，其他来源建议 8／10 尾且涉及受限来源；先核独立性',
};

/** Only a source-specific scoped advice record may later be used by the original Reviewer. */
const sourceScopeNextStep: Record<string, string> = {
  ph: '原数据不是已审完整家庭鱼缸 pH 范围；需替代为允许商用、精确物种和生命阶段的 min/max 来源',
  social_behavior: '原记录只支持野外或情境观察；需取得合法商用的家庭鱼缸群体行为证据',
  tank_size: '原证据未核实具体物种成体的最低家庭鱼缸尺寸；不能从野外体型自行推算',
};

const buildOne = (key: string): M2FastReviewRow => {
  const [speciesId, field] = key.split('/');
  const profile = fishData.find(item => item.id === speciesId);
  const reviews = getCatalogFieldReviews(speciesId).filter(item => item.field === field);
  const approved = getApprovedCatalogFieldReviews(speciesId).some(item => item.field === field);
  const drafts = reviews.filter(item => item.status === 'draft');
  const unknowns = reviews.filter(item => item.status === 'reviewed' && item.resolution === 'unknown');
  const isDraftKey = (draftKeys as readonly string[]).includes(key);
  const lane: M2FastReviewRow['lane'] = approved || (!drafts.length && !unknowns.length) ? 'approved_or_changed'
    : drafts.length ? 'draft' : 'reviewed_unknown';
  const selected = lane === 'draft' ? drafts : lane === 'reviewed_unknown' ? unknowns : reviews;
  const citations = [...new Set(selected.flatMap(item => item.citationIds))];
  const sources = getCatalogReviewSourceCandidates(speciesId);
  const sourceLinks = citations
    .map(id => sources.find(item => item.id === id))
    .filter((source): source is NonNullable<typeof source> => !!source)
    .map(source => ({ id: source.id, title: source.title, url: source.url, reviewStatus: source.reviewStatus }));
  return {
    speciesId,
    scientificName: profile?.scientificName || speciesId,
    commonName: profile?.name || speciesId,
    field,
    lane,
    reasons: selected.flatMap(item => item.conflictNotes).filter(Boolean),
    proposedValue: selected[0]?.proposedValue ?? null,
    citationIds: citations,
    sourceLinks,
    citationWithoutCandidateLink: Math.max(0, citations.length - sourceLinks.length),
    nextStep: lane === 'approved_or_changed' ? '原字段状态发生变化，请在正式 Field Authority 核实，勿用旧批次结论'
      : isDraftKey ? draftNextStep[key] : sourceScopeNextStep[field] || '原证据不支持晋级；查找合法商用且明确适用范围的来源',
    mayPublish: false, mayApprove: false, mayWriteAquarium: false,
  };
};

export const buildM2FastReview20 = () => {
  const rows = M2_FAST_REVIEW_20_KEYS.map(buildOne);
  return {
    kind: 'aqua_m2_existing_field_review_readonly_batch' as const,
    rows,
    count: rows.length,
    existingDrafts: rows.filter(item => item.lane === 'draft').length,
    existingUnknowns: rows.filter(item => item.lane === 'reviewed_unknown').length,
    changedOrApproved: rows.filter(item => item.lane === 'approved_or_changed').length,
    newApprovalsByThisProjection: 0 as const,
    writesAuthority: false as const,
    createsReviewerTasks: false as const,
    writesPairRules: false as const,
    writesCloud: false as const,
  };
};
