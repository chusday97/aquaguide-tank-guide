import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { captureLegacyAnalytics } from '../services/analytics/session-events.service';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGlobalSettings } from '../components/common/GlobalSettingsProvider';
import { Activity, AlertTriangle, ArrowLeft, ArrowRight, Baby, BookOpen, Check, ChevronDown, ChevronRight, Copy, Droplets, ExternalLink, Fish, Heart, HelpCircle, Loader2, Maximize2, Search, Settings, ShieldAlert, Sparkles, Stethoscope, Waves, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { CareTopic } from '../data/careTopicsData';
import { isRuntimeCarePublished, runtimeFishData as fishData, runtimeCareTopicsData as careTopicsData } from '../data/runtimeContentCatalog';
import { getLatestCareGuide } from '../data/latestCareGuideCatalog';
import { getHouseholdCareGuide } from '../data/householdCareGuideCopy';
import { isCareImageApprovedForPublication } from '../data/careImagePublication';
import { getCanonicalRuntimeCareTopic } from '../data/runtimeRuleContent';
import {
  getCareActionEvidence,
  getCareActionEvidenceForText,
  getCareFollowUpAction,
  getCareReferences,
  type CareActionEvidence,
} from '../data/careEvidence';
import type { PreviewImage } from '../components/common/ImagePreviewModal';
import type { Aquarium, AquariumFish, Fish as FishType } from '../types';
import type { DiagnosisRecord } from '../modules/diagnosis/diagnosis.types';
import type { WorkspaceNavigationContext } from '../types/navigation';
import { getLifeType } from '../modules/species/species.service';
import i18n, { setRouteLocale } from '../i18n';
import { buildCareSeoAlternates, careSeoCatalogKeyFromPathParam, careSeoPublicPath, type SupportedLocale as SeoSupportedLocale } from '../../packages/contracts/src/index';
import { loadAppStateFromStorage } from '../services/storage/local-app-state';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { getNavigationBackTarget, popNavigation } from '../services/navigation/navigation-stack.service';
import { ResilientImage } from '../components/common/ResilientImage';
import { getCareVisualSources } from '../lib/careVisual';
import { AdaptiveDetailContent } from '../components/common/AdaptiveDetailContent';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { PageShell } from '../components/layout/PageShell';
import { BackToTopButton } from '../components/common/BackToTopButton';
import { subscribeToFavorites, type CareFavoriteMap } from '../services/favorites/favorites.service';
import { loadCurrentFavorites } from '../services/collection/collection.service';
import {
  getCompletedCareOperations,
  getCareChecklistResumeProgress,
  getSavedCareChecklists,
  setCompletedCareOperations,
  setSavedCareChecklists,
} from '../services/care/care-activity.service';
import { getCurrentAquaGuideRepository } from '../services/repository/repository-provider';
import { useToast } from '../components/common/ToastProvider';
import { normalizeSpeciesBatches } from '../services/aquarium/species-batches.service';
import { SearchAutocomplete } from '../components/search/SearchAutocomplete';
import { getSearchSuggestions } from '../services/search/search-suggestions.service';
import { taskRoutes } from '../services/navigation/task-routes';
import { getSpeciesDisplayImage } from '../lib/speciesVisual';
import { getCareCategoryTopicIds, matchesCareCategory, type CareCategoryId } from '../services/care/care-category.service';
import { classifyCareGuideTemplate } from '../services/care/care-guide-template.service';
import {
  buildDiagnosisFollowUpDecision,
  type DiagnosisFollowUpDecision,
  type DiagnosisFollowUpOutcome,
} from '../services/diagnosis/diagnosis-follow-up.service';
import { CareTankGuideMap, careTankAreas } from '../components/care/CareTankGuideMap';
import { CareQaPanel } from '../components/care/CareQaPanel';
import { openGlobalAquaAssistant } from '../components/care/GlobalAquaAssistant';
import { AquaMascotAvatar } from '../components/care/AquaMascotAvatar';
import { Draggable80Sheet } from '../components/common/Draggable80Sheet';

const ImagePreviewModal = lazy(() => import('../components/common/ImagePreviewModal').then(module => ({ default: module.ImagePreviewModal })));
const bannerTopicIds = ['care_04', 'care_01', 'care_21'];
type CareViewMode = 'all' | 'favorites';
type FlyingFavorite = { id: string; startX: number; startY: number; endX: number; endY: number };
type CareGuideView = {
  title: string;
  summary: string;
  suitableFor: string;
  todayActions: Array<{ title: string; description: string }>;
  avoidActions: Array<{ title: string; reason: string; consequence: string; alternative: string }>;
  warningSigns: Array<{ sign: string; possibleReason: string; action: string }>;
  maintenanceTips: Array<{ title: string; description: string }>;
};
type CareCard = {
  title: string;
  subtitle: string;
  coreSummary: string;
  doActions: Array<{ title: string; description?: string }>;
  avoidActions: Array<{ title: string; reason?: string }>;
  warningSigns: Array<{ sign: string; action: string }>;
  suitableFor: string[];
  source: string;
};
export type StepDiagnosisIssue = 'gasping' | 'refusal' | 'hiding' | 'aggression' | 'death' | 'cloudy' | 'shrimpDeath' | 'plantProblem' | 'surfaceProblem' | 'marineContact' | 'general';
type StepDiagnosisAnswerValue = 'none' | 'occasional' | 'frequent' | 'unknown' | 'mild' | 'obvious' | 'small' | 'large' | 'yes';
type StepDiagnosisAnswers = {
  gasping?: StepDiagnosisAnswerValue;
  cloudyWater?: StepDiagnosisAnswerValue;
  recentWaterChange?: StepDiagnosisAnswerValue;
  recentNewLivestock?: StepDiagnosisAnswerValue;
  abnormalBehavior?: StepDiagnosisAnswerValue;
  aggressionDamage?: StepDiagnosisAnswerValue;
  visibleLesion?: StepDiagnosisAnswerValue;
  scratching?: StepDiagnosisAnswerValue;
  marineMovement?: StepDiagnosisAnswerValue;
  contactDamage?: StepDiagnosisAnswerValue;
};
type StepDiagnosisResult = {
  riskLevel: 'low' | 'medium' | 'high' | 'unknown';
  riskLabel: string;
  conclusion: string;
  causes: string[];
  todayActions: string[];
  avoidActions: string[];
  observeItems: string[];
  evidence: string[];
};
type AssessmentScope = 'whole_tank' | 'single_species' | 'multiple_species';
type AssessmentTarget = {
  scope: AssessmentScope;
  speciesIds: string[];
};
type StepDiagnosisState = {
  issueType: StepDiagnosisIssue;
  currentStep: number;
  questionIndex: number;
  answers: StepDiagnosisAnswers;
  targetAquariumId: string;
  target: AssessmentTarget;
  followUpStarted: boolean;
  completedActionIndex: number;
  followUpOutcome: DiagnosisFollowUpOutcome | null;
  followUpDecision: DiagnosisFollowUpDecision | null;
  result: StepDiagnosisResult | null;
};
type CareUrgencyTag = '科普了解' | '入缸前准备' | '观察为主' | '阶段护理' | '建议尽快处理' | '需要立即处理' | '谨慎操作';

const getUrgencyTagLabel = (tag: CareUrgencyTag, isEn: boolean) => {
  if (!isEn) return tag;
  const map: Record<CareUrgencyTag, string> = {
    '科普了解': 'Info',
    '入缸前准备': 'Pre-Stocking',
    '观察为主': 'Observation',
    '阶段护理': 'Routine Care',
    '建议尽快处理': 'ASAP',
    '需要立即处理': 'Immediate',
    '谨慎操作': 'Caution',
  };
  return map[tag] || tag;
};
type CareGuideType = 'diagnosis' | 'procedure' | 'careChecklist' | 'knowledge' | 'reminder';
type CareActionLevel = '日常学习' | '操作指南' | '建议关注' | '立即排查';
type CareHomeMeta = {
  topicTags: string[];
  actionLevel: CareActionLevel;
  ctaLabel: string;
};
type CareGuideMeta = {
  topicTags: string[];
  urgencyTag: CareUrgencyTag;
  guideType: CareGuideType;
  ctaLabel: string;
  secondaryCtaLabel?: string;
  relatedIssueType?: StepDiagnosisIssue;
};
type ProcedureStep = { title: string; description: string; why?: string; imageUrl?: string };
type ProcedureReminder = { title: string; reason: string };
type ProcedureDetail = { title: string; description: string };

const safeJsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const categoryIconMap: Record<string, typeof Droplets> = {
  // CareCategoryId mapping
  water_quality: Waves,
  fish_health: Activity,
  maintenance: Sparkles,
  equipment: Settings,
  // Chinese category mapping (backward compatibility)
  '水质治理': Waves,
  '鱼病防治': Activity,
  '换水养护': Sparkles,
  '设备滤材': Settings,
  '水质异常': Waves,
  '怀孕 / 鱼苗': Baby,
  '新鱼入缸': Stethoscope,
  '换水维护': Droplets,
  '死亡处理': AlertTriangle,
  '鱼只异常': Fish,
  '日常喂食': Fish,
  '设备问题': Settings,
  '水草 / 藻类': Waves,
};

const actionPatterns: Array<[RegExp, string]> = [
  [/打氧|气泵|氧气|增氧/, '打氧'],
  [/停止喂食|停喂|暂停喂食/, '停喂'],
  [/少量.*换水|20|30|换水/, '少量换水'],
  [/过滤|出水|滤/, '检查过滤器'],
  [/水温|温差|加热/, '看水温'],
  [/隔离|隔离盒|检疫/, '先隔离'],
  [/捞出|死鱼|尸体/, '捞出死鱼'],
  [/过水|泡袋|对温/, '慢过水'],
  [/残饵|清理|吸便/, '清残饵'],
  [/观察|呼吸|浮头/, '观察状态'],
  [/不要|避免|别/, '当前阶段不建议'],
  [/水面|波纹/, '看水面'],
  [/下药|药/, '别乱下药'],
];

const stripStepPrefix = (value: string) => (
  value
    .replace(/^步骤[一二三四五六七八九十\d]+[：:、\s]*/g, '')
    .replace(/（[^）]*）|\([^)]*\)/g, '')
    .replace(/[。；;,.，]/g, ' ')
    .trim()
);

const cleanCareSentence = (value: string) => (
  value
    .replace(/^步骤[一二三四五六七八九十\d]+[：:、\s]*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
);

const shortActionLabel = (value: string, isEn = false) => {
  const text = stripStepPrefix(value);
  const matched = actionPatterns.find(([pattern]) => pattern.test(text));
  if (matched) {
    if (isEn) {
      const enMap: Record<string, string> = {
        '打氧': 'Aeration',
        '停喂': 'Pause Feed',
        '少量换水': 'Water Change',
        '检查过滤器': 'Check Filter',
        '看水温': 'Check Temp',
        '先隔离': 'Isolate First',
        '捞出死鱼': 'Remove Dead Fish',
        '慢过水': 'Slow Acclimate',
        '清残饵': 'Clean Waste',
        '观察状态': 'Observe Fish',
        '当前阶段不建议': 'Caution',
        '看水面': 'Check Surface',
        '别乱下药': 'Avoid Meds',
      };
      return enMap[matched[1]] || matched[1];
    }
    return matched[1];
  }
  if (isEn) {
    // English action label without ugly slicing like "Dechlo" or "Measur"
    if (/dechlorinat|chlorin/i.test(text)) return 'Dechlorinate';
    if (/measure|temp/i.test(text)) return 'Measure Temp';
    if (/siphon|vacuum|gravel|20%|30%/i.test(text)) return 'Water Change';
    if (/add new|drip|small hose/i.test(text)) return 'Add Water';
    if (/oxygen|air|aerat/i.test(text)) return 'Increase Oxygen';
    if (/feed|food|starve|pause/i.test(text)) return 'Pause Feed';
    if (/isolate|quarantine/i.test(text)) return 'Isolate';
    if (/filter|pump/i.test(text)) return 'Check Filter';

    const words = text.split(' ');
    if (words.length > 3) return words.slice(0, 3).join(' ');
    return text.length > 20 ? `${text.slice(0, 18)}...` : text;
  }
  return text.slice(0, 8) || '查看';
};

const getActionChips = (topic: CareTopic, limit = 3) => {
  const source = topic.firstSteps.length > 0
    ? topic.firstSteps
    : [...topic.keywords, topic.summary];
  return Array.from(new Set(source.map(item => shortActionLabel(item)).filter(Boolean))).slice(0, limit);
};

const splitActionText = (value: string, isEn = false) => {
  const cleaned = cleanCareSentence(value);
  const parts = cleaned.split(/[：:]/);
  if (parts.length > 1 && parts[0].length <= 25) {
    const rawTitle = parts[0].trim();
    let title = rawTitle;
    if (isEn) {
      if (/脱氯|除氯/i.test(rawTitle)) title = 'Dechlorinate';
      else if (/测水温|温差|温度/i.test(rawTitle)) title = 'Measure Temp';
      else if (/换水|吸便|抽水/i.test(rawTitle)) title = 'Water Change';
      else if (/加水|进水/i.test(rawTitle)) title = 'Add Water';
      else if (/打氧|增氧/i.test(rawTitle)) title = 'Aeration';
      else title = shortActionLabel(rawTitle, true);
    }
    return { title, description: parts.slice(1).join(': ').trim() };
  }
  const title = shortActionLabel(cleaned, isEn);
  return {
    title,
    description: cleaned === title ? '' : cleaned,
  };
};

const isNewFishAcclimationTopic = (topic: CareTopic) => (
  topic.id === 'care_01' || /新鱼|入缸|过水/.test(`${topic.title} ${topic.summary} ${topic.keywords.join(' ')}`)
);

// Publication requires a CURRENT-SHA independent visual and usage-rights
// approval. Local Vite DEV may preview quarantined art with an explicit label;
// preview is not permission to publish or a scientific action authorization.
export const isCareGuideStepImageApprovedForDisplay = (id: string, index: number): boolean => {
  const step = getLatestCareGuide(id)?.steps[index];
  return Boolean(step?.imageUrl && isCareImageApprovedForPublication(step.imageUrl));
};
const isCareDraftPreviewEnabled = import.meta.env?.DEV === true;
const canPreviewCareGuideStep = (id: string, index: number): boolean =>
  (isCareDraftPreviewEnabled && Boolean(getLatestCareGuide(id)?.steps[index]?.imageUrl)) ||
  isCareGuideStepImageApprovedForDisplay(id, index);

const getProcedureSteps = (topic: CareTopic): ProcedureStep[] => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const latestGuide = getLatestCareGuide(topic.id);
  const household = getHouseholdCareGuide(topic.id);
  if (latestGuide) {
    return latestGuide.steps.map((step, idx) => {
      const hStep = household?.steps[idx];
      return {
        title: hStep ? (isEn ? hStep.titleEn : hStep.title) : (isEn ? step.titleEn : step.title),
        description: hStep ? (isEn ? hStep.howEn : hStep.how) : (isEn ? step.howEn : step.how),
        why: hStep ? (isEn ? hStep.whyEn : hStep.why) : (isEn ? step.whyEn : step.why),
        imageUrl: step.imageUrl,
      };
    });
  }
  const source = isEn && topic.firstStepsEn?.length ? topic.firstStepsEn : topic.firstSteps;
  return source.slice(0, 4).map(item => {
    const action = splitActionText(item, isEn);
    return {
      title: action.title,
      description: action.description || cleanCareSentence(item),
    };
  });
};

const getProcedureReminders = (topic: CareTopic): ProcedureReminder[] => (
  buildAvoidActions(topic).slice(0, 3).map(item => ({
    title: item.title,
    reason: item.reason,
  }))
);

const getProcedureDetails = (topic: CareTopic): ProcedureDetail[] => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const latestGuide = getLatestCareGuide(topic.id);
  const household = getHouseholdCareGuide(topic.id);
  if (latestGuide) {
    return latestGuide.steps.map((step, idx) => {
      const hStep = household?.steps[idx];
      return {
        title: hStep
          ? (isEn ? `Why · ${hStep.titleEn}` : `为什么 · ${hStep.title}`)
          : (isEn ? `Why · ${step.titleEn}` : `为什么 · ${step.title}`),
        description: hStep ? (isEn ? hStep.whyEn : hStep.why) : (isEn ? step.whyEn : step.why),
      };
    });
  }
  return [
    ...topic.diagnoseWhen.map(item => ({ title: isEn ? 'Follow-up' : '后续观察', description: cleanCareSentence(item) })),
    ...(topic.nextStep ? [{ title: isEn ? 'Next Step' : '下一步', description: cleanCareSentence(topic.nextStep) }] : []),
  ].filter((item, index, list) => item.description && list.findIndex(other => other.description === item.description) === index);
};

const getProcedureObservation = (topic: CareTopic) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const household = getHouseholdCareGuide(topic.id);
  if (household) {
    return cleanCareSentence(isEn ? household.observationEn : household.observation);
  }
  const explicit = isEn
    ? (topic.nextStepEn || topic.diagnoseWhenEn?.[0])
    : (topic.nextStep || topic.diagnoseWhen[0]);
  // Filter procedure steps 1–3 come from the illustrated canonical Guide,
  // but the appended recheck must use the same computed Care next-action as
  // retrieval. Do not replace its restart/flow safety check with generic prose.
  // A localized runtime topic may have an English title even though Care
  // intent rules are grounded in canonical Chinese Guide fields. Use the
  // existing canonical projection, never infer intent from a translated title.
  const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
  const filterFollowUp = /过滤器|滤材|滤棉/.test(canonicalTopic.title)
    ? getCareFollowUpAction(canonicalTopic, isEn)
    : '';
  return cleanCareSentence(explicit || filterFollowUp || (isEn
    ? 'After the final step, keep observing whether the visible problem improves or returns before making another major change.'
    : '完成最后一步后，继续观察当前异常是否缓解或反复，再决定是否做下一次较大调整。'));
};

const inferAvoidAlternative = (topic: CareTopic, index: number) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const action = topic.firstSteps[index] || topic.firstSteps[0] || topic.nextStep || topic.summary;
  const cleaned = cleanCareSentence(action).replace(/^下一步建议|^Next step recommended/i, isEn ? 'Recommend' : '建议');
  return cleaned || (isEn ? 'Keep observing first, prioritize treatment methods with less impact on water temperature and quality.' : '先保持观察，优先选择对水温和水质影响更小的处理方式。');
};

const inferAvoidReason = (topic: CareTopic, avoidText: string) => {
  // A holiday routine must not inherit contaminated transport-bag advice.
  if (topic.id === 'care_20') return i18n.language?.startsWith('en')
    ? 'Abrupt deep cleaning can destabilize water or biofiltration; untested feeding and lighting may create excess waste or leave equipment failures unnoticed.'
    : '临行大清洗可能使水质与生物过滤波动；未经测试的投喂、照明和设备巡查安排可能导致水质恶化或错过故障。';
  const text = cleanCareSentence(avoidText);
  const [, explicitReason] = text.split(/[，,；;]/);
  if (explicitReason?.trim()) return explicitReason.trim();
  // Care21 routine tap-water preparation is not fish-acclimation bag disposal.
  // Scope the rationale to free/total chlorine and source-water adjustment.
  if (topic.id === 'care_21') return i18n.language?.startsWith('en')
    ? 'Untreated chlorine or chloramine can injure fish and biofilter microbes; abrupt replacement without checking source water or temperature can also cause stress.'
    : '未经处理的氯或氯胺可能伤及鱼鳃与生物滤材；未核对原水和温度就大幅换水，也可能造成应激。';
  // Observed Care04 mobile first divergence: broad water-change keywords
  // selected a fish-transport-bag rationale for an established cloudy tank.
  // Scope to the actual Guide; do not change acclimation/frozen rules.
  if (topic.id === 'care_04') {
    if (/换水|过滤|滤材|水白/.test(text)) return i18n.language?.startsWith('en')
      ? 'Without measurements, an abrupt water or filter change can disrupt chemistry and biological filtration.'
      : '未测量氨、亚硝酸盐与原水条件就大幅换水或清洗滤材，可能引起水质波动或损伤生物过滤。';
    return i18n.language?.startsWith('en')
      ? 'Unnecessary medication or clarifiers may add stress without resolving the underlying water-quality cause.'
      : '病因尚未核实时添加药物或澄清剂，可能增加应激而没有解决实际水质问题。';
  }
  if (/脏水|包装袋|直接倒|换水|倒水|温差|pH|水质|自来水/.test(text)) return '这会让水温或水质短时间大幅波动，也可能把运输水里的污染物带入主缸。';
  if (/下药|药|滤材|过滤|清洗/.test(text)) return '原因未确认前处理过重，可能伤到硝化系统或健康个体。';
  if (/喂|饲料|残饵/.test(text)) return '过量食物会迅速污染水体，增加缺氧和氨氮风险。';
  if (/强光|惊吓|捞|移动|追/.test(text)) return '频繁惊扰会增加应激，让恢复或适应过程变慢。';
  if (/混养|大鱼|同一层|其它鱼/.test(text)) return '体型、食性或空间压力会放大追咬、吞食和抢食风险。';
  return topic.summary || '这个操作容易让当前问题进一步扩大。';
};

const inferAvoidConsequence = (reason: string) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  if (isEn) {
    if (/oxygen|ammonia|pollution|water/i.test(reason)) return 'May trigger gasping, bottom-sitting, refusal to feed, or rapid water deterioration.';
    if (/stress|scare|fluctuate|temp/i.test(reason)) return 'May cause shock, hiding, jumping out of tank, or reduced immunity.';
    if (/nitri|filter|med|drug/i.test(reason)) return 'May damage the nitriding system, making future water stability harder.';
    if (/eat|nip|food|mix/i.test(reason)) return 'May cause injury, predation, or prolonged hiding and starvation.';
    return 'May make the issue harder to assess and slower to stabilize.';
  }
  if (/缺氧|氨氮|污染|水质/.test(reason)) return '可能出现浮头、趴缸、拒食或水体迅速变差。';
  if (/应激|惊扰|波动|温差/.test(reason)) return '可能导致鱼只休克、躲藏、跳缸或抵抗力下降。';
  if (/硝化|滤材|下药|药/.test(reason)) return '可能造成硝化系统受损，后续水质更难稳定。';
  if (/吞食|追咬|抢食|混养/.test(reason)) return '可能造成受伤、被吃或长期躲避不进食。';
  return '可能让问题变得更难判断，也更难恢复稳定。';
};

const buildAvoidActions = (topic: CareTopic): CareGuideView['avoidActions'] => (
  topic.avoid.slice(0, 4).map((item, index) => {
    const sentence = cleanCareSentence(item);
    const [firstClause, ...rest] = sentence.split(/[，,；;]/).map(part => part.trim()).filter(Boolean);
    const title = firstClause || sentence;
    const reason = rest.length > 0 ? rest.join('，') : inferAvoidReason(topic, sentence);
    return {
      title,
      reason,
      consequence: inferAvoidConsequence(reason),
      alternative: inferAvoidAlternative(topic, index),
    };
  })
);

const warningPatterns: Array<{ pattern: RegExp; sign: string; possibleReason: string; action: string }> = [
  { pattern: /浮头|呼吸|喘|缺氧/, sign: '浮头或呼吸急促', possibleReason: '可能是缺氧、水质恶化或温差刺激。', action: '先增加供氧，检查过滤出水，并少量换入等温除氯水。' },
  { pattern: /拒食|不吃|趴缸|不动/, sign: '拒食或趴缸', possibleReason: '可能是应激、水温波动或水质指标异常。', action: '暂停加餐，观察体表和呼吸，同时补测温度、pH、氨氮和亚硝酸盐。' },
  { pattern: /躲|扎堆|惊慌|急游/, sign: '躲藏、扎堆或急游', possibleReason: '可能是环境变化太快、光照过强或被追逐。', action: '降低光照和打扰，增加遮蔽物，确认没有被其它生物追咬。' },
  { pattern: /死亡|死鱼|夭折|暴毙/, sign: '死亡数量增加', possibleReason: '可能是急性水质问题、传染病或强烈应激。', action: '立刻移除死亡个体，暂停喂食，少量换水并加强供氧。' },
  { pattern: /白点|烂尾|红斑|充血|立鳞/, sign: '体表出现病灶', possibleReason: '可能是外寄、细菌感染或水质长期不稳。', action: '先隔离观察，记录症状变化，再决定是否药浴或一键诊断。' },
  { pattern: /卵黄囊|鱼苗|平游|开口/, sign: '鱼苗状态异常', possibleReason: '可能是水流过强、开口食物不合适或温度不稳。', action: '保持弱水流和恒温，少量多次喂食，及时清理残饵。' },
];

const getDefaultWarningSigns = (topic: CareTopic): CareGuideView['warningSigns'] => {
  // Any English Guide without a matching symptom preset needs the same safe,
  // non-diagnostic English generic warning. Do not translate or override
  // symptom-specific care warnings through this default branch.
  if (i18n.language?.startsWith('en')) {
    return [{
      sign: 'Condition worsens suddenly',
      possibleReason: 'Possible changes in water quality, temperature, tankmate stress, or recent maintenance.',
      action: 'Pause additional interventions, note when the condition changed, and check water temperature and water quality if readings are available.',
    }];
  }
  if (/怀孕|鱼苗/.test(topic.category + topic.title)) {
    return [
      { sign: '鱼苗扎堆或不平游', possibleReason: '可能是水温波动、水流过强或水质开始变差。', action: '保持弱水流，确认水温稳定，少量清理残饵。' },
      { sign: '死亡数量增加', possibleReason: '可能是喂食污染、缺氧或换水刺激。', action: '暂停喂食，少量换入等温水，并增加供氧。' },
    ];
  }
  if (/水质|换水|自来水|油膜|白浊/.test(topic.category + topic.title + topic.summary)) {
    return [
      { sign: '鱼浮头或水面聚集', possibleReason: '可能是溶氧不足或水质恶化。', action: '增加水面扰动和供氧，减少喂食并观察 1-2 小时。' },
      { sign: '水体异味或浑浊加重', possibleReason: '可能是有机物堆积或硝化系统不稳定。', action: '少量换水，清理残饵，不要大洗滤材。' },
    ];
  }
  return [
    { sign: '状态突然变差', possibleReason: '可能是水质、温度、混养压力或近期操作变化造成。', action: '先暂停新增操作，记录变化时间，再补充水温和水质数据。' },
  ];
};

