import { latestCareGuides } from './latestCareGuideCatalog';

export type CareTopic = {
  id: string;
  title: string;
  titleEn?: string;
  category: string;
  categoryEn?: string;
  urgency: '日常' | '尽快处理' | '高优先级';
  summary: string;
  summaryEn?: string;
  symptoms: string[];
  symptomsEn?: string[];
  firstSteps: string[];
  firstStepsEn?: string[];
  avoid: string[];
  avoidEn?: string[];
  observe: string[];
  observeEn?: string[];
  diagnoseWhen: string[];
  diagnoseWhenEn?: string[];
  nextStep: string;
  nextStepEn?: string;
  imageUrl: string;
  keywords: string[];
  keywordsEn?: string[];
  interactionType?: 'procedure' | 'careChecklist' | 'diagnosis' | 'knowledge';
};

const splitAvoid = (value: string) => value
  .split(/[；;。.!！]+/)
  .map(item => item.trim())
  .filter(Boolean);

const inferUrgency = (title: string, category: string): CareTopic['urgency'] => {
  const text = `${category} ${title}`;
  if (/严重缺氧|急救|腐烂|水肿|白点病|寄生虫|难产|批量衰竭|严重消瘦|高速打转|跳出鱼缸|鳃丝发白|趴在缸底不动/.test(text)) {
    return '高优先级';
  }
  if (/突发|异常|疾病|发臭|油膜|绿水|爆发|打架|追咬|蒙白|漂浮|翻滚|摇摆|悬停|畸形/.test(text)) {
    return '尽快处理';
  }
  return '日常';
};

const inferInteractionType = (title: string, category: string): NonNullable<CareTopic['interactionType']> => {
  const text = `${category} ${title}`;
  if (/母鱼怀孕临产|刚出生.*鱼苗.*开口|育苗保活/.test(text)) return 'careChecklist';
  return 'procedure';
};

const toCareTopic = (guide: (typeof latestCareGuides)[number]): CareTopic => {
  const firstSteps = guide.steps.map(step => `${step.title}：${step.how}`);
  const firstStepsEn = guide.steps.map(step => `${step.titleEn}: ${step.howEn}`);
  const avoid = splitAvoid(guide.avoid);
  const avoidEn = splitAvoid(guide.avoidEn);
  return {
    id: guide.id,
    title: guide.title,
    titleEn: guide.titleEn,
    category: guide.category,
    categoryEn: guide.categoryEn,
    urgency: inferUrgency(guide.title, guide.category),
    summary: guide.condition,
    summaryEn: guide.conditionEn,
    symptoms: [guide.condition],
    symptomsEn: [guide.conditionEn],
    firstSteps,
    firstStepsEn,
    avoid,
    avoidEn,
    observe: [],
    observeEn: [],
    diagnoseWhen: [],
    diagnoseWhenEn: [],
    nextStep: '',
    nextStepEn: '',
    imageUrl: guide.coverUrl || guide.imageUrl,
    keywords: Array.from(new Set([guide.category, guide.title, ...guide.steps.map(step => step.title)])),
    keywordsEn: Array.from(new Set([guide.categoryEn, guide.titleEn, ...guide.steps.map(step => step.titleEn)])),
    interactionType: inferInteractionType(guide.title, guide.category),
  };
};

/**
 * Canonical Care catalog.
 *
 * The former 41-topic qa_gen_/guide_* catalog has been retired. Care now has one
 * active content source: the 34 Antigravity latest guides (care_01..care_34).
 * The CareTopic shape is retained temporarily as a runtime interface so current
 * search/collection surfaces can migrate without reintroducing deleted legacy content.
 * Antigravity guides are illustrated step-by-step guides by design; only true
 * stage-care guides opt into checklist persistence.
 */
export const careTopicsData: CareTopic[] = latestCareGuides.map(toCareTopic);
