import type { CareTopic } from '../../data/careTopicsData';

export type CareGuideTemplate = 'diagnosis' | 'procedure' | 'careChecklist' | 'knowledge';

export type CareGuideTemplateClassification = {
  template: CareGuideTemplate;
  confidence: 'high' | 'medium' | 'low';
  score: number;
  runnerUpScore: number;
  reasons: string[];
};

type Rule = {
  template: CareGuideTemplate;
  pattern: RegExp;
  weight: number;
  reason: string;
};

const rules: Rule[] = [
  { template: 'careChecklist', pattern: /怀孕|临产|鱼苗|孵化|开口料|卵黄囊|幼鱼/, weight: 9, reason: '阶段性繁殖/鱼苗护理' },

  { template: 'procedure', pattern: /过水|入缸|检疫|换水|除氯|自来水|温差|清洗过滤|过滤器.*洗|喂食频率|残饵|除藻|加热棒.*摆放|爬盐|盐结晶|RO纯净水|RO 纯净水|死亡处理|死鱼.*处理/, weight: 8, reason: '明确可执行操作流程' },
  { template: 'procedure', pattern: /怎么处理|该怎么处理|怎么洗|怎么摆放|怎么安全|几天换一次|每天喂几次/, weight: 3, reason: '标题要求具体操作' },

  { template: 'diagnosis', pattern: /白浊|白蒙蒙|氨.*爆表|亚硝酸盐.*爆表|油膜|浮头|呼吸急促|白点|蹭石头|白毛|烂尾|烂鳍|追来追去|打架|溶化烂光|溶叶|集体浮|缺氧|配对.*打|海葵.*乱跑|触手.*打伤|水质变差/, weight: 9, reason: '以异常现象为入口，需要先判断原因' },
  { template: 'diagnosis', pattern: /怎么办|怎么回事|怎么治|怎么分清|有什么区别/, weight: 3, reason: '标题要求先判断再处理' },

  { template: 'knowledge', pattern: /真的很重要|必须遵守.*规律|能养在一起吗|多大的鱼缸|多少条鱼|代表什么|怎么分辨.*公母|怎么选|越贵越好|一定要.*气泵|氧气.*从哪来|比重|盐度.*控制|暴藻.*为什么|钙.*镁.*碱度|普通.*鱼缸.*海水|小丑鱼.*海葵|共生关系/, weight: 9, reason: '以原理、选择或通用规则为主' },
  { template: 'knowledge', pattern: /为什么|有什么关系|是什么|怎么判断.*太挤|通用的方法/, weight: 2, reason: '解释型问题' },
];

const templatePriority: CareGuideTemplate[] = ['careChecklist', 'diagnosis', 'procedure', 'knowledge'];

const normalizeText = (topic: CareTopic) => [
  topic.title,
  topic.summary,
  ...topic.keywords,
].join(' ');

export const classifyCareGuideTemplate = (topic: CareTopic): CareGuideTemplateClassification => {
  if (topic.interactionType) {
    return {
      template: topic.interactionType,
      confidence: 'high',
      score: 100,
      runnerUpScore: 0,
      reasons: ['内容源已声明交互意图'],
    };
  }
  const text = normalizeText(topic);
  const titleText = topic.title;
  const scores: Record<CareGuideTemplate, number> = {
    diagnosis: 0,
    procedure: 0,
    careChecklist: 0,
    knowledge: 1,
  };
  const reasons: Record<CareGuideTemplate, string[]> = {
    diagnosis: [],
    procedure: [],
    careChecklist: [],
    knowledge: [],
  };

  for (const rule of rules) {
    if (!rule.pattern.test(text)) continue;
    scores[rule.template] += rule.weight;
    reasons[rule.template].push(rule.reason);
  }

  if (topic.firstSteps.length >= 3) {
    scores.procedure += 1;
  }
  if (topic.urgency === '高优先级') {
    scores.diagnosis += 1;
  }
  if (/怀孕 \/ 鱼苗/.test(topic.category) && /怀孕|临产|鱼苗|孵化|开口料|卵黄囊/.test(text)) {
    scores.careChecklist += 4;
  }
  if (/知识|原理|选择|参数|规律|特征对比/.test(text)) {
    scores.knowledge += 2;
  }

  if (/新鱼.*入缸|过水|换水|自来水|温差|过滤器.*洗|喂几次|残饵|除藻|加热棒.*摆放|盐结晶|RO.*水|鱼死.*处理/.test(titleText)) {
    scores.procedure += 6;
    reasons.procedure.push('标题明确要求操作方案');
  }
  if (/怀孕|临产|鱼苗|孵化|开口/.test(titleText)) {
    scores.careChecklist += 6;
    reasons.careChecklist.push('标题明确指向阶段护理');
  }
  if (/水质变差|白蒙蒙|氨.*爆表|油膜|追来追去|白点|白毛|烂|溶化|浮在水面|配对.*打|海葵.*乱跑/.test(titleText)) {
    scores.diagnosis += 6;
    reasons.diagnosis.push('标题以异常现象为入口');
  }
  if (/硬度|混养.*规律|多大.*多少条|代表什么|分辨.*公母|过滤器.*怎么选|一定要.*气泵|盐度|暴藻|钙.*镁|普通.*海水|小丑鱼.*海葵/.test(titleText)) {
    scores.knowledge += 6;
    reasons.knowledge.push('标题以原理或通用规则为主');
  }

  const ranked = templatePriority
    .map(template => ({ template, score: scores[template] }))
    .sort((a, b) => b.score - a.score || templatePriority.indexOf(a.template) - templatePriority.indexOf(b.template));

  const winner = ranked[0];
  const runnerUp = ranked[1];
  const margin = winner.score - runnerUp.score;
  const confidence: CareGuideTemplateClassification['confidence'] = winner.score >= 8 && margin >= 4
    ? 'high'
    : winner.score >= 5 && margin >= 2
      ? 'medium'
      : 'low';

  return {
    template: winner.template,
    confidence,
    score: winner.score,
    runnerUpScore: runnerUp.score,
    reasons: reasons[winner.template].length > 0 ? Array.from(new Set(reasons[winner.template])) : ['默认知识型兜底'],
  };
};