const buildWarningSigns = (topic: CareTopic): CareGuideView['warningSigns'] => {
  // Spinal curvature needs functional and progression triage, not default
  // generic illness, fixed treatment or isolation without evidence.
  if (topic.id === 'care_34') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.condition.includes('不能仅凭外观确定具体病因')
      && guide.steps[2]?.how.includes('不要一律调小全缸过滤流量')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Spinal curvature worsens, or swimming, breathing or feeding becomes difficult' : '体态弯曲加重，或游动、呼吸、摄食出现困难',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Holiday: trigger equipment/caregiving escalation, not generic illness.
  if (topic.id === 'care_20') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.steps[0]?.how.includes('过滤') && guide.steps[1]?.how.includes('照料人')
      && guide.steps[2]?.how.includes('紧急联系方式')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fish appear distressed, or essential aquarium equipment stops while you are away' : '离家期间鱼只异常，或过滤、供氧等关键设备停机',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Persistent biting: source-bounded injury/compatibility recheck.
  // Do not treat cosmetic cave moves as a cure for incompatible tankmates.
  if (topic.id === 'care_18') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.steps[0]?.how.includes('隔板分区')
      && guide.steps[1]?.how.includes('混养系统')
      && guide.steps[2]?.how.includes('追咬仍然持续')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Chasing or biting continues, or the injured fish has trouble breathing or swimming' : '追咬仍在发生，或受伤鱼呼吸、游泳异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Outage/heater failure needs a species-bounded temperature and equipment
  // recheck, not generic illness or one fixed 24-hour deadline.
  if (topic.id === 'care_05') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.condition.includes('适温下限')
      && guide.steps[1]?.how.includes('水面气体交换')
      && guide.steps[2]?.how.includes('分阶段小幅上调')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Temperature keeps falling or fish breathe abnormally during a heater or power outage' : '断电或加热故障期间水温仍下降，或鱼呼吸异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Aquatic plant quarantine: canonical inspection and repeated hitchhiker
  // checks must not inherit generic leaf/algae advice or sudden fish illness.
  if (topic.id === 'care_02') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.condition.includes('隔离观察')
      && guide.avoid.includes('浅粉色')
      && guide.steps[1]?.how.includes('反复检查叶背')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'New snails or egg masses appear during quarantine or after planting' : '隔离观察或入缸后又发现蜗牛、卵团等夹带物',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // New arrival: project only the current source-authored condition and
  // conditional quarantine follow-up, not a generic illness warning.
  if (topic.id === 'care_01') {
    const guide = getLatestCareGuide(topic.id);
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.condition.includes('长途密闭运输')
      && guide.steps[1]?.howEn.includes('potentially ammonia-rich bag')
      && guide.steps[2]?.how.includes('已准备好的隔离缸')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'New fish has labored breathing or abnormal swimming after transfer' : '新鱼转入隔离缸后呼吸急促、游姿异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Post-cleaning recheck must confirm restored filter flow and aeration.
  // Reuse the existing bilingual, source-bounded filter follow-up instead of
  // a generic illness or automatic water-change warning. No fixed deadline.
  if (topic.id === 'care_19') {
    const guide = getLatestCareGuide(topic.id);
    // English runtime titles do not satisfy the Chinese intent matcher.
    // Always obtain the filter follow-up from the canonical Chinese topic.
    const canonicalTopic = getCanonicalRuntimeCareTopic(topic) || topic;
    if (guide?.conditionEn.startsWith('Filter outflow weakens significantly')
      && guide.steps[1]?.howEn.includes('mechanical-only prefilter')
      && guide.steps[2]?.howEn.includes('gently shake off surface loose silt')
      && getCareFollowUpAction(canonicalTopic, true).startsWith('Reassemble the filter media and restart the filter')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Filter output stays weak or fish breathe abnormally after cleaning' : '清洗后过滤出水仍弱，或鱼呼吸异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: getCareFollowUpAction(canonicalTopic, isEn),
      }];
    }
  }
  // Feeding readiness depends on fry species and yolk-sac absorption.
  // Avoid the generic fry illness preset and forced egg-yolk timing.
  if (topic.id === 'care_17') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('卵黄囊')
      && guide.steps[2]?.howEn.includes('shielding fry from suction')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fry cannot feed, or water quality worsens after feeding' : '鱼苗不能主动摄食，或投喂后水质变差',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Bubble nest is not an oil slick. Source-limited recheck avoids false
  // fish-disease claims and arbitrary high-flow equipment actions.
  if (topic.id === 'care_06') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('正常泡巢')
      && guide.steps[2]?.howEn.includes('gentle surface movement')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fish gasp, or unwanted foam returns despite cleanup' : '鱼出现浮头呼吸异常，或污泡反复聚集',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Gravid livebearers: birth is not confirmed by a boxy belly, and cramped
  // traps can stress females. Recheck mother and fry, not generic illness.
  if (topic.id === 'care_16') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('不能只凭腹型')
      && guide.steps[2]?.howEn.includes('After free-swimming fry appear')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Mother is distressed or newborn fry are being eaten' : '母鱼持续不适，或新生鱼苗受到捕食',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Green water needs species-specific aeration and nitrogen rechecks,
  // not universal blackout, fixed-volume exchange or exposed UV hardware.
  if (topic.id === 'care_07') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.steps[2]?.how.includes('完全封闭且与过滤水路兼容')
      && guide.steps[2]?.howEn.includes('fully enclosed UV clarifier')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fish gasp, or ammonia/nitrite rise as the green water declines' : '绿水消退时鱼浮头、呼吸异常或氨与亚硝酸盐升高',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Algae maintenance should recheck regrowth and driving conditions, not
  // inherit acute fish-illness warnings or auto-stock cleanup animals.
  if (topic.id === 'care_08') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.steps[2]?.how.includes('不因长藻直接添加清洁鱼')
      && guide.steps[2]?.howEn.includes('do not impose a universal')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Algae keeps spreading or returning after cleaning' : '手动清理后藻类仍持续扩散或复发',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Escaped fish vs still-in-tank darting require different actions.
  // Source-scoped last warning avoids generic illness/medicine presets.
  if (topic.id === 'care_25') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.steps[0]?.how.includes('若仍在水中乱撞')
      && guide.steps[2]?.howEn.includes('Seek an aquatic veterinarian promptly')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Breathing, balance, or wounds fail to improve after rescue' : '救回后呼吸、平衡或伤口持续异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Cloudiness is not a diagnosis: project the source-bounded condition
  // and conditional response, rather than generic fish-disease presets.
  if (topic.id === 'care_04') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('不能仅凭水色和气味认定')
      && guide.steps[2]?.how.includes('氨或亚硝酸盐异常')
      && guide.steps[2]?.howEn.includes('If ammonia or nitrite is elevated')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fish breathing becomes labored or nitrogen tests are abnormal' : '鱼呼吸急促、浮头或氨与亚硝酸盐检测异常',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Routine change: the original generic illness preset omits tap-water
  // chloramine and makes the final recheck misleading. Reuse current source.
  if (topic.id === 'care_21') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.steps[0]?.how.includes('游离氯和总氯')
      && guide.steps[2]?.howEn.includes('conditioned for chlorine and chloramine')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Fish react unusually after refill, or source-water disinfectant is detected' : '换水后鱼呼吸或活动异常、检测仍有余氯',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // care_03 has an evidence-based, water-test readiness condition, while
  // generic fish-illness warning presets previously selected gasping/deaths.
  // Reuse canonical bilingual cycling text; no fish treatment is authorized.
  if (topic.id === 'care_03') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.steps[2]?.how.includes('氨、亚硝酸盐曾出现变化后降至检测不到的水平')
      && guide.steps[2].howEn.includes('repeat measurements to check the cycle is stable')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? 'Ammonia or nitrite remains measurable or rises again' : '氨或亚硝酸盐仍未归零或再次升高',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? guide.steps[2].howEn : guide.steps[2].how,
      }];
    }
  }
  // Observed bilingual care_29 omission: symptom-only diagnosis guidance was
  // authored in the Guide, but localized final recheck still fell back to
  // generic observation. Reuse the exact current escalation sentence in both
  // languages, never any of the three unreviewed treatment recipes.
  if (topic.id === 'care_29') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('不能仅凭这些表现确诊')
      && guide.conditionEn.includes('cannot be diagnosed from swimming behavior alone')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      const escalation = isEn
        ? guide.conditionEn.split('. ').find(sentence => sentence.startsWith('Seek an aquatic veterinarian'))
        : guide.condition.split('。').find(sentence => sentence.startsWith('若持续失衡'));
      if (escalation) return [{
        sign: isEn ? 'Abnormal spinning or balance loss persists or spreads' : '高速打转或失衡持续、加重或多鱼出现',
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: escalation.endsWith('.') || escalation.endsWith('。') ? escalation : escalation + (isEn ? '.' : '。'),
      }];
    }
  }
  // Observed bilingual care_13 defect: broad symptom matching suggested surface
  // gasping rather than the Guide's serious pineconing/abdominal-swelling
  // recheck. Project only the exact existing canonical condition and escalation
  // text; no bacterial diagnosis, medication, temperature target, or review
  // promotion. A changed Guide must be separately assessed before reuse.
  if (topic.id === 'care_13') {
    const guide = getLatestCareGuide(topic.id);
    if (guide?.condition.includes('不能仅凭外观认定为某一种细菌感染或肾衰竭')
      && guide.conditionEn.includes('appearance alone does not prove a single bacterial infection or kidney failure')
      && guide.steps[2]?.how.includes('病因明确前不要自行启动经验性治疗')
      && guide.steps[2]?.howEn.includes('Avoid starting empirical treatment before the cause is narrowed')) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      const condition = isEn ? guide.conditionEn.split('. ')[0] + '.' : guide.condition.split('。')[0] + '。';
      return [{
        sign: isEn ? 'Pineconing or abdominal swelling persists or worsens' : '炸鳞、腹胀持续或加重',
        possibleReason: condition,
        action: `${condition} ${isEn ? guide.steps[2].howEn : guide.steps[2].how}`,
      }];
    }
  }
  // Failure-first mobile audit (2026-10-29): twelve Guides had an English
  // generic recheck and several Chinese rechecks selected unrelated presets
  // (surface gasping, automatic water change or speculative medicated baths).
  // Preserve current canonical bilingual condition and action exactly. This is
  // a *warning projection*, NOT an evidence review, prescription, or change
  // to how the actions are allowed to execute. Other Guides stay untouched.
  const warningSourceCases = [
    { id: 'care_22', anchor: 'Persistently clamped fins, bottom sitting',
      stepIndex: 2, actionAnchor: 'If water conditions are back within the species',
      signEn: 'Clamped fins or bottom sitting persist after water conditions stabilize', signZh: '水质恢复后仍夹鳍趴底或伴随病灶、死亡' },
    { id: 'care_24', anchor: 'White or translucent stringy mucus-like feces',
      stepIndex: 2, actionAnchor: 'If stringy feces recur with persistent anorexia',
      signEn: 'Stringy feces recur with anorexia or weight loss', signZh: '白色细丝便反复伴随拒食、消瘦或群发' },
    { id: 'care_28', anchor: 'Stationary wobbling, S-shaped body swaying',
      stepIndex: 2, actionAnchor: 'If key water parameters are back within the species',
      signEn: 'Abnormal wobbling continues after water parameters recover', signZh: '水质纠正后仍摇摆失衡或伴随持续恶化' },
    { id: 'care_30', anchor: 'Head-down tail-up posture',
      stepIndex: 2, actionAnchor: 'If abnormal buoyancy persists, recurs',
      signEn: 'Buoyancy loss persists, recurs, or prevents normal movement', signZh: '浮力失衡持续、反复或无法正常升降' },
    { id: 'care_32', anchor: 'Progressive loss of body and dorsal muscle',
      stepIndex: 1, actionAnchor: 'If wasting persists, appetite declines',
      signEn: 'Wasting continues or spreads to tankmates', signZh: '持续消瘦、进食减少或同缸鱼同步衰弱' },
    { id: 'care_33', anchor: 'A heavily pregnant guppy, molly',
      stepIndex: 1, actionAnchor: 'Confirm heater, filtration, and aeration',
      signEn: 'Pregnant fish breathes rapidly or appears unwell', signZh: '临产母鱼呼吸急促或状态持续异常' },
    { id: 'care_11', anchor: 'Ragged, split, whitish, or progressively eroding fin margins',
      stepIndex: 2, actionAnchor: 'If erosion continues toward the fin base',
      signEn: 'Fin erosion progresses, bleeds, or ulcerates', signZh: '鳍缘继续腐蚀、出血或出现溃疡' },
    { id: 'care_14', anchor: 'Cloudiness, a whitish haze, swelling, or protrusion',
      stepIndex: 2, actionAnchor: 'If cloudiness persists or becomes bilateral',
      signEn: 'Eye cloudiness persists, becomes bilateral, or worsens', signZh: '眼睛混浊持续、双眼受累或症状恶化' },
    { id: 'care_15', anchor: 'Repeated flashing, rubbing the body or opercula',
      stepIndex: 1, actionAnchor: 'If water conditions are within the species',
      signEn: 'Flashing or gill rubbing persists after water checks', signZh: '水质正常但仍持续擦身、擦鳃或呼吸异常' },
    { id: 'care_23', anchor: 'Gray-white cotton-like material',
      stepIndex: 1, actionAnchor: 'If lesions persist, spread, ulcerate, or hemorrhage',
      signEn: 'Cotton-like lesions persist, spread, or ulcerate', signZh: '棉絮样病灶持续、扩散或出现溃疡' },
    { id: 'care_27', anchor: 'Exophthalmia, hemorrhage, or corneal cloudiness',
      stepIndex: 2, actionAnchor: 'If only one eye is affected',
      signEn: 'Both eyes or multiple fish are affected, or symptoms worsen', signZh: '双眼、多个鱼受累或伴随出血及恶化' },
    { id: 'care_31', anchor: 'Clamped needle-like tails and weakness in fry',
      stepIndex: 1, actionAnchor: 'If water quality is stable but fry continue',
      signEn: 'Fry remain weak, clamp fins, or die in groups', signZh: '幼鱼持续夹尾、批量无力或死亡增加' },
  ] as const;
  const warningSource = warningSourceCases.find(item => item.id === topic.id);
  if (warningSource) {
    const guide = getLatestCareGuide(topic.id);
    const selectedStep = guide?.steps[warningSource.stepIndex];
    if (guide?.conditionEn.startsWith(warningSource.anchor)
      && selectedStep?.howEn.includes(warningSource.actionAnchor)
      && selectedStep.how?.trim()) {
      const isEn = Boolean(i18n.language?.startsWith('en'));
      return [{
        sign: isEn ? warningSource.signEn : warningSource.signZh,
        possibleReason: isEn ? guide.conditionEn : guide.condition,
        action: isEn ? selectedStep.howEn : selectedStep.how,
      }];
    }
  }
  // The localized runtime topic has English symptom prose, so the Chinese
  // warning regex below cannot safely choose emergency/diagnostic advice.
  // Only project a scoped, already-authored English Guide passage for these
  // two observed high-risk cases; never infer medicine or a diagnosis here.
  if (i18n.language?.startsWith('en')) {
    const guide = getLatestCareGuide(topic.id);
    // Serious buoyancy loss already has a specific stabilization action and
    // diagnostic-uncertainty boundary in the current English canonical Guide.
    // Keep these source-authored sentences visible in the final recheck, rather
    // than replacing them with a generic warning. No dose/depth/heat advice.
    if (topic.id === 'care_12'
      && guide?.conditionEn?.includes("Appearance alone does not diagnose a single 'swim bladder disorder'")
      && guide.steps[0]?.howEn?.startsWith('First keep the gills submerged,')) {
      const stabilization = guide.steps[0].howEn.split('. ')[0];
      const diagnosticCaution = guide.conditionEn.split('. ').find(sentence => sentence.startsWith('Appearance alone does not diagnose'));
      if (diagnosticCaution) return [{
        sign: 'Fish loses buoyancy control or cannot remain upright',
        possibleReason: guide.conditionEn,
        action: `${stabilization}. ${diagnosticCaution}.`,
      }];
    }
    // Bounded emergency/diagnostic warning for the canonical gill-distress
    // Guide. Display only existing English evidence text; the visual symptom
    // does not confirm a bacterial cause or authorize an unreviewed drug.
    if (topic.id === 'care_26'
      && guide?.conditionEn?.includes('Appearance alone does not confirm Flavobacterium;')
      && guide.steps[0]?.howEn?.includes('aeration')) {
      return [{
        sign: 'Rapid breathing or mucus-coated gills persist',
        possibleReason: guide.conditionEn,
        action: `${guide.steps[0].howEn} ${guide.conditionEn.slice(guide.conditionEn.indexOf('Appearance alone'))}`,
      }];
    }
    if (topic.id === 'care_09' && guide?.steps[0]?.howEn?.trim()) {
      return [{
        sign: 'Fish still gasping at the surface',
        possibleReason: guide.conditionEn,
        action: guide.steps[0].howEn,
      }];
    }
    if (topic.id === 'care_10' && guide?.conditionEn?.includes('appearance alone is not diagnostic')) {
      return [{
        sign: 'White spots remain visible',
        possibleReason: guide.conditionEn,
        action: guide.conditionEn,
      }];
    }
  }
  const matched = topic.symptoms
    .map(item => {
      const cleaned = cleanCareSentence(item);
      const preset = warningPatterns.find(({ pattern }) => pattern.test(cleaned));
      if (!preset) return null;
      return {
        sign: preset.sign,
        possibleReason: preset.possibleReason,
        action: preset.action,
      };
    })
    .filter((item): item is CareGuideView['warningSigns'][number] => Boolean(item));
  const unique = matched.filter((item, index, list) => list.findIndex(other => other.sign === item.sign) === index);
  return (unique.length > 0 ? unique : getDefaultWarningSigns(topic)).slice(0, 4);
};

const buildCareGuide = (topic: CareTopic): CareGuideView => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const household = getHouseholdCareGuide(topic.id);
  const todayActions = topic.firstSteps.slice(0, 4).map(item => {
    const action = splitActionText(item, isEn);
    return {
      title: action.title,
      description: action.description || cleanCareSentence(item),
    };
  });
  const maintenanceTips = isNewFishAcclimationTopic(topic)
    ? [{ title: '入缸后观察', description: getProcedureObservation(topic) }]
    : [
      ...topic.observe.map(item => ({ title: isEn ? 'Key Observations' : '观察重点', description: cleanCareSentence(item) })),
      ...topic.diagnoseWhen.map(item => ({ title: isEn ? 'Follow-up Assessment' : '后续判断', description: cleanCareSentence(item) })),
      { title: isEn ? 'Next Step' : '下一步', description: cleanCareSentence(getCareFollowUpAction(topic, isEn)) },
    ]
      .filter(item => item.description)
      .filter((item, index, list) => list.findIndex(other => other.description === item.description) === index);

  return {
    title: getDisplayTitle(topic),
    summary: household ? (isEn ? household.summaryEn : household.summary) : topic.summary,
    suitableFor: household ? (isEn ? household.summaryEn : household.summary) : (topic.symptoms.length > 0 ? cleanCareSentence(topic.symptoms[0]) : topic.summary),
    todayActions,
    avoidActions: buildAvoidActions(topic),
    warningSigns: buildWarningSigns(topic),
    maintenanceTips: maintenanceTips.length > 0
      ? maintenanceTips
      : [{ title: '持续观察', description: topic.summary || '处理后继续观察鱼只状态、水温和水体变化。' }],
  };
};

const relatedScenarioGroups: Array<{ name: string; pattern: RegExp }> = [
  { name: 'new_fish', pattern: /新鱼|入缸|过水|检疫|隔离|拒食|适应/ },
  { name: 'water', pattern: /水质|水浑|白浊|发白|发绿|异味|油膜|换水|过滤|氨氮|亚硝酸盐/ },
  { name: 'breeding', pattern: /怀孕|母鱼|鱼苗|繁殖|产后|开口|平游|卵黄囊/ },
  { name: 'death', pattern: /死亡|死鱼|暴毙|隔离|捞出|水质检测/ },
  { name: 'symptom', pattern: /浮头|呼吸|拒食|趴缸|躲藏|打架|追咬|白点|烂尾|红鳃/ },
  { name: 'equipment', pattern: /设备|过滤|滤材|加热棒|气泵|灯光|水流/ },
  { name: 'plant', pattern: /水草|黄叶|烂叶|藻|CO2|光照|草缸/ },
];

const getRelatedScenarioKeys = (topic: CareTopic) => {
  const text = `${getDisplayTitle(topic)} ${topic.title} ${topic.category} ${topic.summary} ${topic.keywords.join(' ')}`;
  return relatedScenarioGroups.filter(group => group.pattern.test(text)).map(group => group.name);
};

const getAquariumRelatedBoosts = (aquarium: Aquarium | null | undefined) => {
  const livestock = aquarium?.fishes || [];
  const details = livestock
    .map(item => fishData.find(fish => fish.id === item.fishId))
    .filter((fish): fish is FishType => Boolean(fish));
  const now = Date.now();
  const hasRecentLivestock = livestock.some(item => {
    const addedAt = new Date(item.entryDate).getTime();
    return Number.isFinite(addedAt) && now - addedAt < 14 * 24 * 60 * 60 * 1000;
  });
  const hasBreedingSpecies = details.some(fish => /孔雀|玛丽|月光|胎生|鱼苗|虾/.test(`${fish.name} ${fish.category} ${fish.description}`));
  const isNewTank = Boolean(aquarium) && (!aquarium?.lastWaterChangeDate && (aquarium?.waterChangeHistory || []).length === 0);
  const hasEquipmentGap = Boolean(aquarium && (!aquarium.equipment?.filter || aquarium.equipment.filter === '无'));
  return {
    new_fish: hasRecentLivestock ? 3 : 0,
    water: isNewTank ? 2 : 0,
    breeding: hasBreedingSpecies ? 3 : 0,
    equipment: hasEquipmentGap ? 2 : 0,
  };
};

const getRelatedCareGuides = (currentGuide: CareTopic, allGuides: CareTopic[], activeAquarium?: Aquarium | null) => {
  const currentMeta = getCareGuideMeta(currentGuide);
  const currentHomeMeta = getCareHomeMeta(currentGuide);
  const currentScenarios = getRelatedScenarioKeys(currentGuide);
  const currentKeywords = new Set(currentGuide.keywords.map(keyword => keyword.trim()).filter(Boolean));
  const aquariumBoosts = getAquariumRelatedBoosts(activeAquarium);

  return allGuides
    .filter(item => item.id !== currentGuide.id)
    .map(item => {
      const meta = getCareGuideMeta(item);
      const homeMeta = getCareHomeMeta(item);
      const scenarioKeys = getRelatedScenarioKeys(item);
      const sharedTopicTags = meta.topicTags.filter(tag => currentMeta.topicTags.includes(tag)).length
        + homeMeta.topicTags.filter(tag => currentHomeMeta.topicTags.includes(tag)).length;
      const sharedKeywords = item.keywords.filter(keyword => currentKeywords.has(keyword)).length;
      const sharedScenarios = scenarioKeys.filter(key => currentScenarios.includes(key)).length;
      const aquariumBoost = scenarioKeys.reduce((sum, key) => sum + ((aquariumBoosts as Record<string, number>)[key] || 0), 0);
      const guideTypeScore = meta.guideType === currentMeta.guideType ? 2 : (
        currentMeta.guideType === 'procedure' && meta.guideType === 'diagnosis' ? 1 :
        currentMeta.guideType === 'diagnosis' && ['procedure', 'knowledge'].includes(meta.guideType) ? 1 :
        currentMeta.guideType === 'careChecklist' && meta.guideType === 'procedure' ? 1 : 0
      );
      const score = sharedTopicTags * 5 + sharedKeywords * 2 + sharedScenarios * 6 + guideTypeScore + aquariumBoost;
      return { item, score };
    })
    .filter(({ score }) => score >= 6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);
};

const vagueCareCardPatterns = [/^避开风险$/, /^注意观察$/, /^保持稳定$/, /^及时处理$/, /^查过滤$/, /^观察状态$/];

const isVagueCareCardText = (value: string) => {
  const text = cleanCareSentence(value).replace(/[。！!，,\s]/g, '');
  return vagueCareCardPatterns.some(pattern => pattern.test(text));
};

const actionTextForCard = (title: string, description?: string) => {
  const cleanTitle = cleanCareSentence(title);
  const cleanDescription = cleanCareSentence(description || '');
  if (cleanDescription && (isVagueCareCardText(cleanTitle) || cleanTitle.length <= 6 || !/[。；，,]/.test(cleanTitle))) {
    return cleanDescription;
  }
  return cleanTitle || cleanDescription;
};

const careCardKey = (value: string) => (
  cleanCareSentence(value)
    .replace(/^(不要|别|避免|请|先|再|立刻|马上)/, '')
    .replace(/[，。；;,.、\s]/g, '')
    .slice(0, 16)
);

const buildCareCard = (topic: CareTopic): CareCard => {
  const guide = buildCareGuide(topic);
  const doActions = guide.todayActions
    .map(item => ({
      title: actionTextForCard(item.title, item.description),
      description: undefined,
    }))
    .filter(item => item.title && !isVagueCareCardText(item.title))
    .slice(0, 4);

  const doKeys = new Set(doActions.map(item => careCardKey(item.title)));
  const avoidActions = guide.avoidActions
    .map(item => ({
      title: actionTextForCard(item.title),
      reason: cleanCareSentence(item.reason),
    }))
    .filter(item => item.title && !isVagueCareCardText(item.title))
    .filter(item => !doKeys.has(careCardKey(item.title)) || /^不要|避免|别/.test(item.title))
    .slice(0, 4);

  const suitableFor = Array.from(new Set([
    topic.category,
    ...topic.keywords.slice(0, 3),
    guide.suitableFor,
  ].map(cleanCareSentence).filter(Boolean))).slice(0, 4);

  return {
    title: guide.title,
    subtitle: topic.category,
    coreSummary: guide.summary,
    doActions,
    avoidActions,
    warningSigns: guide.warningSigns.slice(0, 4).map(item => ({
      sign: item.sign,
      action: item.action,
    })),
    suitableFor,
    source: Boolean(i18n.language?.startsWith('en')) ? 'From AquaGuide' : '来自 AquaGuide',
  };
};

const formatCareCardAction = (item: { title: string; description?: string; reason?: string }) => {
  const detail = item.description || item.reason;
  return detail ? `${item.title}。${detail}`.replace(/。。/g, '。') : item.title;
};

const buildCareCardCopyText = (careCard: CareCard) => (
  [
    ['【AquaGuide 养护卡】', careCard.title],
    ['核心结论：', careCard.coreSummary],
    careCard.doActions.length > 0
      ? ['先做：', ...careCard.doActions.map((item, index) => `${index + 1}. ${formatCareCardAction(item)}`)]
      : [],
    careCard.avoidActions.length > 0
      ? ['暂时避免：', ...careCard.avoidActions.map((item, index) => `${index + 1}. ${formatCareCardAction(item)}`)]
      : [],
    careCard.warningSigns.length > 0
      ? ['异常提醒：', ...careCard.warningSigns.map(item => `${item.sign}：${item.action}`)]
      : [],
    [careCard.source],
  ].filter(group => group.length > 0).map(group => group.join('\n')).join('\n\n')
);

const copyPlainText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('copy command failed');
  }
};


const getRecommendationReasonLocalized = (reason: string, isEn = false) => {
  if (!isEn) return reason;
  const map: Record<string, string> = {
    '最近添加了新生物': 'New livestock added',
    '新缸优先检查水质稳定情况': 'New tank: check water stability',
    '有生物处于繁殖阶段': 'Breeding stage detected',
    '过滤设备尚未设置': 'Filter not set',
    '还没有换水记录': 'No water-change record',
    '暂无鱼缸数据': 'No tank data',
    '日常喂食和残饵管理会影响水质稳定。': 'Feeding and leftovers affect water stability.',
  };
  return map[reason] || reason;
};

const getCareImage = (topic: CareTopic, isEn = false) => {
  if (!topic.imageUrl) return '';
  let url = topic.imageUrl.startsWith('/') ? topic.imageUrl : `/${topic.imageUrl}`;
  if (isEn) {
    if (url.includes('pregnant_fish_breeder_box')) {
      url = '/assets/qa/pregnant_fish_breeder_box.png';
    } else {
      url = url.replace(/_chinese(?:_realistic_fish)?/g, '');
    }
  }
  const resolved = getCareVisualSources(url).detail;
  if (!isCareDraftPreviewEnabled && !isCareImageApprovedForPublication(resolved)) return '';
  return resolved;
};

const getDisplayTitle = (topic: CareTopic) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const household = getHouseholdCareGuide(topic.id);
  if (household) {
    return (isEn ? household.titleEn : household.title).trim();
  }
  return (isEn ? topic.titleEn : topic.title)?.trim() || topic.title.trim();
};

const urgencyTagClassMap: Record<CareUrgencyTag, string> = {
  科普了解: 'bg-slate-100 text-slate-700',
  入缸前准备: 'bg-cyan-50 text-cyan-700',
  观察为主: 'bg-emerald-50 text-emerald-700',
  阶段护理: 'bg-violet-50 text-violet-700',
  建议尽快处理: 'bg-orange-100 text-orange-700',
  需要立即处理: 'bg-red-600 text-white',
  谨慎操作: 'bg-yellow-100 text-yellow-800',
};

const actionLevelClassMap: Record<CareActionLevel, string> = {
  日常学习: 'bg-slate-100 text-slate-700',
  操作指南: 'bg-emerald-50 text-emerald-700',
  建议关注: 'bg-orange-100 text-orange-700',
  立即排查: 'bg-red-600 text-white',
};

const actionLevelCtaMap: Record<CareActionLevel, string> = {
  日常学习: '查看内容',
  操作指南: '查看内容',
  建议关注: '查看内容',
  立即排查: '查看内容',
};

const careCategoryEntrances: Array<{ label: string; filter: string; icon: typeof Droplets; hint: string }> = [
  { label: '水质问题', filter: '水质异常', icon: Droplets, hint: '水浑 / 异味 / 波动' },
  { label: '新鱼入缸', filter: '新鱼入缸', icon: Stethoscope, hint: '过水 / 检疫 / 放养' },
  { label: '鱼只异常', filter: '鱼只异常', icon: Fish, hint: '浮头 / 拒食 / 体表' },
  { label: '设备维护', filter: '设备维护', icon: Settings, hint: '过滤 / 打氧 / 灯光' },
  { label: '怀孕 / 鱼苗', filter: '鱼苗养护', icon: Baby, hint: '繁殖 / 开口 / 隔离' },
  { label: '日常养护', filter: '日常养护', icon: Waves, hint: '换水 / 喂食 / 清洁' },
];

const highFrequencyFilters = ['全部', '新手必看', '水质问题', '鱼类症状', '喂食管理', '设备维护'];

const highFrequencyFilterToCategory: Record<string, string> = {
  全部: '全部',
  新手必看: '新手必看',
  水质问题: '水质异常',
  鱼类症状: '鱼只异常',
  喂食管理: '喂食管理',
  设备维护: '设备维护',
};

const sceneEntrances = [
  { label: '新鱼入缸', subtitle: '过水 / 放养', filter: '新鱼入缸' },
  { label: '水质异常', subtitle: '浑水 / 异味', filter: '水质异常' },
  { label: '怀孕 / 鱼苗', subtitle: '产卵 / 孵化', filter: '鱼苗养护' },
  { label: '设备维护', subtitle: '清洗 / 保养', filter: '设备维护' },
  { label: '鱼只异常', subtitle: '浮头 / 拒食 / 死鱼', filter: '鱼只异常' },
];

const getCareHomeMeta = (topic: CareTopic): CareHomeMeta => {
  const guideMeta = getCareGuideMeta(topic);
  const displayTitle = getDisplayTitle(topic);
  const text = `${displayTitle} ${topic.title} ${topic.category} ${topic.keywords.join(' ')}`;
  let topicTags = guideMeta.topicTags.map(tag => (
    tag === '怀孕 / 鱼苗' ? '繁殖护理' : tag
  ));
  let actionLevel: CareActionLevel = '日常学习';

  if (topic.id === 'care_21') {
    topicTags = ['日常养护'];
    actionLevel = '操作指南';
  } else if (topic.id === 'care_01') {
    topicTags = ['新鱼入缸'];
    actionLevel = '操作指南';
  } else if (topic.id === 'care_04') {
    topicTags = ['水质异常'];
    actionLevel = '建议关注';
  } else if (topic.id === 'care_17') {
    topicTags = ['鱼苗养护'];
    actionLevel = '操作指南';
  } else if (/新缸.*白|白蒙蒙|白浊/.test(text)) {
    topicTags = ['水质异常'];
    actionLevel = '建议关注';
  } else if (/过水|入缸|换水|清洗|操作|步骤|鱼苗|怀孕|繁殖/.test(text) || guideMeta.guideType === 'procedure' || guideMeta.guideType === 'careChecklist') {
    actionLevel = '操作指南';
  } else if (/死亡|死鱼|浮头|急促|氨中毒|白点|烂尾|红鳃|暴毙/.test(text)) {
    actionLevel = '立即排查';
  } else if (/水质|水浑|发白|发绿|异味|油膜|过滤|设备|硬度|pH|混养/.test(text) || topic.urgency === '尽快处理') {
    actionLevel = '建议关注';
  }

  if (topicTags.length === 0) topicTags = ['日常养护'];

  return {
    topicTags: topicTags.slice(0, 1),
    actionLevel,
    ctaLabel: Boolean(i18n.language?.startsWith('en')) ? 'View Guide' : actionLevelCtaMap[actionLevel],
  };
};

type CareRecommendation = {
  topic: CareTopic;
  reason: string;
};

const findCareTopic = (matcher: (topic: CareTopic) => boolean) => careTopicsData.find(matcher);

const getCareRecommendations = (aquarium: Aquarium | null, allGuides: CareTopic[]): CareRecommendation[] => {
  const recommendations: CareRecommendation[] = [];
  const addRecommendation = (topic: CareTopic | undefined, reason: string) => {
    if (!topic || recommendations.some(item => item.topic.id === topic.id)) return;
    recommendations.push({ topic, reason });
  };

  const livestock = aquarium?.fishes || [];
  const livestockDetails = livestock
    .map(item => fishData.find(fish => fish.id === item.fishId))
    .filter((fish): fish is FishType => Boolean(fish));
  const now = Date.now();
  const hasRecentLivestock = livestock.some(item => {
    const addedTime = new Date(item.entryDate).getTime();
    return Number.isFinite(addedTime) && now - addedTime < 14 * 24 * 60 * 60 * 1000;
  });
  const hasWaterChangeRecord = Boolean(aquarium?.lastWaterChangeDate || (aquarium?.waterChangeHistory || []).length > 0);
  const isNewTank = Boolean(aquarium) && (!hasWaterChangeRecord || livestock.length === 0);
  const hasBreedingSpecies = livestockDetails.some(fish => /孔雀|玛丽|月光|胎生|鱼苗|虾/.test(`${fish.name} ${fish.category} ${fish.description}`));
  const hasActivePregnancy = livestock.some(item => normalizeSpeciesBatches(item).some(batch => [
    'pregnant_or_gravid',
    'in_labor_or_spawning',
    'postpartum_recovery',
  ].includes(batch.reproductiveState)));
  const hasFilter = Boolean(aquarium?.equipment?.filter && aquarium.equipment.filter !== '无');

  if (hasRecentLivestock) {
    addRecommendation(findCareTopic(topic => topic.id === 'care_01'), '最近添加了新生物');
  }
  if (isNewTank) {
    addRecommendation(findCareTopic(topic => /白蒙蒙|白浊|新缸刚放水/.test(getDisplayTitle(topic) + topic.summary)), '新缸优先检查水质稳定情况');
  }
  if (hasActivePregnancy || hasBreedingSpecies) {
    addRecommendation(findCareTopic(topic => topic.id === 'care_16' || topic.id === 'care_17'), hasActivePregnancy
      ? '有生物处于繁殖阶段'
      : '');
  }
  if (!hasFilter && aquarium) {
    addRecommendation(findCareTopic(topic => /过滤|滤棉|过滤器/.test(getDisplayTitle(topic) + topic.summary + topic.keywords.join(' '))), '过滤设备尚未设置');
  }
  if ((aquarium?.waterChangeHistory || []).length === 0) {
    addRecommendation(findCareTopic(topic => topic.id === 'care_21'), '还没有换水记录');
  }

  addRecommendation(findCareTopic(topic => topic.id === 'care_04'), aquarium ? '' : '暂无鱼缸数据');
  addRecommendation(findCareTopic(topic => topic.id === 'care_01'), '');
  addRecommendation(findCareTopic(topic => topic.id === 'care_21'), '');
  addRecommendation(allGuides.find(topic => /喂食|残饵/.test(getDisplayTitle(topic) + topic.keywords.join(' '))), '日常喂食和残饵管理会影响水质稳定。');

  return recommendations.slice(0, 5);
};

const getCareGuideMeta = (topic: CareTopic): CareGuideMeta => {
  const displayTitle = getDisplayTitle(topic);
  const text = `${displayTitle} ${topic.title} ${topic.category} ${topic.summary} ${topic.keywords.join(' ')}`;
  const topicTags = new Set<string>();
  const addTag = (tag: string) => topicTags.add(tag);

  if (/新鱼|入缸|过水|检疫/.test(text)) addTag('新鱼入缸');
  if (/水质|水浑|白浊|发白|发绿|异味|油膜|氨氮|亚硝酸盐/.test(text)) addTag('水质异常');
  if (/浮头|呼吸|拒食|趴缸|白点|烂尾|鱼只异常|疾病|生病/.test(text)) addTag('鱼只异常');
  if (/怀孕|母鱼|繁殖/.test(text)) addTag('怀孕 / 鱼苗');
  if (/鱼苗|开口|平游|卵黄囊/.test(text)) addTag('鱼苗养护');
  if (/过滤|加热棒|气泵|灯|设备/.test(text)) addTag('设备维护');
  if (/混养|追咬|打架|攻击/.test(text)) addTag('混养冲突');
  if (/水草|草缸|造景|CO2|黄叶|烂叶|藻/.test(text)) addTag('草缸配置');
  if (/换水|清洁|喂食|残饵|日常/.test(text)) addTag('日常养护');
  if (topicTags.size === 0) addTag(topic.category || '日常养护');

  const template = classifyCareGuideTemplate(topic).template;

  if (template === 'procedure') {
    const isNewFishProcedure = /过水|新鱼入缸|检疫/.test(text);
    return {
      topicTags: Array.from(topicTags).slice(0, 2),
      urgencyTag: isNewFishProcedure
        ? '入缸前准备'
        : /大换水|下药|滤材|死亡|温差|加热棒|RO|盐结晶/.test(text)
          ? '谨慎操作'
          : '观察为主',
      guideType: 'procedure',
      ctaLabel: isNewFishProcedure ? '设置 3 天观察提醒' : /换水/.test(text) ? '标记已完成换水' : '标记已完成操作',
      secondaryCtaLabel: isNewFishProcedure ? '标记已完成过水' : '展开完整说明',
      relatedIssueType: inferStepDiagnosisIssue(topic),
    };
  }

  if (template === 'careChecklist') {
    return {
      topicTags: Array.from(topicTags).slice(0, 2),
      urgencyTag: '阶段护理',
      guideType: 'careChecklist',
      ctaLabel: '保存护理清单',
      secondaryCtaLabel: '加入阶段提醒',
      relatedIssueType: inferStepDiagnosisIssue(topic),
    };
  }

  if (template === 'diagnosis') {
    const isAcute = /浮头|呼吸急促|氨中毒|亚硝酸盐|红鳃|集体浮|缺氧|暴毙/.test(text);
    return {
      topicTags: Array.from(topicTags).slice(0, 2),
      urgencyTag: isAcute ? '需要立即处理' : '建议尽快处理',
      guideType: 'diagnosis',
      ctaLabel: '开始快速检查',
      relatedIssueType: inferStepDiagnosisIssue(topic),
    };
  }

  return {
    topicTags: Array.from(topicTags).slice(0, 2),
    urgencyTag: /用药|除藻|硬度|pH|CO2|盐度|钙|镁|KH/.test(text) ? '谨慎操作' : '科普了解',
    guideType: 'knowledge',
    ctaLabel: '收藏文章',
    secondaryCtaLabel: '展开完整说明',
    relatedIssueType: inferStepDiagnosisIssue(topic),
  };
};

const stepDiagnosisIssues: Array<{ id: StepDiagnosisIssue; label: string; description: string }> = [
  { id: 'gasping', label: '浮头 / 呼吸急促', description: '排查缺氧、水质波动和短期应激' },
  { id: 'refusal', label: '拒食', description: '排查新鱼应激、喂食压力和水质问题' },
  { id: 'hiding', label: '躲藏不动', description: '排查追咬、温度波动和环境压力' },
  { id: 'aggression', label: '追咬打架', description: '排查领地、密度和躲避空间' },
  { id: 'surfaceProblem', label: '体表异常 / 蹭擦', description: '排查白点、白毛、烂鳍和频繁蹭擦等可观察异常' },
  { id: 'marineContact', label: '海葵移位 / 接触损伤', description: '排查持续移位、机械卷入和接触珊瑚造成的损伤风险' },
  { id: 'death', label: '死亡 / 异常死亡', description: '排查急性水质问题和污染风险' },
  { id: 'cloudy', label: '水体浑浊 / 异味', description: '排查残饵、过滤和硝化波动' },
  { id: 'shrimpDeath', label: '虾类死亡', description: '排查换水刺激、用药和蜕壳压力' },
  { id: 'plantProblem', label: '水草黄叶 / 烂叶', description: '排查光照、肥力和适应期' },
  { id: 'general', label: '其他可观察异常', description: '先记录异常本身和近期变化，不默认套用缺氧或水质结论' },
];

const stepDiagnosisIssuesEn: typeof stepDiagnosisIssues = [
  { id: 'gasping', label: 'Gasping / Rapid Breathing', description: 'Check oxygen, parameters & stress' },
  { id: 'refusal', label: 'Refusing Food', description: 'Check transport stress, feeding pressure' },
  { id: 'hiding', label: 'Hiding / Inactive', description: 'Check aggression, temp fluctuations' },
  { id: 'aggression', label: 'Chasing / Aggression', description: 'Check territory, stocking & cover' },
  { id: 'surfaceProblem', label: 'Skin / Surface Changes', description: 'Check visible spots, fraying, coating, and repeated rubbing' },
  { id: 'marineContact', label: 'Anemone Movement / Contact', description: 'Check repeated movement, pump exposure, and contact damage' },
  { id: 'death', label: 'Livestock Death', description: 'Check acute toxicity & organic spikes' },
  { id: 'cloudy', label: 'Cloudy / Smelly Water', description: 'Check filter, residue & bio-cycle' },
  { id: 'shrimpDeath', label: 'Shrimp Mortality', description: 'Check parameter shifts & molting' },
  { id: 'plantProblem', label: 'Melting / Yellow Leaves', description: 'Check lighting, nutrients & adaptation' },
  { id: 'general', label: 'Other Observable Issue', description: 'Record the actual sign and recent changes without assuming an oxygen problem' },
];

const stepDiagnosisQuestions: Array<{
  id: keyof StepDiagnosisAnswers;
  question: string;
  options: Array<{ label: string; value: StepDiagnosisAnswerValue }>;
}> = [
  {
    id: 'gasping',
    question: '是否看到鱼浮头或呼吸急促？',
    options: [
      { label: '没有', value: 'none' },
      { label: '偶尔', value: 'occasional' },
      { label: '经常', value: 'frequent' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'cloudyWater',
    question: '水体是否浑浊或有异味？',
    options: [
      { label: '没有', value: 'none' },
      { label: '有一点', value: 'mild' },
      { label: '明显', value: 'obvious' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'recentWaterChange',
    question: '最近 48 小时是否换水？',
    options: [
      { label: '没有', value: 'none' },
      { label: '少量换水', value: 'small' },
      { label: '大量换水', value: 'large' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'recentNewLivestock',
    question: '最近是否新增生物？',
    options: [
      { label: '没有', value: 'none' },
      { label: '有', value: 'yes' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'abnormalBehavior',
    question: '是否有拒食、躲藏或死亡？',
    options: [
      { label: '没有', value: 'none' },
      { label: '有轻微异常', value: 'mild' },
      { label: '有明显异常', value: 'obvious' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'aggressionDamage',
    question: '是否持续追咬同一对象，或已经出现鳍伤、无法进食？',
    options: [
      { label: '没有', value: 'none' },
      { label: '有轻微追咬', value: 'mild' },
      { label: '持续追咬 / 已受伤', value: 'obvious' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'visibleLesion',
    question: '是否看到白点、白毛、烂鳍或其他明确体表异常？',
    options: [
      { label: '没有', value: 'none' },
      { label: '局部 / 轻微', value: 'mild' },
      { label: '明显 / 正在扩大', value: 'obvious' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'scratching',
    question: '是否频繁蹭缸、蹭石或突然甩身？',
    options: [
      { label: '没有', value: 'none' },
      { label: '偶尔', value: 'occasional' },
      { label: '经常', value: 'frequent' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'marineMovement',
    question: '海葵是否持续移位、脱离原位或接近造浪泵等设备？',
    options: [
      { label: '没有', value: 'none' },
      { label: '偶尔移动', value: 'occasional' },
      { label: '持续移动 / 接近设备', value: 'frequent' },
      { label: '不确定', value: 'unknown' },
    ],
  },
  {
    id: 'contactDamage',
    question: '是否已经接触并刺激或损伤珊瑚、海葵自身或其他生物？',
    options: [
      { label: '没有', value: 'none' },
      { label: '轻微接触 / 退缩', value: 'mild' },
      { label: '明显损伤', value: 'obvious' },
      { label: '不确定', value: 'unknown' },
    ],
  },
];

export const getStepDiagnosisQuestions = (issueType: StepDiagnosisIssue, isEn = false) => {
  const questionIdsByIssue: Record<StepDiagnosisIssue, Array<keyof StepDiagnosisAnswers>> = {
    cloudy: ['cloudyWater', 'recentWaterChange', 'recentNewLivestock'],
    gasping: ['gasping', 'cloudyWater', 'recentWaterChange'],
    death: ['gasping', 'cloudyWater', 'recentWaterChange', 'recentNewLivestock'],
    shrimpDeath: ['recentWaterChange', 'cloudyWater', 'recentNewLivestock'],
    plantProblem: ['cloudyWater', 'recentWaterChange'],
    refusal: ['abnormalBehavior', 'recentNewLivestock', 'cloudyWater'],
    hiding: ['abnormalBehavior', 'recentNewLivestock', 'recentWaterChange'],
    aggression: ['aggressionDamage', 'recentNewLivestock'],
    surfaceProblem: ['visibleLesion', 'scratching', 'recentNewLivestock'],
    marineContact: ['marineMovement', 'contactDamage', 'recentNewLivestock'],
    general: ['abnormalBehavior', 'recentNewLivestock', 'recentWaterChange'],
  };
  const ids = questionIdsByIssue[issueType];
  const questions = ids
    .map(id => stepDiagnosisQuestions.find(question => question.id === id))
    .filter((question): question is (typeof stepDiagnosisQuestions)[number] => Boolean(question));
  if (!isEn) return questions;
  const prompts: Record<keyof StepDiagnosisAnswers, string> = {
    cloudyWater: 'Is the water cloudy or discolored?',
    gasping: 'Are fish gasping or breathing rapidly?',
    recentWaterChange: 'Was there a water change in the last 48 hours?',
    recentNewLivestock: 'Were any new animals added recently?',
    abnormalBehavior: 'Is there refusal to eat, hiding, or death?',
    aggressionDamage: 'Is one animal being repeatedly chased, injured, or blocked from feeding?',
    visibleLesion: 'Are there visible white spots, coating, frayed fins, or other surface changes?',
    scratching: 'Is the animal repeatedly rubbing against objects or flashing?',
    marineMovement: 'Is the anemone repeatedly moving, detaching, or approaching a pump?',
    contactDamage: 'Has contact already irritated or damaged coral, the anemone, or another animal?',
  };
  return questions.map(question => ({
    ...question,
    question: prompts[question.id],
    options: question.options.map(option => ({
      ...option,
      label: answerLabelMapEn[option.value],
    })),
  }));
};

export const inferStepDiagnosisIssue = (topic: CareTopic): StepDiagnosisIssue => {
  topic = getCanonicalRuntimeCareTopic(topic) || topic;
  const primaryText = `${topic.title}${topic.category}${topic.keywords.join(' ')}`;
  const contextText = `${topic.summary}${topic.symptoms.join(' ')}`;
  const route = (text: string): StepDiagnosisIssue | null => {
    if (/海葵/.test(text) && /乱跑|移位|移动|漂流|漂移|触手|打伤|烧伤|蜇|珊瑚/.test(text)) return 'marineContact';
    if (/白点|白毛|烂尾|烂鳍|体表|蹭石|蹭缸|蹭痒|寄生虫/.test(text)) return 'surfaceProblem';
    if (/油膜|水质|浑|发白|发绿|异味|臭/.test(text)) return 'cloudy';
    if (/追咬|打架|攻击|抢食|撕咬|啄咬|打得|防咬/.test(text)) return 'aggression';
    if (/浮头|呼吸|喘|缺氧|吸气/.test(text)) return 'gasping';
    if (/虾/.test(text)) return 'shrimpDeath';
    if (/水草|黄叶|烂叶|溶叶|藻/.test(text)) return 'plantProblem';
    if (/死亡|死鱼|暴毙/.test(text)) return 'death';
    if (/躲|趴缸|不动/.test(text)) return 'hiding';
    if (/拒食|不吃/.test(text)) return 'refusal';
    return null;
  };
  return route(primaryText) || route(contextText) || 'general';
};

const getTankVolumeLiters = (aquarium?: Aquarium | null) => {
  if (!aquarium?.dimensions) return 0;
  const length = Number(aquarium.dimensions.length);
  const width = Number(aquarium.dimensions.width);
  const height = Number(aquarium.dimensions.height);
  if (![length, width, height].every(Number.isFinite)) return 0;
  return Math.round((length * width * height * 0.85) / 1000);
};

const getCurrentLivestock = (aquarium?: Aquarium | null) => (
  (aquarium?.fishes || [])
    .map((aqFish: AquariumFish) => ({ aqFish, fish: fishData.find(item => item.id === aqFish.fishId) }))
    .filter((item): item is { aqFish: AquariumFish; fish: FishType } => {
      if (!item.fish) return false;
      const lifeType = getLifeType(item.fish);
      return lifeType !== 'plant' && lifeType !== 'hardscape';
    })
);

const answerLabelMap: Record<StepDiagnosisAnswerValue, string> = {
  none: '没有',
  occasional: '偶尔',
  frequent: '经常',
  unknown: '不确定',
  mild: '有一点 / 轻微',
  obvious: '明显',
  small: '少量换水',
  large: '大量换水',
  yes: '有',
};

const answerLabelMapEn: Record<StepDiagnosisAnswerValue, string> = {
  none: 'No',
  occasional: 'Occasionally',
  frequent: 'Frequently',
  unknown: 'Not sure',
  mild: 'Mild',
  obvious: 'Obvious',
  small: 'Small water change',
  large: 'Large water change',
  yes: 'Yes',
};

const riskWeight: Record<StepDiagnosisResult['riskLevel'], number> = {
  low: 1,
  unknown: 2,
  medium: 3,
  high: 4,
};

export const getIssueGuidance = (issueType: StepDiagnosisIssue, isEn: boolean) => {
  const guidance: Record<StepDiagnosisIssue, {
    routineActions: string[];
    avoidActions: string[];
    observeItems: string[];
  }> = isEn ? {
    cloudy: {
      routineActions: ['Check filter flow and intake for blockage', 'Remove visible leftovers or decaying matter', 'Record water clarity and odor, then recheck in 24 hours'],
      avoidActions: ['Do not clean all filter media at once', 'Do not medicate before the cause is clear'],
      observeItems: ['Whether the water becomes cloudier or greener', 'Whether odor becomes stronger', 'Whether filter flow becomes weaker'],
    },
    gasping: {
      routineActions: ['Increase surface movement and verify filter output', 'Pause feeding and observe breathing for 2 hours', 'Recheck whether gasping spreads to more fish'],
      avoidActions: ['Do not add medication blindly', 'Do not switch off aeration while breathing is abnormal'],
      observeItems: ['Whether gasping continues', 'Whether more fish gather at the surface', 'Whether filter output remains stable'],
    },
    refusal: {
      routineActions: ['Remove uneaten food after 3 minutes', 'Keep temperature and lighting stable', 'Offer a smaller portion at the next feeding'],
      avoidActions: ['Do not keep adding different foods', 'Do not force-feed or medicate without other signs'],
      observeItems: ['Whether appetite returns at the next feeding', 'Whether refusal spreads to other fish', 'Whether feces or swimming changes'],
    },
    hiding: {
      routineActions: ['Reduce light and disturbance for 2 hours', 'Check for chasing and available hiding places', 'Recheck activity after the tank is quiet'],
      avoidActions: ['Do not repeatedly net or chase the fish', 'Do not rearrange the whole tank immediately'],
      observeItems: ['Whether the fish leaves hiding after lights dim', 'Whether chasing continues', 'Whether breathing or posture changes'],
    },
    aggression: {
      routineActions: ['Identify the chasing and affected fish', 'Add or rearrange one hiding barrier', 'Observe whether chasing decreases for 30 minutes'],
      avoidActions: ['Do not repeatedly chase all fish with a net', 'Do not add more fish before the conflict is clear'],
      observeItems: ['Whether the same fish is repeatedly targeted', 'Whether fins are damaged', 'Whether feeding access is blocked'],
    },
    death: {
      routineActions: ['Remove the deceased animal and inspect the tank', 'Increase aeration and check filter operation', 'Record whether any other livestock is abnormal'],
      avoidActions: ['Do not medicate the whole tank before checking acute causes', 'Do not perform repeated large water changes'],
      observeItems: ['Whether another death occurs', 'Whether multiple animals breathe rapidly', 'Whether odor or cloudiness worsens'],
    },
    shrimpDeath: {
      routineActions: ['Remove the deceased shrimp and inspect molts', 'Check recent water change and medication history', 'Keep temperature and water conditions stable'],
      avoidActions: ['Do not use copper medication or unknown algaecide', 'Do not make another large water change immediately'],
      observeItems: ['Whether shrimp deaths continue', 'Whether molts fail', 'Whether other shrimp become inactive'],
    },
    plantProblem: {
      routineActions: ['Remove badly decayed leaves', 'Check whether lighting duration changed recently', 'Photograph the same leaves and compare in 3 days'],
      avoidActions: ['Do not increase fertilizer and light at the same time', 'Do not replace all plants immediately'],
      observeItems: ['Whether new leaves remain healthy', 'Whether melting spreads', 'Whether algae increases'],
    },
    surfaceProblem: {
      routineActions: ['Photograph the visible surface change and note where it appears', 'Keep temperature and water conditions stable while checking the affected animal', 'Use a safe isolation setup if the abnormal area expands or the animal weakens'],
      avoidActions: ['Do not identify a pathogen from appearance alone and medicate the whole tank', 'Do not make a sudden large temperature or water-parameter change'],
      observeItems: ['Whether spots, coating, or fin damage expands', 'Whether rubbing becomes frequent', 'Whether appetite or breathing worsens'],
    },
    marineContact: {
      routineActions: ['Check that pump and intake openings cannot trap the moving anemone', 'Record the anemone position and any coral contact before changing multiple variables', 'Prevent continued direct contact with visibly affected coral while reassessing flow and placement'],
      avoidActions: ['Do not pull or tear the anemone foot by force', 'Do not change flow, light, and placement all at once'],
      observeItems: ['Whether the anemone keeps moving or detaching', 'Whether the foot or tissue shows visible damage', 'Whether contacted coral remains retracted or shows tissue damage'],
    },
    general: {
      routineActions: ['Record the exact visible change before intervening', 'Keep temperature, feeding, and other conditions stable while checking recent changes', 'Recheck the same sign after one low-impact adjustment'],
      avoidActions: ['Do not assume an oxygen or water-quality cause without matching signs', 'Do not stack multiple treatments before the first change can be evaluated'],
      observeItems: ['Whether the same sign becomes more frequent or severe', 'Whether appetite, breathing, or activity changes', 'Whether more livestock develops the same sign'],
    },
  } : {
    cloudy: {
      routineActions: ['检查过滤出水和进水口是否通畅', '清理可见残饵和腐败物', '记录水体清澈度与气味，24 小时后复查'],
      avoidActions: ['不要一次性清洗全部滤材', '不要在原因未明时盲目下药'],
      observeItems: ['水体是否继续变浑或发绿', '异味是否加重', '过滤出水是否减弱'],
    },
    gasping: {
      routineActions: ['增加水面扰动并确认过滤正常出水', '暂停喂食，连续观察呼吸 2 小时', '复查是否有更多鱼只浮头'],
      avoidActions: ['不要盲目下药', '呼吸异常时不要关闭增氧'],
      observeItems: ['浮头或急促呼吸是否持续', '是否有更多鱼聚集水面', '过滤出水是否保持稳定'],
    },
    refusal: {
      routineActions: ['3 分钟后捞出未吃完的饲料', '保持水温和灯光稳定', '下次只投更少份量并观察'],
      avoidActions: ['不要连续追加不同饲料', '没有其他症状时不要强行喂食或下药'],
      observeItems: ['下一次投喂是否恢复食欲', '拒食是否扩大到其他鱼', '排泄和游动是否变化'],
    },
    hiding: {
      routineActions: ['降低灯光并减少打扰 2 小时', '检查是否被追咬以及躲避空间', '环境安静后再次观察活动'],
      avoidActions: ['不要反复追捞异常鱼只', '不要立即大幅重排整个鱼缸'],
      observeItems: ['弱光后是否离开躲藏处', '追咬是否持续', '呼吸或体态是否变化'],
    },
    aggression: {
      routineActions: ['确认追咬者和被追咬对象', '增加或调整一处遮挡和躲避区', '观察 30 分钟内追咬是否减少'],
      avoidActions: ['不要频繁追捞所有生物', '冲突未确认前不要继续加鱼'],
      observeItems: ['是否固定追咬同一对象', '鱼鳍是否出现损伤', '被追对象是否无法进食'],
    },
    death: {
      routineActions: ['移出死亡个体并检查缸内情况', '加强增氧并确认过滤正常运行', '记录是否还有其他生物异常'],
      avoidActions: ['急性原因未排查前不要全缸下药', '不要连续进行大比例换水'],
      observeItems: ['是否再次出现死亡', '是否多只生物呼吸急促', '异味或浑浊是否加重'],
    },
    shrimpDeath: {
      routineActions: ['移出死亡虾并检查蜕壳情况', '核对近期换水和用药记录', '保持水温和水体稳定'],
      avoidActions: ['不要使用含铜药物或不明除藻剂', '不要马上再次大比例换水'],
      observeItems: ['虾类是否继续死亡', '是否出现蜕壳失败', '其他虾是否停止活动'],
    },
    plantProblem: {
      routineActions: ['剪除严重腐烂的叶片', '确认近期光照时长是否变化', '拍下同一叶片，3 天后对比'],
      avoidActions: ['不要同时提高肥料和光照', '不要立即整缸更换水草'],
      observeItems: ['新叶是否保持健康', '烂叶是否继续扩散', '藻类是否增加'],
    },
    surfaceProblem: {
      routineActions: ['拍照记录体表异常的位置和范围', '保持水温和水质稳定，再检查受影响个体', '异常范围扩大或个体明显虚弱时，在有安全隔离条件的情况下先隔离观察'],
      avoidActions: ['病因未确认前不要仅凭外观给全缸用药', '不要突然大幅升温或连续大比例换水'],
      observeItems: ['白点、白毛或鳍损伤是否继续扩大', '蹭缸蹭石是否变得频繁', '食欲或呼吸是否同时变差'],
    },
    marineContact: {
      routineActions: ['先确认造浪泵和吸入口不会卷入正在移动的海葵', '记录海葵当前位置和已发生的珊瑚接触，再决定只调整一个条件', '对已经明显受刺激的珊瑚先避免继续直接接触，并复查水流与摆位'],
      avoidActions: ['不要暴力拉扯或撕扯海葵足部', '不要同时大改水流、光照和摆位'],
      observeItems: ['海葵是否持续移动或脱离原位', '足部或组织是否出现明显损伤', '被接触的珊瑚是否持续收缩或出现组织损伤'],
    },
    general: {
      routineActions: ['先记录实际看到的异常，不预设成缺氧或水质问题', '保持水温、投喂和其它条件稳定，同时核对近期变化', '每次只做一项低影响调整，再复查同一现象'],
      avoidActions: ['没有匹配症状时不要默认套用缺氧或水质处理', '不要一次叠加多种处理导致无法判断效果'],
      observeItems: ['同一异常是否变得更频繁或更严重', '食欲、呼吸或活动是否同时变化', '是否有更多生物出现同样现象'],
    },
  };
  return guidance[issueType];
};

export const getIssueConclusion = (
  issueType: StepDiagnosisIssue,
  riskLevel: StepDiagnosisResult['riskLevel'],
  isEn: boolean,
) => {
  if (riskLevel === 'unknown') {
    return isEn
      ? 'There is not enough confirmed observation yet. Verify the visible sign and recent changes before escalating treatment.'
      : '当前关键观察信息还不够，先确认实际症状和近期变化，再决定是否升级处理。';
  }
  const subjects: Record<StepDiagnosisIssue, { zh: string; en: string }> = {
    gasping: { zh: '呼吸或供氧异常', en: 'a breathing or oxygenation issue' },
    refusal: { zh: '拒食或短期应激', en: 'refusal to eat or short-term stress' },
    hiding: { zh: '躲藏或环境压力', en: 'hiding or environmental stress' },
    aggression: { zh: '追咬或领地冲突', en: 'chasing or territorial conflict' },
    death: { zh: '异常死亡风险', en: 'abnormal mortality risk' },
    cloudy: { zh: '水质或过滤异常', en: 'a water-quality or filtration issue' },
    shrimpDeath: { zh: '虾类死亡或水质波动风险', en: 'shrimp mortality or parameter-shift risk' },
    plantProblem: { zh: '水草状态或环境条件问题', en: 'a plant-condition or environment issue' },
    surfaceProblem: { zh: '体表异常或频繁蹭擦', en: 'a visible surface problem or repeated rubbing' },
    marineContact: { zh: '海葵持续移位或接触损伤风险', en: 'anemone movement or contact-damage risk' },
    general: { zh: '当前可观察异常', en: 'the current observable issue' },
  };
  const subject = subjects[issueType];
  if (riskLevel === 'high') {
    return isEn
      ? `Initial assessment: there are clear signs of ${subject.en}. Address the matching safety risk first and recheck.`
      : `初步判断：${subject.zh}已经比较明显，先处理与该问题直接相关的安全风险并复查。`;
  }
  if (riskLevel === 'medium') {
    return isEn
      ? `Initial assessment: there are signs of ${subject.en}. Make one targeted adjustment and check whether it improves.`
      : `初步判断：存在${subject.zh}，先做一项针对性调整，再观察是否改善。`;
  }
  return isEn
    ? `Initial assessment: no clear escalation of ${subject.en} is visible yet. Keep observing the same sign.`
    : `初步判断：暂未看到${subject.zh}明显升级，继续按这个问题的复查点观察。`;
};

const buildStepDiagnosisResult = ({
  aquarium,
  livestock,
  answers,
  issueType,
}: {
  aquarium: Aquarium | null;
  livestock: Array<{ aqFish: AquariumFish; fish: FishType }>;
  answers: StepDiagnosisAnswers;
  issueType: StepDiagnosisIssue;
}): StepDiagnosisResult => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const volumeLiters = getTankVolumeLiters(aquarium);
  const hasShrimp = livestock.some(({ fish }) => /虾|shrimp|neocaridina|caridina/i.test(`${fish.name} ${fish.scientificName}`));
  const hasBetta = livestock.some(({ fish }) => /斗鱼|betta/i.test(`${fish.name} ${fish.scientificName}`));
  const livestockText = isEn
    ? (livestock.map(({ aqFish, fish }) => `${fish.scientificName || fish.name} x${aqFish.quantity || 1}`).join(', ') || 'No livestock')
    : (livestock.map(({ aqFish, fish }) => `${fish.name} x${aqFish.quantity || 1}`).join('、') || '暂无活体生物');
  
  const questionList = getStepDiagnosisQuestions(issueType, isEn);
  const labelMap = isEn ? answerLabelMapEn : answerLabelMap;

  const evidence = [
    ...(aquarium 
      ? [
          isEn ? `Active Tank: ${aquarium.name}` : `当前鱼缸：${aquarium.name}`, 
          isEn 
            ? `Water volume: ~${volumeLiters}L · ${aquarium.waterType === 'Saltwater' ? 'Saltwater' : 'Freshwater'} · ${aquarium.targetTemperature || 25}°C`
            : `当前水体：约 ${volumeLiters}L · ${aquarium.waterType === 'Saltwater' ? '海水' : '淡水'} · ${aquarium.targetTemperature || 25}°C`
        ] 
      : [isEn ? 'No aquarium selected' : '未选择鱼缸']),
    isEn ? `Current Livestock: ${livestockText}` : `当前活体：${livestockText}`,
    ...questionList
      .filter(question => answers[question.id])
      .map(question => {
        const qText = question.question.replace(/[？?]$/, '');
        const aText = labelMap[answers[question.id] as StepDiagnosisAnswerValue];
        return `${qText}: ${aText}`;
      }),
  ];

  if (!aquarium) {
    return {
      riskLevel: 'unknown',
      riskLabel: isEn ? 'Insufficient Info' : '信息不足',
      conclusion: isEn ? 'Please select a tank first to perform diagnosis.' : '请先选择一个鱼缸，再进行诊断。',
      causes: [isEn ? 'Missing aquarium data' : '缺少鱼缸数据'],
      todayActions: [isEn ? 'Create or select an active aquarium first' : '先创建或选择当前鱼缸'],
      avoidActions: [isEn ? 'Do not judge fish condition without tank data' : '不要在没有鱼缸数据时判断鱼只状态'],
      observeItems: [isEn ? 'Complete tank volume, temperature, filter and livestock records' : '补充鱼缸容量、水温、过滤和活体记录'],
      evidence,
    };
  }

  if (livestock.length === 0 && issueType !== 'cloudy' && issueType !== 'plantProblem') {
    return {
      riskLevel: 'unknown',
      riskLabel: isEn ? 'Insufficient Info' : '信息不足',
      conclusion: isEn ? 'No livestock in the current tank to diagnose fish condition. Add livestock first or proceed with water/equipment checks.' : '当前鱼缸暂无活体生物，无法诊断鱼只状态。你可以先添加生物，或只查看水质/设备排查建议。',
      causes: [isEn ? 'No live records in the current tank' : '当前鱼缸没有真实活体记录'],
      todayActions: [
        isEn ? 'Verify filter, temperature, and water stability first' : '先确认鱼缸过滤、温度和水体是否稳定', 
        isEn ? 'If it is just cloudy water or equipment issues, continue checking water quality' : '如果只是水浑或设备异常，可以继续按水质方向排查'
      ],
      avoidActions: [
        isEn ? 'Do not apply fish disease advice to empty tanks' : '不要套用不存在生物的疾病建议', 
        isEn ? 'Do not diagnose fish disease without live records' : '不要在没有活体记录时判断鱼病'
      ],
      observeItems: [
        isEn ? 'Is the filter outputting water normally?' : '过滤是否正常出水', 
        isEn ? 'Is the water cloudy or smelly?' : '水体是否浑浊或有异味', 
        isEn ? 'Is the temperature stable?' : '温度是否稳定'
      ],
      evidence,
    };
  }

  if (issueType === 'shrimpDeath' && !hasShrimp) {
    return {
      riskLevel: 'unknown',
      riskLabel: isEn ? 'Insufficient Info' : '信息不足',
      conclusion: isEn ? 'No shrimp records in the current tank, cannot generate shrimp death diagnosis.' : '当前鱼缸没有虾类记录，无法生成虾类死亡诊断。',
      causes: [isEn ? 'No shrimp in current livestock' : '当前活体中没有虾类'],
      todayActions: [
        isEn ? 'Confirm if the correct tank was selected' : '先确认是否选错鱼缸', 
        isEn ? 'If you have shrimp, add them to the tank record first' : '如果实际有虾，请先把虾类添加到当前鱼缸记录'
      ],
      avoidActions: [
        isEn ? 'Do not apply shrimp molting or copper risk judgments to tanks without shrimp' : '不要套用虾类蜕壳或铜药风险判断到没有虾的鱼缸'
      ],
      observeItems: [
        isEn ? 'Are current live records complete?' : '当前真实活体是否完整记录', 
        isEn ? 'Is the water smelly or cloudy?' : '水体是否有异味或浑浊'
      ],
      evidence,
    };
  }

  const issueGuidance = getIssueGuidance(issueType, isEn);
  const causes: string[] = [];
  const actions: string[] = [];
  const avoid: string[] = [...issueGuidance.avoidActions];
  const observe: string[] = [...issueGuidance.observeItems];
  let riskLevel: StepDiagnosisResult['riskLevel'] = 'low';
  const liftRisk = (next: StepDiagnosisResult['riskLevel']) => {
    if (riskWeight[next] > riskWeight[riskLevel]) riskLevel = next;
  };

  if (answers.gasping === 'frequent') {
    liftRisk('high');
    causes.push(isEn ? 'Suspected oxygen depletion, water parameter stress, or filter issue' : '疑似缺氧、水质刺激或过滤出水异常');
    actions.push(
      isEn ? 'Increase aeration or surface disturbance immediately' : '立即增加打氧或水面扰动', 
      isEn ? 'Check if filter is running normally' : '检查过滤器是否正常出水', 
      isEn ? 'Stop feeding for 12-24 hours' : '暂停喂食 12-24 小时'
    );
  } else if (answers.gasping === 'occasional') {
    liftRisk('medium');
    causes.push(isEn ? 'Possible mild oxygen depletion or temporary stress' : '可能存在轻微缺氧或短期应激');
    actions.push(
      isEn ? 'Increase surface agitation or turn on air pump temporarily' : '增加水面扰动或短时打氧', 
      isEn ? 'Check if filter is running normally' : '检查过滤器是否正常出水'
    );
  }

  if (answers.cloudyWater === 'obvious') {
    liftRisk('medium');
    causes.push(isEn ? 'Possible water quality deterioration or organic pollution' : '可能存在水质恶化或有机物污染');
    actions.push(
      isEn ? 'Remove visible uneaten food or debris' : '捞出明显残饵或腐败物', 
      isEn ? 'Perform a 20%-30% partial water change' : '少量换水 20%-30%'
    );
    avoid.push(isEn ? 'Do not add heavy medication and clean filter media at the same time' : '不要同时大量下药和清洗滤材');
    observe.push(isEn ? 'Monitor for worsening odor or mortalities' : '是否出现异味加重或死亡个体');
  } else if (answers.cloudyWater === 'mild') {
    liftRisk('medium');
    causes.push(isEn ? 'Mild water changes from uneaten food, feeding or bacteria fluctuations' : '可能是残饵、投喂或硝化波动造成的轻微水质变化');
    actions.push(
      isEn ? 'Reduce current feeding portions' : '减少本次投喂量', 
      isEn ? 'Clean visible uneaten food' : '清理可见残饵'
    );
  }

  if (answers.recentWaterChange === 'large') {
    liftRisk('medium');
    causes.push(isEn ? 'Possible temperature or water parameter shock after large water change' : '可能存在大比例换水后的水温或水质刺激');
    actions.push(isEn ? 'Keep temp stable and observe for 2-4 hours' : '保持水温稳定，先观察 2-4 小时');
    avoid.push(isEn ? 'Do not perform another large water change immediately' : '不要马上再次大比例换水');
  } else if (answers.recentWaterChange === 'small') {
    causes.push(isEn ? 'Recent small water changes are low risk, check temp differences' : '近期少量换水通常不是主要风险，但仍需确认温差');
  }

  if (answers.recentNewLivestock === 'yes') {
    liftRisk('medium');
    causes.push(isEn ? 'Possible stress from new arrivals or compatibility pressure' : '可能存在新生物入缸应激或混养压力');
    actions.push(isEn ? 'Reduce disturbance, observe under dim light for 24 hours' : '减少打扰，弱光观察 24 小时');
    observe.push(isEn ? 'Check if new additions are chased or refusing food' : '新加入个体是否被追咬或拒食');
  }

  if (answers.abnormalBehavior === 'obvious') {
    liftRisk('high');
    causes.push(isEn ? 'Evident refusal of food, hiding or death. Increase processing priority' : '已经出现明显拒食、躲藏或死亡，需要提高处理优先级');
    actions.push(isEn ? 'Record abnormal individuals, isolate if necessary' : '记录异常个体，必要时隔离观察');
    observe.push(isEn ? 'Check for dead individuals' : '是否出现死亡个体');
  } else if (answers.abnormalBehavior === 'mild') {
    liftRisk('medium');
    causes.push(isEn ? 'Mild behavioral abnormalities, monitor to see if it spreads' : '有轻微行为异常，需要继续观察是否扩大到多条生物');
  }

  if (answers.aggressionDamage === 'obvious') {
    liftRisk('high');
    causes.push(isEn ? 'Repeated targeting or visible injury indicates an active aggression conflict' : '持续追咬或已经受伤，说明冲突正在发生');
    actions.push(isEn ? 'Separate the actively targeted animal if needed and prevent continued contact' : '必要时先分隔被持续追咬的个体，阻止继续直接接触');
  } else if (answers.aggressionDamage === 'mild') {
    liftRisk('medium');
    causes.push(isEn ? 'Mild repeated chasing may develop into a persistent conflict' : '已经出现轻微持续追咬，需要观察是否升级成固定冲突');
  }

  if (answers.visibleLesion === 'obvious') {
    liftRisk('medium');
    causes.push(isEn ? 'A clear visible surface abnormality is present and should be tracked before treatment is escalated' : '已经出现明确体表异常，需要先记录范围和变化再决定后续处理');
    actions.push(isEn ? 'Photograph the affected area and keep conditions stable while reassessing' : '先拍照记录异常部位，并保持环境稳定后复查');
  } else if (answers.visibleLesion === 'mild') {
    liftRisk('medium');
    causes.push(isEn ? 'A localized surface change is present and needs focused observation' : '存在局部体表变化，需要针对性观察是否扩大');
  }

  if (answers.scratching === 'frequent') {
    liftRisk('medium');
    causes.push(isEn ? 'Repeated rubbing or flashing is an active observable irritation signal' : '频繁蹭缸或甩身属于正在发生的刺激信号');
    observe.push(isEn ? 'Check whether rubbing continues on the same objects' : '是否持续对同一位置反复蹭擦');
  } else if (answers.scratching === 'occasional') {
    causes.push(isEn ? 'Occasional rubbing is present; confirm whether it repeats or expands' : '有偶发蹭擦，需要确认是否持续或扩大');
  }

  if (answers.marineMovement === 'frequent') {
    liftRisk('medium');
    causes.push(isEn ? 'Repeated anemone movement increases pump-entrapment and contact risk' : '海葵持续移位会增加卷入设备和接触其它生物的风险');
    actions.push(isEn ? 'Check pump and intake protection before changing other conditions' : '先检查造浪泵和吸入口防护，再考虑其它调整');
  } else if (answers.marineMovement === 'occasional') {
    causes.push(isEn ? 'Some movement is present; track whether it settles before changing multiple variables' : '存在一定移位，先观察是否稳定，不要同时改多个条件');
  }

  if (answers.contactDamage === 'obvious') {
    liftRisk('high');
    causes.push(isEn ? 'Visible contact damage means continued contact should be stopped first' : '已经出现明显接触损伤，应优先阻止继续直接接触');
    actions.push(isEn ? 'Prevent further direct contact and document the affected tissue for recheck' : '先避免继续直接接触，并记录受影响组织用于复查');
  } else if (answers.contactDamage === 'mild') {
    liftRisk('medium');
    causes.push(isEn ? 'Mild contact irritation is already visible and needs separation plus recheck' : '已经出现轻微接触刺激，需要避免继续接触并复查');
  }

  if (issueType === 'aggression') {
    causes.push(hasBetta 
      ? (isEn ? 'Betta present in current tank, monitor territorial pressure' : '当前鱼缸存在斗鱼，需额外关注领地压力') 
      : (isEn ? 'Possible territorial or space competition' : '可能存在领地或空间竞争'));
    actions.push(isEn ? 'Add plants, driftwood, or rocks for hiding spots' : '增加水草、沉木或石缝作为躲避区');
    avoid.push(isEn ? 'Do not chase and net livestock repeatedly' : '不要频繁追捞所有生物');
  }

  if (hasShrimp && ['shrimpDeath', 'cloudy'].includes(issueType)) {
    causes.push(isEn ? 'Shrimp present, they are highly sensitive to parameter shifts and copper' : '当前鱼缸有虾类，虾对水质波动和药物更敏感');
    avoid.push(isEn ? 'Do not use copper-based medication or algicides' : '不要使用含铜药物或不明除藻剂');
    observe.push(isEn ? 'Monitor for continuous deaths or failed molts' : '是否出现连续死亡或蜕壳失败');
  }

  const unknownCount = questionList.filter(question => answers[question.id] === 'unknown').length;
  const unknownThreshold = Math.max(1, Math.ceil(questionList.length * 0.67));
  if (unknownCount >= unknownThreshold) {
    liftRisk('unknown');
    causes.push(isEn ? 'High amount of unsure answers in current session' : '当前回答中不确定信息较多');
    actions.push(isEn ? 'Observe for 2-4 hours, verify water change, feeding, and water stats' : '先观察 2-4 小时，并补充水质、换水和喂食信息');
  }

  const resolvedRiskLevel = riskLevel as StepDiagnosisResult['riskLevel'];
  const riskLabel = resolvedRiskLevel === 'high' 
    ? (isEn ? 'High Risk' : '高风险') 
    : resolvedRiskLevel === 'medium' 
      ? (isEn ? 'Medium Risk' : '中风险') 
      : resolvedRiskLevel === 'unknown' 
        ? (isEn ? 'Insufficient Info' : '信息不足') 
        : (isEn ? 'Low Risk' : '低风险');
  
  const conclusion = getIssueConclusion(issueType, resolvedRiskLevel, isEn);

  return {
    riskLevel: resolvedRiskLevel,
    riskLabel,
    conclusion,
    causes: Array.from(new Set(causes.length > 0
      ? causes
      : [resolvedRiskLevel === 'unknown'
          ? (isEn ? 'Key observations are still missing' : '关键观察信息尚未确认')
          : (isEn ? 'No obvious abnormal signal in the current answers' : '本次回答暂未发现明显异常信号')]
    )).slice(0, 5),
    todayActions: Array.from(new Set(actions.length > 0 ? actions : issueGuidance.routineActions)).slice(0, 5),
    avoidActions: Array.from(new Set(avoid)).slice(0, 5),
    observeItems: Array.from(new Set(observe)).slice(0, 5),
    evidence: Array.from(new Set(evidence)).slice(0, 8),
  };
};

const EMERGENCY_ACTION_PRESETS = [
  {
    id: 'gasping-oxygen',
    title: { zh: '急促浮头 · 严重缺氧', en: 'Surface Gasping · Oxygen Spike' },
    shortTitle: { zh: '鱼群急促浮头', en: 'Surface Gasping' },
    imageUrl: '/care-guides-handdrawn/covers/09_gasping_fish_cover.jpg',
    urgency: { zh: '🔴 P0 致命危急 · 立即抢救', en: '🔴 P0 CRITICAL · RESCUE NOW' },
    urgencyColor: 'bg-rose-50 text-rose-700 border-rose-200',
    coreFocus: { zh: '🎯 核心对策：全开增氧气泵爆氧，排查水温与氨氮', en: 'Focus: Max aeration immediately, check ammonia and water temp' },
    symptoms: {
      zh: '全缸浮头大口吞气、鳃盖急促开合。',
      en: 'Fish gasping at surface, rapid gill movement.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？',
      en: 'The fish in my tank are gasping at the surface. Is it oxygen starvation or ammonia spike? What emergency steps should I take now?',
    },
  },
  {
    id: 'cloudy-water-crash',
    title: { zh: '水质浑浊 · 硝化系统崩溃', en: 'Cloudy Water · Biofilter Crash' },
    shortTitle: { zh: '水质发白浑浊', en: 'Milky Water Crash' },
    imageUrl: '/care-guides-handdrawn/covers/04_cloudy_water_cover.jpg',
    urgency: { zh: '🔴 P0 致命危急 · 停食抢救', en: '🔴 P0 CRITICAL · EMERGENCY FAST' },
    urgencyColor: 'bg-rose-50 text-rose-700 border-rose-200',
    coreFocus: { zh: '🎯 核心对策：全面停食避险，强力爆氧补救硝化菌群', en: 'Focus: Stop feeding, aerate heavily to rescue nitrifying bacteria' },
    symptoms: {
      zh: '水体发白发雾发腥，水面泡沫久聚不散。',
      en: 'Cloudy milky water, persistent surface foam, fishy tank odor.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '鱼缸水突然发白发雾变得很浑浊，水面泡沫不散还有腥臭味，硝化系统崩溃了该怎么紧急应对？换水比例和打气要求是什么？',
      en: 'The aquarium water suddenly turned milky white with persistent surface foam and bad odor. How to rescue a crashed biofilter?',
    },
  },
  {
    id: 'ich-white-spots',
    title: { zh: '体表白点 · 小瓜虫感染', en: 'Ich · White Spot Parasite' },
    shortTitle: { zh: '白点病 (小瓜虫)', en: 'Ich White Spots' },
    imageUrl: '/care-guides-handdrawn/covers/10_white_spot_cover.jpg',
    urgency: { zh: '🟡 P1 传染重症 · 升温对症', en: '🟡 P1 CONTAGIOUS · ISOLATE & HEAT' },
    urgencyColor: 'bg-amber-50 text-amber-800 border-amber-200',
    coreFocus: { zh: '🎯 核心对策：水温缓升至 30°C 阻断分裂，忌盲目下药', en: 'Focus: Gradually raise temp to 30°C to halt cycle, avoid blind dosing' },
    symptoms: {
      zh: '鱼身布满细碎盐粒白点，频繁侧身蹭石擦缸。',
      en: 'Tiny salt-grain white spots on fins and body, flashing against rocks.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '鱼身上长了很多细小的白点像盐粒一样，而且经常侧身蹭石头蹭底砂，这是白点病（小瓜虫）吗？怎么安全升温治疗？',
      en: 'My fish has tiny salt-grain white spots on its body and is flashing against rocks. How to safely raise temperature and treat Ich?',
    },
  },
  {
    id: 'fin-rot',
    title: { zh: '烂尾烂鳍 · 细菌性溶鳍', en: 'Fin Rot · Bacterial Infection' },
    shortTitle: { zh: '烂尾烂鳍溶鳍', en: 'Bacterial Fin Rot' },
    imageUrl: '/care-guides-handdrawn/covers/11_fin_rot_cover.jpg',
    urgency: { zh: '🟡 P1 细菌感染 · 早期干预', en: '🟡 P1 BACTERIAL · EARLY BATH' },
    urgencyColor: 'bg-amber-50 text-amber-800 border-amber-200',
    coreFocus: { zh: '🎯 核心对策：隔离药浴抑菌，换水稳定过滤防败血', en: 'Focus: Medicated bath, stabilize water parameters, prevent sepsis' },
    symptoms: {
      zh: '尾鳍边缘发白脱落撕裂，根部充血甚至溃烂。',
      en: 'Frayed, white-edged or blood-streaked decaying fin margins.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '鱼的尾鳍边缘发白烂掉了，分叉甚至有点充血发红，是用粗盐、黄粉还是抗生素？详细用药和水质方案是什么？',
      en: 'The fin edges are frayed, rotting white, and slightly bloodshot. What medication or salt dosage should I use?',
    },
  },
  {
    id: 'dropsy-pineconing',
    title: { zh: '腹水炸鳞 · 肠炎内寄末期', en: 'Dropsy · Pineconing Bloat' },
    shortTitle: { zh: '腹水炸鳞松果', en: 'Dropsy Pineconing' },
    imageUrl: '/care-guides-handdrawn/covers/13_dropsy_pinecone_cover.jpg',
    urgency: { zh: '🟡 P1 恶化重症 · 独立隔离', en: '🟡 P1 SEVERE · ISOLATE & TREAT' },
    urgencyColor: 'bg-amber-50 text-amber-800 border-amber-200',
    coreFocus: { zh: '🎯 核心对策：立即移至治疗缸单独隔离药浴，主缸停食', en: 'Focus: Move to hospital tank immediately, withhold food in main tank' },
    symptoms: {
      zh: '腹部严重水肿隆起，鳞片像松果般全部张开。',
      en: 'Swollen abdomen, scales sticking out like a pinecone, stringy white feces.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '鱼肚子膨胀得很大，从上方看鳞片全立起来了像个松果，还拉透明白色拖便，是炸鳞腹水吗？需要立即隔离下什么药？',
      en: 'My fish abdomen is severely bloated, and scales are pineconing outwards with stringy white feces. Is it dropsy? How to isolate and treat?',
    },
  },
  {
    id: 'new-fish-stress',
    title: { zh: '新鱼应激 · 缩鳍趴缸拒食', en: 'New Fish Stress · Corner Hiding' },
    shortTitle: { zh: '新鱼缩鳍趴缸', en: 'New Fish Acclimation' },
    imageUrl: '/care-guides-handdrawn/covers/22_clamped_fins_cover.jpg',
    urgency: { zh: '🟢 P2 适应应激 · 静养维稳', en: '🟢 P2 ACCLIMATION · CALM & OBSERVE' },
    urgencyColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    coreFocus: { zh: '🎯 核心对策：关灯避光静养 24~48h，禁乱加药禁强喂', en: 'Focus: Dim lighting 24-48h, withhold feeding, no unnecessary chemicals' },
    symptoms: {
      zh: '入缸 1~3 天躲在角落趴底不动，投喂完全不吃。',
      en: 'Clamped fins, resting on tank bottom or hiding, refusing food 1-3 days.',
    },
    actionText: { zh: '发起急救 AI 诊断', en: 'Start Triage' },
    question: {
      zh: '新买的鱼入缸后一直缩鳍躲在角落趴在缸底不肯动，也不吃饲料，怎么判断是正常应激还是感染生病？要关灯静养吗？',
      en: 'New fish is clamping fins, sitting on the bottom corner, and refusing food. Is it normal acclimation stress or sick? Should I turn off lights?',
    },
  },
];

export default function CareEncyclopedia() {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.resolvedLanguage?.startsWith('en') || i18n.language?.startsWith('en'));
  const navigate = useNavigate();
  const { topicId: routeTopicParam } = useParams<{ topicId?: string }>();
  const isCanonicalTopicRoute = Boolean(routeTopicParam);

  const categoryChipCandidates: Array<{ id: CareCategoryId; label: string }> = [
    { id: 'all', label: t('care.categories.all') },
    { id: 'fish_health', label: t('care.categories.sick_fish') },
    { id: 'water_quality', label: t('care.categories.water_bad') },
    { id: 'new_stock', label: t('care.categories.new_stock') },
    { id: 'feeding', label: t('care.categories.feeding') },
    { id: 'maintenance', label: t('care.categories.maintenance') },
    { id: 'breeding', label: t('care.categories.breeding') },
    { id: 'death', label: t('care.categories.death') },
    { id: 'equipment', label: t('care.categories.equipment') },
  ];
  const categoryChips = categoryChipCandidates.filter(
    item => item.id === 'all' || getCareCategoryTopicIds(careTopicsData, item.id).length > 0,
  );
  const getCategoryLabel = (categoryId: CareCategoryId) => (
    categoryChips.find(item => item.id === categoryId)?.label || categoryId
  );

  const localizedCategoryEntrances = useMemo(() => [
    { id: 'water_quality' as CareCategoryId, label: t('care.categories.water_bad'), icon: Droplets, hint: isEn ? 'Cloudy / Odor / Parameter' : '水浑 / 异味 / 波动' },
    { id: 'new_stock' as CareCategoryId, label: t('care.categories.new_stock'), icon: Stethoscope, hint: isEn ? 'Acclimation / Quarantine / Stocking' : '过水 / 检疫 / 放养' },
    { id: 'fish_health' as CareCategoryId, label: t('care.categories.sick_fish'), icon: Fish, hint: isEn ? 'Gasping / Refusal / Disease' : '浮头 / 拒食 / 体表' },
    { id: 'equipment' as CareCategoryId, label: t('care.categories.equipment'), icon: Settings, hint: isEn ? 'Filter / Aeration / Light' : '过滤 / 打氧 / 灯光' },
    { id: 'breeding' as CareCategoryId, label: t('care.categories.breeding'), icon: Baby, hint: isEn ? 'Spawning / First Feed / Divide' : '繁殖 / 开口 / 隔离' },
    { id: 'maintenance' as CareCategoryId, label: t('care.categories.maintenance'), icon: Waves, hint: isEn ? 'Water Change / Feed / Clean' : '换水 / 喂食 / 清洁' },
  ], [t, isEn]);

  const localizedSceneEntrances = useMemo(() => [
    { id: 'new_stock' as CareCategoryId, label: t('care.categories.new_stock'), subtitle: isEn ? 'Acclimation / Stocking' : '过水 / 放养' },
    { id: 'water_quality' as CareCategoryId, label: t('care.categories.water_bad'), subtitle: isEn ? 'Cloudy / Odor' : '浑水 / 异味' },
    { id: 'breeding' as CareCategoryId, label: t('care.categories.breeding'), subtitle: isEn ? 'Spawning / Hatching' : '产卵 / 孵化' },
    { id: 'equipment' as CareCategoryId, label: t('care.categories.equipment'), subtitle: isEn ? 'Cleaning / Maintenance' : '清洗 / 保养' },
    { id: 'fish_health' as CareCategoryId, label: t('care.categories.sick_fish'), subtitle: isEn ? 'Gasping / Refusal / Death' : '浮头 / 拒食 / 死鱼' },
  ], [t, isEn]);

  const localizedHighFrequencyFilters = useMemo(() => [
    { id: 'all' as CareCategoryId, label: t('care.categories.all') },
    { id: 'beginner' as CareCategoryId, label: isEn ? 'Beginner Guides' : '新手必看' },
    { id: 'water_quality' as CareCategoryId, label: t('care.categories.water_bad') },
    { id: 'fish_health' as CareCategoryId, label: t('care.categories.sick_fish') },
    { id: 'feeding' as CareCategoryId, label: t('care.categories.feeding') },
    { id: 'equipment' as CareCategoryId, label: t('care.categories.equipment') },
  ], [t, isEn]);

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case '科普了解': return t('care.urgency.info');
      case '入缸前准备': return t('care.urgency.pre_stock');
      case '观察为主': return t('care.urgency.observation');
      case '阶段护理': return t('care.urgency.stage');
      case '建议尽快处理': return t('care.urgency.soon');
      case '需要立即处理': return t('care.urgency.immediate');
      case '谨慎操作': return t('care.urgency.caution');
      default: return urgency;
    }
  };

  const getActionLevelText = (level: string) => {
    switch (level) {
      case '日常学习': return t('care.actionLevel.learning');
      case '操作指南': return t('care.actionLevel.guide');
      case '建议关注': return t('care.actionLevel.watch');
      case '立即排查': return t('care.actionLevel.check');
      default: return level;
    }
  };
  const location = useLocation();
  const routeTopicId = routeTopicParam ? careSeoCatalogKeyFromPathParam(routeTopicParam) : undefined;
  const canonicalLocale: SeoSupportedLocale | null = isCanonicalTopicRoute
    ? location.pathname.startsWith('/zh/care/') ? 'zh-CN' : 'en'
    : null;
  const { captureContext, navigateToRoute, navigateToSection, restoreContext } = useWorkspaceNavigation();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<CareCategoryId>('all');
  const [highFrequencyFilter, setHighFrequencyFilter] = useState<CareCategoryId>('all');
  const [careWorkspacePage, setCareWorkspacePage] = useState<'home' | 'content'>('home');
  const [careResultPage, setCareResultPage] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState<CareTopic | null>(null);
  const [checkedActions, setCheckedActions] = useState<string[]>([]);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [previewImages, setPreviewImages] = useState<PreviewImage[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [careViewMode, setCareViewMode] = useState<CareViewMode>('all');
  const [favorites, setFavorites] = useState<CareFavoriteMap>({});
  const [shareTopic, setShareTopic] = useState<CareTopic | null>(null);
  const [copyMessage, setCopyMessage] = useState('');
  const [flyingFavorites, setFlyingFavorites] = useState<FlyingFavorite[]>([]);
  const [isQaDrawerOpen, setIsQaDrawerOpen] = useState(false);
  const [isCareFavoritesDrawerOpen, setIsCareFavoritesDrawerOpen] = useState(false);
  const [isCareSettingsDrawerOpen, setIsCareSettingsDrawerOpen] = useState(false);
  const { openSettings } = useGlobalSettings();
  const [qaInitialPrompt, setQaInitialPrompt] = useState('');
  const openBlankQaDrawer = () => {
    openGlobalAquaAssistant('');
  };
  const closeQaDrawer = () => {
    setIsQaDrawerOpen(false);
    setQaInitialPrompt('');
  };
  const [selectedAreaId, setSelectedAreaId] = useState<string | undefined>(undefined);
  const [mobileCareTab, setMobileCareTab] = useState<'simulator' | 'catalog'>('simulator');
  const [ragInputText, setRagInputText] = useState('');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [isSwitcherCollapsed, setIsSwitcherCollapsed] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY || 0;
    const handleScroll = () => {
      const top = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      
      // 头部紧凑化与切换器收缩阈值
      if (top <= 20) {
        setIsHeaderScrolled(false);
        setIsSwitcherCollapsed(false);
      } else {
        setIsHeaderScrolled(top > 30);
        if (top > 40) {
          if (top > lastScrollY + 2) {
            setIsSwitcherCollapsed(true);
          } else if (top < lastScrollY - 6) {
            setIsSwitcherCollapsed(false);
          }
        }
      }
      lastScrollY = top;
    };
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);
  const recommendationCarouselRef = useRef<HTMLDivElement | null>(null);
  const detailScrollRef = useRef<HTMLDivElement | null>(null);
  const favoriteShelfRef = useRef<HTMLButtonElement | null>(null);
  const careSearchRef = useRef<HTMLDetailsElement | null>(null);
  const contentListRef = useRef<HTMLElement | null>(null);
  const detailNavigationContextRef = useRef<WorkspaceNavigationContext | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (import.meta.env.DEV && (event.metaKey || event.ctrlKey) && event.key === 'k') {        event.preventDefault();
        openBlankQaDrawer();
      }
      if (event.key === 'Escape' && isQaDrawerOpen) {
        closeQaDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isQaDrawerOpen]);

  const appStateSnapshot = useMemo(() => loadAppStateFromStorage(), []);
  const activeAquarium = useMemo(() => (
    appStateSnapshot.aquariums.find(item => item.id === appStateSnapshot.currentAquariumId)
    || appStateSnapshot.aquariums[0]
    || null
  ), [appStateSnapshot]);
  const aquariumVolumeLiters = getTankVolumeLiters(activeAquarium);
  const aquariumSummary = activeAquarium
    ? (isEn
        ? `${aquariumVolumeLiters || 'Unset'}L · ${activeAquarium.targetTemperature || 25}°C · ${activeAquarium.waterType === 'Saltwater' ? 'Saltwater' : 'Freshwater'}${(activeAquarium.fishes || []).length > 0 ? ` · ${(activeAquarium.fishes || []).length} species stocked` : ''}`
        : `${aquariumVolumeLiters || '未设'}L · ${activeAquarium.targetTemperature || 25}°C · ${activeAquarium.waterType === 'Saltwater' ? '海水' : '淡水'}${(activeAquarium.fishes || []).length > 0 ? ` · 已有 ${(activeAquarium.fishes || []).length} 种生物` : ''}`)
    : '';
  const careRecommendations = useMemo(() => getCareRecommendations(activeAquarium, careTopicsData), [activeAquarium]);
  const careSuggestionResult = useMemo(() => getSearchSuggestions({
    query: searchTerm,
    locale: isEn ? 'en' : 'zh-CN',
    scope: 'care',
    species: fishData,
    careTopics: careTopicsData,
  }), [isEn, searchTerm]);

  useEffect(() => {
    if (!location.hash) return;
    if (location.hash === '#care-favorites') {
      setCareViewMode('favorites');
      setCareWorkspacePage('content');
      setSearchTerm('');
      setActiveCategory('all');
      setCareResultPage(0);
      void navigateToSection('care-results', { updateHash: false });
      return;
    }
    if (location.hash === '#care-content') {
      void navigateToSection('care-results', { updateHash: false });
      return;
    }
    if (location.hash === '#care-search' || location.hash === '#care-diagnosis') {
      void navigateToSection('care-search', { updateHash: false });
      return;
    }
    if (location.hash === '#care-recommendations') {
      void navigateToSection('care-recommendations', { updateHash: false });
    }
  }, [location.hash, location.search, navigateToSection]);

  useEffect(() => {
    const node = recommendationCarouselRef.current;
    if (!node || careRecommendations.length === 0) return;
    const normalizedIndex = activeBannerIndex % careRecommendations.length;
    const card = node.querySelectorAll<HTMLElement>('[data-care-recommend-card]')[normalizedIndex];
    if (!card) return;
    node.scrollTo({ left: card.offsetLeft - node.offsetLeft, behavior: 'smooth' });
  }, [activeBannerIndex, careRecommendations.length]);

  useEffect(() => {
    let cancelled = false;
    const refreshFavorites = async () => {
      try {
        const current = await loadCurrentFavorites();
        if (!cancelled) setFavorites(current.careFavorites);
      } catch {
        if (!cancelled) setFavorites({});
      }
    };
    const onFocus = () => void refreshFavorites();
    void refreshFavorites();
    window.addEventListener('focus', onFocus);
    const unsubscribe = subscribeToFavorites(onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      unsubscribe();
    };
  }, []);

  const goToBanner = (index: number) => {
    setActiveBannerIndex((index + careRecommendations.length) % Math.max(1, careRecommendations.length));
  };

  const handleSelectCareCategory = (categoryId: CareCategoryId) => {
    setActiveCategory(categoryId);
    setCareViewMode('all');
    setCareWorkspacePage('content');
    setCareResultPage(0);
    void navigateToSection('care-results', { updateHash: false });
  };

  const goToCareResultPage = (page: number) => {
    const nextPage = Math.max(0, Math.min(careResultPageCount - 1, page));
    setCareResultPage(nextPage);
    void navigateToSection('care-results', { updateHash: false });
  };

  const openCareDetail = (topicId: string, sourceId?: string, captureReturnContext = true) => {
    const topic = careTopicsData.find(item => item.id === topicId);
    if (!topic) return;
    if (captureReturnContext) {
      detailNavigationContextRef.current = captureContext(sourceId);
    }
    setSelectedTopic(topic);
    setCheckedActions([]);
    window.setTimeout(() => {
      detailScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 0);
  };

  const activeRuntimeLocale: SeoSupportedLocale = i18n.language?.startsWith('zh') ? 'zh-CN' : 'en';

  useEffect(() => {
    if (!canonicalLocale || activeRuntimeLocale === canonicalLocale) return;
    let cancelled = false;
    void setRouteLocale(canonicalLocale).then(() => {
      if (cancelled || !routeTopicId) return;
      const refreshedTopic = careTopicsData.find(item => item.id === routeTopicId);
      if (refreshedTopic) setSelectedTopic(refreshedTopic);
    });
    return () => { cancelled = true; };
  }, [activeRuntimeLocale, canonicalLocale, routeTopicId]);

  useEffect(() => {
    const topicId = routeTopicId || new URLSearchParams(location.search).get('topic');
    if (!topicId || selectedTopic?.id === topicId) return;
    if (canonicalLocale && activeRuntimeLocale !== canonicalLocale) return;
    openCareDetail(topicId, undefined, false);
  }, [activeRuntimeLocale, canonicalLocale, location.search, routeTopicId, selectedTopic?.id]);

  useEffect(() => {
    if (!isCanonicalTopicRoute || !canonicalLocale || !selectedTopic) return;
    const previousTitle = document.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = meta?.content;
    const description = selectedTopic.summary.replace(/\s+/g, ' ').trim().slice(0, 160);
    const descriptionMeta = meta || document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'description' }));
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const previousCanonical = canonical?.href;
    const canonicalLink = canonical || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }));
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previousRobots = robots?.content;
    const robotsMeta = robots || document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots' }));
    const alternates = buildCareSeoAlternates(selectedTopic.id);
    const alternateLinks = Object.entries(alternates).map(([hreflang, href]) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = hreflang;
      link.href = `${window.location.origin}${href}`;
      link.dataset.careSeoAlternate = 'true';
      document.head.appendChild(link);
      return link;
    });
    document.title = `${getDisplayTitle(selectedTopic)} | AquaGuide`;
    descriptionMeta.content = description;
    canonicalLink.href = `${window.location.origin}${careSeoPublicPath(selectedTopic.id, canonicalLocale)}`;
    robotsMeta.content = 'noindex,follow';
    return () => {
      document.title = previousTitle;
      if (meta) meta.content = previousDescription || ''; else descriptionMeta.remove();
      if (canonical) canonical.href = previousCanonical || ''; else canonicalLink.remove();
      if (robots) robots.content = previousRobots || ''; else robotsMeta.remove();
      alternateLinks.forEach(link => link.remove());
    };
  }, [canonicalLocale, isCanonicalTopicRoute, selectedTopic]);

  const closeCareDetail = () => {
    setSelectedTopic(null);
    if (isCanonicalTopicRoute || new URLSearchParams(location.search).has('topic')) {
      const prevTarget = popNavigation();
      const currentFull = `${location.pathname}${location.search}`;
      if (prevTarget && prevTarget !== currentFull) {
        navigate(prevTarget);
        return;
      }
      if (new URLSearchParams(location.search).get('source') === 'search') {
        navigate(-1);
        return;
      }
      navigateToRoute('/care');
      return;
    }
    const context = detailNavigationContextRef.current;
    detailNavigationContextRef.current = null;
    if (context) void restoreContext(context);
  };

  const launchFavoriteFly = (source?: HTMLElement) => {
    const target = favoriteShelfRef.current;
    if (!source || !target) return;
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const flyItem = {
      id,
      startX: sourceRect.left + sourceRect.width / 2 - 12,
      startY: sourceRect.top + sourceRect.height / 2 - 12,
      endX: targetRect.left + targetRect.width / 2 - 12,
      endY: targetRect.top + targetRect.height / 2 - 12,
    };
    setFlyingFavorites(prev => [...prev, flyItem]);
    window.setTimeout(() => {
      setFlyingFavorites(prev => prev.filter(item => item.id !== id));
    }, 720);
  };

  const toggleFavorite = async (topic: CareTopic, source?: HTMLElement) => {
    const isAdding = !favorites[topic.id];
    if (isAdding) launchFavoriteFly(source);
    const previous = favorites;
    const next: CareFavoriteMap = { ...favorites };
    if (isAdding) {
      next[topic.id] = { id: topic.id, title: getDisplayTitle(topic), favoritedAt: new Date().toISOString() };
    } else {
      delete next[topic.id];
    }
    setFavorites(next);
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'care', catalogKey: topic.id, title: getDisplayTitle(topic), favorite: isAdding });
      showToast(isAdding ? '已收录到水族册' : '已从水族册移除');
      if (isAdding) {
        captureLegacyAnalytics('care_article_favorited', { topic_id: topic.id });
      }
    } catch {
      setFavorites(previous);
      showToast(isEn ? 'Could not update the collection. Try again.' : '收藏没有保存成功，请重试。', 'error');
    }
  };

  const filteredTopics = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    const areaTopicIds = selectedAreaId
      ? careTankAreas.find(a => a.id === selectedAreaId)?.topicIds
      : null;
    return careTopicsData.filter(topic => {
      const matchesArea = !areaTopicIds || (areaTopicIds as readonly string[]).includes(topic.id);
      const matchesCategory = keyword ? true : matchesCareCategory(topic, activeCategory);
      const matchesView = careViewMode === 'all' || Boolean(favorites[topic.id]);
      const homeMeta = getCareHomeMeta(topic);
      const guide = getLatestCareGuide(topic.id);
      const household = getHouseholdCareGuide(topic.id);
      const searchable = [
        getDisplayTitle(topic),
        topic.title,
        topic.category,
        household?.title,
        household?.titleEn,
        household?.cardExcerpt,
        household?.summary,
        ...(household?.steps.map(s => `${s.title} ${s.how}`) || []),
        guide?.title,
        guide?.titleEn,
        guide?.condition,
        guide?.conditionEn,
        guide?.category,
        guide?.categoryEn,
        ...homeMeta.topicTags,
        homeMeta.actionLevel,
        ...topic.keywords,
        ...(guide?.steps?.map(s => `${s.title} ${s.titleEn}`) || []),
      ].filter(Boolean).join(' ').toLowerCase();
      return matchesView && matchesCategory && matchesArea && (!keyword || searchable.includes(keyword));
    });
  }, [activeCategory, careViewMode, favorites, searchTerm, selectedAreaId]);

  // Legacy guide-title filtering remains available, but never renders a
  // dead-end "0 guides" page for a long natural-language question.
  // The single Ask Aqua entry above owns natural-language knowledge retrieval.
  const hasNoExactGuideTitleMatch = Boolean(searchTerm.trim() && filteredTopics.length === 0 && careViewMode === 'all');
  const visibleCareTopics = hasNoExactGuideTitleMatch
    ? careTopicsData.filter(topic => ['care_04','care_09','care_21','care_01'].includes(topic.id))
    : filteredTopics;
  const careResultPageSize = 6;
  const careResultPageCount = Math.max(1, Math.ceil(visibleCareTopics.length / careResultPageSize));
  const currentCareResultPage = Math.min(careResultPage, careResultPageCount - 1);
  const pagedCareTopics = visibleCareTopics.slice(
    currentCareResultPage * careResultPageSize,
    currentCareResultPage * careResultPageSize + careResultPageSize,
  );

  useEffect(() => {
    setCareResultPage(0);
  }, [activeCategory, careViewMode, searchTerm]);

  const highFrequencyTopics = useMemo(() => {
    const baseIds = [
      'care_01',
      'care_04',
      'care_21',
      'care_09',
      'care_17',
      'care_16',
    ];
    const baseTopics = baseIds
      .map(id => careTopicsData.find(topic => topic.id === id))
      .filter((topic): topic is CareTopic => Boolean(topic));
    const expanded = [...baseTopics, ...careTopicsData]
      .filter((topic, index, list) => list.findIndex(item => item.id === topic.id) === index)
      .filter(topic => matchesCareCategory(topic, highFrequencyFilter));
    return expanded.length > 0 ? expanded : baseTopics;
  }, [highFrequencyFilter]);

  const favoriteTopicsList = useMemo(() => {
    return Object.keys(favorites)
      .map(id => careTopicsData.find(topic => topic.id === id))
      .filter((topic): topic is CareTopic => Boolean(topic));
  }, [favorites]);

  const activeHighFrequencyTopic = highFrequencyTopics[activeBannerIndex % Math.max(1, highFrequencyTopics.length)] || highFrequencyTopics[0];

  const recommendedTopics = useMemo(() => {
    const favoriteTopics = Object.keys(favorites)
      .map(id => careTopicsData.find(topic => topic.id === id))
      .filter((topic): topic is CareTopic => Boolean(topic))
      .slice(0, 1);
    const defaultTopics = [
      'care_04',
      'care_09',
      'care_01',
      'care_21',
    ]
      .map(id => careTopicsData.find(topic => topic.id === id))
      .filter((topic): topic is CareTopic => Boolean(topic));
    return [...favoriteTopics, ...defaultTopics]
      .filter((topic, index, list) => list.findIndex(item => item.id === topic.id) === index)
      .slice(0, 3);
  }, [favorites]);

  const currentCareScopeLabel = isEn
    ? (careViewMode === 'favorites' ? 'My Favorites' : activeCategory === 'all' ? 'All Topics' : getCategoryLabel(activeCategory))
    : (careViewMode === 'favorites' ? '我的收藏' : activeCategory === 'all' ? '全部问题' : getCategoryLabel(activeCategory));
  const favoriteCount = Object.keys(favorites).length;
  const careListTitle = isEn
    ? (hasNoExactGuideTitleMatch ? 'No exact title match · Browse common guides' : searchTerm.trim()
        ? `Search: "${searchTerm.trim()}" (${filteredTopics.length} items)`
        : careViewMode === 'favorites'
          ? `My Favorites (${filteredTopics.length} items)`
          : activeCategory !== 'all'
            ? `${getCategoryLabel(activeCategory)} (${filteredTopics.length} items)`
            : 'Care Knowledge')
    : (hasNoExactGuideTitleMatch ? '未匹配到标题 · 可浏览常见指南' : searchTerm.trim()
        ? `搜索结果：“${searchTerm.trim()}” · 共 ${filteredTopics.length} 篇`
        : careViewMode === 'favorites'
          ? `我的收藏 · 共 ${filteredTopics.length} 篇`
          : activeCategory !== 'all'
            ? `${getCategoryLabel(activeCategory)} · 共 ${filteredTopics.length} 篇`
            : '养护知识');
  const careListSubtitle = isEn
    ? (hasNoExactGuideTitleMatch ? (import.meta.env.DEV ? 'No exact title match. Ask Aqua above for a natural-language answer.' : 'No exact title match. Browse the available care guides.') : searchTerm.trim()
        ? 'Filtered by title, summary, category, and keywords.'
        : careViewMode === 'favorites'
          ? 'Saved articles for quick reference.'
          : activeCategory !== 'all'
            ? `Current category: ${getCategoryLabel(activeCategory)}`
            : '')
    : (hasNoExactGuideTitleMatch ? (import.meta.env.DEV ? '标题未完全匹配。请直接在上方向 Aqua 提问，这里仍可浏览已收录指南。' : '标题未完全匹配，可浏览已收录的养护指南。') : searchTerm.trim()
        ? ''
        : careViewMode === 'favorites'
          ? ''
          : activeCategory !== 'all'
            ? ''
            : '');

  const openPreview = (topic: CareTopic) => {
    const image = getCareImage(topic, isEn);
    if (!image) return;
    setPreviewImages([{ src: image, title: topic.title }]);
    setPreviewIndex(0);
    setIsPreviewOpen(true);
  };

  const toggleValue = (value: string, setter: (updater: (prev: string[]) => string[]) => void) => {
    setter(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
  };

  const copyShareText = async (topic: CareTopic) => {
    const text = buildCareCardCopyText(buildCareCard(topic));
    try {
      await copyPlainText(text);
      setCopyMessage(isEn ? 'Copied' : '已复制');
      window.setTimeout(() => setCopyMessage(''), 1800);
    } catch {
      setCopyMessage('复制失败，请手动长按复制');
    }
  };

  const isDetailDrawerOpen = !isCanonicalTopicRoute && Boolean(selectedTopic);

  useEffect(() => {
    if (isDetailDrawerOpen) {
      document.body.setAttribute('data-detail-drawer-open', 'true');
    } else {
      document.body.removeAttribute('data-detail-drawer-open');
    }
    return () => {
      document.body.removeAttribute('data-detail-drawer-open');
    };
  }, [isDetailDrawerOpen]);

  return (
    <PageShell
      layoutMode="standard"
      maxWidth="max-w-6xl"
      className="care-workspace-shell"
    >
      <div className="care-workspace-grid flex min-w-0 flex-col gap-3 md:gap-6">
      {isCanonicalTopicRoute ? (
        selectedTopic ? (
          <section data-testid="care-canonical-topic-page" className="min-w-0 rounded-[24px] border border-white/80 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <button type="button" aria-label={isEn ? 'Back to Care' : '返回养护百科'} onClick={closeCareDetail} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white text-ink/65">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0"><div className="text-[10px] font-black uppercase tracking-[0.12em] text-emerald-700">Care guide</div><div className="truncate text-xs font-bold text-ink/45">{careSeoPublicPath(selectedTopic.id, canonicalLocale || 'en')}</div></div>
            </div>
            <CareArticleDetail
              key={`canonical-${selectedTopic.id}`}
              topic={selectedTopic}
              scrollRef={detailScrollRef}
              checkedActions={checkedActions}
              favorite={Boolean(favorites[selectedTopic.id])}
              onToggleAction={(value) => toggleValue(value, setCheckedActions)}
              onToggleFavorite={(source) => toggleFavorite(selectedTopic, source)}
              onOpenShare={() => window.dispatchEvent(new CustomEvent('aquaguide:feature-preview', { detail: { feature: 'sharing' } }))}
              onOpenCareCard={() => setShareTopic(selectedTopic)}
              onPreview={() => openPreview(selectedTopic)}
              onSelectRelated={(topic) => navigate(careSeoPublicPath(topic.id, canonicalLocale || 'en'))}
              onOpenCollection={() => navigateToRoute(taskRoutes.collection.care)}
              onRestoreActions={setCheckedActions}
              activeAquarium={activeAquarium}
              standalone
            />
          </section>
        ) : (
          <section data-testid="care-canonical-not-found" className="rounded-[24px] border border-white/80 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-black">{isEn ? 'Care guide not found' : '没有找到这篇养护指南'}</h1>
            <button type="button" onClick={() => navigateToRoute('/care')} className="mt-4 rounded-full bg-[#1E3F4B] hover:bg-[#162F38] px-5 py-2.5 text-sm font-black text-white transition-colors cursor-pointer">{isEn ? 'Back to Care' : '返回养护百科'}</button>
          </section>
        )
      ) : (<>
      {/* 移动端专属单顶栏：遵循 Header Token，支持下滑紧凑收缩与吸顶常驻，同时整合模式切换器 */}
      <div className={cn(
        "care-mobile-header sticky top-0 z-40 flex flex-col md:hidden bg-bg/95 backdrop-blur-md transition-all duration-300 w-full overflow-hidden",
        isHeaderScrolled || isSwitcherCollapsed
          ? "py-1 px-1.5 shadow-sm border-b border-slate-200/60"
          : "py-1.5 px-0 mb-1"
      )}>
        {/* Row 1: 标题 + 收起模式快速切换胶囊 + 右侧三操作 */}
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-1.5 shrink-0 min-w-0">
            <span className={cn(
              "flex shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition-all",
              isHeaderScrolled || isSwitcherCollapsed ? "h-6 w-6" : "h-7 w-7"
            )}>
              <BookOpen className={isHeaderScrolled || isSwitcherCollapsed ? "h-3 w-3" : "h-4 w-4"} />
            </span>
            <span className={cn(
              "font-serif font-bold text-slate-900 tracking-tight whitespace-nowrap transition-all",
              isHeaderScrolled || isSwitcherCollapsed ? "text-[15px]" : "text-[18px]"
            )}>
              {isEn ? 'Care Guide' : '养护百科'}
            </span>
            {/* 收起时展示的当前模式快速切换胶囊 */}
            {isSwitcherCollapsed ? (
              <button
                type="button"
                onClick={() => setMobileCareTab(prev => prev === 'simulator' ? 'catalog' : 'simulator')}
                className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800 shadow-2xs hover:bg-emerald-100 transition-all cursor-pointer"
                title={isEn ? 'Click to switch mode' : '点击切换模式'}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span>{mobileCareTab === 'simulator' ? (isEn ? 'Symptom' : '鱼缸透视') : (isEn ? `Guides (${careTopicsData.length})` : `指南库 (${careTopicsData.length})`)}</span>
                <span className="text-[9px] text-emerald-600/70">▾</span>
              </button>
            ) : (
              <span className="font-mono rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-500 border border-slate-200/60">
                {isEn ? `${careTopicsData.length} Guides` : `共 ${careTopicsData.length} 篇`}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              ref={favoriteShelfRef}
              onClick={() => setIsCareFavoritesDrawerOpen(true)}
              aria-label={t('care.savedCare')}
              title={t('care.savedCare')}
              className={cn(
                "relative flex items-center justify-center rounded-full border border-slate-200 bg-white text-emerald-800 shadow-2xs hover:bg-slate-50 cursor-pointer transition-all",
                isHeaderScrolled || isSwitcherCollapsed ? "h-7 w-7" : "h-8 w-8"
              )}
            >
              <Heart className={`${isHeaderScrolled || isSwitcherCollapsed ? "h-3.5 w-3.5" : "h-4 w-4"} ${favoriteCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-emerald-700'}`} />
              {favoriteCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white shadow-2xs">
                  {favoriteCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={openSettings}
              aria-label={t('common.settings')}
              title={t('common.settings')}
              className={cn(
                "flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-slate-50 cursor-pointer transition-all",
                isHeaderScrolled || isSwitcherCollapsed ? "h-7 w-7" : "h-8 w-8"
              )}
            >
              <Settings className={isHeaderScrolled || isSwitcherCollapsed ? "h-3 w-3" : "h-3.5 w-3.5"} />
            </button>
          </div>
        </div>

        {/* Row 2: 移动端模式分段控制器（基于 CSS Grid 0fr/1fr 实现 0 延迟丝滑收起与展开） */}
        <div className={cn(
          "grid transition-all duration-250 ease-in-out w-full max-w-sm mx-auto",
          isSwitcherCollapsed
            ? "grid-rows-[0fr] opacity-0 pointer-events-none my-0 py-0"
            : "grid-rows-[1fr] opacity-100 mt-1.5 mb-0.5"
        )}>
          <div className="overflow-hidden">
            <div className="flex items-center p-1 rounded-full bg-slate-200/80 border border-slate-300/70 shadow-2xs">
              <button
                type="button"
                onClick={() => setMobileCareTab('simulator')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[12px] font-bold transition-all ${
                  mobileCareTab === 'simulator'
                    ? 'bg-[#1E3F4B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                <span>{isEn ? 'Symptom Locator' : '鱼缸透视排查'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileCareTab('catalog')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[12px] font-bold transition-all ${
                  mobileCareTab === 'catalog'
                    ? 'bg-[#1E3F4B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{isEn ? `Guides (${careTopicsData.length})` : `养鱼指南 (${careTopicsData.length})`}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Top Global External Header (桌面端完整保留无卡片流式外部大标题) */}
      <StandardSubpageHeader
        className="hidden md:flex"
        variant="external"
        hideBackButton={!getNavigationBackTarget(location.pathname, location.search).hasHistory && !new URLSearchParams(location.search).has('source')}
        backFallbackPath="/aquarium"
        eyebrow={null}
        title={isEn ? 'Fishkeeping Guides' : '养鱼指南'}
        subtitle={
          <span className="hidden sm:inline">
            {isEn
              ? 'Troubleshooting · Water Care · Tank Setup'
              : '鱼病排查 · 水质处理 · 开缸换水'}
          </span>
        }
        actions={
          <>
            {/* Bookmarks */}
            <button
              type="button"
              ref={favoriteShelfRef}
              onClick={() => setIsCareFavoritesDrawerOpen(true)}
              className="interactive-tank-tool cursor-pointer"
            >
              <Heart className={`h-4 w-4 ${favoriteCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-emerald-700'}`} />
              <span>{isEn ? 'Saved' : '我的收藏'}</span>
              {favoriteCount > 0 && (
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-black text-emerald-800">
                  {favoriteCount}
                </span>
              )}
            </button>

            {/* Settings */}
            <button
              type="button"
              onClick={openSettings}
              className="interactive-tank-tool cursor-pointer"
            >
              <Settings className="h-4 w-4 text-slate-700" />
              <span>
                <span className="sm:hidden">{isEn ? 'Settings' : '设置'}</span>
                <span className="hidden sm:inline">{t('common.settings')}</span>
              </span>
            </button>
          </>
        }
      />

      {/* 2. Split Cockpit Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-6 items-start">
        {/* LEFT COLUMN: Peaceful Living Tank & Active Zone Diagnostics */}
        <div
          data-care-guide-map
          onErrorCapture={(event) => {
            const image = event.target;
            if (!(image instanceof HTMLImageElement)) return;
            // Unsigned illustrations are intentionally omitted by the release guard.
            // Fall back without changing the immutable CareTankGuideMap source.
            if (image.getAttribute('src')?.startsWith('/care-guides-handdrawn/')) {
              image.src = '/image-placeholder.svg';
            }
          }}
          className={cn(
            "space-y-4 lg:sticky lg:top-4",
            mobileCareTab !== 'simulator' && "hidden lg:block"
          )}
        >
          <CareTankGuideMap
            isEn={isEn}
            topics={careTopicsData}
            currentFishIds={(activeAquarium?.fishes || []).map(fish => fish.fishId)}
            selectedAreaId={selectedAreaId}
            onSelectArea={(areaId) => {
              setSelectedAreaId(areaId);
              setCareResultPage(0);
            }}
            onOpenTopic={(topicId, sourceId) => openCareDetail(topicId, sourceId)}
          />
        </div>

        {/* RIGHT COLUMN: Scheme 1 Japanese Magazine Watercolor Gallery */}
        <div
          id="care-results"
          className={cn(
            "flex flex-col rounded-[24px] bg-[#F7F5F0] p-5 sm:p-7 min-w-0",
            mobileCareTab !== 'catalog' && "hidden lg:flex"
          )}
        >
          {/* Soft Search Input */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A868B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCareResultPage(0);
              }}
              placeholder={isEn ? 'Describe what happened: gasping, cloudy water, white spots...' : '直接说情况，如：鱼浮头、水变白、身上有白点'}
              className="w-full h-10 pl-10 pr-9 rounded-full border border-black/5 bg-white/85 text-[13px] text-[#1E2B2F] placeholder:text-[#8A959A] focus:bg-white focus:border-[#1E2B2F]/25 focus:outline-none transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-black/8 text-[#5E6B71] hover:bg-black/15 flex items-center justify-center text-xs cursor-pointer"
                title="清空搜索"
              >
                ✕
              </button>
            )}
          </div>

          {/* 6 Novice Scenario Quick Cards */}
          {!searchTerm.trim() && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {[
                { label: isEn ? 'Gasping at surface' : '浮头喘气', desc: isEn ? 'Low oxygen urgent fix' : '缺氧急救 · 几分钟内处理', query: '浮头', urgent: true, icon: '🚨' },
                { label: isEn ? 'Swimming upside down' : '鱼翻肚了', desc: isEn ? 'Check swim bladder' : '先稳水温，排查失鳔', query: '失鳔', urgent: true, icon: '🚨' },
                { label: isEn ? 'Cloudy white water' : '水变浑发白', desc: isEn ? 'New tank balance' : '硝化未稳怎么调', query: '水浑', urgent: false, icon: '💧' },
                { label: isEn ? 'White spots' : '身上有白点', desc: isEn ? 'Heat & ich steps' : '升温与白点处理', query: '白点', urgent: false, icon: '⚪' },
                { label: isEn ? 'Just bought fish' : '刚买回来', desc: isEn ? 'Acclimate safely' : '过温过水别直接倒', query: '过水', urgent: false, icon: '🐟' },
                { label: isEn ? 'Not eating' : '不吃东西', desc: isEn ? 'Stress or water check' : '应激还是水质异常', query: '拒食', urgent: false, icon: '🍽' },
              ].map(card => (
                <button
                  key={card.query}
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSelectedAreaId(undefined);
                    setSearchTerm(card.query);
                    setCareResultPage(0);
                  }}
                  className={cn(
                    "text-left rounded-2xl border p-3 transition-all cursor-pointer",
                    card.urgent
                      ? "bg-[#FFF5F5] border-rose-200/70 hover:border-rose-300"
                      : "bg-white/90 border-black/6 hover:border-[#1E3F4B]/25"
                  )}
                >
                  <div className={cn("text-[13px] font-bold leading-tight", card.urgent ? "text-rose-700" : "text-[#18272D]")}>
                    <span className="mr-1" aria-hidden="true">{card.icon}</span>
                    {card.label}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 truncate">{card.desc}</div>
                </button>
              ))}
            </div>
          )}

          {/* Scheme 1 Underline Category Tabs */}
          <div className="flex items-center justify-between gap-4 border-b border-black/8 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-6 shrink-0">
              {([
                ['all', isEn ? 'All' : '全部'],
                ['water_quality', isEn ? 'Water' : '水质'],
                ['fish_health', isEn ? 'Disease' : '疾病'],
                ['maintenance', isEn ? 'Daily' : '日常'],
                ['equipment', isEn ? 'Equipment' : '设备'],
              ] as Array<[CareCategoryId, string]>).map(([catId, catLabel]) => {
                const isActive = activeCategory === catId && !selectedAreaId;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => {
                      setSelectedAreaId(undefined);
                      handleSelectCareCategory(catId);
                    }}
                    className={cn(
                      'pb-3 text-[13.5px] transition-colors shrink-0 cursor-pointer border-b-2 -mb-px',
                      isActive
                        ? 'border-[#1E2B2F] text-[#1E2B2F] font-extrabold'
                        : 'border-transparent text-[#7A868B] hover:text-[#1E2B2F] font-semibold'
                    )}
                  >
                    {catLabel}
                  </button>
                );
              })}
            </div>

            {/* Clear filter */}
            {(activeCategory !== 'all' || searchTerm.trim() || careViewMode === 'favorites' || selectedAreaId) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedAreaId(undefined);
                  setActiveCategory('all');
                  setCareViewMode('all');
                  setSearchTerm('');
                  setCareWorkspacePage('home');
                }}
                className="pb-3 text-[12px] font-semibold text-[#7A868B] hover:text-[#1E2B2F] shrink-0 cursor-pointer"
              >
                {searchTerm.trim() ? (isEn ? 'Clear' : '清空') : (isEn ? 'All' : '查看全部')}
              </button>
            )}
          </div>

          {/* Active Context Banner (when selected on the left aquarium) */}
          {selectedAreaId && (
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/75 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#1E2B2F]">
                  {isEn ? 'Active Zone: ' : '已定位区域：'}{careTankAreas.find(a => a.id === selectedAreaId)?.[isEn ? 'zh' : 'zh']}
                </span>
                <span className="text-[#7A868B]">
                  {isEn ? `${visibleCareTopics.length} guides` : `${visibleCareTopics.length} 篇`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAreaId(undefined)}
                className="text-[11px] font-semibold text-[#5E6B71] hover:text-[#1E2B2F] cursor-pointer"
              >
                {isEn ? 'Reset' : '重置'}
              </button>
            </div>
          )}

          {/* Spacious Gallery Grid (Continuous Stream, No Pagination) */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-7">
            {visibleCareTopics.map(topic => (
              <CareArticleCard
                key={topic.id}
                topic={topic}
                favorite={Boolean(favorites[topic.id])}
                onClick={() => openCareDetail(topic.id, `care-article-${topic.id}`)}
                onToggleFavorite={(source) => toggleFavorite(topic, source)}
              />
            ))}
          </div>

          {/* Empty state */}
          {visibleCareTopics.length === 0 && (
            <div className="my-8 flex flex-col items-center justify-center rounded-[20px] bg-white/70 p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1E2B2F]/8 text-[#1E2B2F] mb-3">
                <Search className="h-5 w-5" />
              </span>
              <h3 className="font-sans text-base font-extrabold text-[#1E2B2F]">
                {isEn ? 'No matching guides found' : '未找到相关养护指南'}
              </h3>
              <p className="mt-1 max-w-xs text-xs text-[#7A868B] leading-relaxed">
                {isEn
                  ? 'Try selecting a different filter category or reset filters to see all 34 guides.'
                  : '可尝试切换分类标签，或点击查看全部指南。'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedAreaId(undefined);
                  setActiveCategory('all');
                  setCareViewMode('all');
                  setSearchTerm('');
                  setCareWorkspacePage('home');
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E2B2F] px-5 py-2 text-xs font-bold text-white hover:bg-black transition-colors cursor-pointer"
              >
                <span>{isEn ? 'View All Guides' : '查看全部指南'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Slide-over Copilot Drawer (方案 B: 独立抽屉 + 桌面端急诊卡盘导诊台) */}
      {import.meta.env.DEV && isQaDrawerOpen && (
        <div className="fixed inset-0 z-[45] flex justify-end">
          {/* Backdrop: 仅移动端暗色半透明遮罩 */}
          <div
            onClick={closeQaDrawer}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md transition-opacity duration-200 md:hidden"
            aria-hidden="true"
          />

          {/* 桌面端中间高频急救卡盘导诊台 (Desktop Middle: Emergency Action Launcher) */}
          <section
            aria-label={isEn ? 'Emergency Dispatch Center' : '水族急诊快速导诊台'}
            className="hidden md:flex fixed inset-y-0 left-[var(--desktop-sidebar-width,280px)] right-[clamp(380px,33.333vw,480px)] z-10 flex-col overflow-y-auto bg-[#F6F8F6] border-r border-slate-200/90 p-5 sm:p-6 lg:p-8"
          >
            {/* 顶栏控制行 */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
                  <ShieldAlert className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                    {isEn ? 'EMERGENCY DISPATCH · QUICK LAUNCHER' : '水族急诊 · 高频抢救快速导诊台'}
                  </div>
                  <h1 className="text-[18px] sm:text-[20px] font-extrabold text-slate-900 tracking-tight truncate">
                    {isEn ? 'Common Critical Symptoms & Instant AI Triage' : '典型急症一键发起急救问诊'}
                  </h1>
                </div>
              </div>
              <button
                type="button"
                onClick={closeQaDrawer}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span>{isEn ? 'Back to Encyclopedia' : '返回百科列表'}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-[13px] leading-relaxed text-slate-600 mb-4">
              {isEn
                ? 'Select a high-frequency critical symptom below to instantly prompt Aqua AI with precise clinical parameters and tailored medications.'
                : '遇到突发紧急状况无需手动输入长文。点击下方典型水族急症卡片，右侧 AI 急诊助手将立即针对病因机理、环境参数调节与下药处方进行解答。'}
            </p>

            {/* 3-Tier Clinical Triage Legend Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-white border border-slate-200/90 p-3 sm:px-4 sm:py-3 mb-5 shadow-2xs text-[11.5px]">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <span className="text-[12px]">分级标准：</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-semibold">
                <span className="inline-flex items-center gap-1.5 text-rose-700 bg-rose-50 border border-rose-200/80 px-2.5 py-1 rounded-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                  {isEn ? 'P0 Critical (Rescue in hours)' : 'P0 致命危急（数小时内需抢救）'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {isEn ? 'P1 Contagious / Progressive' : 'P1 传染/重症（隔离对症治疗）'}
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  {isEn ? 'P2 Acclimation / Stress' : 'P2 适应应激（静养维稳忌折腾）'}
                </span>
              </div>
            </div>

            {/* 自适应响应式卡盘 (小屏单列大屏双列 · 充裕空间 · 标题与排版舒适呼吸) */}
            <div className="grid grid-cols-1 min-[1540px]:grid-cols-2 gap-4 pb-16">
              {EMERGENCY_ACTION_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => {
                    const q = isEn ? preset.question.en : preset.question.zh;
                    window.dispatchEvent(new CustomEvent('aquaguide:care-qa-ask', { detail: { question: q } }));
                  }}
                  className="group relative flex flex-col sm:flex-row items-stretch sm:items-center gap-4 rounded-[22px] border border-slate-200/90 bg-white p-4 shadow-2xs hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  {/* 1. 高清手绘插画缩略图 */}
                  <div className="relative h-20 w-20 sm:h-22 sm:w-22 shrink-0 self-start sm:self-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-2xs">
                    <img
                      src={preset.imageUrl}
                      alt={isEn ? preset.shortTitle.en : preset.shortTitle.zh}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-108"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-2xl pointer-events-none" />
                  </div>

                  {/* 2. 标题 + 徽章 + 核心对策排版 */}
                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                        <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-2xs', preset.urgencyColor)}>
                          {isEn ? preset.urgency.en : preset.urgency.zh}
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 group-hover:text-emerald-700 transition-colors flex items-center gap-1">
                          <span>{isEn ? preset.actionText.en : preset.actionText.zh}</span>
                          <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>

                      {/* 标题字自适应放大加粗，不生硬截断 */}
                      <h3 className="text-[16px] sm:text-[17px] font-extrabold text-slate-900 group-hover:text-emerald-950 transition-colors leading-snug">
                        {isEn ? preset.shortTitle.en : preset.shortTitle.zh}
                      </h3>
                    </div>

                    {/* 完整核心对策气泡 */}
                    <div className="pt-2 border-t border-slate-100 text-[12px] sm:text-[12.5px] leading-relaxed text-slate-700 bg-slate-50/80 rounded-xl px-2.5 py-1.5">
                      <span className="font-medium">
                        {isEn ? preset.coreFocus.en : preset.coreFocus.zh}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Drawer Sheet: 明晰阴影与实体白底，宽度自适应 1/3 屏幕 */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Aqua AI Care Copilot' : 'Aqua 养鱼顾问'}
            className="relative z-10 flex h-full w-full md:w-[clamp(380px,33.333vw,480px)] md:max-w-[33.333vw] flex-col bg-[#FAF9F6] shadow-[-28px_0_64px_rgba(30,63,75,0.16)] animate-in slide-in-from-right duration-300"
          >
            {/* Drawer Header (Frameless) */}
            <div className="flex items-center justify-between bg-[#FAF9F6] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <AquaMascotAvatar size={34} variant="circle" />
                <div>
                  <h2 className="text-[15.5px] font-bold tracking-tight text-slate-900">
                    {isEn ? 'Aqua Care Advisor' : 'Aqua 养鱼顾问'}
                  </h2>
                  <p className="text-[11px] font-normal text-slate-500">
                    {isEn ? 'Practical fishkeeping advice & closed-loop guides' : '大白话养鱼解答 · 关联图文指南直达'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeQaDrawer}
                aria-label={isEn ? 'Close Copilot' : '关闭抽屉'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 shadow-2xs cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body (Scrollable CareQaPanel) */}
            <div className="min-h-0 flex-1 overflow-hidden bg-[#FAF9F6]">
              <CareQaPanel
                isEn={isEn}
                aquariumSummary={aquariumSummary}
                selectedSpeciesIds={(activeAquarium?.fishes || []).map(fish => fish.fishId)}
                initialQuestion={qaInitialPrompt}
                onOpenGuide={(guideId) => {
                  openCareDetail(guideId, 'care-qa-question');
                }}
                onOpenCompatibility={(speciesIds) => {
                  closeQaDrawer();
                  const target = speciesIds && speciesIds.length > 0
                    ? `/compatibility?species=${encodeURIComponent(speciesIds.join(','))}&source=qa`
                    : '/compatibility';
                  navigateToRoute(target);
                }}
                onOpenAquarium={() => {
                  closeQaDrawer();
                  navigateToRoute('/aquarium');
                }}
                onOpenSpecies={(speciesId) => {
                  closeQaDrawer();
                  navigateToRoute(`/encyclopedia?species=${encodeURIComponent(speciesId)}&source=qa`);
                }}
                onClose={closeQaDrawer}
              />
            </div>
          </aside>
        </div>
      )}
      </>)}

      <Dialog open={!isCanonicalTopicRoute && !!selectedTopic} onOpenChange={(open) => !open && closeCareDetail()}>
        <AdaptiveDetailContent
          withOverlay
          className="care-editorial-modal sm:max-w-[680px]"
          showCloseButton={false}
        >
          {selectedTopic && (
            <CareArticleDetail
              key={selectedTopic.id}
              topic={selectedTopic}
              scrollRef={detailScrollRef}
              checkedActions={checkedActions}
              favorite={Boolean(favorites[selectedTopic.id])}
              onToggleAction={(value) => toggleValue(value, setCheckedActions)}
              onToggleFavorite={(source) => toggleFavorite(selectedTopic, source)}
              onOpenShare={() => window.dispatchEvent(new CustomEvent('aquaguide:feature-preview', { detail: { feature: 'sharing' } }))}
              onOpenCareCard={() => setShareTopic(selectedTopic)}
              onPreview={() => openPreview(selectedTopic)}
              onSelectRelated={(topic) => openCareDetail(topic.id, undefined, false)}
              onOpenCollection={() => navigateToRoute(taskRoutes.collection.care)}
              onRestoreActions={setCheckedActions}
              activeAquarium={activeAquarium}
              onCloseModal={closeCareDetail}
            />
          )}
        </AdaptiveDetailContent>
      </Dialog>

      {flyingFavorites.map(item => (
        <div
          key={item.id}
          className="aqua-favorite-fly pointer-events-none fixed z-[80] flex h-6 w-6 items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-lg ring-1 ring-rose-100"
          style={{
            left: item.startX,
            top: item.startY,
            '--favorite-dx': `${item.endX - item.startX}px`,
            '--favorite-dy': `${item.endY - item.startY}px`,
          } as CSSProperties & Record<'--favorite-dx' | '--favorite-dy', string>}
        >
          <Heart className="h-3.5 w-3.5 fill-current" />
        </div>
      ))}

      <style>{`
        @keyframes aquaFavoriteFly {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.72);
          }
          14% {
            opacity: 1;
            transform: translate3d(0, -8px, 0) scale(1.08);
          }
          70% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--favorite-dx), var(--favorite-dy), 0) scale(0.42);
          }
        }

        .aqua-favorite-fly {
          animation: aquaFavoriteFly 680ms cubic-bezier(0.2, 0.75, 0.24, 1) forwards;
        }

        .aqua-care-card-modal-body {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .aqua-care-card-modal-body::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {isPreviewOpen && (
        <Suspense fallback={null}>
          <ImagePreviewModal
            images={previewImages}
            index={previewIndex}
            open
            onClose={() => setIsPreviewOpen(false)}
            onIndexChange={setPreviewIndex}
          />
        </Suspense>
      )}


      <Dialog open={!!shareTopic} onOpenChange={(open) => {
        if (!open) {
          setShareTopic(null);
          setCopyMessage('');
        }
      }}>
        <DialogContent className="flex max-h-[82dvh] w-[min(480px,calc(100vw-32px))] max-w-[480px] flex-col overflow-hidden rounded-[28px] border-border bg-white p-0">
          {shareTopic && (
            <>
              <div className="shrink-0 border-b border-white bg-white px-4 py-3">
                <div className="text-[16px] font-black text-ink">{isEn ? 'Generate Care Card' : '生成养护卡'}</div>
                <div className="mt-0.5 text-[11px] font-bold text-ink/45">{isEn ? 'Extract key steps to generate a copyable mobile card.' : '提取关键步骤，生成可复制、可保存的移动端卡片。'}</div>
              </div>
              <div className="aqua-care-card-modal-body min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#F7F4EC]/55 px-3 py-4">
                <CareShareCardPreview topic={shareTopic} />
                {copyMessage && (
                  <div className="mt-3 rounded-[14px] bg-white px-3 py-2 text-center text-[12px] font-bold text-emerald-700">
                    {copyMessage}
                  </div>
                )}
              </div>
              <div className="modalFooter sticky bottom-0 grid shrink-0 grid-cols-2 gap-2 border-t border-[#EEF2E8] bg-white">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => copyShareText(shareTopic)}
                  className="h-[52px] rounded-full text-[13px] font-black"
                >
                  <Copy className="mr-1 h-4 w-4" />
                  {copyMessage === 'Copied' || copyMessage === '已复制' ? (isEn ? 'Copied' : '已复制') : (isEn ? 'Copy Text' : '复制文字')}
                </Button>
                              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      {/* ─── 从下拉起 80% 弹窗：养护收藏夹 ─── */}
      <Draggable80Sheet
        isOpen={isCareFavoritesDrawerOpen}
        onClose={() => setIsCareFavoritesDrawerOpen(false)}
        title={isEn ? 'Saved Care Guides' : '养护收藏夹'}
        subtitle={isEn ? `You have saved ${favoriteTopicsList.length} care guides` : `已收藏 ${favoriteTopicsList.length} 篇实证养护指南`}
        icon={<Heart className="h-5 w-5 text-rose-500 fill-rose-500" />}
      >
        {favoriteTopicsList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-400 mb-3">
              <Heart className="h-6 w-6" />
            </span>
            <h4 className="text-[16px] font-bold text-slate-800">
              {isEn ? 'No Saved Guides Yet' : '暂无收藏的指南'}
            </h4>
            <p className="mt-1 text-[12px] text-slate-400 max-w-xs">
              {isEn ? 'Click the heart icon on any care guide poster to save it here for quick access.' : '在任意养护指南封面上点击爱心，即可收藏到这里以便随时查阅。'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-6">
            {favoriteTopicsList.map(topic => (
              <div
                key={topic.id}
                className="flex items-center gap-3 p-2.5 rounded-[18px] border border-slate-200/90 bg-white hover:border-[#1E3F4B]/30 transition-all shadow-2xs group"
              >
                <div
                  onClick={() => {
                    setIsCareFavoritesDrawerOpen(false);
                    openCareDetail(topic.id, `favorite-item-${topic.id}`);
                  }}
                  className="relative w-16 aspect-[896/1200] rounded-xl overflow-hidden bg-slate-50 shrink-0 cursor-pointer"
                >
                  <CareImage topic={topic} className="w-full h-full" />
                </div>
                <div
                  onClick={() => {
                    setIsCareFavoritesDrawerOpen(false);
                    openCareDetail(topic.id, `favorite-item-${topic.id}`);
                  }}
                  className="flex-1 min-w-0 cursor-pointer"
                >
                  <div className="text-[13px] font-bold text-slate-900 group-hover:text-[#1E3F4B] truncate">
                    {getDisplayTitle(topic)}
                  </div>
                  <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                    {topic.summary}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="text-[9.5px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-100">
                      {topic.urgency || '尽快处理'}
                    </span>
                    <span className="text-[10px] text-[#1E3F4B] font-bold hover:underline">
                      {isEn ? 'Read →' : '阅读指南 →'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(topic, e.currentTarget);
                  }}
                  className="h-8 w-8 rounded-full border border-rose-100 bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  title={isEn ? 'Remove from favorites' : '移除收藏'}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Draggable80Sheet>

      {/* ─── 从下拉起 80% 弹窗：偏好与设置 ─── */}
      <Draggable80Sheet
        isOpen={isCareSettingsDrawerOpen}
        onClose={() => setIsCareSettingsDrawerOpen(false)}
        title={isEn ? 'Care & App Settings' : '系统偏好与设置'}
        subtitle={isEn ? 'Language, notifications, and scientific baseline' : '语言环境、诊断基准与知识库偏好'}
        icon={<Settings className="h-5 w-5 text-slate-700" />}
      >
        <div className="space-y-4 text-xs text-slate-600 pb-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-2xs">
            <div className="font-bold text-slate-800 text-[13px] flex items-center justify-between">
              <span>{isEn ? 'Interface Language' : '界面语言'}</span>
              <span className="text-slate-400 font-normal">{isEn ? 'English' : '简体中文'}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRouteLocale('zh-CN')}
                className={cn(
                  "flex-1 py-2 rounded-xl text-center font-bold text-xs border transition-all cursor-pointer",
                  !isEn ? "bg-[#1E3F4B] text-white border-[#1E3F4B]" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                简体中文
              </button>
              <button
                type="button"
                onClick={() => setRouteLocale('en')}
                className={cn(
                  "flex-1 py-2 rounded-xl text-center font-bold text-xs border transition-all cursor-pointer",
                  isEn ? "bg-[#1E3F4B] text-white border-[#1E3F4B]" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                English
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2 shadow-2xs">
            <div className="font-bold text-slate-800 text-[13px]">
              {isEn ? 'Offline Medical Knowledge Base' : '离线实证知识库'}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {isEn
                ? 'All 34 hand-drawn care guides and symptom decision paths are stored locally on this device.'
                : '34 篇手绘水质与病症实证指南及紧急处置方案已全部在本地就绪，断网亦可秒级调取。'}
            </p>
            <div className="flex items-center gap-2 pt-1 text-emerald-700 font-bold text-[11px]">
              <Check className="h-3.5 w-3.5" />
              <span>{isEn ? '34 / 34 Guides Verified & Cached' : '34 / 34 篇指南已全量就绪'}</span>
            </div>
          </div>
        </div>
      </Draggable80Sheet>
      </div>
      <BackToTopButton threshold={180} />
    </PageShell>
  );
}

function CareImage({ topic, className, showPreviewHint = false }: { topic: CareTopic; className: string; showPreviewHint?: boolean }) {
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const Icon = categoryIconMap[topic.category] || BookOpen;
  const image = getCareImage(topic, isEn);
  const visualSources = image ? getCareVisualSources(image) : null;
  const categoryLabel = topic.category === 'water_quality'
    ? (isEn ? 'Water' : '水质治理')
    : topic.category === 'fish_health'
    ? (isEn ? 'Health' : '鱼病防治')
    : topic.category === 'maintenance'
    ? (isEn ? 'Daily' : '日常实操')
    : topic.category === 'equipment'
    ? (isEn ? 'Equipment' : '设备维护')
    : (isEn ? 'Care Guide' : '养护指南');

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-[#F7F4EC] ${className}`}>
      {image ? (
        <>
          <ResilientImage src={visualSources?.thumbnail} srcSet={`${visualSources?.thumbnail} 480w, ${visualSources?.detail} 960w`} sizes="(max-width: 430px) 100vw, 520px" alt={topic.title} className="h-full w-full object-contain p-1.5" loading="lazy" decoding="async" />
          {showPreviewHint && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-black text-white backdrop-blur-sm">
              <Maximize2 className="h-3 w-3" />
              {isEn ? 'View Large' : '查看大图'}
            </span>
          )}
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-slate-50 p-2 text-emerald-800/80 border border-emerald-100/70">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-800 shadow-2xs">
            <Icon className="h-4 w-4" />
          </span>
          <span className="text-[10px] font-bold text-emerald-900 tracking-wide text-center leading-none">
            {categoryLabel}
          </span>
        </div>
      )}
    </div>
  );
}

function CareShareCardPreview({ topic }: { topic: CareTopic }) {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const careCard = buildCareCard(topic);
  return (
    <div
      data-care-share-card
      className="mx-auto w-full max-w-[420px] rounded-[28px] bg-[#FFFDF8] p-6 text-left shadow-[0_18px_46px_rgba(39,54,45,0.12)] ring-1 ring-[#F1E9D8]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="text-[13px] font-black text-emerald-800">{isEn ? 'AquaGuide Care Card' : 'AquaGuide 养护卡'}</div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-black text-emerald-700">{careCard.subtitle}</span>
      </div>
      <div className="mt-2 h-1 w-16 rounded-full bg-emerald-100" />

      <h2 className="mt-5 text-[24px] font-black leading-tight text-ink">{careCard.title}</h2>
      <p className="mt-2 text-[12px] font-medium leading-relaxed text-ink/56">{isEn ? 'A concise treatment card for the current situation.' : '一张给当前情况使用的简洁处理卡。'}</p>

      <section className="mt-5 rounded-[20px] bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
        <div className="text-[12px] font-black text-emerald-800">{t('aquarium.keyConclusion')}</div>
        <p className="mt-1 text-[13px] font-black leading-relaxed text-ink">{careCard.coreSummary}</p>
      </section>

      {careCard.doActions.length > 0 && (
        <CareCardSection title={isEn ? "Do First" : "先做"} tone="green">
          {careCard.doActions.map((item, index) => (
            <CareCardChecklistItem key={item.title} index={index + 1} title={item.title} />
          ))}
        </CareCardSection>
      )}

      {careCard.avoidActions.length > 0 && (
        <CareCardSection title={isEn ? "Avoid for Now" : "暂时避免"} tone="orange">
          {careCard.avoidActions.map((item, index) => (
            <CareCardChecklistItem key={item.title} index={index + 1} title={item.title} description={item.reason} />
          ))}
        </CareCardSection>
      )}

      {careCard.warningSigns.length > 0 && (
        <section className="mt-4 rounded-[20px] bg-amber-50 px-4 py-3 ring-1 ring-amber-100">
          <div className="text-[12px] font-black text-amber-800">{isEn ? 'Warning Signs' : '异常提醒'}</div>
          <div className="mt-2 grid gap-2">
            {careCard.warningSigns.map(item => (
              <div key={item.sign} className="text-[11px] font-medium leading-relaxed text-ink/68">
                <span className="font-black text-amber-800">{item.sign}：</span>{item.action}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-4">
        <div className="text-[12px] font-black text-ink/62">{isEn ? 'Applicable Scenarios' : '适用场景'}</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {careCard.suitableFor.map(tag => (
            <span key={tag} className="rounded-full bg-[#F4EFE3] px-2.5 py-1 text-[10px] font-black leading-relaxed text-ink/58">{tag}</span>
          ))}
        </div>
      </section>

      <div className="mt-6 flex items-center justify-between border-t border-[#F0E8D7] pt-3">
        <span className="text-[12px] font-black text-emerald-800">{careCard.source}</span>
        <span className="text-[10px] font-bold text-ink/35">aquaguide.local</span>
      </div>
    </div>
  );
}

function CareCardSection({ title, tone, children }: { title: string; tone: 'green' | 'orange'; children: ReactNode }) {
  return (
    <section className="mt-4">
      <div className={`text-[13px] font-black ${tone === 'green' ? 'text-emerald-800' : 'text-orange-800'}`}>{title}</div>
      <div className="mt-2 grid gap-2">
        <div className={`grid gap-2 rounded-[20px] px-3 py-3 ring-1 ${tone === 'green' ? 'bg-emerald-50/50 ring-emerald-100' : 'bg-orange-50/55 ring-orange-100'}`}>
          <div className="contents">{children}</div>
        </div>
      </div>
    </section>
  );
}

function CareCardChecklistItem({
  index,
  title,
  description,
}: {
  index: number;
  title: string;
  description?: string;
}) {
  return (
    <div className="grid grid-cols-[24px_1fr] gap-2 rounded-[15px] bg-white px-3 py-2.5">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-black text-white">{index}</span>
      <span className="min-w-0">
        <span className="block text-[12px] font-black leading-relaxed text-ink">{title}</span>
        {description && <span className="mt-0.5 block text-[11px] font-medium leading-relaxed text-ink/58">{description}</span>}
      </span>
    </div>
  );
}

function CareArticleCard({
  topic,
  onClick,
}: {
  topic: CareTopic;
  favorite: boolean;
  onClick: () => void;
  onToggleFavorite: (source: HTMLElement) => void;
}) {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const household = getHouseholdCareGuide(topic.id);
  const excerpt = (household ? (isEn ? household.cardExcerptEn : household.cardExcerpt) : topic.summary).trim();
  return (
    <article className="group h-full">
      <button
        id={`care-article-${topic.id}`}
        type="button"
        onClick={onClick}
        className="flex h-full w-full flex-col text-left cursor-pointer focus:outline-none"
      >
        <div className="relative w-full aspect-[896/1200] overflow-hidden rounded-[14px] bg-white shadow-[0_8px_24px_rgba(30,43,47,0.06)] transition-transform duration-200 group-hover:-translate-y-1">
          <CareImage topic={topic} className="h-full w-full" />
        </div>
        <h3 className="care-guide-card-title mt-3 line-clamp-2 text-[14px] font-bold leading-snug text-[#1E2B2F]">
          {getDisplayTitle(topic)}
        </h3>
        <p className="mt-1 line-clamp-1 text-[12px] text-[#7A868B]">
          {excerpt}
        </p>
        <span className="care-guide-card-excerpt sr-only">{excerpt}</span>
      </button>
    </article>
  );
}

function StepDiagnosisPanel({
  topic,
  onScheduleFollowUp,
  followUpFeedback,
}: {
  topic: CareTopic;
  onScheduleFollowUp: () => void;
  followUpFeedback?: string;
}) {
  const { t } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const { showToast } = useToast();
  const appState = useMemo(() => loadAppStateFromStorage(), []);
  const aquariums = appState.aquariums;
  const defaultAquariumId = appState.currentAquariumId || aquariums[0]?.id || '';
  const [diagnosisState, setDiagnosisState] = useState<StepDiagnosisState>(() => ({
    issueType: inferStepDiagnosisIssue(topic),
    currentStep: 1,
    questionIndex: 0,
    answers: {},
    targetAquariumId: defaultAquariumId,
    target: { scope: 'whole_tank', speciesIds: [] },
    result: null,
    followUpStarted: false,
    completedActionIndex: 0,
    followUpOutcome: null,
    followUpDecision: null,
  }));
  const [isResultDetailOpen, setIsResultDetailOpen] = useState(false);
  const diagnosisRecordPromiseRef = useRef<Promise<DiagnosisRecord | null> | null>(null);

  useEffect(() => {
    setDiagnosisState({
      issueType: inferStepDiagnosisIssue(topic),
      currentStep: 1,
      questionIndex: 0,
      answers: {},
      targetAquariumId: defaultAquariumId,
      target: { scope: 'whole_tank', speciesIds: [] },
      result: null,
      followUpStarted: false,
      completedActionIndex: 0,
      followUpOutcome: null,
      followUpDecision: null,
    });
    setIsResultDetailOpen(false);
    diagnosisRecordPromiseRef.current = null;
  }, [defaultAquariumId, topic.id]);

  const targetAquarium = aquariums.find(item => item.id === diagnosisState.targetAquariumId) || aquariums[0] || null;
  const currentLivestock = useMemo(() => getCurrentLivestock(targetAquarium), [targetAquarium]);
  const scopeLivestock = useMemo(() => {
    const grouped = new Map<string, { fish: FishType; quantity: number }>();
    currentLivestock.forEach(item => {
      const existing = grouped.get(item.fish.id);
      const quantity = item.aqFish.quantity || 1;
      grouped.set(item.fish.id, existing
        ? { ...existing, quantity: existing.quantity + quantity }
        : { fish: item.fish, quantity });
    });
    return Array.from(grouped.values());
  }, [currentLivestock]);
  const requiresSpeciesScope = !['cloudy', 'plantProblem'].includes(diagnosisState.issueType);
  const scopedLivestock = useMemo(() => {
    if (!requiresSpeciesScope || diagnosisState.target.scope === 'whole_tank') return currentLivestock;
    const selectedIds = new Set(diagnosisState.target.speciesIds);
    return currentLivestock.filter(item => selectedIds.has(item.fish.id));
  }, [currentLivestock, diagnosisState.target.scope, diagnosisState.target.speciesIds, requiresSpeciesScope]);
  const diagnosisQuestions = useMemo(() => getStepDiagnosisQuestions(diagnosisState.issueType, isEn), [diagnosisState.issueType, isEn]);
  const answeredCount = diagnosisQuestions.filter(question => diagnosisState.answers[question.id]).length;
  const isResultStep = diagnosisState.currentStep === 2 && Boolean(diagnosisState.result);
  const isTargetReady = !requiresSpeciesScope
    || diagnosisState.target.scope === 'whole_tank'
    || diagnosisState.target.speciesIds.length > 0;
  const isReady = diagnosisQuestions.length > 0 && answeredCount === diagnosisQuestions.length && isTargetReady;
  
  const issuesList = isEn ? stepDiagnosisIssuesEn : stepDiagnosisIssues;
  const issueMeta = issuesList.find(item => item.id === diagnosisState.issueType) || issuesList[0];
  
  const resultScopeLabel = diagnosisState.target.scope === 'single_species'
    ? (scopedLivestock[0]?.fish.name || (isEn ? 'Selected species' : '所选生物'))
    : diagnosisState.target.scope === 'multiple_species'
      ? (isEn ? `${scopedLivestock.length} selected species` : `所选 ${scopedLivestock.length} 种生物`)
      : (targetAquarium?.name || (isEn ? 'Current aquarium' : '当前鱼缸'));
  const resultTone = diagnosisState.result?.riskLevel === 'high'
    ? {
      badge: 'bg-red-50 text-red-700',
      panel: 'border-red-100 bg-red-50/70',
      icon: 'bg-red-600 text-white',
    }
    : diagnosisState.result?.riskLevel === 'medium'
      ? {
        badge: 'bg-amber-50 text-amber-700',
        panel: 'border-amber-100 bg-amber-50/70',
        icon: 'bg-amber-500 text-white',
      }
      : diagnosisState.result?.riskLevel === 'unknown'
        ? {
          badge: 'bg-sky-50 text-sky-700',
          panel: 'border-sky-100 bg-sky-50/70',
          icon: 'bg-sky-600 text-white',
        }
        : {
          badge: 'bg-emerald-50 text-emerald-700',
          panel: 'border-emerald-100 bg-emerald-50/70',
          icon: 'bg-emerald-700 text-white',
        };

  const updateAnswer = (key: keyof StepDiagnosisAnswers, value: StepDiagnosisAnswerValue) => {
    setIsResultDetailOpen(false);
    setDiagnosisState(prev => ({
      ...prev,
      answers: { ...prev.answers, [key]: value },
      result: null,
    }));
  };

  const showResult = () => {
    if (!isReady) return;
    const result = buildStepDiagnosisResult({
      aquarium: targetAquarium,
      livestock: scopedLivestock,
      answers: diagnosisState.answers,
      issueType: diagnosisState.issueType,
    });
    setIsResultDetailOpen(false);
    setDiagnosisState(prev => ({
      ...prev,
      currentStep: 2,
      result,
      followUpStarted: false,
      completedActionIndex: 0,
      followUpOutcome: null,
      followUpDecision: null,
    }));

    diagnosisRecordPromiseRef.current = null;
    if (targetAquarium) {
      const randomId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const diagnosisId = `care-quick:${randomId}`;
      const answers = Object.fromEntries(
        Object.entries(diagnosisState.answers)
          .filter(([, value]) => Boolean(value))
          .map(([key, value]) => [key, String(value)]),
      );
      const record: DiagnosisRecord = {
        diagnosisId,
        id: diagnosisId,
        createdAt: new Date().toISOString(),
        aquariumId: targetAquarium.id,
        source: { type: 'care_article', title: topic.title },
        problemType: `care_quick:${diagnosisState.issueType}`,
        answers,
        resultSummary: result.conclusion,
        riskLevel: result.riskLabel,
        riskCode: result.riskLevel,
        conclusion: result.conclusion,
        suggestedActions: result.todayActions,
        avoidActions: result.avoidActions,
        observeItems: result.observeItems,
        missingInfo: [],
        followUpNotes: [],
      };
      diagnosisRecordPromiseRef.current = getCurrentAquaGuideRepository()
        .then(repository => repository.saveDiagnosis(record))
        .catch(() => {
          showToast(
            isEn ? 'The check result is available, but its history could not be saved.' : '判断结果可以继续使用，但这次记录暂时没有保存到履历。',
            'error',
          );
          return null;
        });
    }
  };

  const resetDiagnosis = () => {
    setIsResultDetailOpen(false);
    diagnosisRecordPromiseRef.current = null;
    setDiagnosisState(prev => ({
      ...prev,
      currentStep: 1,
      questionIndex: 0,
      answers: {},
      result: null,
      followUpStarted: false,
      completedActionIndex: 0,
      followUpOutcome: null,
      followUpDecision: null,
    }));
  };

  const startDiagnosisFollowUp = () => {
    if (!diagnosisState.result || diagnosisState.result.riskLevel === 'unknown') return;
    setDiagnosisState(prev => ({
      ...prev,
      followUpStarted: true,
      completedActionIndex: 0,
      followUpOutcome: null,
      followUpDecision: null,
    }));
  };

  const submitDiagnosisFollowUp = (outcome: DiagnosisFollowUpOutcome) => {
    if (!diagnosisState.result) return;
    const decision = buildDiagnosisFollowUpDecision({
      riskLevel: diagnosisState.result.riskLevel,
      actions: diagnosisState.result.todayActions,
      observeItems: diagnosisState.result.observeItems,
      outcome,
      completedActionIndex: diagnosisState.completedActionIndex,
      locale: isEn ? 'en' : 'zh-CN',
    });
    setDiagnosisState(prev => ({ ...prev, followUpStarted: true, followUpOutcome: outcome, followUpDecision: decision }));

    const persistence = diagnosisRecordPromiseRef.current;
    if (persistence) {
      const outcomeLabel = outcome === 'improved'
        ? (isEn ? 'Improved' : '好转')
        : outcome === 'worse'
          ? (isEn ? 'Worse' : '更差')
          : (isEn ? 'No change' : '没变化');
      diagnosisRecordPromiseRef.current = persistence.then(async record => {
        if (!record) return null;
        const followUpNote = isEn
          ? `Recheck: ${outcomeLabel}; decision: ${decision.headline}; next: ${decision.nextAction}; stop condition: ${decision.stopCondition}`
          : `复查：${outcomeLabel}；判断：${decision.headline}；下一步：${decision.nextAction}；停止条件：${decision.stopCondition}`;
        try {
          const repository = await getCurrentAquaGuideRepository();
          return await repository.updateDiagnosis({
            ...record,
            followUpNotes: [...record.followUpNotes, followUpNote],
          });
        } catch {
          showToast(
            isEn ? 'The recheck result is shown, but the history could not be synced.' : '复查结论已生成，但这次复查暂时没有同步到履历。',
            'error',
          );
          return record;
        }
      });
    }
  };

  const continueDiagnosisFollowUp = () => {
    setDiagnosisState(prev => ({
      ...prev,
      completedActionIndex: prev.followUpDecision?.nextActionIndex ?? prev.completedActionIndex,
      followUpOutcome: null,
      followUpDecision: null,
    }));
  };

  return (
    <section className="mt-4 rounded-[22px] border border-emerald-100 bg-[#F8FCF8] p-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[16px] font-black text-ink">{isEn ? 'Quick check' : '快速检查'}</div>
          <div className="mt-0.5 text-[11px] font-bold text-ink/45">
            {isResultStep ? (isEn ? 'Recommendations are ready' : '处理建议已生成') : (isEn ? `Answered ${answeredCount}/${diagnosisQuestions.length}` : `已回答 ${answeredCount}/${diagnosisQuestions.length}`)}
          </div>
        </div>
        {isResultStep && (
          <button
            type="button"
            onClick={resetDiagnosis}
            className="rounded-full bg-white px-3 py-1.5 text-[11px] font-black text-emerald-700 shadow-sm"
          >
            {isEn ? 'Check again' : '重新检查'}
          </button>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
        <div
          className="h-full rounded-full bg-emerald-700 transition-all"
          style={{ width: `${isResultStep ? 100 : diagnosisQuestions.length > 0 ? (answeredCount / diagnosisQuestions.length) * 100 : 0}%` }}
        />
      </div>

      {!isResultStep && (
        <div className="mt-3 grid gap-3">
          <div className="rounded-[18px] bg-white p-3 shadow-sm">
            <div className="text-[12px] font-black text-ink">{isEn ? 'What do you mainly observe?' : '你主要看到了什么？'}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {issuesList.map(issue => {
                const selected = diagnosisState.issueType === issue.id;
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => setDiagnosisState(prev => ({
                      ...prev,
                      issueType: issue.id,
                      questionIndex: 0,
                      answers: {},
                      target: { scope: 'whole_tank', speciesIds: [] },
                      result: null,
                    }))}
                    className={`rounded-full border px-3 py-2 text-[11px] font-black transition-colors ${
                      selected ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-border bg-bg text-ink/58'
                    }`}
                    title={issue.description}
                  >
                    {issue.label}
                  </button>
                );
              })}
            </div>
          </div>

          {aquariums.length > 1 && (
            <div className="rounded-[18px] bg-white p-3 shadow-sm">
              <div className="text-[12px] font-black text-ink">{isEn ? 'Which aquarium to check?' : '检查哪个鱼缸？'}</div>
              <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {aquariums.map(aquarium => (
                  <button
                    key={aquarium.id}
                    type="button"
                    onClick={() => setDiagnosisState(prev => ({
                      ...prev,
                      targetAquariumId: aquarium.id,
                      target: { scope: 'whole_tank', speciesIds: [] },
                      result: null,
                    }))}
                    className={`min-h-11 shrink-0 rounded-full px-3 py-2 text-[11px] font-black ${
                      diagnosisState.targetAquariumId === aquarium.id ? 'bg-emerald-700 text-white' : 'bg-bg text-ink/55'
                    }`}
                  >
                    {aquarium.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {requiresSpeciesScope && scopeLivestock.length > 0 && (
            <div className="rounded-[18px] bg-white p-3 shadow-sm">
              <div className="text-[12px] font-black text-ink">{isEn ? 'Who shows this symptom?' : '哪些生物出现了这个情况？'}</div>
              <div className="mt-2 grid grid-cols-3 gap-2 max-[420px]:grid-cols-1">
                {([
                  ['whole_tank', isEn ? 'Whole tank' : '全缸都这样'],
                  ['single_species', isEn ? 'One species' : '某一种生物'],
                  ['multiple_species', isEn ? 'Several species' : '多种生物'],
                ] as Array<[AssessmentScope, string]>).map(([scope, label]) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setDiagnosisState(prev => ({
                      ...prev,
                      target: { scope, speciesIds: [] },
                      result: null,
                    }))}
                    aria-pressed={diagnosisState.target.scope === scope}
                    className={`min-h-11 rounded-[14px] border px-3 py-2 text-[11px] font-black transition-colors ${
                      diagnosisState.target.scope === scope
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-border bg-bg text-ink/58'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {diagnosisState.target.scope !== 'whole_tank' && (
                <div className="mt-3 grid grid-cols-2 gap-2 max-[360px]:grid-cols-1">
                  {scopeLivestock.map(item => {
                    const selected = diagnosisState.target.speciesIds.includes(item.fish.id);
                    return (
                      <button
                        key={item.fish.id}
                        type="button"
                        onClick={() => setDiagnosisState(prev => {
                          const isSelected = prev.target.speciesIds.includes(item.fish.id);
                          const speciesIds = prev.target.scope === 'single_species'
                            ? [item.fish.id]
                            : isSelected
                              ? prev.target.speciesIds.filter(id => id !== item.fish.id)
                              : [...prev.target.speciesIds, item.fish.id];
                          return { ...prev, target: { ...prev.target, speciesIds }, result: null };
                        })}
                        aria-pressed={selected}
                        className={`grid min-h-14 grid-cols-[44px_minmax(0,1fr)] items-center gap-2 rounded-[14px] border p-2 text-left transition-colors ${
                          selected ? 'border-emerald-700 bg-emerald-50' : 'border-border bg-bg'
                        }`}
                      >
                        <img
                          src={getSpeciesDisplayImage(item.fish)}
                          alt=""
                          className="h-11 w-11 rounded-[12px] bg-white object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block break-words text-[12px] font-black text-ink">{item.fish.name}</span>
                          <span className="mt-0.5 block text-[10px] font-bold text-ink/45">{isEn ? `${item.quantity} in tank` : `缸内 ${item.quantity} 只`}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="grid gap-2">
            {diagnosisQuestions.map((question, index) => (
              <div key={question.id} className="rounded-[18px] bg-white p-3 shadow-sm">
                <div className="flex items-start gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-black text-emerald-700">
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-[11px] font-black text-emerald-700">{issueMeta.label}</div>
                    <div className="mt-0.5 text-[14px] font-black leading-relaxed text-ink">{question.question}</div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {question.options.map(option => {
                    const selected = diagnosisState.answers[question.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateAnswer(question.id, option.value)}
                        className={`rounded-full border px-3 py-2 text-[11px] font-black transition-colors ${
                          selected ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-border bg-bg text-ink/55'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            onClick={showResult}
            disabled={!isReady}
            className="h-11 w-full rounded-full bg-emerald-700 text-sm font-black text-white hover:bg-emerald-800 disabled:bg-ink/15 disabled:text-ink/35"
          >
            {isReady
              ? (isEn ? 'View recommendations' : '查看处理建议')
              : !isTargetReady
                ? (isEn ? 'Select who shows the symptom' : '请先选择检查对象')
                : (isEn ? `${diagnosisQuestions.length - answeredCount} left` : `还差 ${diagnosisQuestions.length - answeredCount} 项`)}
          </Button>
        </div>
      )}

      {isResultStep && diagnosisState.result && (
        <section data-care-assessment-result className="mt-3 overflow-hidden rounded-[22px] border border-border bg-white shadow-sm">
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-black text-emerald-800">{isEn ? 'Check complete' : '检查完成'}</div>
                <h3 className="mt-0.5 text-[19px] font-black leading-tight text-ink">{diagnosisState.result.riskLabel}</h3>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1.5 text-[10px] font-black ${resultTone.badge}`}>
                {issueMeta.label}
              </span>
            </div>

            <div className="mt-3 flex min-w-0 items-center gap-3 rounded-[16px] bg-bg px-3 py-2.5">
              <div className="flex shrink-0 -space-x-2">
                {scopedLivestock.slice(0, 3).map(item => (
                  <span key={item.fish.id} className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-sm">
                    <img src={getSpeciesDisplayImage(item.fish)} alt={item.fish.name} className="h-9 w-9 object-contain" />
                  </span>
                ))}
                {scopedLivestock.length === 0 && (
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full ${resultTone.icon}`}>
                    <Waves className="h-5 w-5" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="break-words text-[12px] font-black text-ink">{resultScopeLabel}</div>
                <p className="mt-0.5 text-[11px] font-semibold leading-5 text-ink/58">{diagnosisState.result.conclusion}</p>
              </div>
            </div>

            <section className={`mt-3 rounded-[18px] border p-3 ${resultTone.panel}`} data-care-assessment-next>
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full ${resultTone.icon}`}>
                  {diagnosisState.result.riskLevel === 'unknown'
                    ? <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    : diagnosisState.result.riskLevel === 'low'
                      ? <Check className="h-4 w-4" aria-hidden="true" />
                      : <AlertTriangle className="h-4 w-4" aria-hidden="true" />}
                </span>
                <h4 className="text-[13px] font-black text-ink">
                  {diagnosisState.result.riskLevel === 'unknown'
                    ? (isEn ? 'Confirm these details first' : '先确认这些信息')
                    : (isEn ? 'Do these steps now' : '现在按顺序做')}
                </h4>
              </div>
              <ol className="mt-3 grid gap-2">
                {diagnosisState.result.todayActions.slice(0, 3).map((action, index) => (
                  <li key={action} className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 rounded-[13px] bg-white/85 px-2.5 py-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-black text-emerald-800 shadow-sm">{index + 1}</span>
                    <span className="min-w-0 text-[12px] font-black leading-5 text-ink">
                      <span data-care-action-text>{action}</span>
                      <ActionEvidenceInline evidence={getCareActionEvidenceForText(topic, 'immediate', action, index)} isEn={isEn} />
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {diagnosisState.result.avoidActions[0] && (
              <section className="mt-3 rounded-[16px] bg-amber-50 px-3 py-2.5">
                <div className="text-[10px] font-black text-amber-800">{isEn ? 'Avoid for now' : '暂时不要'}</div>
                <p className="mt-1 text-[11px] font-bold leading-5 text-amber-950/72">{diagnosisState.result.avoidActions[0]}</p>
                <ActionEvidenceInline evidence={getCareActionEvidenceForText(topic, 'avoid', diagnosisState.result.avoidActions[0])} isEn={isEn} />
              </section>
            )}

            <section className="mt-3 rounded-[16px] bg-sky-50 px-3 py-2.5">
              <div className="text-[10px] font-black text-sky-800">{isEn ? 'Check again after handling' : '处理后复查'}</div>
              <p className="mt-1 text-[11px] font-bold leading-5 text-sky-950/68">
                {diagnosisState.result.observeItems[0] || (isEn ? 'Keep conditions stable and check whether the same symptom improves.' : '保持环境稳定，复查同一异常是否缓解。')}
              </p>
              <ActionEvidenceInline
                evidence={getCareActionEvidenceForText(
                  topic,
                  'recheck',
                  diagnosisState.result.observeItems[0] || (isEn ? 'Keep conditions stable and check whether the same symptom improves.' : '保持环境稳定，复查同一异常是否缓解。'),
                )}
                isEn={isEn}
              />
            </section>

            <button
              type="button"
              data-disclosure-purpose="secondary_evidence"
              aria-expanded={isResultDetailOpen}
              onClick={() => setIsResultDetailOpen(value => !value)}
              className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 rounded-[14px] border border-border px-3 text-left text-[11px] font-black text-ink/62"
            >
              <span>{isEn ? 'Why this result?' : '为什么是这个结果？'}</span>
              <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isResultDetailOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {isResultDetailOpen && (
              <div className="mt-2 grid gap-2 rounded-[14px] bg-bg p-3">
                {diagnosisState.result.causes.length > 0 && (
                  <div>
                    <div className="text-[10px] font-black text-ink/55">{isEn ? 'Possible reasons' : '可能原因'}</div>
                    <ul className="mt-1 grid gap-1">
                      {diagnosisState.result.causes.slice(0, 3).map(item => <li key={item} className="text-[11px] font-semibold leading-5 text-ink/68">· {item}</li>)}
                    </ul>
                  </div>
                )}
                <div>
                  <div className="text-[10px] font-black text-ink/55">{isEn ? 'Based on' : '判断依据'}</div>
                  <ul className="mt-1 grid gap-1">
                    {diagnosisState.result.evidence.slice(0, 4).map(item => <li key={item} className="text-[11px] font-semibold leading-5 text-ink/68">· {item}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {diagnosisState.result.riskLevel === 'unknown' ? (
              <Button type="button" onClick={resetDiagnosis} className="mt-3 h-11 w-full rounded-full bg-emerald-700 text-sm font-black text-white hover:bg-emerald-800">
                {isEn ? 'Complete Key Checks' : '补充关键检查'}
              </Button>
            ) : (
              <section className="mt-3" data-care-diagnosis-follow-up>
                {!diagnosisState.followUpStarted ? (
                  <Button type="button" onClick={startDiagnosisFollowUp} className="h-11 w-full rounded-full bg-emerald-700 text-sm font-black text-white hover:bg-emerald-800">
                    {isEn ? 'I did step 1 — recheck now' : '已完成第 1 步，开始复查'}
                  </Button>
                ) : !diagnosisState.followUpDecision ? (
                  <div className="rounded-[18px] border border-sky-100 bg-sky-50/70 p-3" data-care-diagnosis-recheck>
                    <div className="text-[12px] font-black text-sky-950">{isEn ? 'How is it after this step?' : '做完这一步后，现在怎么样？'}</div>
                    <p className="mt-1 text-[11px] font-semibold leading-5 text-sky-950/65">
                      {isEn ? 'Completed: ' : '已执行：'}
                      {diagnosisState.result.todayActions[diagnosisState.completedActionIndex] || diagnosisState.result.todayActions[0]}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {([
                        ['improved', isEn ? 'Improved' : '好转'],
                        ['unchanged', isEn ? 'No change' : '没变化'],
                        ['worse', isEn ? 'Worse' : '更差'],
                      ] as Array<[DiagnosisFollowUpOutcome, string]>).map(([outcome, label]) => (
                        <button
                          key={outcome}
                          type="button"
                          data-follow-up-outcome={outcome}
                          onClick={() => submitDiagnosisFollowUp(outcome)}
                          className="min-h-10 rounded-full border border-sky-200 bg-white px-2 text-[11px] font-black text-sky-900"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={`rounded-[18px] border p-3 ${diagnosisState.followUpDecision.status === 'escalate' ? 'border-red-100 bg-red-50/70' : diagnosisState.followUpDecision.status === 'stop' ? 'border-emerald-100 bg-emerald-50/80' : 'border-amber-100 bg-amber-50/70'}`} data-follow-up-status={diagnosisState.followUpDecision.status}>
                    <div className="text-[13px] font-black text-ink">{diagnosisState.followUpDecision.headline}</div>
                    <div className="mt-2 rounded-[13px] bg-white/90 px-3 py-2.5">
                      <div className="text-[10px] font-black text-ink/50">{diagnosisState.followUpDecision.status === 'stop' ? (isEn ? 'What to do now' : '现在怎么做') : (isEn ? 'Next action' : '下一步')}</div>
                      <p className="mt-1 text-[12px] font-black leading-5 text-ink">{diagnosisState.followUpDecision.nextAction}</p>
                    </div>
                    <div className="mt-2 text-[11px] font-bold leading-5 text-ink/65">
                      <span className="font-black text-ink/75">{isEn ? 'Recheck: ' : '复查：'}</span>{diagnosisState.followUpDecision.recheckItem}
                    </div>
                    <div className="mt-1 text-[11px] font-bold leading-5 text-ink/65" data-care-diagnosis-stop-condition>
                      <span className="font-black text-ink/75">{isEn ? 'Stop condition: ' : '停止条件：'}</span>{diagnosisState.followUpDecision.stopCondition}
                    </div>
                    {diagnosisState.followUpDecision.status === 'continue' && (
                      <Button type="button" onClick={continueDiagnosisFollowUp} className="mt-3 h-10 w-full rounded-full bg-emerald-700 text-[12px] font-black text-white hover:bg-emerald-800">
                        {isEn ? 'Do this step, then recheck' : '完成这一步后再次复查'}
                      </Button>
                    )}
                    {diagnosisState.followUpDecision.status === 'escalate' && (
                      <Button type="button" onClick={resetDiagnosis} className="mt-3 h-10 w-full rounded-full bg-red-600 text-[12px] font-black text-white hover:bg-red-700">
                        {isEn ? 'Recheck the basics' : '重新检查基础条件'}
                      </Button>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onScheduleFollowUp}
                  className="mt-2 min-h-10 w-full rounded-full border border-emerald-200 bg-white px-3 text-[11px] font-black text-emerald-800"
                >
                  {isEn ? 'Set follow-up time' : '设置复查时间'}

                </button>
              </section>
            )}
            {followUpFeedback && (
              <div role="status" className="mt-2 rounded-[15px] bg-emerald-50 px-3 py-2.5 text-center text-[11px] font-black text-emerald-800">
                {followUpFeedback}
              </div>
            )}
          </div>
        </section>
      )}
    </section>
  );
}

const translateTopicTag = (tag: string, isEn = false) => {
  if (!isEn) return tag;
  const map: Record<string, string> = {
    '新鱼入缸': 'New Stock',
    '水质异常': 'Water Quality',
    '鱼只异常': 'Fish Abnormalities',
    '鱼苗养护': 'Fry Care',
    '设备维护': 'Equipment',
    '混养冲突': 'Compatibility',
    '草缸配置': 'Planted Tank',
    '日常养护': 'Routine Care',
    '繁殖护理': 'Breeding Care',
  };
  return map[tag] || tag;
};

function ActionEvidenceInline({ evidence, isEn, presentation = 'default' }: { evidence?: CareActionEvidence; isEn: boolean; presentation?: 'default' | 'detail' }) {
  if (!evidence || evidence.citations.length === 0) return null;
  // Guide details disclose pending source status once, in their evidence drawer.
  // Only genuine execution-blocking steps retain an inline warning.
  if (presentation === 'detail') {
    return evidence.executionStatus === 'review_required'
      ? <p className="mt-2 text-xs font-semibold text-amber-800" data-care-execution-review-warning>
          {isEn ? 'This treatment has not been verified. Do not execute it yet.' : '此操作仍未核验，请勿直接执行。'}
        </p>
      : null;
  }
  const reviewLabel = evidence.reviewStatus === 'reviewed'
    ? (isEn ? 'Reviewed' : '已核验')
    : evidence.executionStatus === 'review_required'
      ? (isEn ? 'Review required before use' : '待核验 · 暂不直接执行')
      : (isEn ? 'Sources pending line-by-line review' : '来源待逐条核验');
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5" data-care-action-evidence={evidence.id} data-care-action-review-status={evidence.reviewStatus} data-care-action-execution-status={evidence.executionStatus}>
      <span className={`rounded-full px-2 py-1 text-[9px] font-black ${
        evidence.reviewStatus === 'reviewed'
          ? 'bg-emerald-50 text-emerald-800'
          : evidence.executionStatus === 'review_required'
            ? 'bg-amber-50 text-amber-800'
            : 'bg-slate-100 text-slate-600'
      }`}>
        {reviewLabel}
      </span>
      <span className="sr-only">{isEn ? 'Sources' : '来源'}</span>
      {evidence.citations.slice(0, 2).map(reference => (
        <a
          key={reference.id}
          href={reference.url}
          target="_blank"
          rel="noreferrer"
          title={`${reference.publisher} · ${reference.title}`}
          aria-label={isEn ? `Open source: ${reference.publisher}` : `打开来源：${reference.publisher}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-100 bg-white text-emerald-700 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          data-action-kind="external"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  );
}

export function CareArticleDetail({
  topic,
  scrollRef,
  checkedActions,
  favorite,
  onToggleAction,
  onToggleFavorite,
  onOpenShare,
  onOpenCareCard,
  onPreview,
  onSelectRelated,
  onOpenCollection,
  onRestoreActions,
  activeAquarium,
  standalone = false,
  onCloseModal,
}: {
  topic: CareTopic;
  scrollRef: RefObject<HTMLDivElement | null>;
  checkedActions: string[];
  favorite: boolean;
  onToggleAction: (value: string) => void;
  onToggleFavorite: (source: HTMLElement) => void;
  onOpenShare: () => void;
  onOpenCareCard?: () => void;
  onPreview: () => void;
  onSelectRelated: (topic: CareTopic) => void;
  onOpenCollection?: () => void;
  onRestoreActions?: (values: string[]) => void;
  activeAquarium: Aquarium | null;
  standalone?: boolean;
  onCloseModal?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const navigate = useNavigate();
  const meta = getCareGuideMeta(topic);
  // Read-only Care guide: no second interactive wizard after navigating here.
  const showInteractiveCareGuideModules = false;
  const careGuide = buildCareGuide(topic);
  // Localized display copies must never decide whether a medication, dose or
  // threshold is executable. Bind source/evidence gates to the same canonical
  // authored Care action IDs and step order in every language.
  const evidenceTopic = getCanonicalRuntimeCareTopic(topic) || topic;
  const careReferences = getCareReferences(evidenceTopic);
  const careActionEvidence = getCareActionEvidence(evidenceTopic);
  const immediateEvidence = careActionEvidence.filter(item => item.kind === 'immediate');
  const avoidEvidence = careActionEvidence.filter(item => item.kind === 'avoid');
  const followUpEvidence = careActionEvidence.find(item => item.kind === 'next')
    || careActionEvidence.find(item => item.kind === 'recheck');
  const visibleActions = careGuide.todayActions;
  const completedVisibleActions = checkedActions.filter(item => visibleActions.some(action => action.description === item)).length;
  const relatedTopics = getRelatedCareGuides(topic, careTopicsData, activeAquarium);
  const [ctaFeedback, setCtaFeedback] = useState('');
  const [isDetailExpanded, setIsDetailExpanded] = useState(false);
  const [isDiagnosisStarted, setIsDiagnosisStarted] = useState(false);
  const [isChecklistSaved, setIsChecklistSaved] = useState(false);
  const [isOperationCompleted, setIsOperationCompleted] = useState(false);
  const [activeGuideStep, setActiveGuideStep] = useState(0);
  const [completedGuideSteps, setCompletedGuideSteps] = useState<number[]>([]);
  const [activeKnowledgePoint, setActiveKnowledgePoint] = useState(0);
  const [reminderSheet, setReminderSheet] = useState<null | {
    title: string;
    options: string[];
    storageType: string;
    successMessage: string;
  }>(null);
  const [selectedReminderOption, setSelectedReminderOption] = useState('');
  const [isReminderSaving, setIsReminderSaving] = useState(false);
  const latestGuideSteps = getProcedureSteps(topic);
  const procedureSteps = meta.guideType === 'procedure' ? latestGuideSteps : [];
  const procedureReminders = meta.guideType === 'procedure' ? getProcedureReminders(topic) : [];
  const procedureDetails = meta.guideType === 'procedure' ? getProcedureDetails(topic) : careGuide.maintenanceTips;
  const actionInteractiveSteps: ProcedureStep[] = meta.guideType === 'procedure'
    ? procedureSteps
    : meta.guideType === 'careChecklist'
      ? (latestGuideSteps.length > 0 ? latestGuideSteps : visibleActions.map(action => ({ title: action.title, description: action.description })))
      : [];
  const finalObservationText = meta.guideType === 'procedure'
    ? getProcedureObservation(topic)
    : meta.guideType === 'careChecklist'
      ? cleanCareSentence(getCareFollowUpAction(topic, isEn))
      : '';
  const shouldAppendObservation = Boolean(finalObservationText)
    && !actionInteractiveSteps.some(step => cleanCareSentence(step.description) === cleanCareSentence(finalObservationText));
  const interactiveSteps: ProcedureStep[] = shouldAppendObservation
    ? [
        ...actionInteractiveSteps,
        {
          title: meta.guideType === 'procedure'
            ? (isEn ? 'Check the result' : '复查结果')
            : (isEn ? 'Observe the next stage' : '观察下一阶段'),
          description: finalObservationText,
        },
      ]
    : actionInteractiveSteps;
  const boundedActiveGuideStep = Math.min(activeGuideStep, Math.max(interactiveSteps.length - 1, 0));
  const activeInteractiveStep = interactiveSteps[boundedActiveGuideStep];
  const isObservationGuideStep = boundedActiveGuideStep >= actionInteractiveSteps.length;
  const activeStepEvidence = isObservationGuideStep ? followUpEvidence : immediateEvidence[boundedActiveGuideStep];
  const isActiveStepExecutionBlocked = activeStepEvidence?.executionStatus === 'review_required';
  const activeProcedureReminder = !isObservationGuideStep && meta.guideType === 'procedure'
    ? procedureReminders[boundedActiveGuideStep]
    : null;
  const activeChecklistAvoid = !isObservationGuideStep && meta.guideType === 'careChecklist'
    ? careGuide.avoidActions[boundedActiveGuideStep]
    : null;
  const activeAvoidTitle = activeProcedureReminder?.title || activeChecklistAvoid?.title || '';
  const activeAvoidReason = activeProcedureReminder?.reason || activeChecklistAvoid?.reason || '';
  const activeWarningSign = isObservationGuideStep ? careGuide.warningSigns[0] : null;
  const completedGuideStepSet = new Set(completedGuideSteps);
  const hasArticleCompletionControls = meta.guideType === 'procedure' || meta.guideType === 'careChecklist';
  // Keep using the current approved Care checklist storage contract, not a new progress store.
  const articleActionDescriptions = meta.guideType === 'careChecklist'
    ? visibleActions.map(action => action.description)
    : actionInteractiveSteps.map(step => step.description);
  const safeArticleCompletedCount = completedGuideSteps.filter(index =>
    index < articleActionDescriptions.length && immediateEvidence[index]?.executionStatus === 'executable'
  ).length;
  const isWaterChangeGuide = /换水/.test(`${getDisplayTitle(topic)} ${topic.title} ${topic.keywords.join(' ')}`);
  const isFilterGuide = /过滤|滤材|清洗/.test(`${getDisplayTitle(topic)} ${topic.title} ${topic.keywords.join(' ')}`);
  const isFryGuide = /鱼苗|开口|卵黄囊/.test(`${getDisplayTitle(topic)} ${topic.title} ${topic.keywords.join(' ')}`);

  useEffect(() => {
    setIsDiagnosisStarted(false);
    setIsDetailExpanded(false);
    setCtaFeedback('');
    setIsOperationCompleted(getCompletedCareOperations().some(item => item.id === topic.id));
    setActiveGuideStep(0);
    setCompletedGuideSteps([]);
    setActiveKnowledgePoint(0);
    const savedChecklist = getSavedCareChecklists().find(item => item.id === topic.id);
    const restoredProgress = getCareChecklistResumeProgress({
      actionDescriptions: articleActionDescriptions,
      savedActions: savedChecklist?.actions || [],
      hasObservationStep: shouldAppendObservation,
    });
    // Previously saved data is not an authority to complete a treatment step.
    const safeIndexes = restoredProgress.completedActionIndexes.filter(index =>
      immediateEvidence[index]?.executionStatus === 'executable'
    );
    setIsChecklistSaved(safeIndexes.length > 0);
    if (hasArticleCompletionControls) {
      setCompletedGuideSteps(safeIndexes);
      setActiveGuideStep(safeIndexes.length === articleActionDescriptions.length
        ? Math.min(articleActionDescriptions.length, Math.max(interactiveSteps.length - 1, 0))
        : articleActionDescriptions.findIndex((_, index) => !safeIndexes.includes(index)));
    }
    if (meta.guideType === 'careChecklist') {
      onRestoreActions?.(safeIndexes.map(index => articleActionDescriptions[index]));
    }
  }, [onRestoreActions, topic.id]);
  const primaryCtaLabel = meta.guideType === 'procedure'
    ? isNewFishAcclimationTopic(topic)
      ? isOperationCompleted ? (isEn ? 'Completed Acclimation' : '已完成过水') : (isEn ? 'Mark Acclimation Done' : '标记已完成过水')
      : isWaterChangeGuide
        ? (isEn ? 'Record Water Change in Tank' : '去记录本次换水')
        : isOperationCompleted ? (isEn ? 'Marked Completed' : '已标记完成') : isFilterGuide ? (isEn ? 'Mark Cleaning Done' : '标记已完成清洗') : (isEn ? 'Mark Operation Done' : '标记已完成操作')
    : meta.guideType === 'careChecklist'
      ? isChecklistSaved
        ? (isEn ? `${completedVisibleActions} Items Saved` : `已保存 ${completedVisibleActions} 项`)
        : completedVisibleActions > 0
          ? (isEn ? `Save ${completedVisibleActions} Completed` : `保存已完成的 ${completedVisibleActions} 项`)
          : (isEn ? 'Check Completed Items First' : '先勾选已完成项目')
      : meta.guideType === 'diagnosis'
        ? (isEn ? 'Start Quick Check' : '开始快速检查')
        : meta.guideType === 'knowledge'
          ? favorite
            ? onOpenCollection
              ? (isEn ? 'View in Collection' : '去水族册查看')
              : (isEn ? 'Saved in Collection' : '已收藏在水族册')
            : (isEn ? 'Save Guide' : '收藏这篇指南')
          : (isEn ? 'Set Reminder' : '设置提醒');
  const isPrimaryDisabled = (meta.guideType === 'procedure' && isOperationCompleted && !isWaterChangeGuide)
    || (meta.guideType === 'careChecklist' && (isChecklistSaved || completedVisibleActions === 0))
    || (meta.guideType === 'knowledge' && favorite && !onOpenCollection);
  const secondaryLabel: string | null = meta.guideType === 'procedure'
    ? isNewFishAcclimationTopic(topic)
      ? (isEn ? 'Set 3-Day Observe Reminder' : '设置 3 天观察提醒')
      : isWaterChangeGuide
        ? (isEn ? 'Set Next Water Change' : '设置下次换水提醒')
        : null
    : meta.guideType === 'careChecklist'
      ? isFryGuide ? (isEn ? 'Set First Feed Reminder' : '设置开口喂食提醒') : (isEn ? 'Set Phase Care Reminder' : '设置阶段护理提醒')
      : null;

  const getScheduledFor = (label = '') => {
    const scheduled = new Date();
    const hourMatch = label.match(/(\d+)\s*(?:小时|hours?|h\b)/i);
    const dayMatch = label.match(/(\d+)\s*(?:天后|day)/i);
    if (hourMatch) scheduled.setHours(scheduled.getHours() + Number(hourMatch[1]));
    else if (/明天|tomorrow/i.test(label)) scheduled.setDate(scheduled.getDate() + 1);
    else scheduled.setDate(scheduled.getDate() + Number(dayMatch?.[1] || 1));
    return scheduled.toISOString();
  };

  const addReminder = async (label?: string, storageType: string = meta.guideType, successMessage?: string) => {
    if (isReminderSaving) return false;
    setIsReminderSaving(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const reminder = await repository.updateCareReminder({ action: 'upsert', record: {
        sourceTopicId: topic.id,
        title: getDisplayTitle(topic),
        type: storageType,
        scheduledFor: getScheduledFor(label),
        aquariumId: activeAquarium?.id,
        label,
      } });
      if (!reminder) throw new Error(isEn ? 'The care reminder was not saved.' : '养护提醒没有保存成功。');
      const scheduledLabel = new Intl.DateTimeFormat(isEn ? 'en' : 'zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(reminder.scheduledFor));
      setCtaFeedback(`${successMessage || (isEn ? 'Reminder scheduled' : '提醒已设置')} · ${scheduledLabel}`);
      return true;
    } catch (error) {
      setCtaFeedback(isEn ? 'Could not save the reminder. Try again.' : '提醒保存失败，请重试。');
      return false;
    } finally {
      setIsReminderSaving(false);
      window.setTimeout(() => setCtaFeedback(''), 5000);
    }
  };

  const openReminderSheet = (kind: 'newFish' | 'waterChange' | 'stage' | 'fry' | 'general') => {
    const config = {
      newFish: {
        title: isEn ? 'Set New Fish Observe Reminder' : '设置新鱼观察提醒',
        options: isEn 
          ? ['Check condition after 24h', 'Confirm stability after 3 days', 'End quarantine after 7 days']
          : ['24 小时后检查状态', '3 天后确认是否稳定', '7 天后结束隔离观察'],
        storageType: 'new_fish_observation',
        successMessage: isEn ? 'New fish reminder scheduled' : '新鱼观察提醒已设置',
      },
      waterChange: {
        title: isEn ? 'Set Next Water Change Reminder' : '设置下次换水提醒',
        options: isEn
          ? ['Remind to check water after 3 days', 'Remind small water change after 7 days', 'Remind routine water change after 14 days']
          : ['3 天后提醒复查水质', '7 天后提醒小换水', '14 天后提醒例行换水'],
        storageType: 'water_change',
        successMessage: isEn ? 'Water change reminder scheduled' : '下次换水提醒已设置',
      },
      stage: {
        title: isEn ? 'Set Phase Care Reminder' : '设置阶段护理提醒',
        options: isEn
          ? ['Remind to check state tomorrow', 'Remind to observe after 3 days', 'Remind next phase after 7 days']
          : ['明天提醒复查状态', '3 天后提醒观察变化', '7 天后提醒进入下一阶段'],
        storageType: 'stage_care',
        successMessage: isEn ? 'Phase care reminder scheduled' : '阶段护理提醒已设置',
      },
      fry: {
        title: isEn ? 'Set First Feed Reminder' : '设置开口喂食提醒',
        options: isEn
          ? ['Check yolk sac after 12h', 'Try small feeding after 24h', 'Check fry status after 3 days']
          : ['12 小时后观察卵黄囊', '24 小时后少量试喂', '3 天后复查鱼苗状态'],
        storageType: 'fry_feeding',
        successMessage: isEn ? 'First feed reminder scheduled' : '开口喂食提醒已设置',
      },
      general: {
        title: isEn ? 'Set Care Reminder' : '设置养护提醒',
        options: isEn
          ? ['Remind to review tomorrow', 'Remind to observe after 3 days', 'Remind to review after 7 days']
          : ['明天提醒复查', '3 天后提醒观察', '7 天后提醒复盘'],
        storageType: 'care',
        successMessage: isEn ? 'Care reminder scheduled' : '养护提醒已设置',
      },
    }[kind];
    setReminderSheet(config);
    setSelectedReminderOption(config.options[0]);
  };

  const confirmReminder = async () => {
    if (!reminderSheet || isReminderSaving) return;
    const saved = await addReminder(selectedReminderOption, reminderSheet.storageType, reminderSheet.successMessage);
    if (saved) setReminderSheet(null);
  };

  const markOperationCompleted = (label: string) => {
    const completed = getCompletedCareOperations();
    const next = [
      { id: topic.id, title: getDisplayTitle(topic), label, aquariumId: activeAquarium?.id, completedAt: new Date().toISOString() },
      ...completed.filter(item => item.id !== topic.id),
    ].slice(0, 50);
    try {
      setCompletedCareOperations(next);
      setIsOperationCompleted(true);
      setCtaFeedback(
        label.includes('换水') || label.toLowerCase().includes('water')
          ? (isEn ? 'Water change logged' : '已记录本次换水') 
          : (isEn ? 'Marked completed' : '已标记完成')
      );
    } catch (error) {
      setCtaFeedback(isEn ? 'Could not save the operation. Try again.' : '操作记录保存失败，请重试。');
    }
    window.setTimeout(() => setCtaFeedback(''), 1800);
  };

  const saveChecklist = () => {
    const saved = getSavedCareChecklists();
    const next = [
      {
        id: topic.id,
        title: getDisplayTitle(topic),
        savedAt: new Date().toISOString(),
        actions: visibleActions
          .filter(action => checkedActions.includes(action.description))
          .map(action => action.description),
      },
      ...saved.filter(item => item.id !== topic.id),
    ].slice(0, 30);
    try {
      setSavedCareChecklists(next);
      setIsChecklistSaved(true);
      setCtaFeedback(
        isEn
          ? `${completedVisibleActions} completed item${completedVisibleActions === 1 ? '' : 's'} saved`
          : `已保存 ${completedVisibleActions} 项完成记录`
      );
    } catch (error) {
      setCtaFeedback(isEn ? 'Could not save the checklist. Try again.' : '护理清单保存失败，请重试。');
    }
    window.setTimeout(() => setCtaFeedback(''), 1800);
  };

  const saveArticleProgress = () => {
    if (!hasArticleCompletionControls || safeArticleCompletedCount === 0) return;
    const completedActions = articleActionDescriptions.filter((description, index) => (
      completedGuideStepSet.has(index) && immediateEvidence[index]?.executionStatus === 'executable'
      && Boolean(description)
    ));
    if (completedActions.length === 0) return;
    try {
      setSavedCareChecklists([
        {
          id: topic.id,
          title: getDisplayTitle(topic),
          savedAt: new Date().toISOString(),
          actions: completedActions,
        },
        ...getSavedCareChecklists().filter(item => item.id !== topic.id),
      ].slice(0, 30));
      setIsChecklistSaved(true);
      setCtaFeedback(isEn
        ? 'Saved ' + completedActions.length + ' completed care steps'
        : '已保存 ' + completedActions.length + ' 项完成记录');
    } catch {
      setCtaFeedback(isEn ? 'Save failed; try again.' : '完成记录保存失败，请重试。');
    }
  };

  const completeInteractiveStep = () => {
    if (!activeInteractiveStep || interactiveSteps.length === 0) return;
    if (isActiveStepExecutionBlocked) {
      if (boundedActiveGuideStep < interactiveSteps.length - 1) {
        setActiveGuideStep(boundedActiveGuideStep + 1);
      }
      setCtaFeedback(isEn
        ? 'This treatment step is still under evidence review. It was not marked complete.'
        : '该治疗步骤仍待证据核验，本次未标记为已完成。');
      window.setTimeout(() => setCtaFeedback(''), 2600);
      return;
    }
    setCompletedGuideSteps(previous => previous.includes(boundedActiveGuideStep)
      ? previous
      : [...previous, boundedActiveGuideStep]);
    if (meta.guideType === 'careChecklist' && boundedActiveGuideStep < visibleActions.length) {
      const action = visibleActions[boundedActiveGuideStep];
      if (action && !checkedActions.includes(action.description)) {
        setIsChecklistSaved(false);
        onToggleAction(action.description);
      }
    }
    if (boundedActiveGuideStep < interactiveSteps.length - 1) {
      setActiveGuideStep(boundedActiveGuideStep + 1);
      return;
    }
    setCtaFeedback(isEn ? 'All steps reviewed. Save or schedule the next check.' : '步骤已完成，可以保存记录或设置下一次提醒。');
    window.setTimeout(() => setCtaFeedback(''), 2600);
  };

  const handleSecondaryCta = () => {
    if (meta.guideType === 'procedure') {
      if (isNewFishAcclimationTopic(topic)) {
        openReminderSheet('newFish');
        return;
      }
      if (isWaterChangeGuide) {
        openReminderSheet('waterChange');
        return;
      }
      setIsDetailExpanded(prev => !prev);
      return;
    }
    if (meta.guideType === 'careChecklist') {
      openReminderSheet(isFryGuide ? 'fry' : 'stage');
      return;
    }
    if (meta.guideType === 'knowledge' && relatedTopics.length > 0) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
      setCtaFeedback(isEn ? 'Related content below' : '相关内容在下方');
      window.setTimeout(() => setCtaFeedback(''), 1800);
      return;
    }
    setIsDetailExpanded(prev => !prev);
  };

  const handlePrimaryCta = (source: HTMLElement) => {
    if (meta.guideType === 'procedure') {
      if (isWaterChangeGuide) {
        navigate(taskRoutes.aquarium.waterChange);
        return;
      }
      if (isNewFishAcclimationTopic(topic)) {
        markOperationCompleted(isEn ? 'Acclimation completed' : '已完成过水');
        return;
      }
      markOperationCompleted(
        isWaterChangeGuide 
          ? (isEn ? 'Water change completed' : '已完成换水') 
          : isFilterGuide 
            ? (isEn ? 'Cleaning completed' : '已完成清洗') 
            : (isEn ? 'Operation completed' : '已完成操作')
      );
      return;
    }
    if (meta.guideType === 'careChecklist') {
      saveChecklist();
      return;
    }
    if (meta.guideType === 'diagnosis') {
      setIsDiagnosisStarted(true);
      window.requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: 300, behavior: 'smooth' });
      });
      return;
    }
    if (meta.guideType === 'knowledge') {
      if (favorite) {
        onOpenCollection?.();
        return;
      }
      onToggleFavorite(source);
      setCtaFeedback(isEn ? 'Saved to library' : '已收录到水族册');
      return;
    }
    openReminderSheet('general');
  };

  const detailLead = meta.guideType === 'diagnosis'
    ? {
      label: isEn ? 'Check first, then act' : '先做快速检查',
      text: isEn ? 'Read the key observations and safe steps below.' : '先看关键观察点与安全处理步骤，不需要完成互动评估。',
    }
    : meta.guideType === 'procedure'
      ? {
        label: isEn ? 'Follow the illustrated steps' : '跟着图示操作',
        text: careGuide.summary,
      }
      : meta.guideType === 'careChecklist'
        ? {
          label: isEn ? 'Care by stage' : '按阶段照料',
          text: isEn ? 'Read the illustrated steps in order, then check the result.' : '直接按图文顺序阅读，再观察处理后的变化。',
        }
        : {
          label: isEn ? 'Key takeaway' : '先看结论',
          text: careGuide.summary,
        };

  // Domain metrics helper for compact key indicators
  const getTopicMetrics = (targetTopic: CareTopic) => {
    if (targetTopic.id === 'care_01') {
      return {
        m1Label: isEn ? 'Temp Diff' : '建议温差',
        m1Value: '≤ 0.5 °C',
        m2Label: isEn ? 'Duration' : '过水耗时',
        m2Value: '30 ~ 45 分钟',
      };
    }
    if (targetTopic.id === 'care_02') {
      return {
        m1Label: isEn ? 'Quarantine' : '隔离检疫',
        m1Value: '≥ 24 小时',
        m2Label: isEn ? 'Inspection' : '入缸检查',
        m2Value: '复查叶背与根系',
      };
    }
    if (targetTopic.id === 'care_03') {
      return {
        m1Label: isEn ? 'Bio Indicator' : '核心指标',
        m1Value: '氨 / 亚硝酸盐',
        m2Label: isEn ? 'Cycle Target' : '成环标准',
        m2Value: '连续为 0 且硝酸盐上升',
      };
    }
    if (targetTopic.id === 'care_21') {
      return {
        m1Label: isEn ? 'Volume' : '单次换水量',
        m1Value: '1/4 ~ 1/3',
        m2Label: isEn ? 'Routine Cycle' : '常规周期',
        m2Value: '7 ~ 14 天',
      };
    }
    return {
      m1Label: isEn ? 'Category' : '处置分类',
      m1Value: translateTopicTag(meta.topicTags[0] || targetTopic.category, isEn),
      m2Label: isEn ? 'Priority' : '处置时效',
      m2Value: targetTopic.urgency === '高优先级' 
        ? (isEn ? 'Immediate' : '立即排查处置') 
        : targetTopic.urgency === '尽快处理' 
          ? (isEn ? 'Within 24h' : '24小时内处置') 
          : (isEn ? 'Routine' : '定期例行维护'),
    };
  };

  const { m1Label, m1Value, m2Label, m2Value } = getTopicMetrics(topic);
  const stepsToDisplay = latestGuideSteps.length > 0 
    ? latestGuideSteps 
    : (visibleActions.length > 0 
      ? visibleActions.map(a => ({ title: a.title, description: a.description, why: '', imageUrl: undefined })) 
      : [{ title: careGuide.title, description: careGuide.summary, why: '', imageUrl: undefined }]);
  const currentActiveStepIndex = Math.min(Math.max(0, activeGuideStep), Math.max(0, stepsToDisplay.length - 1));
  const activeStepItem = stepsToDisplay[currentActiveStepIndex];
  const hasStepApprovedImage = Boolean(activeStepItem?.imageUrl && canPreviewCareGuideStep(topic.id, currentActiveStepIndex));

  const headerRef = useRef<HTMLDivElement | null>(null);
  const headerRowRef = useRef<HTMLDivElement | null>(null);
  const roadmapRef = useRef<HTMLDivElement | null>(null);
  const stickyStripRef = useRef<HTMLDivElement | null>(null);
  const [showStickySteps, setShowStickySteps] = useState(false);
  const [stickyActiveIdx, setStickyActiveIdx] = useState(0);

  useEffect(() => {
    setShowStickySteps(false);
    setStickyActiveIdx(0);
  }, [topic.id]);

  useEffect(() => {
    if (stepsToDisplay.length === 0) return;
    const scrollEl = standalone ? null : scrollRef.current;
    const target: HTMLElement | Window | null = standalone ? window : scrollEl;
    if (!target) return;

    let rafId = 0;
    const updateStickyState = () => {
      rafId = 0;
      // Compare roadmap bottom against an edge invariant to Row-2 sticky expansion:
      // - standalone: bottom of Row 1 (`headerRowRef`)
      // - modal/sheet: top of `scrollRef` (shifts identically with `roadmapRef` when header expands)
      const triggerEdge = standalone
        ? (headerRowRef.current?.getBoundingClientRect().bottom ?? 56)
        : (scrollEl?.getBoundingClientRect().top ?? 0);
      const roadmapRect = roadmapRef.current?.getBoundingClientRect();
      const shouldShow = roadmapRect ? roadmapRect.bottom <= triggerEdge + 6 : false;
      setShowStickySteps(prev => (prev === shouldShow ? prev : shouldShow));

      const activeLine = (headerRef.current?.getBoundingClientRect().bottom ?? triggerEdge) + 32;
      let nextIdx = 0;
      for (let i = 0; i < stepsToDisplay.length; i += 1) {
        const stepEl = document.getElementById(`care-detail-step-${topic.id}-${i + 1}`);
        if (stepEl && stepEl.getBoundingClientRect().top <= activeLine) {
          nextIdx = i;
        }
      }
      setStickyActiveIdx(prev => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateStickyState);
    };

    updateStickyState();
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [topic.id, standalone, stepsToDisplay.length, scrollRef]);

  useEffect(() => {
    if (!showStickySteps) return;
    const strip = stickyStripRef.current;
    if (!strip) return;
    const activeBtn = strip.children[stickyActiveIdx] as HTMLElement | undefined;
    if (!activeBtn) return;
    const targetLeft = activeBtn.offsetLeft - strip.clientWidth / 2 + activeBtn.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [stickyActiveIdx, showStickySteps]);

  const scrollToStep = (idx: number) => {
    const el = document.getElementById(`care-detail-step-${topic.id}-${idx + 1}`);
    if (!el) return;
    setStickyActiveIdx(idx);
    if (!standalone && scrollRef.current) {
      const container = scrollRef.current;
      const extraStickyHeight = showStickySteps ? 0 : 44;
      const containerTop = container.getBoundingClientRect().top + extraStickyHeight;
      const nextTop = container.scrollTop + (el.getBoundingClientRect().top - containerTop) - 12;
      container.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
      return;
    }
    const headerHeight = (headerRowRef.current?.offsetHeight ?? 58) + 44;
    const nextY = window.scrollY + el.getBoundingClientRect().top - headerHeight - 12;
    window.scrollTo({ top: Math.max(0, nextY), behavior: 'smooth' });
  };

  const householdRecord = getHouseholdCareGuide(topic.id);
  const latestGuideRecord = getLatestCareGuide(topic.id);
  const avoidDetailText = householdRecord
    ? (isEn ? householdRecord.avoidEn : householdRecord.avoid)
    : isEn
      ? (latestGuideRecord?.avoidEn || careGuide.avoidActions.map(a => a.title).join('; '))
      : (latestGuideRecord?.avoid || careGuide.avoidActions.map(a => a.title).join('；'));
  const finishObservation = getProcedureObservation(topic);
  // Reuse the existing evidence registry; source quality never grants permission
  // to perform a specific care, treatment or dosage action.
  const articleReferences = getCareReferences(topic).filter(ref => ref.url.startsWith('https://'));


  const splitStepDescriptionPoints = (text: string): string[] => {
    const cleaned = text.trim();
    if (!cleaned) return [];
    const parts = (isEn ? cleaned.split(/(?<=[.;])\s+/) : cleaned.split(/[。；]+/))
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length <= 3) return parts;
    return [parts[0], parts[1], parts.slice(2).join(isEn ? ' ' : '；')];
  };

  return (
    <div className={standalone ? 'bg-white' : 'flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white'}>
      {/* Fixed Top Header Bar (Title + Close Button pinned together, with collapsible Sticky Steps Strip) */}
      <div ref={headerRef} className="sticky top-0 z-20 flex shrink-0 flex-col border-b border-black/6 bg-white/95 backdrop-blur-md">
        <div ref={headerRowRef} className="flex items-center justify-between gap-3 px-5 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-[10.5px] font-bold tracking-wide text-slate-400">
              {isEn ? `${stepsToDisplay.length}-step guide` : `${stepsToDisplay.length} 步处理指南`}
            </div>
            <h2 className="truncate text-[17px] sm:text-[19px] font-extrabold tracking-tight text-[#142228] leading-snug">
              {careGuide.title}
            </h2>
          </div>
          {onCloseModal ? (
            <button
              type="button"
              onClick={onCloseModal}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-900 transition-colors cursor-pointer"
              aria-label={isEn ? 'Close' : '关闭'}
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="shrink-0 rounded-full bg-neutral-100 px-3.5 py-1.5 text-[12px] font-bold text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              {isEn ? 'Back' : '← 返回'}
            </button>
          )}
        </div>
        {stepsToDisplay.length > 0 && (
          <div
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
              showStickySteps
                ? 'grid-rows-[1fr] border-t border-black/5 bg-[#FAF9F6]/95 opacity-100'
                : 'pointer-events-none grid-rows-[0fr] opacity-0'
            )}
            aria-hidden={!showStickySteps}
          >
            <div className="overflow-hidden">
              <div
                ref={stickyStripRef}
                className="mx-auto flex max-w-[640px] items-center gap-1.5 overflow-x-auto px-5 py-2 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {stepsToDisplay.map((step, idx) => {
                  const isCurrent = idx === stickyActiveIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToStep(idx)}
                      className={cn(
                        'inline-flex h-7 max-w-[210px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] transition-all cursor-pointer',
                        isCurrent
                          ? 'bg-[#1E3F4B] font-bold text-white shadow-2xs'
                          : 'bg-white font-semibold text-[#4E5D63] ring-1 ring-black/7 hover:bg-[#F0EFEA] hover:text-[#1E3F4B]'
                      )}
                    >
                      <span
                        className={cn(
                          'text-[10.5px] font-extrabold tabular-nums',
                          isCurrent ? 'text-white/80' : 'text-[#1E3F4B]'
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="truncate">{step.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Scrollable Body */}
      <div ref={scrollRef} className={standalone ? '' : 'min-h-0 flex-1 overflow-y-auto'}>
      {/* Scannable editorial flow with evidence-gated progress for actionable guides. */}
      <div className="mx-auto max-w-[640px] px-5 sm:px-8 pb-12 pt-4" data-care-first-screen>
        {careGuide.summary && (
          <div className="mt-3.5 rounded-2xl border-l-[3px] border-[#1E3F4B] bg-[#F4F3EE] px-4 py-3 text-[13.5px] leading-relaxed text-[#1E2E34]">
            <strong className="font-extrabold text-[#1E3F4B]">
              {isEn ? 'Key takeaway: ' : '一句话结论：'}
            </strong>
            <span>{careGuide.summary}</span>
          </div>
        )}

        {/* Top 3-Step Roadmap (Click row to scroll directly to that step) */}
        {stepsToDisplay.length > 0 && (
          <div ref={roadmapRef} className="mt-5 rounded-[18px] bg-[#FAF9F6] px-4 py-3.5 border border-black/5">
            <div className="mb-2 text-[11.5px] font-extrabold tracking-wide text-[#6E7A80]">
              {isEn ? `${stepsToDisplay.length} Steps at a Glance` : `先看这 ${stepsToDisplay.length} 步`}
            </div>
            <div className="flex flex-col gap-1">
              {stepsToDisplay.map((step, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-white cursor-pointer"
                >
                  <span className="inline-flex h-[22px] w-[26px] shrink-0 items-center justify-center rounded-full bg-[#EBF2F4] text-[11px] font-extrabold text-[#1E3F4B] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="flex-1 text-[13.5px] font-bold text-[#1E2B2F] leading-snug">
                    {step.title}
                  </span>
                  <span className="text-[12px] text-slate-400">↓</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {avoidDetailText && (
          <div className="mt-3.5 rounded-[14px] bg-[#FAF6F0] px-4 py-3 text-[13px] leading-relaxed text-[#6E5438]">
            <span className="font-extrabold">{isEn ? 'Avoid: ' : '先避开：'}</span>
            <span>{avoidDetailText}</span>
          </div>
        )}

        <div className="mt-7 divide-y divide-black/6">
          {stepsToDisplay.map((step, idx) => {
            const stepEvidence = immediateEvidence[idx];
            const executionRequiresReview = stepEvidence?.executionStatus === 'review_required';
            const canCompleteArticleStep = hasArticleCompletionControls
              && idx < articleActionDescriptions.length && stepEvidence?.executionStatus === 'executable';
            const articleStepCompleted = completedGuideStepSet.has(idx) && canCompleteArticleStep;
            const hasImg = Boolean(step.imageUrl && canPreviewCareGuideStep(topic.id, idx));
            const actionPoints = splitStepDescriptionPoints(step.description || '');
            return (
              <section
                key={idx}
                id={`care-detail-step-${topic.id}-${idx + 1}`}
                className="scroll-mt-28 py-6 first:pt-2"
                data-care-static-step={idx + 1}
                data-step-state={articleStepCompleted ? 'done' : 'pending'}
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B] text-[12px] font-extrabold text-white tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#142228] leading-snug">
                    {step.title}
                  </h3>
                </div>

                {hasImg && (
                  <div
                    className="mt-3.5 rounded-[18px] bg-white p-3 border border-black/6 cursor-pointer"
                    onClick={() => {
                      setActiveGuideStep(idx);
                      onPreview();
                    }}
                  >
                    <ResilientImage
                      src={step.imageUrl ? `${step.imageUrl}${step.imageUrl.includes('?') ? '&' : '?'}v=20261215b` : step.imageUrl}
                      alt={step.title}
                      className="max-h-[340px] w-full object-contain mx-auto rounded-xl"
                      loading="lazy"
                    />
                  </div>
                )}

                {actionPoints.length > 0 && (
                  <ul className="mt-3.5 space-y-2">
                    {actionPoints.map((pt, pIdx) => {
                      const colonMatch = pt.match(/^([^：:]{2,8}[：:])\s*(.+)$/u);
                      const isAvoid = /不要|切勿|避免|禁止|严禁|勿|忌/u.test(pt);
                      const isCheck = pIdx === 0 && /确认|核对|观察|检查|排查|区分/u.test(pt);
                      return (
                        <li key={pIdx} className="flex items-start gap-2.5 text-[14px] leading-[1.65] text-[#24333A]">
                          <span
                            className={`mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full ${
                              isAvoid ? 'bg-amber-500' : 'bg-[#1E3F4B]'
                            }`}
                          />
                          <span>
                            {colonMatch ? (
                              <>
                                <b className={isAvoid ? 'font-extrabold text-amber-800' : 'font-extrabold text-[#0F1D22]'}>
                                  {colonMatch[1]}
                                </b>
                                {colonMatch[2]}
                              </>
                            ) : isAvoid ? (
                              <>
                                <b className="font-extrabold text-amber-800">
                                  {isEn ? 'Avoid: ' : '先避开：'}
                                </b>
                                {pt}
                              </>
                            ) : isCheck ? (
                              <>
                                <b className="font-extrabold text-[#0F1D22]">
                                  {isEn ? 'Check: ' : '先确认：'}
                                </b>
                                {pt}
                              </>
                            ) : (
                              <>
                                <b className="font-extrabold text-[#0F1D22]">
                                  {isEn ? 'Action: ' : '动手做：'}
                                </b>
                                {pt}
                              </>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {step.why && (
                  <p className="mt-3 text-[12px] leading-relaxed text-[#7A8990]">
                    <b className="font-bold text-[#54646C]">{isEn ? 'Why: ' : '原理：'}</b>
                    <span>{step.why}</span>
                  </p>
                )}

                {executionRequiresReview && (
                  <div data-care-execution-review-gate data-care-action-execution-status="review_required"
                    className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[12px] font-medium text-amber-800">
                    {isEn ? 'Treatment, dosage or action thresholds still require evidence review. Do not treat this as an approved action.'
                      : '治疗、剂量或操作阈值仍待证据核验，不能当作已批准的操作。'}
                  </div>
                )}
                {hasArticleCompletionControls && idx < articleActionDescriptions.length && (
                  <button type="button"
                    data-care-article-step-completion={idx + 1}
                    data-care-action-execution-status={stepEvidence?.executionStatus || 'review_required'}
                    data-step-state={articleStepCompleted ? 'done' : 'pending'}
                    disabled={!canCompleteArticleStep}
                    aria-pressed={articleStepCompleted}
                    onClick={() => {
                      if (!canCompleteArticleStep) return;
                      setCompletedGuideSteps(previous => previous.includes(idx)
                        ? previous.filter(index => index !== idx)
                        : [...previous, idx]);
                      setIsChecklistSaved(false);
                      if (meta.guideType === 'careChecklist' && visibleActions[idx]) {
                        onToggleAction(visibleActions[idx].description);
                      }
                    }}
                    className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-[#1E3F4B] aria-pressed:bg-[#EBF2F4] disabled:cursor-not-allowed disabled:border-amber-200 disabled:bg-amber-50 disabled:text-amber-800">
                    {canCompleteArticleStep
                      ? articleStepCompleted
                        ? (isEn ? 'Completed · Undo' : '已完成 · 撤销')
                        : (isEn ? 'I completed this step' : '我已完成这一步')
                      : (isEn ? 'Pending evidence review · cannot mark completed' : '待证据核验 · 不可标记完成')}
                  </button>
                )}
              </section>
            );
          })}
        </div>

        {hasArticleCompletionControls && (
          <section data-care-article-progress className="mt-5 rounded-[16px] border border-black/8 bg-[#F4F3EE] px-4 py-3">
            <p className="text-xs font-semibold text-[#1E3F4B]">
              {isEn ? safeArticleCompletedCount + ' steps completed · save to resume after refresh'
                : '已完成 ' + safeArticleCompletedCount + ' 项 · 保存后可在刷新后恢复'}
            </p>
            <button type="button" data-care-save-progress
              onClick={saveArticleProgress}
              disabled={safeArticleCompletedCount === 0 || isChecklistSaved}
              className="mt-2 flex min-h-11 w-full items-center justify-center rounded-xl bg-[#1E3F4B] px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-[#EBF2F4] disabled:text-[#54646C]">
              {safeArticleCompletedCount === 0
                ? (isEn ? 'Complete a safe step before saving' : '先标记已完成的操作')
                : isChecklistSaved
                  ? (isEn ? 'Saved ' + safeArticleCompletedCount + ' steps' : '已保存 ' + safeArticleCompletedCount + ' 项')
                  : (isEn ? 'Save ' + safeArticleCompletedCount + ' completed steps' : '保存已完成的 ' + safeArticleCompletedCount + ' 项')}
            </button>
            {ctaFeedback && <p role="status" className="mt-2 text-xs font-semibold text-[#1E3F4B]">{ctaFeedback}</p>}
            <p className="mt-2 text-[11px] leading-5 text-[#64747C]">
              {isEn ? 'Saved here on this device. The final observation is not counted as a completed action.'
                : '记录保存在当前设备中；末尾的复查观察不计入已完成操作。'}
            </p>
          </section>
        )}

        {/* Calm Warm-Neutral Finish Block */}
        <div className="mt-6 flex items-start gap-3 rounded-[18px] bg-[#F4F3EE] px-5 py-4">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B] text-[12px] font-extrabold text-white">
            ✓
          </div>
          <div>
            <h3 className="text-[14.5px] font-extrabold text-[#18272D]">
              {isEn ? 'What to watch next' : '接下来留意观察'}
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#64747C]">
              {finishObservation}
            </p>
          </div>
        </div>

        {articleReferences.length > 0 && (
          <details data-care-references className="mt-5 rounded-[16px] border border-slate-200/80 bg-white px-4 py-3">
            <summary className="cursor-pointer text-[12px] font-bold text-[#1E3F4B]">
              {isEn ? 'Reference sources (' + articleReferences.length + ')' : '参考来源（' + articleReferences.length + '）'}
            </summary>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">
              {isEn
                ? 'These links provide background references. They do not constitute professional approval of each action, medication or dosage.'
                : '以下为背景参考资料，不代表每一步操作、药物或剂量均已通过专业审核。'}
            </p>
            <ul className="mt-2 space-y-2">
              {articleReferences.map(reference => (
                <li key={reference.id} className="text-[12px] leading-5">
                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-words font-semibold text-[#17647A] underline underline-offset-2"
                  >
                    {reference.publisher} · {reference.title}
                  </a>
                  <p className="mt-0.5 text-[11px] text-slate-500">{reference.supports}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      </div>

      {reminderSheet && (
        <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/30 px-4 pb-4" onClick={() => setReminderSheet(null)}>
          <div className="w-full max-w-[430px] md:max-w-[600px] rounded-[24px] bg-white p-4 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[17px] font-black text-ink">{reminderSheet.title}</div>
                <div className="mt-1 text-[11px] font-bold text-ink/45">{isEn ? 'Choose a time. After confirmation, it will be saved to your care plan.' : '选择一个提醒时间，确认后会保存到养护计划。'}</div>
              </div>
              <button type="button" onClick={() => setReminderSheet(null)} className="rounded-full bg-bg px-2 py-1 text-[11px] font-black text-ink/45">{isEn ? 'Close' : '关闭'}</button>
            </div>
            <div className="mt-3 grid gap-2">
              {reminderSheet.options.map(option => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedReminderOption(option)}
                  className={`rounded-[16px] border px-3 py-3 text-left text-[13px] font-black transition-colors ${
                    selectedReminderOption === option ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-border bg-bg text-ink/68'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            <Button type="button" onClick={() => void confirmReminder()} disabled={isReminderSaving} aria-busy={isReminderSaving} className="mt-4 h-11 w-full rounded-full bg-emerald-700 text-sm font-black text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
              {isReminderSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />}
              {isReminderSaving ? (isEn ? 'Saving…' : '正在保存…') : (isEn ? 'Confirm Settings' : '确认设置')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
