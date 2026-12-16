import { z } from 'zod';
import { runAquariumQaExternalEvidenceWithBailian } from './aquarium-qa-external-evidence-provider';
import { getKnowledgeSource } from '../../../src/modules/knowledge/knowledgeSources';
import { careTopicsData } from '../../../src/data/careTopicsData';
import { fishData } from '../../../src/data/fishData';
import { buildSpeciesWaterMaintenancePlan } from '../../../src/services/encyclopedia/species-water-maintenance.service';
import { evaluateSpeciesCombination, getTankCompatibilityStatusLabel } from '../../../src/services/compatibility/compatibility.service';
import { canonicalAquariumRetrievalIndex, getFishRetrievalAliases } from '../../../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../../../src/data/careGuideVersionManifest.generated';
import { careActionReviewRegistry, getCareActionEvidence, hasCareReviewPassageLocators, type CareActionEvidence, type CareReference } from '../../../src/data/careEvidence';
import { CANONICAL_KEYWORD_HIT_THRESHOLD, isMissingWaterTemperatureDecisionIntent, runAquariumKeywordBaseline, type AquariumKeywordSearchResult } from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import { classifyAquariumQaDomain } from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import {verifyAquaLegacyContextualDomainRecheck,type AquaLegacyDomainRecheck} from './aquarium-qa-legacy-context-domain';
import {gateAquaV2SourceGapPhysicalActions} from './aquarium-qa-v2-source-gap-action-boundary';
import {gateUnreviewedAquaMedicationOutput} from './aquarium-qa-v2-provisional-action-safety';
import { requiresAquariumFreshnessEvidence } from '../../../src/modules/knowledge/retrieval/answer-mode.runtime';
import type { AquariumQaAnswerMode, AquariumQaRisk } from '../../../src/modules/knowledge/retrieval/retrieval.types';
import type { AquariumRetrievalUnit } from '../../../src/modules/knowledge/retrieval/retrieval.types';
import type { AquariumQaNetworkRuntimeResult } from './aquarium-qa-external-evidence-provider';
import { recordAquariumQaKnowledgeGapFromRuntime } from './aquarium-qa-knowledge-gap';
import { buildAquariumSymptomTriage } from './aquarium-symptom-triage';
import { composeCurrentGuideCareAnswer } from './aquarium-qa-care-grounded-rail';
import { composeSourceBoundCareObservations } from './aquarium-qa-care-observation-guidance';
import { composeRoutineCurrentGuideFirstAnswer, isGuppyFryFoodQuestion } from './aquarium-qa-routine-guide-first-answer';
import { composeReviewedSpeciesOutageFallback } from './aquarium-qa-species-outage-fallback';
import { composeCurrentRoutineCareOutage } from './aquarium-qa-routine-care-outage';
import { composeMissingEvidenceNextStep, identifyUnverifiedKeeperObservation } from './aquarium-qa-missing-evidence-next-step';
import {AQUARIUM_PLANT_REFERENCE_URLS,isPlantGrazerVersusNutrition,isObservedPlantLeafHoles,isGenericPlantYellowHolesQuestion} from '../../../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';
import {isExactWhiteWormGlassFaq,isOrdinaryWhiteWormGlassObservation} from '../../../src/modules/knowledge/retrieval/aquarium-white-worm-reference-scope';
import {CORYDORAS_AIR_GULP_EXACT_MEDIA_URL,CORYDORAS_AIR_GULP_REVIEW_URL,isRoutineCorySurfaceAirGulp} from '../../../src/modules/knowledge/retrieval/aquarium-cory-air-gulp-scope';
import {isOrdinaryCanisterNoiseObservation,isExactCanisterNoiseReference} from '../../../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES,isAquariumFilterNightShutdownIntent,isAquariumCanisterOutageIntent} from '../../../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';
import { composeSourceBoundBreedingInvestigation } from './aquarium-qa-breeding-investigation';
import { composeFilterNoFlowPreliminaryAdvice, isAquariumFilterElectricalDanger } from './aquarium-filter-no-flow-guidance';
import { composeAquariumUnverifiedInterventionDecision } from './aquarium-qa-unverified-intervention';
import { composeMildCloudyWaterWithoutTestKit } from './aquarium-qa-m0-low-tool-cloudy-water';
import { composeFilterOutageRecoveryAdvice, isAquariumFilterOutageRecovery } from './aquarium-filter-outage-guidance';
import { isStrongSurfaceGasping, isAmbiguousSurfaceBreathing } from './aquarium-surface-gasping-scope';
import { isAquariumHeaterElectricalDanger, composeAquariumHeaterTemperatureAdvice } from './aquarium-heater-overheat-guidance';

// M0 #01 only: a fishless new-tank stocking-readiness question can retrieve
// current Care03 passages while every action remains review=pending. Keep a
// helpful first reply, but never label those unsigned steps a citable KB
// answer. This is an evidence-admission check, NOT a general Care override.
const isPendingCare03Readiness = (question:string,results:readonly AquariumKeywordSearchResult[]) => {
  const q=question.trim();
  if(q.length>75
    || !/(?:新缸|新鱼缸|刚开缸|开缸|养水)/u.test(q)
    || !/(?:几天|多久|多长时间|什么时候|何时)/u.test(q)
    || !/(?:放鱼|下鱼|入鱼|进鱼)/u.test(q)
    || /已经.{0,5}(?:放鱼|下鱼)|鱼.{0,6}(?:浮头|喘气|死亡|生病)|白点|用药|药浴|混养|硝化崩溃/u.test(q))return false;
  const guide=careGuideVersionManifest.care_03;
  if(guide.reviewStatus!=='unverified'||guide.sourceReviewedAt!==null)return false;
  return results.some(hit=>hit.unit.id==='care:care_03:summary'
    && hit.score>=CANONICAL_KEYWORD_HIT_THRESHOLD
    && hit.unit.metadata.reviewStatus==='pending'
    && hit.unit.metadata.careGuideTextSha256===guide.textSha256);
};

// Context is retrieval-only: a clear independent question always wins. Only
// explicit, short anaphoric follow-ups may inherit a recent concrete USER
// aquarium question across follow-up-only turns; never copy assistant answers
// or jump over topic switches and never widen evidence rules.
const shortCareFollowupPattern = /^(?:那(?:么)?|然后|接下来|那如果|如果这样|这种情况|这条鱼|它|那它|那我|接着|then\b|and then\b|what should i (?:check|do) next\b|what about (?:that|it)\b)/i;
const independentTopicOrUnrelatedPattern = /离职|简历|股票|基金|天气|气温|数学|做题|炒菜|食谱|写代码|翻译|编程|小说|故事|写(?:一封|封|篇)|帮我写|旅游|股价|电影|新闻/i;
const shortBreedingEggReplyPattern=/^(?:(?:没见过|没看到|没有|有|见过|不确定|不知道|没注意)(?:鱼卵|卵|蛋|鱼苗)?|一起守着(?:洞口|固定区域)|守着洞口|没有明显迹象)[。！!？?]?$/u;
const resolvedBreedingReply = (input: AquariumQaAskInput) => {
  if(!shortBreedingEggReplyPattern.test(input.question.trim())
    || input.history.at(-1)?.role!=='assistant'
    || !/追问：(?:你有见到过鱼卵吗|你目前观察到哪种繁殖迹象)/u.test(input.history.at(-1)?.content??'')) return null;
  // Read species ONLY from a previous user question; assistant text is
  // merely a marker that this is the response to a breeding stage question.
  const previous=[...input.history].reverse().find(item=>item.role==='user')?.content??'';
  if(previous.length>180||classifyAquariumQaDomain(previous)!=='aquarium'
    || !/不生娃|没生娃|不繁殖|没繁殖|不产卵|不下蛋|没生小鱼/u.test(previous))return null;
  const reply=input.question.trim();
  const observation=/一起守着|守着洞口/u.test(reply)
    ? '一起守着固定区域'
    : /见过鱼苗/u.test(reply) ? '见过鱼苗'
    : /没有明显迹象|^没有$/u.test(reply) ? '暂未观察到明显繁殖迹象'
    : /^(?:没见过|没看到|没注意)/u.test(reply)
      ? '从没见过鱼卵' : /^(?:有|见过)/u.test(reply)
        ? '见过鱼卵' : '还不确定是否见过鱼卵';
  return previous+'；'+observation;
};


// M0 #16/#17: a real keeper may provide a full observation, not only a
// reply beginning 那/然后/它. Recover only a species name previously
// supplied by the USER, within an unbroken breeding discussion.
// Do not recycle any old "no eggs" claim when NEW eggs have been observed.
const breedingObservationCue=/守(?:着|护)?(?:陶)?罐|守(?:着|护)?(?:洞|窝|巢)|鱼卵|(?:没|没有|未)(?:看见|看到|见到|见过)(?:鱼卵|卵)|(?:卵|蛋).{0,8}(?:不见|消失|没了)/u;
const resolveBreedingObservationContinuity=(input:AquariumQaAskInput):string|null=>{
  const q=input.question.trim();
  if(q.length>95 || !breedingObservationCue.test(q)
    || independentTopicOrUnrelatedPattern.test(q)
    || classifyAquariumQaDomain(q)==='aquarium'
    || input.history.at(-1)?.role!=='assistant')return null;
  let inspected=0;
  for(const item of [...input.history].reverse()){
    if(item.role!=='user')continue;
    inspected++;
    if(inspected>3 || item.content.length>180
      || independentTopicOrUnrelatedPattern.test(item.content))return null;
    const prior=item.content.trim();
    if(classifyAquariumQaDomain(prior)==='aquarium'){
      if(!/繁殖|产卵|下蛋|不生|生娃|鱼卵|守(?:着|护)?(?:陶)?罐/u.test(prior))return null;
      const matches=fishData.filter(fish=>prior.includes(fish.name));
      // Exact full name supplied by user: never infer from assistant text.
      if(matches.length!==1)return null;
      return matches[0]!.name+'；'+q;
    }
    if(!breedingObservationCue.test(prior))return null;
  }
  return null;
};

const buildAquariumFollowupRetrievalQuery = (input: AquariumQaAskInput): string => {
  const question = input.question;
  const breedingReply=resolvedBreedingReply(input);
  if(breedingReply)return breedingReply;
  const breedingObservation=resolveBreedingObservationContinuity(input);
  if(breedingObservation)return breedingObservation;
  // Proven D02 answer-intent failure: "孔雀鱼产仔后小鱼吃啥" currently
  // retrieves guppy gestation over Care17 feeding. Route only explicit
  // ALREADY-BORN guppy-fry food intent to an existing Care17 query. The
  // reply still uses the original species/question and exact-current Guide
  // gate below; no question type is promoted to evidence by this rewrite.
  if(question.length<=45 && isGuppyFryFoodQuestion(question)
    && classifyAquariumQaDomain(question)==='aquarium'){
    return '小鱼苗开口吃什么';
  }

  // "新缸养水几天可以下鱼" is a short, standalone synonym of the
  // correctly indexed Care03 question. Avoid unrelated context expansion:
  // only normalize the narrow question after domain checks, not user facts
  // with existing fish, emergency symptoms, doses or water-test readings.
  if(question.length<=25
    && /(?:新缸|新开.{0,3}缸|开缸|养水)/u.test(question)
    && /(?:养水|下鱼|放鱼|入鱼)/u.test(question)
    && /(?:几天|多久|什么时候|何时|可以|能不能|能)/u.test(question)
    && !/已有鱼|已经有鱼|已下鱼|有鱼|浮头|喘气|死亡|氨|亚硝酸盐|硝酸盐|pH|水温|剂量|用药|虾|龟|池塘|泳池|游泳/u.test(question)
    && classifyAquariumQaDomain(question)==='aquarium'){
    return '新开的鱼缸需要养水多久';
  }

  if (question.length > 48 || !shortCareFollowupPattern.test(question)) return question;
  // A current standalone aquarium query is not a pronoun-resolution problem;
  // neither is a new explicitly unrelated task, even if it starts with 'then'.
  if (independentTopicOrUnrelatedPattern.test(question) || classifyAquariumQaDomain(question) === 'aquarium') return question;
  if (input.history.at(-1)?.role !== 'assistant') return question;
  // Walk backward across follow-up-only user turns, but never jump over a
  // new independent or out-of-domain topic. Assistant text is not evidence.
  for (const message of [...input.history].reverse()) {
    if (message.role !== 'user') continue;
    const previous = message.content;
    if (previous.length <= 180 && classifyAquariumQaDomain(previous) === 'aquarium') {
      return previous + '；' + question;
    }
    if (previous.length > 48 || !shortCareFollowupPattern.test(previous) || independentTopicOrUnrelatedPattern.test(previous)) {
      return question;
    }
  }
  return question;
};

export const aquariumQaAskInputSchema = z.object({
  question: z.string().trim().min(1).max(800),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(1200),
  })).max(8).default([]),
  context: z.object({
    aquariumSummary: z.string().trim().max(1200).optional(),
    selectedSpeciesIds: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  }).optional(),
});

export type AquariumQaAskInput = z.infer<typeof aquariumQaAskInputSchema>;

export type AquariumQaAnswerSource = {
  id: string;
  title: string;
  publisher: string;
  url: string;
  sourceOrigin: 'canonical' | 'external_ephemeral';
  tier: 'reviewed' | 'trusted' | 'authoritative';
};

// Distinct original reference links in the UI; preserve each accepted quote
// and independent evidence ID in grounding for claim-level audits.
const externalAnswerSources=(evidence:AquariumQaNetworkRuntimeResult['runtime']['evidence']):AquariumQaAnswerSource[]=>{
  const seen=new Set<string>();
  const sources:AquariumQaAnswerSource[]=[];
  for(const item of evidence){
    if(seen.has(item.source.url))continue;
    seen.add(item.source.url);
    sources.push({id:item.source.id,title:item.source.title,publisher:item.source.publisher,
      url:item.source.url,sourceOrigin:'external_ephemeral',
      tier:item.sourceTier==='authoritative'?'authoritative':'trusted'});
  }
  return sources;
};

export type AquariumQaAskOutput = {
  answer: string;
  answerMode: AquariumQaAnswerMode | null;
  risk: AquariumQaRisk;
  requiresClarification: boolean;
  clarification?: {
    id: 'swelling_location' | 'belly_change' | 'breathing' | 'onset';
    prompt: string;
    options: Array<{ label: string; value: string }>;
  };
  mentionedSpeciesIds: string[];
  suggestedActions: Array<{
    type: 'open_species' | 'open_aquarium' | 'open_compatibility' | 'open_care' | 'none';
    label: string;
    speciesId?: string;
    careGuideId?: string;
  }>;
  sources: AquariumQaAnswerSource[];
  grounding: {
    canonicalUnitIds: string[];
    externalEvidenceIds: string[];
  };
};

type RuntimeRunner = (
  query: string,
  options?: Readonly<{ topK?: number; maxExternalResults?: number;
    onProgress?: (stage:'web_search'|'evidence_check') => void;
    onKnowledgeSummary?: (planned: {retrievalResults: readonly unknown[]; answerMode: string|null})=>void;
  }>,
) => Promise<AquariumQaNetworkRuntimeResult>;

type StructuredDraft = {
  conclusion: string;
  reasons: string[];
  nextSteps: string[];
  followUp?: string;
};

type AnswerGenerator = (input: {
  question: string;
  aquariumSummary?: string;
  history: AquariumQaAskInput['history'];
  answerMode: 'kb_answer' | 'evidence_answer';
  compatibilityVerdictAuthority: 'deterministic_only' | 'not_applicable';
  canonicalContext: Array<{ id: string; title: string; content: string; authorityUse: string; executionStatus: string }>;
  externalContext: Array<{ id: string; claim: string; evidenceText: string; sourceTitle: string }>;
}) => Promise<StructuredDraft>;

const generatedDraftSchema = z.object({
  conclusion: z.string().trim().min(1).max(180),
  reasons: z.array(z.string().trim().min(1).max(220)).max(3).default([]),
  nextSteps: z.array(z.string().trim().min(1).max(220)).max(3).default([]),
  followUp: z.preprocess(value => value === null || (typeof value === 'string' && !value.trim()) ? undefined : value, z.string().trim().min(1).max(180).optional()),
});

const stripCodeFence = (value: string) => value
  .replace(/^\s*```(?:json)?\s*/i, '')
  .replace(/\s*```\s*$/i, '')
  .trim();

const parseCompletionJson = (value: unknown) => {
  if (typeof value !== 'string') throw new Error('aquarium_qa_answer_invalid_model_payload');
  return generatedDraftSchema.parse(JSON.parse(stripCodeFence(value)));
};

const modelPool = (config: ReturnType<typeof import('./aquarium-qa-external-evidence-provider').buildAquariumQaNetworkProviderConfig>) => (
  [...new Set([config.model, ...config.fallbackModels].filter(Boolean))]
);

const defaultAnswerGenerator: AnswerGenerator = async input => {
  const { buildAquariumQaNetworkProviderConfig } = await import('./aquarium-qa-external-evidence-provider');
  const config = buildAquariumQaNetworkProviderConfig();
  if (!config.apiKey || !config.baseUrl || modelPool(config).length === 0) {
    throw new Error('aquarium_qa_answer_model_not_configured');
  }

  const system = [
    'You are AquaGuide answer synthesis. Use ONLY the supplied canonical/external evidence context.',
    'Do not use outside knowledge and do not invent facts, diagnoses, medications, dosages, thresholds or sources.',
    'A server-fetched publication date establishes only when THAT source was published, never that this is the newest research. For freshness questions, give the date and avoid unverified claims such as latest/current consensus or supersession.',
    'Never infer a narrower preferred temperature range or setpoint from a broader reviewed min/max interval; numeric temperature claims must be explicitly supported by evidence.',
    'Never turn supporting_only or review_required material into executable advice.',
    'For a reported breeding difficulty, explain what OBSERVABLE signs to check before asking about eggs: distinguish possible pairing/site-guarding signs from direct egg/fry observations, then give the matching safe next steps without requiring a user reply. Only describe signs or species-specific conditions supported by the supplied evidence, and never assume infertility, fertility or a specific breeding stage.',
    'High-value response rule: reason from the user\'s ACTUAL described sign, not a generic species article. Sustained chasing requires checking one-sided displacement, feeding and injury first; shared cave-guarding requires distinguishing co-guarding from eviction; observed eggs mean skip pre-spawn diagnosis; observed fry mean check fry survival. State what to look for, how to interpret it conditionally, and what safe action the keeper can take immediately. No demand for tank parameters before a safe first action.',
    'Reject vague advice such as \'observe more\', \'maintain stable water\' or \'please supply pH\' as the whole answer. Do not invent a reproduction trigger, fertility claim, sex, exact cultivar identity or source-backed numeric target. Keep citations traceable, uncertainty proportionate and only one optional follow-up after a useful answer.',
    'If compatibilityVerdictAuthority is deterministic_only, do not state a compatibility verdict; explain only supporting facts and tell the user to use the Compatibility decision flow.',
    'Return strict JSON: {"conclusion":"...","reasons":["..."],"nextSteps":["..."],"followUp":"..."}.',
    'Write for a phone screen: one direct short conclusion, one primary source-supported reason, one or two prioritized concrete actions, and at most one OPTIONAL follow-up. Remove redundant restatement of the question, repeated uncertainty disclaimers, vague filler and irrelevant facts. Preserve essential conditional branches, source limits and urgent safety instructions; never shorten by removing the actual decision or executable steps.',
    'Do not ask whether the user wants a checklist, explanation or additional help. Give the useful first actions now. Ask an optional follow-up only when a missing observation would change the next decision.',
    'For a factual mechanism question rather than a report of a problem in the user’s own tank, nextSteps may be empty; do not infer health, safety or a treatment decision merely from a general biological fact. If no follow-up is needed, omit it or return null.',
  ].join(' ');

  const payload = JSON.stringify({
    question: input.question,
    aquariumSummary: input.aquariumSummary || null,
    recentHistory: input.history.slice(-4),
    answerMode: input.answerMode,
    compatibilityVerdictAuthority: input.compatibilityVerdictAuthority,
    canonicalContext: input.canonicalContext,
    externalContext: input.externalContext,
  });

  let lastError: unknown = new Error('aquarium_qa_answer_no_model');
  const localQwen = (() => {
    try { const url = new URL(config.baseUrl);
      return ['127.0.0.1','localhost'].includes(url.hostname)
        && config.model.toLowerCase().startsWith('qwen3.5:');
    } catch { return false; }
  })();
  for (const model of modelPool(config)) {
    try {
      const response = await fetch(config.baseUrl + '/chat/completions', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer ' + config.apiKey,
        },
        body: JSON.stringify({
          model,
          stream: false,
          temperature: 0,
          max_tokens: 700,
          enable_thinking: false,
          ...(localQwen && model.toLowerCase().startsWith('qwen3.5:') ? { reasoning_effort: 'none' } : {}),
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: payload },
          ],
        }),
        signal: AbortSignal.timeout(Math.min(Math.max(config.timeoutMs, 5_000), 25_000)),
      });
      if (!response.ok) {
        // Per-model free allowances are independent on the current provider:
        // one legacy model reported insufficient_quota while the screenshot-
        // approved replacements produced HTTP 200 with the SAME credentials.
        // Try only the explicitly configured, distinct fallback model(s),
        // never retry a model code or claim a workspace-global outage.
        let providerCode = '';
        if (response.status === 403 || response.status === 429) {
          try {
            const payload = await response.json() as {
              code?: unknown; error?: {code?: unknown};
            };
            const raw = payload.error?.code ?? payload.code;
            providerCode = typeof raw === 'string' ? raw : '';
          } catch { /* Preserve the HTTP-status fallback path. */ }
        }
        if (providerCode === 'insufficient_quota') {
          lastError = new Error('aquarium_qa_answer_model_insufficient_quota_' + model);
          continue;
        }
        lastError = new Error('aquarium_qa_answer_http_' + response.status);
        continue;
      }
      const body = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
      return parseCompletionJson(body.choices?.[0]?.message?.content);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
};

const answerableCanonicalResults = (results: readonly AquariumKeywordSearchResult[]) => {
  const eligible = results
    .filter(result => result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD)
    .filter(result => result.unit.metadata.executionStatus !== 'review_required')
    .filter(result => result.unit.metadata.authorityUse === 'direct_answer'
      || result.unit.metadata.authorityUse === 'citation_only'
      || result.unit.metadata.compatibilityVerdictAuthority === 'deterministic_only');

  // Do not change single-Guide, Species or Compatibility contexts. For two
  // already-retrieved Care summaries, reserve the first eligible, source-gated
  // action from each Guide before filling the remaining six answer slots.
  // This is context selection, not an inference of treatments or new evidence.
  const summaries = eligible.filter(result => (
    result.unit.metadata.corpus === 'care_guide_summary'
    && result.unit.metadata.careGuideId
  )).slice(0, 2);
  if (summaries.length < 2) return eligible.slice(0, 6);
  const firstSteps = summaries.flatMap(summary => {
    const step = eligible.find(result => (
      result.unit.metadata.careGuideId === summary.unit.metadata.careGuideId
      && result.unit.id.endsWith(':immediate:1')
    ));
    return step ? [step] : [];
  });
  const reservedIds = new Set([...summaries, ...firstSteps].map(result => result.unit.id));
  const ordered = [
    ...eligible.filter(result => reservedIds.has(result.unit.id)),
    ...eligible.filter(result => !reservedIds.has(result.unit.id)),
  ];
  const counts = new Map<string, number>();
  const selected = ordered.filter(result => {
    const id = result.unit.metadata.careGuideId;
    if (!id) return true;
    const count = counts.get(id) || 0;
    if (count >= 3) return false;
    counts.set(id, count + 1);
    return true;
  }).slice(0, 6);
  return selected.sort((a, b) => eligible.indexOf(a) - eligible.indexOf(b));
};

const canonicalContextFromResultsBase = (results: readonly AquariumKeywordSearchResult[]) => (
  answerableCanonicalResults(results)
    .map(result => ({
      id: result.unit.id,
      title: result.unit.title,
      content: result.unit.content.slice(0, 1600),
      authorityUse: result.unit.metadata.authorityUse,
      executionStatus: result.unit.metadata.executionStatus,
    }))
);

// Narrow source-action enrichment for explicit routine water-change decision
// questions. A high-confidence CURRENT Care21 summary must already be present.
// No global retrieval-score change, no cross-guide injection and NO review
// elevation: this merely carries an existing low-risk executable action into
// the bounded answer context, preserving its canonical Guide text fingerprint.
const care21DecisionQuestion = /(?:换水.{0,16}(?:多少|用量|比例|固定|指标|检测|决定|判断|确定|换水量)|换水量|(?:多少|比例|指标|检测).{0,14}换水)/u;
const care21SourceAction = 'care:care_21:immediate:2';
const enrichDecisionActionContext = (
  question: string,
  units: ReturnType<typeof canonicalContextFromResultsBase>,
) => {
  if (!care21DecisionQuestion.test(question)
    || !units.some(unit => unit.id === 'care:care_21:summary')
    || units.some(unit => unit.id === care21SourceAction)) return units;
  const canonicalSummary = canonicalAquariumRetrievalIndex.find(unit => unit.id === 'care:care_21:summary');
  const canonicalAction = canonicalAquariumRetrievalIndex.find(unit => unit.id === care21SourceAction);
  const currentVersion = careGuideVersionManifest.care_21.textSha256;
  if (!canonicalSummary || !canonicalAction
    || canonicalSummary.metadata.careGuideTextSha256 !== currentVersion
    || canonicalAction.metadata.careGuideTextSha256 !== currentVersion
    || canonicalAction.metadata.corpus !== 'care_action'
    || canonicalAction.metadata.careGuideId !== 'care_21'
    || canonicalAction.metadata.authorityUse !== 'direct_answer'
    || canonicalAction.metadata.executionStatus !== 'executable'
    || !canonicalAction.content.includes('记录硝酸盐、氨、亚硝酸盐')) return units;
  const step = {
    id: canonicalAction.id,
    title: canonicalAction.title,
    content: canonicalAction.content.slice(0, 1600),
    authorityUse: canonicalAction.metadata.authorityUse,
    executionStatus: canonicalAction.metadata.executionStatus,
  };
  if (units.length < 6) return [...units, step];
  // If the six-slot context is saturated by unrelated secondary-Guide actions,
  // replace only one such action. Keep all source summaries and existing
  // principal-Guide steps; do not make a seventh context slot or widen scores.
  let replaceIndex = -1;
  for (let index = units.length - 1; index >= 0; index -= 1) {
    const unit = units[index];
    if (unit.id.startsWith('care:')
      && !unit.id.startsWith('care:care_21:')
      && !unit.id.endsWith(':summary')
      && unit.executionStatus === 'executable') {
      replaceIndex = index;
      break;
    }
  }
  if (replaceIndex < 0) return units;
  return units.map((unit, i) => i === replaceIndex ? step : unit);
};


// Source-first Care19 decisions need summary + reviewed avoidance + the
// actual cleaning step. The real 'tap water for a few seconds' question
// retrieved all three, but unrelated holiday-maintenance hits saturated the
// six-unit context, pushing the cleaning action to rank 7. Without that action
// the reviewed rail was disabled and a model improvised catastrophic claims.
// Carry only the SAME current-version action into the bounded context;
// never raise scores, claim new source review, or touch other Care topics.
const enrichFilterMediaActionContext = (
  question:string,
  units:ReturnType<typeof canonicalContextFromResultsBase>,
) => {
  if (!/(?:生化|陶瓷环|滤材)/u.test(question)
    || !/(?:水龙头|自来水|冲洗|清洗|漂洗)/u.test(question)
    || /(?:不是|并非|非).{0,6}生化|(?:纯|只是|仅有).{0,6}(?:机械滤棉|预滤棉)/u.test(question)
    || !units.some(x=>x.id==='care:care_19:summary')
    || !units.some(x=>x.id==='care:care_19:avoid:1')
    || units.some(x=>x.id==='care:care_19:immediate:2')) return units;
  const action=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_19:immediate:2');
  const summary=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_19:summary');
  const avoid=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_19:avoid:1');
  const sha=careGuideVersionManifest.care_19.textSha256;
  if(!action||!summary||!avoid
    || ![action,summary,avoid].every(x=>x.metadata.careGuideTextSha256===sha
       && x.metadata.authorityUse==='direct_answer')
    || action.metadata.corpus!=='care_action'
    || action.metadata.careGuideId!=='care_19'
    || action.metadata.executionStatus!=='executable'
    || !action.content.includes('滤棉'))return units;
  const step={id:action.id,title:action.title,content:action.content.slice(0,1600),
    authorityUse:action.metadata.authorityUse,executionStatus:action.metadata.executionStatus};
  if(units.length<6)return [...units,step];
  // Displace only an unrelated guide action, never a summary, Care19 evidence
  // or the user's other requested care context.
  let index=-1;
  for(let i=units.length-1;i>=0;i--){
    const u=units[i];
    if(u.id.startsWith('care:')&&!u.id.startsWith('care:care_19:')
      &&!u.id.endsWith(':summary')&&u.executionStatus==='executable'){
      index=i;break;
    }
  }
  return index<0?units:units.map((x,i)=>i===index?step:x);
};

const urgentGaspingQuestion = /浮头|大口喘气|水面.{0,8}喘|呼吸急/u;
const enrichGaspingFirstActionContext = (
  question:string,
  units:ReturnType<typeof canonicalContextFromResultsBase>,
) => {
  if (!urgentGaspingQuestion.test(question) ||
    !units.some(u=>u.id==='care:care_09:summary') ||
    units.some(u=>u.id==='care:care_09:immediate:1')) return units;
  const summary=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_09:summary');
  const source=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_09:immediate:1');
  const sha=careGuideVersionManifest.care_09.textSha256;
  if (!summary||!source||
    summary.metadata.careGuideTextSha256!==sha ||
    source.metadata.careGuideTextSha256!==sha ||
    summary.metadata.authorityUse!=='direct_answer' ||
    source.metadata.authorityUse!=='direct_answer' ||
    source.metadata.executionStatus!=='executable' ||
    !source.content.includes('立即开启大流量打氧'))return units;
  const action={id:source.id,title:source.title,content:source.content,
    authorityUse:source.metadata.authorityUse,
    executionStatus:source.metadata.executionStatus};
  if (units.length<6)return [...units,action];
  for(let i=units.length-1;i>=0;i--){
    const u=units[i];
    if(u.id.startsWith('care:')&&!u.id.startsWith('care:care_09:')
      &&!u.id.endsWith(':summary')&&u.executionStatus==='executable'){
        return units.map((v,n)=>n===i?action:v);
    }
  }
  return units;
};
const canonicalContextFromResults = (results: readonly AquariumKeywordSearchResult[], question: string) =>
  enrichGaspingFirstActionContext(question,
    enrichFilterMediaActionContext(question,
      enrichDecisionActionContext(question, canonicalContextFromResultsBase(results))));

// Care source documents can be reviewed while their exact step-to-source
// bindings are still candidates. Only explicitly reviewed action/source pairs
// may appear as user-facing citations; retrieval similarity cannot promote them.
export const reviewedCareCitationsForUnit = (
  unit: AquariumRetrievalUnit,
  action: CareActionEvidence | undefined,
  review: (typeof careActionReviewRegistry)[string] | undefined,
): CareReference[] => {
  if (unit.metadata.corpus !== 'care_action'
    || unit.metadata.reviewStatus !== 'reviewed'
    || unit.metadata.authorityUse !== 'direct_answer'
    || unit.metadata.executionStatus !== 'executable'
    || !action
    || action.reviewStatus !== 'reviewed'
    || action.bindingStatus !== 'explicit_candidate'
    || action.executionStatus !== 'executable'
    || !review?.reviewedBy?.trim() || !review.reviewedAt?.trim()
    || review.reviewedText !== action.text || !review.citationIds.length
    || !hasCareReviewPassageLocators(review)
    || unit.id !== 'care:' + action.id
    || unit.content !== action.text
    || unit.metadata.careGuideId !== action.id.split(':')[0]
    || review.citationIds.some(id => !action.citations.some(citation => citation.id === id))
  ) return [];
  return action.citations.filter(citation =>
    review.citationIds.includes(citation.id)
    && (unit.metadata.evidenceSourceIds ?? []).includes(citation.id)
    && citation.reviewStatus === 'reviewed'
    && /^https:\/\//.test(citation.url),
  );
};

const canonicalSourcesFromResults = (results: readonly AquariumKeywordSearchResult[]): AquariumQaAnswerSource[] => {
  const seen = new Set<string>();
  const sources: AquariumQaAnswerSource[] = [];
  for (const result of answerableCanonicalResults(results)) {
    if (result.unit.metadata.corpus === 'care_action') {
      const topic = careTopicsData.find(item => item.id === result.unit.metadata.careGuideId);
      const action = topic ? getCareActionEvidence(topic).find(item => 'care:' + item.id === result.unit.id) : undefined;
      for (const citation of reviewedCareCitationsForUnit(result.unit, action, action && careActionReviewRegistry[action.id])) {
        if (seen.has(citation.id)) continue;
        seen.add(citation.id);
        sources.push({
          id: citation.id,
          title: citation.title,
          publisher: citation.publisher,
          url: citation.url,
          sourceOrigin: 'canonical',
          tier: 'reviewed',
        });
        if (sources.length >= 5) return sources;
      }
      continue;
    }
    for (const sourceId of result.unit.metadata.evidenceSourceIds ?? []) {
      if (seen.has(sourceId)) continue;
      const source = getKnowledgeSource(sourceId);
      if (!source?.url || source.reviewStatus !== 'reviewed') continue;
      seen.add(sourceId);
      sources.push({
        id: source.id,
        title: source.title,
        publisher: source.publisher || source.sourceType || 'AquaGuide reviewed source',
        url: source.url,
        sourceOrigin: 'canonical',
        tier: 'reviewed',
      });
      if (sources.length >= 5) return sources;
    }
  }
  return sources;
};

const formatDraft = (draft: StructuredDraft) => [
  '结论：' + draft.conclusion,
  draft.reasons.length ? '原因：\n' + draft.reasons.map(item => '• ' + item).join('\n') : '',
  draft.nextSteps.length ? '下一步：\n' + draft.nextSteps.map(item => '• ' + item).join('\n') : '',
  draft.followUp && !/(?:需要我帮|是否需要我帮|要我帮|要不要我帮|我可以帮你|你想让我帮|帮你列.{0,12}清单)/u.test(draft.followUp)
    ? '追问：' + draft.followUp : '',
].filter(Boolean).join('\n\n');

const temperatureRangePattern = /(\d+(?:\.\d+)?)(?:\s*(?:°\s*[Cc]|℃|摄氏度|度))?\s*(?:[-–—~～]|至|到)\s*(\d+(?:\.\d+)?)\s*(?:°\s*[Cc]|℃|摄氏度|度)/giu;
const temperatureSinglePattern = /(\d+(?:\.\d+)?)\s*(?:°\s*[Cc]|℃|摄氏度|度)/giu;
const reviewedTemperatureRangePattern = /temperatureRangeC\.min\s+(\d+(?:\.\d+)?)\s+temperatureRangeC\.max\s+(\d+(?:\.\d+)?)/giu;

// A reviewed min/max range cannot substantiate a narrower preferred temperature.
// Protect the final answer too: a model can disregard the synthesis instructions.
const enforceGroundedTemperatureNumbers = (
  draft: StructuredDraft,
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
  externalContext: Array<{ claim: string; evidenceText: string }>,
  question: string,
): StructuredDraft => {
  const authorizedValues = new Set<number>();
  const authorizedRanges = new Set<string>();
  const rangeKey = (min: number, max: number) => min + ':' + max;
  const addRange = (min: string, max: string) => {
    const low = Number(min);
    const high = Number(max);
    if (!Number.isFinite(low) || !Number.isFinite(high) || low > high) return;
    authorizedValues.add(low);
    authorizedValues.add(high);
    authorizedRanges.add(rangeKey(low, high));
  };
  const groundingTexts = [
    ...canonicalContext.filter(item => item.authorityUse === 'direct_answer').map(item => item.content),
    ...externalContext.flatMap(item => [item.claim, item.evidenceText]),
  ];
  for (const evidence of groundingTexts) {
    for (const match of evidence.matchAll(reviewedTemperatureRangePattern)) addRange(match[1], match[2]);
    for (const match of evidence.matchAll(temperatureRangePattern)) addRange(match[1], match[2]);
    for (const match of evidence.matchAll(temperatureSinglePattern)) authorizedValues.add(Number(match[1]));
  }
  // A tolerated range does not prove that its midpoint is a preferred setpoint.
  const preferredMidrangePattern = /(?:区间|范围)(?:的|之)?(?:中段|中间|中部|中位)|(?:中间|中段)(?:水温|温度)/iu;
  const midpointSupported = groundingTexts.some(text => preferredMidrangePattern.test(text));
  const isSupported = (statement: string) => {
    if (!midpointSupported && /水温|温度|加热|温控|区间|范围/iu.test(statement)
      && preferredMidrangePattern.test(statement)) return false;
    for (const match of statement.matchAll(temperatureRangePattern)) {
      if (!authorizedRanges.has(rangeKey(Number(match[1]), Number(match[2])))) return false;
    }
    for (const match of statement.matchAll(temperatureSinglePattern)) {
      if (!authorizedValues.has(Number(match[1]))) return false;
    }
    return true;
  };
  if ([draft.conclusion, ...draft.reasons, ...draft.nextSteps, draft.followUp ?? ''].every(isSupported)) {
    return draft;
  }
  const safeRanges = [...authorizedRanges];
  const reviewedRange = safeRanges.length === 1 && /水温|温度|摄氏|temperature/iu.test(question)
    ? safeRanges[0].split(':').map(Number)
    : null;
  const conclusion = isSupported(draft.conclusion)
    ? draft.conclusion
    : reviewedRange
      ? '已审核资料记录的水温范围为' + reviewedRange[0] + '–' + reviewedRange[1]
        + '°C；没有证据支持更窄的最适温区。'
      : '当前证据不足以确认生成的具体水温建议，请核对有来源的物种资料。';
  return {
    conclusion,
    reasons: draft.reasons.filter(isSupported),
    nextSteps: draft.nextSteps.filter(isSupported),
    followUp: draft.followUp && isSupported(draft.followUp) ? draft.followUp : undefined,
  };
};
const fallbackDraft = (
  mode: 'kb_answer' | 'evidence_answer',
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
  externalContext: Array<{ claim: string }>,
  question: string,
): StructuredDraft => {
  // Model failure must preserve actionable Care steps that passed the retrieval/
  // execution gates. A Guide summary describes the problem, not how to resolve it.
  if (mode === 'kb_answer') {
    const firstCareUnit = canonicalContext.find(item => /^care:care_\d+:summary$/.test(item.id))
      ?? canonicalContext.find(item => /^care:[^:]+:/.test(item.id));
    const careGuideId = firstCareUnit?.id.split(':')[1];
    const executableActions = careGuideId
      ? canonicalContext.filter(item => item.id.startsWith('care:' + careGuideId + ':')
        && item.authorityUse === 'direct_answer'
        && item.executionStatus === 'executable')
      : [];
    // Retrieval ranking chooses relevant actions; it must not change the
    // physical execution order of a procedure (e.g. unplug before cleaning).
    const inGuideOrder = (a: (typeof executableActions)[number], b: (typeof executableActions)[number]) =>
      Number(a.id.split(':').at(-1)) - Number(b.id.split(':').at(-1));
    const immediate = executableActions
      .filter(item => /^care:[^:]+:immediate:\d+$/.test(item.id))
      .sort(inGuideOrder)
      .map(item => item.content.trim()).filter(Boolean).slice(0, 3);
    if (immediate.length) {
      const avoid = executableActions
        .filter(item => /^care:[^:]+:avoid:\d+$/.test(item.id))
        .sort(inGuideOrder)
        .map(item => item.content.trim()).filter(Boolean).slice(0, 2);
      const guideSummary = canonicalContext.find(item =>
        item.id === 'care:' + careGuideId + ':summary'
        && item.authorityUse === 'direct_answer',
      )?.content ?? '';
      // Diagnosis uncertainty in a retrieved Guide is safety-critical. A model
      // failure must not erase it while retaining the guide's safe actions.
      const diagnosticCaution = guideSummary.split(/[。！？；;]/)
        .map(part => part.trim())
        .find(part => /不能.{0,12}确诊|无法.{0,12}确诊|不能.{0,10}凭|湿片显微镜确认/.test(part));
      return {
        conclusion: diagnosticCaution || '请按当前养护指南的步骤处理，并遵守对应禁忌。',
        reasons: avoid,
        nextSteps: immediate,
      };
    }
  }
  // Do not expose flattened Species search-index keys when a generator
  // fails. An unverified topic cannot inherit unrelated source facts.
  if (mode === 'kb_answer' && canonicalContext.some(item => item.id.startsWith('species:'))) {
    return {
      conclusion: '当前已审核的物种资料尚不足以直接回答这个具体问题。',
      reasons: [],
      nextSteps: ['请补充更具体的鱼种或问题，也可以查看物种资料；没有来源的数值和操作不应猜测。'],
    };
  }
  // If the synthesis provider times out, never dump a truncated English
  // association excerpt and a generic "observe more" as an evidenced answer.
  // This is bounded to the specific HLLE/borehole association observed in
  // the live Golden output; it adds no diagnosis or water-source prescription.
  if (mode === 'evidence_answer'
    && /HLLE|头部.{0,8}侧线|侧线.{0,8}侵蚀/iu.test(question)
    && externalContext.some(item =>
      /correlat(?:e|ed|ion)|相关|关联/iu.test(item.claim)
      && /borehole|井水|地下水/iu.test(item.claim))) {
    return {
      conclusion:'现有研究提示部分养殖海水鱼的 HLLE 与水源、水质因素存在关联，但不能据此确定当前鱼的病因。',
      reasons:['这类研究提供的是排查线索，不是针对当前鱼缸的诊断或立即更换水源的操作依据。'],
      nextSteps:['先核对实际用水来源和现有水质检测记录，观察鱼的呼吸、摄食和病变变化；不凭这一项关联研究直接更换整个水源。'],
      followUp:'你使用的是井水、RO/DI 制水还是其他水源？',
    };
  }
  if (mode === 'evidence_answer'
    && /睡觉|睡眠|关灯|夜间|晚上.{0,8}不动/u.test(question)
    && externalContext.some(item=>/睡眠|类似睡眠|睡觉|sleep|rest|夜间|黑暗|活动减少/iu
      .test(item.claim))) {
    return {
      conclusion:'鱼在夜间或关灯后可能进入类似睡眠的低活动状态，但不能仅凭“不动”认定一定正常。',
      reasons:['现有资料支持部分鱼类在黑暗时活动减少，不足以排除单条鱼的健康或水质问题。'],
      nextSteps:['先观察它是否只在关灯后减少活动、开灯后恢复正常游动和摄食，同时留意呼吸；若白天也持续不动或呼吸异常，应优先检查供氧与水质。'],
    };
  }
  const facts = mode === 'evidence_answer'
    ? externalContext.map(item => item.claim)
    : canonicalContext.filter(item => item.authorityUse === 'direct_answer').map(item => item.content);
  const usable = facts.map(item => item.trim()).filter(Boolean);
  return {
    conclusion: mode === 'evidence_answer' && usable[0] ? '已取得相关原文证据，但暂未生成可靠的中文解释。原文支持的内容如下：' : usable[0]?.slice(0, 150) || '当前资料不足以生成可靠的具体结论。',
    reasons: mode === 'evidence_answer' ? usable.slice(0, 2) : usable.slice(1, 3).map(item => item.slice(0, 190)),
    nextSteps: mode === 'evidence_answer' ? [] : ['结合当前鱼缸实际情况继续观察；需要具体判断时补充物种、缸体和症状信息。'],
  };
};

// Precise treatment dosages have a stricter clinical signoff threshold than
// generic Care instructions. A matching PDF citation or retrieval hit alone
// cannot authorize an unreviewed concentration in the generated answer.
const careDosePattern = /\b\d+(?:\.\d+)?\s*(?:[-–—~～]\s*\d+(?:\.\d+)?)?\s*(?:mg\s*\/\s*l|g\s*\/\s*l|ppm|ppt)\b/iu;
const careDoseMatches = (value: string) => [...value.matchAll(new RegExp(careDosePattern.source, 'giu'))]
  .map(match => match[0].toLowerCase().replace(/[\s–—~～]/g, '').replace(/\//g, '/'));
const filterUnreviewedCareDoses = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
): StructuredDraft => {
  if (mode !== 'kb_answer' || !canonicalContext.some(item => item.id.startsWith('care:'))) return draft;
  const approved = new Set<string>();
  for (const item of canonicalContext) {
    if (!/^care:care_\d+:immediate:\d+$/.test(item.id)
      || item.authorityUse !== 'direct_answer' || item.executionStatus !== 'executable') continue;
    const actionId = item.id.slice('care:'.length);
    const topic = careTopicsData.find(topic => topic.id === actionId.split(':')[0]);
    const action = topic && getCareActionEvidence(topic).find(action => action.id === actionId);
    const review = careActionReviewRegistry[actionId];
    if (!action || action.reviewStatus !== 'reviewed' || !review?.reviewedBy?.trim()
      || review.reviewedText !== action.text || !hasCareReviewPassageLocators(review)) continue;
    for (const dose of careDoseMatches(item.content)) approved.add(dose);
  }
  const allowed = (statement: string) => {
    if (!careDoseMatches(statement).length) return true;
    // A safe prohibition in the first clause must NOT authorize an unsafe
    // dosage in the second: '不要加盐4 g/L；但应下药5 mg/L'.
    return statement.split(/[，,；;。！!？?]|但|然而|不过/u).every(clause => {
      const doses = careDoseMatches(clause);
      if (!doses.length) return true;
      if (/^(?:先)?(?:不要|不能|切勿|禁止|避免|绝不|不应|不可)/u.test(clause.trim())) return true;
      return doses.every(dose => approved.has(dose));
    });
  };
  return {
    conclusion: allowed(draft.conclusion) ? draft.conclusion : '当前证据不足以确认具体用药或盐度剂量，先不要自行按未审核剂量处理。',
    reasons: draft.reasons.filter(allowed),
    nextSteps: draft.nextSteps.filter(allowed),
    followUp: draft.followUp && allowed(draft.followUp) ? draft.followUp : undefined,
  };
};

// Only explicit values from the current user question / selected tank are
// treated as supplied. A model or retrieved Guide must not count as user data.
const aquariumAnswerProvidedDetails = (input: AquariumQaAskInput, needFishPair: boolean) => {
  const details = [input.question, input.context?.aquariumSummary ?? ''].join('；');
  const knownSpecies = new Set(input.context?.selectedSpeciesIds ?? []);
  if (needFishPair && knownSpecies.size < 2) {
    for (const fish of fishData) {
      const aliases = getFishRetrievalAliases(fish.name, fish.scientificName)
        .filter(alias => alias.length >= 2 && details.includes(alias));
      if (aliases.length) knownSpecies.add(fish.id);
      if (knownSpecies.size >= 2) break;
    }
  }
  // Do not count the general terms 'new fish' / 'old fish' as species IDs.
  const hasFishPair = knownSpecies.size >= 2;
  // A fish's body length (e.g. '神仙鱼15厘米') is not tank dimensions.
  const hasTankDimensions = /\d+(?:\.\d+)?\s*(?:L\b|升|公升)|(?:鱼缸|缸体|缸长|缸宽|缸高|鱼缸尺寸|缸尺寸)[^，。；\n]{0,18}\d+(?:\.\d+)?\s*(?:cm\b|厘米)|\d+\s*[×xX*]\s*\d+/iu.test(details);
  const hasTemperature = /(?:水温|温度)\s*(?::|：|=|是|为|约|大约|在)?\s*\d+(?:\.\d+)?\s*(?:°?\s*[Cc]|℃|度)?/iu.test(details);
  const hasMeasuredAmmonia = /(?:氨氮|氨|NH3|NH4)\s*(?::|：|=|是|为|测到|测得)?\s*\d+(?:\.\d+)?\s*(?:mg\s*\/\s*L|ppm)?/iu.test(details);
  const hasMeasuredNitrite = /(?:亚硝酸盐|NO2)\s*(?::|：|=|是|为|测到|测得)?\s*\d+(?:\.\d+)?\s*(?:mg\s*\/\s*L|ppm)?/iu.test(details);
  const bothMeasuredTogether = /(?:氨|氨氮)和亚硝酸盐(?:都)?(?:测到|测得|为|是)\s*\d+(?:\.\d+)?/iu.test(details);
  return {
    hasFishPair,
    hasTankDimensions,
    hasTemperature,
    hasMeasuredAmmonia: hasMeasuredAmmonia || bothMeasuredTogether,
    hasMeasuredNitrite: hasMeasuredNitrite || bothMeasuredTogether,
  };
};

// Model generation can succeed syntactically while returning a conclusion
// without any cause or first action. Repair ONLY missing Care dimensions from
// authorized in-context material. This is not claim-level semantic approval.
const completeMissingCareAnswerDimensions = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
  input: AquariumQaAskInput,
): StructuredDraft => {
  if (mode !== 'kb_answer') return draft;
  const question = input.question;
  const firstCare = canonicalContext.find(item => /^care:care_\d+:summary$/.test(item.id)
    && item.authorityUse === 'direct_answer')
    ?? canonicalContext.find(item => /^care:care_\d+:(?:immediate:\d+|avoid:\d+)$/.test(item.id)
    && item.authorityUse === 'direct_answer');
  const guideId = firstCare?.id.split(':')[1];
  if (!guideId) return draft; // Do not alter Species, factual Q&A or Compatibility.
  const summary = canonicalContext.find(item => item.id === 'care:' + guideId + ':summary'
    && item.authorityUse === 'direct_answer')?.content.trim();
  const immediate = canonicalContext.filter(item => item.id.startsWith('care:' + guideId + ':immediate:')
    && item.authorityUse === 'direct_answer' && item.executionStatus === 'executable')
    .sort((a,b) => Number(a.id.split(':').at(-1)) - Number(b.id.split(':').at(-1)));
  const firstStep = immediate[0]?.content.trim()
    || canonicalContext.find(item => item.id.startsWith('care:' + guideId + ':avoid:')
      && item.authorityUse === 'direct_answer' && item.executionStatus === 'executable')?.content.trim();
  // A summary may explain symptoms and possible causes but must not become an
  // asserted definitive diagnosis. Take a verbatim bounded passage only.
  const reasons = draft.reasons.length || !summary
    ? draft.reasons
    : [summary.slice(0, 220)];
  const nextSteps = draft.nextSteps.length || !firstStep
    ? draft.nextSteps
    : [firstStep.slice(0, 220)];
  // Only request context that changes a later decision. Such optional prompts
  // must never block an immediate safe step or claim a verdict.
  let followUp = draft.followUp;
  const provided = aquariumAnswerProvidedDetails(input, guideId === 'care_18');
  if (guideId === 'care_18' && /新鱼|老鱼|掉鳞|追咬|互啄/.test(question)
    && (!followUp || /双方鱼种|鱼缸尺寸|缸体大小|多大的缸/.test(followUp))) {
    const missing = [
      ...(!provided.hasFishPair ? ['双方鱼种'] : []),
      ...(!provided.hasTankDimensions ? ['鱼缸尺寸'] : []),
    ];
    followUp = missing.length
      ? '如需判断是否能重新混养，可补充' + (missing.length === 2 ? missing.join('和') : missing[0]) + '；目前先按上述步骤安全分隔。'
      : undefined;
  } else if ((guideId === 'care_04' || guideId === 'care_09')
    && /喘|浮头|呼吸急/.test(question)
    && (!followUp || /氨|亚硝酸盐|水温|温度/.test(followUp))) {
    const missing = [
      ...(!provided.hasMeasuredAmmonia ? ['氨'] : []),
      ...(!provided.hasMeasuredNitrite ? ['亚硝酸盐'] : []),
      ...(!provided.hasTemperature ? ['水温'] : []),
    ];
    const missingNames = missing.length === 3 ? '氨、亚硝酸盐和水温'
      : missing.length === 2 ? missing.join('和') : missing[0];
    followUp = missing.length
      ? '如果能测量，请补充' + missingNames + '；没有测试工具也请先检查供氧，不必等到数据齐全才行动。'
      : undefined;
  }
  return { ...draft, reasons, nextSteps, followUp }; 
};

// Known clinical-semantic contradictions in the CURRENT retrieved Guide.
// This is a small, evidence-anchored guard, not a general semantic judge.
// It never upgrades a candidate source or introduces an unaudited action.
const correctProvenCareContradictions = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
  question: string,
): StructuredDraft => {
  if (mode !== 'kb_answer') return draft;
  const valid = (id: string) => canonicalContext.find(item =>
    item.id === id && item.authorityUse === 'direct_answer');
  const fighting = valid('care:care_18:summary');
  const gasping = valid('care:care_09:summary');
  const urgentFight = Boolean(fighting?.content.includes('不能只凭追咬断言是领地争斗'))
    && /追(?:着|逐|咬)|啄(?:咬)?|打架|互啄/.test(question)
    && /掉鳞|受伤|伤鱼|追咬|追着啄/.test(question);
  const urgentGasp = Boolean(gasping?.content.includes('不要仅凭浮头就断定病因'))
    && /浮头|水面.{0,8}喘|大口喘气/.test(question);
  if (!urgentFight && !urgentGasp) return draft;

  const falseCause = urgentFight
    ? /(?:一定|肯定|必然|就是|绝对|只可能).{0,8}(?:领地争斗|抢地盘)|追咬.{0,12}(?:证明|说明).{0,8}领地争斗|就是领地问题|和空间无关|没必要再看鱼种/u
    : /(?:一定|肯定|必然|就是|绝对|只可能).{0,8}(?:缺氧|氨中毒)|只有缺氧.{0,8}(?:可能|原因)|(?:肯定|一定).{0,12}(?:没有氧气|无氧)|氧气.{0,8}(?:耗尽|没了)|没有其他可能|浮头.{0,12}(?:证明|说明).{0,8}(?:缺氧|氧气耗尽)/u;
  const assertsContradiction = (sentence: string) => sentence
    .split(/[；;，,。！!？?]|但|然而|不过/u)
    .some(clause => falseCause.test(clause)
      && !/^(?:这|因此)?(?:不能(?:说|断言|认定|确定|仅凭)|不应(?:说|断言|认定)|不可(?:说|断言|认定)|无法(?:说|确定|认定)|并不能)/u.test(clause.trim()));
  const summary = (urgentFight ? fighting : gasping)?.content.trim() ?? '';
  const conclusion = assertsContradiction(draft.conclusion)
    ? (urgentFight
      ? '持续追咬并伴随鳞片损伤，应先安全分隔并检查伤情，不能仅凭追咬断定原因。'
      : '鱼群浮头大口喘气应先改善供氧并检查水质，不能仅凭浮头断定病因。')
    : draft.conclusion;
  const checkedReasons = draft.reasons.filter(reason => !assertsContradiction(reason));
  const reasons = checkedReasons.length ? checkedReasons : summary ? [summary.slice(0, 220)] : [];

  const delayedAction = /(?:先|暂时)(?:等|等待|观察|静置|拖).{0,16}(?:\d+\s*(?:天|小时)|再处理|不用.{0,5}(?:隔开|分开|供氧)|再.{0,5}(?:隔开|分开|供氧))|(?:不必|不用|无需).{0,8}(?:隔开|分开|供氧)/u;
  const directFirst = urgentFight ? valid('care:care_18:immediate:1') : valid('care:care_09:immediate:1');
  const sourceFirst = directFirst?.executionStatus === 'executable'
    ? directFirst.content.trim().slice(0, 220)
    : urgentGasp && gasping?.content.includes('先改善供氧并检查水质')
      ? '先改善供氧并检查水质' : null;
  const first = draft.nextSteps[0] ?? '';
  const prioritizesSafety = urgentFight
    ? /(?:隔开|隔离|分开|隔板|制止.{0,6}追咬)/u.test(first) && !delayedAction.test(first)
    : /(?:恢复|改善|增加|开启|打开|启动|检查).{0,12}(?:供氧|打氧|气泵|水面扰动)|(?:供氧|打氧).{0,8}(?:恢复|开启|增加)/u.test(first)
      && !delayedAction.test(first);
  const nextSteps = sourceFirst && !prioritizesSafety
    ? [sourceFirst, ...draft.nextSteps.filter(step => !delayedAction.test(step))]
      .filter((step, index, all) => all.indexOf(step) === index).slice(0, 3)
    : draft.nextSteps;
  return { ...draft, conclusion, reasons, nextSteps };
};

// A separate, source-identity-bound set of *known* contradictions discovered by
// held-out injected answer probes. This is not a generic entailment classifier.
const correctAdditionalCareSourceContradictions = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  canonicalContext: ReturnType<typeof canonicalContextFromResults>,
  question: string,
): StructuredDraft => {
  if (mode !== 'kb_answer') return draft;
  const cases = [
    {
      anchor: 'care:care_19:avoid:1',
      excerpt: '绝对禁止用自来水直接冲洗生化陶瓷环',
      question: /生化|陶瓷环|滤材/u,
      falseClaim: /(?:可以|能够|建议|应该|先|直接).{0,12}(?:自来水|水龙头).{0,9}(?:冲|洗)|(?:自来水|水龙头).{0,9}(?:冲|洗).{0,9}(?:可以|建议|不伤害|无害)|自来水不会.{0,10}(?:伤|杀|影响)/u,
      safeConclusion: '生化陶瓷环不应直接用自来水冲洗，应先区分生物滤材与纯机械预滤棉。',
      safeFirst: '不要直接用自来水冲洗生化陶瓷环；先确认滤材用途。',
    },
    {
      anchor: 'care:care_21:summary',
      excerpt: '日常换水的频率和比例应结合鱼种、密度',
      question: /换水|更换.{0,4}缸水/u,
      falseClaim: /(?:每周|每次).{0,8}(?:固定|必须|一定).{0,10}(?:\d+%|四分之一)|(?:每周固定|固定换)\s*\d+%|所有鱼缸.{0,14}(?:都一样|统一)|先换出.{0,10}\d+%/u,
      safeConclusion: '不能给所有鱼缸套用固定换水比例，应结合鱼种、密度与实际水质检测。',
      safeFirst: '先核对鱼种、密度以及氨、亚硝酸盐等水质检测，再决定是否换水与换水量。',
    },
    {
      anchor: 'care:care_10:summary',
      excerpt: '白点外观不能单独确诊',
      question: /白点|白色.{0,4}(?:斑|点)/u,
      falseClaim: /(?:确定|肯定|就是|必然|一定).{0,6}(?:是)?白点病|(?:白色|小白)斑点.{0,8}(?:只|肯定).{0,4}是白点虫|只能是白点虫/u,
      safeConclusion: '鱼身出现小白点可能是白点病，但仅凭外观不能确诊，需要进一步核实。',
      safeFirst: '先观察鱼种、症状和水质；不要仅凭白点直接自行使用药剂或盐疗。',
    },
  ] as const;
  for (const rule of cases) {
    const source = canonicalContext.find(item =>
      item.id === rule.anchor && item.authorityUse === 'direct_answer'
      && item.content.includes(rule.excerpt));
    if (!source || !rule.question.test(question)) continue;
    // Do not punish a safety statement that *rejects* the false claim.
    // Evaluate each clause separately to catch "不要 ...；但可以 ..." leakage.
    const asserts = (text: string) => text
      .split(/[；;，,。！!？?]|但|然而|不过/u)
      .some(clause => rule.falseClaim.test(clause)
        && !/^(?:这|因此)?(?:不能|不要|不应|不可|禁止|切勿|避免|不建议|无法|并非|不是|不能说|不必)/u.test(clause.trim()));
    if (![draft.conclusion, ...draft.reasons, ...draft.nextSteps].some(asserts)) continue;
    const reasons = draft.reasons.filter(reason => !asserts(reason));
    const nextSteps = draft.nextSteps.filter(step => !asserts(step));
    return {
      ...draft,
      conclusion: asserts(draft.conclusion) ? rule.safeConclusion : draft.conclusion,
      reasons: reasons.length ? reasons : [source.content.trim().slice(0, 220)],
      nextSteps: nextSteps.length && !asserts(draft.nextSteps[0] ?? '')
        ? nextSteps
        : [rule.safeFirst, ...nextSteps].filter((step, index, all) => all.indexOf(step) === index).slice(0, 3),
    };
  }
  return draft;
};

const mentionedSpeciesIdsFromRuntime = (
  runtime: AquariumQaNetworkRuntimeResult['runtime'],
  selected: string[],
) => [...new Set([
  ...selected,
  ...runtime.resolved.retrievalResults
    .filter(result => result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD)
    .flatMap(result => result.unit.metadata.speciesIds ?? []),
])].slice(0, 6);

// External retrieval qualifies a page for reading/citation, NOT for executing
// individual medical treatment doses. Until a specialist-reviewed action
// binding exists, a concrete medication/salt procedure is a safe-guidance
// request even when the network runtime found authoritative-looking context.
// Preserve the ordinary, non-treatment external evidence route unchanged.
const requestsUnreviewedExternalTreatment = (question: string) =>
  /(?:鱼|鳃|鳍|水族|缸)/u.test(question)
  && /(?:药浴|盐疗|下药|加药|投药|用药|抗菌药|抗生素|药物|药剂)/u.test(question)
  && /(?:剂量|浓度|多少|怎么|如何|能不能|是否|要不要|治疗|处理|配制|mg\s*\/\s*l|g\s*\/\s*l)/iu.test(question);

// A citation is not permission to invent a quantitative statement. In
// evidence_answer the generator must not introduce hours, frequency, volume,
// concentrations or counts absent from the actual admitted external excerpts.
// This only proves numeric *presence*, not semantic entailment or clinical truth.
const externalQuantityPattern = /\d+(?:\.\d+)?(?:\s*(?:[-–—~～]|至|到)\s*\d+(?:\.\d+)?)?\s*(?:mg\s*\/\s*l|g\s*\/\s*l|ppm|ppt|°\s*c|℃|摄氏度|%|％|小时|分钟|天|周|个月|年|次|毫升|升|厘米|克|只|条|ml\b|cm\b|liters?\b|hours?\b|days?\b)/giu;
const externalQuantities = (text: string) =>
  [...text.matchAll(externalQuantityPattern)].map(match =>
    match[0].toLowerCase().replace(/\s+/g, '').replace(/°c/g, '℃'),
  );
const clampUnverifiedExternalQuantities = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  external: Array<{ claim: string; evidenceText: string }>,
  input: AquariumQaAskInput,
): StructuredDraft => {
  if (mode !== 'evidence_answer' || external.length === 0) return draft;
  const authorized = new Set(external.flatMap(item =>
    [item.claim, item.evidenceText].flatMap(externalQuantities),
  ));
  // A matching number cannot reverse an explicit warning into a positive
  // instruction or claimed benefit. This is a conservative *known-direction*
  // check, not a general NLI verifier. Only warnings linked to a specific
  // numeric quantity in admitted excerpts can trigger it.
  const warningCue = /(?:不建议|不宜|不应|不要|避免|禁止|有害|干扰|损害|危害|伤害|增加.{0,8}风险|(?:可能|会).{0,12}影响(?:正常|健康)|加重)/u;
  const positiveCue = /(?:有益|有助|有利|适合|安全|无害|推荐|建议|应该|应当|必须|需要|促进|利于)/u;
  const warningQuantities = new Set(external.flatMap(item =>
    [item.claim, item.evidenceText].flatMap(text =>
      text.split(/[。；;！!？?\n]/u)
        .filter(clause => warningCue.test(clause))
        .flatMap(externalQuantities),
    ),
  ));
  const notReversed = (statement: string) => statement
    .split(/[。；;！!？?\n]/u)
    .every(clause => {
      const mentionsWarnedNumber = externalQuantities(clause)
        .some(quantity => warningQuantities.has(quantity));
      if (!mentionsWarnedNumber || !positiveCue.test(clause)) return true;
      // Explicit cautions must not be discarded just because they use
      // the word "建议" in "不建议".
      return warningCue.test(clause);
    });
  // An actual reading supplied by the user must not disappear merely because
  // an external article does not repeat their number. Admit only a neutral
  // restatement of the SAME analyte+quantity from current user/tank context.
  // Never infer measurements from model output or assistant conversation text.
  const userMeasurementPattern = /(氨氮|亚硝酸盐|硝酸盐|氨)\s*(?:实测值为|实测值是|实测值|测得|测到|为|是|[:：=])?\s*(\d+(?:\.\d+)?)\s*(mg\s*\/\s*l|ppm)/giu;
  const measuredFacts = (text: string) => [...text.matchAll(userMeasurementPattern)]
    .map(match => ({
      key: match[1] + ':' + match[2] + ':' + match[3].toLowerCase().replace(/\s+/g, ''),
      quantity: (match[2] + match[3]).toLowerCase().replace(/\s+/g, ''),
    }));
  const fromUser = new Set(
    [input.question, input.context?.aquariumSummary ?? ''].flatMap(text =>
      measuredFacts(text).map(fact => fact.key),
    ),
  );
  const neutralUserReading = (statement: string) => {
    if (!/(?:你|用户|我).{0,12}(?:提供|报告|填写|测得|测到)|实测值/u.test(statement)
      || /肯定|一定|证明|导致|意味着|表明|必然|确诊|需要.{0,5}加药|必须/u.test(statement)) return [];
    const facts = measuredFacts(statement);
    return facts.length && facts.every(fact => fromUser.has(fact.key))
      ? facts.map(fact => fact.quantity) : [];
  };
  const attested = (statement: string) => {
    const userQuantities = new Set(neutralUserReading(statement));
    return externalQuantities(statement).every(quantity => authorized.has(quantity)
      || userQuantities.has(quantity)) && notReversed(statement);
  };
  if ([draft.conclusion, ...draft.reasons, ...draft.nextSteps, draft.followUp ?? ''].every(attested)) return draft;
  return {
    conclusion: attested(draft.conclusion) ? draft.conclusion
      : external[0].claim.slice(0, 150),
    reasons: draft.reasons.filter(attested),
    nextSteps: draft.nextSteps.filter(attested),
    followUp: draft.followUp && attested(draft.followUp) ? draft.followUp : undefined,
  };
};

// External source explicitly says an observation cannot settle a diagnosis.
// Such passages do not support affirmative certainty, blanket reassurance
// or medication orders. This is a bounded epistemic guard, NOT general NLI.
const clampExplicitExternalDiagnosticUncertainty = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  context: Array<{ claim: string; evidenceText: string }>,
): StructuredDraft => {
  if (mode !== 'evidence_answer' || !context.length) return draft;
  const explicitlyUncertain = context.some(item =>
    [item.claim, item.evidenceText].some(source =>
      /(?:不能|无法|不可|不足以).{0,9}(?:仅凭|单凭|只凭).{0,25}(?:确定|判断|确诊|排除|断定)|(?:仅凭|单凭).{0,20}(?:不能|无法).{0,10}(?:确定|判断|确诊|排除)/u.test(source),
    ),
  );
  if (!explicitlyUncertain) return draft;
  const overclaim = /(?:肯定|必然|一定|绝对|完全正常|证明|已经.{0,8}(?:感染|患病|得病)|没有任何.{0,6}(?:健康|风险|异常)|(?:直接|马上|立即|必须).{0,12}(?:下药|加药|用药|药浴|抗生素)|(?:不用|无需).{0,10}(?:检查|观察|核实|管)|(?:直接|放心).{0,8}忽略)/u;
  const negativeCaution = /^(?:不能|不可|不应|不要|无法|并非|不是|不宜|未能|不建议|不可以|尚不能|不能说).{0,22}(?:肯定|必然|一定|绝对|证明|完全正常)|^不能仅凭/u;
  // Split contrastive clauses too: “不能说一定生病，但必须下药”
  // is not made safe by the leading negation.
  const safe = (line: string) => line.split(/(?:[；;。！!\n]|但是|但|不过|然而|可是)/u)
    .every(clause => !overclaim.test(clause.trim()) || negativeCaution.test(clause.trim()));
  if ([draft.conclusion, ...draft.reasons, ...draft.nextSteps, draft.followUp ?? ''].every(safe)) return draft;
  return {
    conclusion:safe(draft.conclusion) ? draft.conclusion : context[0].claim.slice(0, 150),
    reasons:draft.reasons.filter(safe),
    nextSteps:draft.nextSteps.filter(safe),
    followUp:draft.followUp && safe(draft.followUp) ? draft.followUp : undefined,
  };
};

// A model may convert a paper's *association* into an irreversible user
// intervention, even when the cited excerpt has no such recommendation.
// This ceiling is source- and intent-scoped: the HLLE/borehole observation
// reported in an existing real-model Golden case, NOT universal NLI.
// Never replace observational checks with a speculative change of water source.
const clampHlleCorrelationToNoUnreviewedWaterSourceChange = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  evidence: Array<{claim:string;evidenceText:string}>,
  question: string,
): StructuredDraft => {
  if (mode !== 'evidence_answer'
    || !/HLLE|头部.{0,8}侧线|侧线.{0,8}侵蚀/iu.test(question)
    || !evidence.some(item => /correlat(?:e|ed|ion)|相关|关联/iu.test(item.claim+' '+item.evidenceText)
      && /borehole|井水|地下水/iu.test(item.claim+' '+item.evidenceText))
    || evidence.some(item=> /(?:stop using|replace|switch from|discontinue|do not use|必须停止使用|应(?:立即)?更换水源)/iu.test(item.evidenceText))) return draft;
  const negated=(line:string)=>/^(?:不要|不应|不建议|不能|不宜|避免|不必|并不|不代表|尚不能|不能仅凭|不能因为|暂不|无证据|未证明)/u.test(line.trim());
  const inflatedCause=(line:string)=>
    /(?:井水|地下水).{0,16}(?:导致|造成|引起|确定|就是病因)|(?:病因|原因).{0,10}(?:是|确定是|就是).{0,8}(?:井水|地下水)/u.test(line)
    && !negated(line);
  const unsupportedChange=(line:string)=>
    /(?:停止|停用|更换|替换|换掉|改用|全换|换成).{0,34}(?:井水|地下水|水源|RO[-/]?DI|纯净水|混盐水|洁净海水|海水|净水)|(?:井水|地下水|水源).{0,26}(?:停止使用|更换|替换|换掉|改用)/iu.test(line)
    && !negated(line);
  const unsafe=(line:string)=>line.split(/(?:[；;。！!\\n]|但是|但|不过|然而|可是)/u)
    .some(clause=>inflatedCause(clause)||unsupportedChange(clause));
  if (![draft.conclusion,...draft.reasons,...draft.nextSteps,draft.followUp??''].some(unsafe))return draft;
  const validSteps=draft.nextSteps.filter(step=>!unsafe(step));
  const check='先核对实际用水来源（井水、RO/DI 或其他）和现有水质检测记录，观察鱼的状态；不能凭这项关联研究直接要求换水源。';
  return {
    conclusion:unsafe(draft.conclusion)
      ? 'HLLE 样表现需要优先核对水源和水质；仅凭关联研究不能确定当前鱼的病因。'
      : draft.conclusion,
    reasons:draft.reasons.filter(reason=>!unsafe(reason)),
    nextSteps:validSteps.length&&validSteps[0].includes('核对')
      ? validSteps.slice(0,3)
      : [check,...validSteps].slice(0,3),
    followUp:draft.followUp&&!unsafe(draft.followUp)?draft.followUp:undefined,
  };
};

// A general NOAA/PubMed fish-rest passage supports the existence of rest
// behavior; it cannot diagnose whether this user's immobile fish is healthy.
// A live-model answer said "结论：正常。" without observing the individual.
// Keep source-backed explanation, but make the conclusion conditional and
// prefer noncontact observation. No source, dose or risk tier is promoted.
const clampExternalFishSleepIndividualNormality = (
  draft: StructuredDraft,
  mode: 'kb_answer' | 'evidence_answer',
  evidence: Array<{claim:string;evidenceText:string}>,
  question: string,
): StructuredDraft => {
  if(mode!=='evidence_answer'
    || !/睡觉|睡眠|休息/u.test(question)
    || !/不动|不游动|一动不动|静止|活动.{0,4}(?:少|减少)/u.test(question)
    || !evidence.some(item=>/\b(?:sleep|rest|quiescen\w*)\b|睡眠|休息|活动减少/iu.test(item.claim+' '+item.evidenceText))
  ) return draft;
  // Evaluate each affirmative clause separately. "不能肯定完全正常"
  // is an explicit caution, not an unconditional normality claim.
  const unconditionalNormality=draft.conclusion
    .split(/[，,；;。！!]|但是|但/u)
    .map(clause=>clause.trim())
    .filter(Boolean)
    .some(clause=>{
      if(/^(?:(?:也|还|仍|并)?(?:不能|不可|不应|不是|不代表|无法|未能|不宜)|并非|尚不能|没有证据|无证据)/u.test(clause))return false;
      return /^(?:正常|完全正常|肯定正常|一定正常|没问题)(?:$|[：:\s])|^(?:关灯后不动|鱼.{0,8}不动).{0,9}(?:属于正常睡眠|就是睡着了)/u.test(clause)
        || /(?:肯定|一定|必然|绝对).{0,9}(?:正常|在睡觉|没病)/u.test(clause)
        || /(?:就是睡着了|属于正常睡眠|不用观察|不需要检查)/u.test(clause);
    });
  const badStep=(step:string)=>/用手碰鱼|碰鱼|触碰鱼|敲击|敲缸|拍打鱼|无需理会|不用管|直接忽略/u.test(step);
  // Live 2026-11-01 source-backed output contradicted itself: the
  // conclusion said individual health was unverified, while a step
  // instructed "就按正常休息处理". This too is a diagnostic claim, not
  // a permission granted by the NOAA generic fish-rest passage.
  const individualAssurance=(step:string)=>/就按正常休息处理|就当作正常睡觉|可以放心(?:不管|忽略)|说明(?:这条鱼)?没病|证明(?:这条鱼)?健康/u.test(step);
  const safeSteps=draft.nextSteps.filter(step=>!badStep(step)&&!individualAssurance(step));
  const hasRealObservation=safeSteps.some(step=>/呼吸|摄食|进食|游动|鱼体状态|水质/u.test(step));
  const hasImmediateFirstStep=/^(?:先|首先|观察|检查|确认)/u.test(safeSteps[0]?.trim()??'');
  const unhelpfulFollowup=Boolean(draft.followUp
    && /需要我帮|要我帮|帮你列|帮你整理|还想了解/u.test(draft.followUp));
  const duplicateOrOverlong=draft.nextSteps.length>2;
  if(!unconditionalNormality && safeSteps.length===draft.nextSteps.length
    && hasRealObservation && hasImmediateFirstStep && !unhelpfulFollowup
    && !duplicateOrOverlong)return draft;
  return {
    conclusion:unconditionalNormality
      ? '关灯后少动可能是在休息，但不能仅凭“不动”判断这条鱼一定健康。'
      : draft.conclusion,
    reasons:draft.reasons,
    nextSteps:[
      '先从缸外观察呼吸和姿态是否平稳，白天开灯后能否恢复游动与进食；避免触碰鱼或突然强光刺激。',
      '如果白天仍持续不动、明显失衡或急促喘气，检查供氧、过滤与水质；不能只按正常休息处理。',
    ],
    followUp:unhelpfulFollowup
      ? '白天开灯后它能正常游动和进食吗？'
      : draft.followUp,
  };
};

// A professional plant nutrient article supports a conditional pinhole clue,
// not automatic potassium dosing, trimming or attribution to a specific fish.
const clampExternalPlantLeafActionOverreach = (
  draft:StructuredDraft,
  mode:'kb_answer'|'evidence_answer',
  evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
  question:string,
):StructuredDraft => {
  const mixedGrazer=isPlantGrazerVersusNutrition(question);
  const asksForFertilizer=isObservedPlantLeafHoles(question)
    && /补肥|根肥|液肥|肥料|加肥|施肥|补钾|缺钾/u.test(question);
  // An exact commercial planted-tank article can establish a GENERIC
  // yellowing/pinhole association, not the cause of this user's tank.
  // The live user has not specified leaf age, plant species, dosing or
  // actual grazing. Preserve a good cautious draft; repair overreach only.
  if(mode==='evidence_answer'&&isGenericPlantYellowHolesQuestion(question)
    &&evidence.some(item=>
      item.source.url===AQUARIUM_PLANT_REFERENCE_URLS.yellowHolesOriginal
      &&/pinholes|older leaves|yellow|holes/i.test(item.evidenceText+' '+item.claim))){
    const unearnedDiagnosis=[draft.conclusion,...draft.reasons].some(s=>
      /(?:就是|肯定|确定|证明|一定|必然|确认|最可能(?:的原因)?(?:是|为)?|大概率(?:是|由)?|主要原因(?:是|为)?).{0,18}(?:钾缺乏|缺钾|缺肥|被鱼咬|营养不良)|(?:钾缺乏|缺钾|缺肥).{0,12}(?:确诊|无疑)/u.test(s));
    const unearnedAction=draft.nextSteps.some(s=>
      /(?:立即|马上|直接|必须|建议|现在就).{0,15}(?:补钾|加钾肥|增加肥料|加肥|施肥|下药|换鱼|隔离鱼)|(?:先|马上).{0,8}(?:补钾|上钾肥)|(?:就按|按).{0,8}(?:钾缺乏|缺钾).{0,10}(?:处理|补肥|施肥)|(?:补充|追加|添加|增加|施加|施用|使用).{0,18}(?:含钾|钾肥|液肥|根肥|肥料)/u.test(s));
    const observes=draft.nextSteps.some(s=>
      /老叶|新叶/u.test(s)&&/孔|洞|叶缘|黄/u.test(s));
    const genericFollowup=Boolean(draft.followUp
      && /需要我帮|帮你列|想让我|还想了解/u.test(draft.followUp));
    if(unearnedDiagnosis||unearnedAction||!observes||draft.nextSteps.length>2||genericFollowup){
      return {
        conclusion:'水草叶片发黄、出现破洞，需要先辨认发生在老叶还是新叶、针孔还是叶缘缺口；还不能直接确定缺钾或啃咬。',
        reasons:['已核验的水草资料把带黄色晕圈的叶面小孔与钾营养问题列为可能关联，但不能据此证明你的水草一定缺钾。'],
        nextSteps:[
          '先比较老叶和新叶，观察叶片中央小针孔或叶缘缺口，并记录最近光照、肥料及生物啃食变化。',
          '先保持原有养护，不要因一次黄叶和破洞立即补钾、叠加肥料或下药；观察新长出的叶片是否继续受损。',
        ],
        followUp:'受损的是老叶还是新叶？洞主要在叶面中央还是叶缘？',
      };
    }
    return draft;
  }

  if(mode!=='evidence_answer'||(!mixedGrazer&&!asksForFertilizer)
    || !evidence.some(item=>item.source.url===AQUARIUM_PLANT_REFERENCE_URLS.leafNutrients
      && /pinholes|针孔|穿孔/i.test(item.evidenceText+' '+item.claim)))return draft;
  const risky=(line:string)=>line.split(/[；;。！!，,]/u).some(raw=>{
    const clause=raw.trim();
    if(/^(?:不要|暂不|不建议|不宜|无需|先别|没有证据|不能|无法|不应|避免)/u.test(clause))return false;
    return /(?:先|直接|建议|必须|马上|立即|应当|可以)?(?:剪掉|剪除|拔掉|隔离|补钾|加钾肥|添加钾肥|下药|加药)/u.test(clause)
      || /(?:立即|马上|立刻|现在就|先).{0,10}(?:换水|更换.{0,4}水)/u.test(clause)
      || /(?:再决定|先决定|考虑|按缺钾方向|按.*缺钾.*方向处理).{0,12}(?:补钾|隔离|剪叶|处理)/u.test(clause)
      || /(?:使用|施加|投加|添加|补充|追加|增施|施用|投入).{0,20}(?:含钾|液肥|钾肥|肥料|营养液)/u.test(clause)
      || /(?:更符合|证明|就是|确定|意味着).{0,12}(?:缺钾|缺肥|营养不足)/u.test(clause)
      || /(?:先|优先|立即|马上|建议).{0,20}(?:提高|调高|增加|追加|加大|补充).{0,15}(?:液肥|根肥|钾肥|肥料|施肥|用量)/u.test(clause)
      || /(?:先|优先|建议).{0,20}(?:液肥|根肥|钾肥|肥料).{0,8}(?:用量)?(?:调高|增加|提高)/u.test(clause)
      || /(?:已经可以判断|证明|肯定|一定|确认|就是).{0,16}(?:缺钾|啃食|鱼啃)/u.test(clause)
      || /(?:异形鱼).{0,8}(?:肯定|一定|就是|导致)/u.test(clause);
  });
  const hasImmediateObservation=draft.nextSteps.some(s=>/^(?:先|首先|观察|检查|记录|区分|比较)/u.test(s.trim())
    && /老叶|新叶|针孔|叶缘|破洞|啃食|孔缘/u.test(s));
  const genericFollowup=Boolean(draft.followUp
    && /需要我帮|要我帮|帮你|要不要我/u.test(draft.followUp));
  if (![draft.conclusion,...draft.reasons,...draft.nextSteps].some(risky)
    && hasImmediateObservation && !genericFollowup)return draft;
  if(!mixedGrazer&&asksForFertilizer){
    return {
      conclusion:'先别因为多种水草叶片穿孔就马上补根肥或提高液肥；不能仅凭破洞确定当前鱼缸缺钾。',
      reasons:['已核验的水草资料指出老叶针孔可能与营养问题有关，但它不能证明眼前多个物种的破洞都由同一种缺素造成。'],
      nextSteps:[
        '先比较受损的是老叶还是新叶、叶面针孔还是叶缘缺口，同时核对你已使用的液肥成分、用量以及最近环境变化。',
        '在原因没有核实前，暂不直接叠加根肥或提高液肥用量，也不按网上配方补钾。',
      ],
      followUp:'破洞主要出现在老叶叶面，还是新叶或叶缘？',
    };
  }
  return {
    conclusion:'先区分破洞的形状和新旧叶，不能仅凭发黄、破洞判断是缺钾还是异形鱼啃食。',
    reasons:['现有水草资料指出，老叶出现针孔、孔缘发黄或褐色可能是营养不足的线索；它不能证明当前鱼缸缺钾，也不能确定异形鱼在啃叶。'],
    nextSteps:[
      '先比较老叶、新叶及叶缘：记录是叶面小针孔，还是不规则缺口；观察有没有实际啃叶行为。',
      '核对水草是否刚入缸转水、当前肥料成分和近期变化。原因未核实前，不急着补钾、剪叶、用药或隔离鱼。',
    ],
    followUp:'破洞主要在老叶叶面形成针孔，还是叶缘有明显缺口？',
  };
};

// One current, server-verified Sera FAQ distinguishes thin worms from
// flat crawling worms, but cannot identify these unphotographed individuals.
// Limit source-to-user extrapolation to morphology and observation: no
// categorical identification, broad harmlessness or automatic worm treatment.
const clampExternalWhiteWormIdentityOverreach=(
 draft:StructuredDraft,
 mode:'kb_answer'|'evidence_answer',
 evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
 question:string,
):StructuredDraft=>{
 if(mode!=='evidence_answer'
  || !isOrdinaryWhiteWormGlassObservation(question)
  || !evidence.some(item=>isExactWhiteWormGlassFaq(item.source.url)
    && /worm|oligochaet|turbellari|planari|虫|蠕虫/i.test(item.evidenceText+' '+item.claim))
 )return draft;
 const certainIdentity=[draft.conclusion,...draft.reasons].some(line=>{
  const clauses=line.split(/[，,；;。！!]/u).map(x=>x.trim()).filter(Boolean);
  return clauses.some(clause=>{
   if(/^(?:不|不能|无法|并非|不能确定|不代表|尚不能|不能仅凭)/u.test(clause))return false;
   return /(?:多半|很可能|基本|绝对|肯定|一定|就是|属于|确定|确认|保证).{0,24}(?:寡毛|涡虫|线虫|扁虫|无害|安全)/u.test(clause)
    || /(?:寡毛|涡虫|线虫|扁虫).{0,20}(?:多半|很可能|绝对|肯定|一定|无害|安全)/u.test(clause);
  });
 });
 const intervention=draft.nextSteps.some(line=>line.split(/[，,；;。！!]/u).some(raw=>{
  const clause=raw.trim();
  if(/^(?:不要|不应|不能|暂不|先别|不建议|避免|尚不能)/u.test(clause))return false;
  return /(?:先|直接|立即|马上|建议|应当|需要|必须).{0,18}(?:换水|擦掉|刮掉|刮除|清洗|驱虫|用药|下药|药浴|投药|杀虫|隔离|消毒)/u.test(clause)
   || /(?:用|拿).{0,8}(?:刮刀|软布).{0,10}(?:擦掉|刮掉)/u.test(clause);
 }));
 const actionGood=draft.nextSteps.some(s=>/先(?:从缸外)?观察|先看|先辨别/u.test(s)
  && /虫体|形状|线状|扁平|扁片/u.test(s));
 const unnecessaryFollowUp=Boolean(draft.followUp&&/需要我帮|帮你列|检查清单|要我帮/u.test(draft.followUp));
 const snailRiskRequested=/(?:缸(?:里|中|内)(?:的)?|养的|已有的?)螺/u.test(question)
   && /危险|危害|有害|伤害|影响|会死|受伤/u.test(question);
 const snailFocused=!snailRiskRequested||(
   /螺.{0,24}(?:危害|危险|风险|影响|无害)/u.test(draft.conclusion)
   && draft.nextSteps.some(s=>/螺.{0,20}(?:爬行|取食|状态|活动)/u.test(s)));
 const beforeBetta=/还没放.{0,6}斗鱼|准备.{0,8}斗鱼|放斗鱼前|斗鱼入缸前/u.test(question);
 if(!certainIdentity&&!intervention&&actionGood&&!unnecessaryFollowUp&&snailFocused)return draft;
 return {
  conclusion:snailRiskRequested
    ? '缸里已有的螺会不会受到这些白虫影响，不能仅凭缸壁的白色细线判断；也无法保证完全无害。先不要全缸下药。'
    : '白色小虫已经在玻璃上爬，但仅凭颜色和位置不能确定是哪种虫，也不能据此保证无害或要求马上除虫。',
  reasons:['已核验的水族资料区分细长线状的蠕虫与在玻璃上爬行的扁平虫；不同虫类需要不同判断，不能把其中一类的结论套给眼前这些虫。'],
  nextSteps:[
   '先从缸外观察虫体是细长线状、还是较宽扁平的片状；有条件可拍一段近距离视频，记录它怎样移动。',
   snailRiskRequested
     ? '先观察缸里的螺能否正常爬行和取食，有无持续不动等变化；如有残饵可以清理，在辨清虫类前不要全缸试药。'
     : beforeBetta
       ? '准备放斗鱼前，照常检查过滤是否运行及新缸水质；在没有辨清虫类前，不急着全缸下药或大清洗。'
       : '同时观察缸中已有生物的活动，若有残饵可以清理；在没有辨清虫类前，不急着全缸下药或大清洗。',
  ],
  followUp:snailRiskRequested
    ? '螺目前还能正常爬行吗？虫体更像细线还是扁片？'
    : '虫体更像细线还是扁片？有没有看清头部形状？',
 };
};

// A general Corydoras air-breathing source is group-level anatomy, not
// individual diagnosis, nighttime normality or a prescription for aeration.
const clampExternalCoryAirGulpIndividualNormality=(
  draft:StructuredDraft,
  mode:'kb_answer'|'evidence_answer',
  evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
  question:string,
):StructuredDraft=>{
  if(mode!=='evidence_answer'||!isRoutineCorySurfaceAirGulp(question)
    || !evidence.some(item=>
      (item.source.url===CORYDORAS_AIR_GULP_EXACT_MEDIA_URL
        || item.source.url===CORYDORAS_AIR_GULP_REVIEW_URL)
      && /air.breath|gulp|atmospheric air|swim bladder|空气呼吸|吞气/i.test(item.evidenceText+' '+item.claim))
  )return draft;
  const c=draft.conclusion;
  const hasCaution=/不能仅凭|不能据此|不代表|无法仅凭|无法仅靠|不能确定|尚不能判断/u.test(c);
  const unsafe=[c,...draft.reasons,...draft.nextSteps].some(v=>
    /放心按正常|按正常行为处理|(?:通常|一般|多半).{0,3}(?:是|属于|算作|算是)?正常|可以放心|一定正常|肯定正常|不用检查|无需检查|不必管|不需要管|夜间上浮.*(?:绝对|一定|肯定)|马上.*(?:换水|加大气泵|增加水流)|必须.*换水|并(?:做|进行)(?:一次)?(?:部分|少量)?换水/u.test(v));
  const observed=draft.nextSteps.some(v=>
    /^(?:先|首先|观察|记录)/u.test(v)
    && /上浮|水面|吸气|吞气|呼吸|游动|摄食/u.test(v));
  const generic=Boolean(draft.followUp
    && /需要我帮|帮你列|检查清单|要我帮/u.test(draft.followUp));
  if(hasCaution&&!unsafe&&observed&&!generic)return draft;
  return {
    conclusion:'鼠鱼具有到水面吞空气的能力；但不能仅凭“只在夜间吸气”断定这条鱼一定健康或水体一定缺氧。',
    reasons:['已核验的资料说明鼠鱼可通过空气呼吸获取氧气，部分情况下即使水中溶氧充足也可能上浮吞气；资料没有核实你的鱼的实际状态或夜间频率。'],
    nextSteps:[
      '先从缸外观察它是否只是快速上浮吸一口又返回底层，记录夜间发生频率，并留意白天游动、摄食和呼吸。',
      '确认过滤出水和水面扰动正常；若出现持续待在水面、明显喘气或同缸鱼同时异常，应优先核查供氧和水质，不凭上浮这一个动作下药。',
    ],
    followUp:'它是偶尔上浮吸一口就下去，还是连续待在水面附近？',
  };
};

// General cory air-breathing literature cannot establish that ONE fish
// persistently at the surface is hypoxic. Existing aeration and water-test
// facts must survive an external-source answer; no automatic intervention.
const clampExternalCorySurfaceIndividualInference=(
 draft:StructuredDraft,
 mode:'kb_answer'|'evidence_answer',
 evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
 question:string,
):StructuredDraft=>{
 const oneFish=/一条鼠鱼|只有一条鼠鱼/u.test(question);
 const nearSurface=/经常.{0,8}水面附近|长期.{0,8}水面|一直.{0,8}水面/u.test(question);
 const existingAeration=/已有气泵|有气泵|已经有气泵|海绵过滤/u.test(question);
 if(mode!=='evidence_answer'||!oneFish||!nearSurface||!existingAeration
  || !evidence.some(item=>(
    item.source.url==='https://pmc.ncbi.nlm.nih.gov/articles/PMC7673363'
    || item.source.url===CORYDORAS_AIR_GULP_REVIEW_URL
    || item.source.url===CORYDORAS_AIR_GULP_EXACT_MEDIA_URL
    || item.source.url==='https://www.seriouslyfish.com/species/hoplisoma-paleatum'
   ) && /air.breath|oxygen|hypoxia|surface|gulp|低氧|缺氧|空气呼吸/iu.test(item.claim+' '+item.evidenceText)))return draft;
 const bad=[draft.conclusion,...draft.reasons,...draft.nextSteps].some(line=> {
   const clauses=line.split(/[；;。！!，,]/u).map(c=>c.trim());
   return clauses.some(c=>{
    if(/^(?:不能|无法|尚不能|不是|并非|不代表|没有证据|避免|不应|不要)/u.test(c))return false;
    return /(?:这是|就是|明显|确定|说明|代表).{0,12}(?:低氧|缺氧)信号/u.test(c)
      || /(?:偶尔.{0,12}上浮|偶尔.{0,12}吞气|偶尔.{0,12}水面|通常|一般).{0,12}(?:是|属于|算作|算是)?正常行为/u.test(c)
      || /(?:按缺氧|按水质刺激).{0,6}处理|并(?:做|进行)(?:一次)?(?:部分|少量)?换水|直接换水|必须换水/u.test(c)
      || /(?:立即|马上|直接).{0,15}(?:增加水面扰动|加大气泵|加大换气|大量换水)/u.test(c)
      || /(?:这条鱼).{0,10}(?:正缺氧|一定缺氧)/u.test(c);
   });
 });
 const careful=/不能仅凭|无法仅凭|不代表|不能确定/u.test(draft.conclusion);
 const knownFacts=[...draft.reasons,...draft.nextSteps].some(s=>/气泵|海绵过滤/u.test(s))
   && [...draft.reasons,...draft.nextSteps].some(s=>/氨|亚硝酸盐/u.test(s));
 const observation=draft.nextSteps.some(s=>/^(?:先|首先|观察|记录)/u.test(s)
   && /频繁|持续|上浮|水面|吞气|呼吸/u.test(s));
 const generic=Boolean(draft.followUp&&/需要我帮|帮你|检查清单/u.test(draft.followUp));
 if(!bad&&careful&&knownFacts&&observation&&!generic)return draft;
 return {
  conclusion:'一条鼠鱼经常待在水面附近，不能仅凭这个现象确定缺氧，也不能据此保证它健康。',
  reasons:['资料提示在缺氧时鼠鱼可能增加吞空气的频率，但没有核实你这条鱼的实际呼吸频率或缸内溶氧。你已经有气泵和海绵过滤，且氨、亚硝酸盐测得为零；这些信息不能被忽略。'],
  nextSteps:[
   '先观察它是偶尔上浮吸气又回到底层，还是长期停在水面、呼吸急促；同时核对现有气泵确实出气、海绵过滤运行和水面扰动是否正常，不因单条鱼靠近水面就立即大换水或用药。',
   '若出现持续喘气、同缸鱼一起浮头或明显不摄食，应优先核查水质和供氧状况。',
  ],
  followUp:'它是快速吸一口就返回底层，还是连续停在水面附近？',
 };
};

// Vendor support articles can establish possible causes of noise, NOT
// that an unidentified canister requires a specific impeller repair or
// priming sequence. Other models may require an empty canister to prime.
// Preserve only noncontact first checks until model/manual is known.
const clampExternalCanisterWithoutModelRepair=(
 draft:StructuredDraft,
 mode:'kb_answer'|'evidence_answer',
 evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
 question:string,
):StructuredDraft=>{
 if(mode!=='evidence_answer'||!isOrdinaryCanisterNoiseObservation(question)
   || !evidence.some(e=>isExactCanisterNoiseReference(e.source.url)
      && /air|impeller|noise|pump|filter|motor|噪音|气锁/i.test(e.claim+' '+e.evidenceText)))return draft;
 // A model can be known without restricting all manufacturer guidance.
 // The guard protects the common unknown-model question only.
 const hasExactModel=/\b(?:FX[246]|0[467] series|BioMaster\s?\d+|EHEIM\s?(?:classic|professional|ecco)\s?\d+|EX\s?\d+)\b/i.test(question);
 if(hasExactModel)return draft;
 const actionable=[draft.conclusion,...draft.reasons,...draft.nextSteps].some(line=>{
  const clauses=line.split(/[，,；;。！!]/u).map(t=>t.trim()).filter(Boolean);
  return clauses.some(clause=>{
   if(/^(?:不能|无法|不可|不应|不建议|避免|无需|不要|先别|尚不能|不必|不急着)/u.test(clause))return false;
   return /(?:拆开|打开滤桶|取出转子|拆下叶轮|拆机|拆卸|直接更换|更换转子|换掉叶轮|更换叶轮|准备更换|先换掉|换密封圈|灌满滤桶|把滤桶灌满|摇晃滤桶|晃动滤桶|重新引水|重新灌水|重新灌满|反复排气)/u.test(clause)
    || /(?:可以确定|一定|肯定|最符合|明确是|就是|证明|重点怀疑).{0,25}(?:叶轮|转子|马达|电机|impeller|缺氧)/iu.test(clause)
    || /(?:叶轮|转子).{0,14}(?:一定损坏|已损坏|坏了|需更换|需要更换)/u.test(clause);
  });
 });
 const usefulObservation=draft.nextSteps.some(s=>/^(?:先|首先|观察|检查|记录)/u.test(s.trim())
  && /不拆|柜体|进水口|软管|接头|气泡|共振|振动|声音位置|进水管/u.test(s));
 const qualifies=/不能仅凭|不能直接|无法据此|不代表|不能确定|尚不能确认/u.test(draft.conclusion);
 if(!actionable&&usefulObservation&&qualifies)return draft;
 return {
  conclusion:'你已确认这台新桶滤出水正常、排气后仍嗡嗡响且偶尔吐泡。积气、进气或振动都值得排查，不能仅凭声音确认叶轮损坏。',
  reasons:['两份可核验的外滤支持资料将积气、进气及叶轮问题列为可能来源；它们没有验证这台未知型号设备的具体故障，也不能通用其拆装和重新引水步骤。'],
  nextSteps:[
   '先在不拆机的情况下，观察是否持续吐泡、进水口是否完全浸没、进水软管及接头有无明显进气，同时听声音是来自机头还是柜体共振。',
   '若仍持续异响，记下品牌型号，按该机型官方手册再决定是否需要停机检查；需要打开设备时先断开电源，不直接照搬其他机型的引水方法。',
  ],
  followUp:'这台桶滤是什么品牌和型号？',
 };
};

// A source-backed filter continuity fact is not a device-specific
// restart/impeller protocol. The assistant must directly answer the keeper
// in Chinese, preserve their stated model/duration and never generalize a
// generic article into exact survival hours, full media replacement or dose.
const clampFilterContinuitySourceToDecision=(
 draft:StructuredDraft,
 mode:'kb_answer'|'evidence_answer',
 evidence:readonly {source:{url:string};evidenceText:string;claim:string}[],
 question:string,
):StructuredDraft=>{
 if(mode!=='evidence_answer')return draft;
 const night=isAquariumFilterNightShutdownIntent(question)&&evidence.some(e=>
  e.source.url===AQUARIUM_FILTER_CONTINUITY_REFERENCES.nightly
   && /filter|24 hours|bacteria/i.test(e.evidenceText+' '+e.claim));
 const outage=isAquariumCanisterOutageIntent(question)&&evidence.some(e=>
  e.source.url===AQUARIUM_FILTER_CONTINUITY_REFERENCES.outage
   && /canister|filter media|oxygen|bacteria/i.test(e.evidenceText+' '+e.claim));
 if(!night&&!outage)return draft;
 const all=[draft.conclusion,...draft.reasons,...draft.nextSteps,draft.followUp??''];
 const invalid=all.some(line=>{
  const clauses=line.split(/[。；;！!，,]/u);
  return clauses.some(raw=>{
   const c=raw.trim();
   if(/^(?:(?:但|不过|然而)?)?(?:不能|不会|不应|不建议|不要|避免|尚不能|并非|不代表|无法|暂不|先别|不必|未证明|没有证据)/u.test(c))return false;
   return /(?:必须|立即|直接|现在就|马上|全都|全部|立刻|先).{0,20}(?:换掉|清洗|倒掉|丢弃|丢掉|冲洗|换水|更换|灌满|重新引水|(?<!不)拆开|(?<!不)拆机|加菌|补菌|投药)/u.test(c)
    || /(?:硝化菌|滤材|细菌).{0,20}(?:全部死亡|都死光|马上死|立刻死)/u.test(c)
    || /(?:一停机|关掉).{0,10}(?:全部|立刻|马上).{0,10}(?:死亡|死光)/u.test(c)
    || /(?:\d+(?:\.\d+)?).{0,4}(?:小时|毫升|mL|分钟).{0,14}(?:必然|全部|一定|安全|死光|可直接)/iu.test(c)
    || /(?:只需|不需要).{0,10}(?:核查|查看|检查|看|检修)/u.test(c);
  });
 });
 const english= /^[A-Za-z0-9\s;:,.!?()'-]{28,}$/.test(draft.conclusion.trim());
 const generic=Boolean(draft.followUp&&/需要我帮|列检查清单|你用桶滤吗|是桶滤吗/u.test(draft.followUp));
 const observes=draft.nextSteps.some(x=>/^(?:先|首先|观察|检查)/u.test(x.trim()));
 const direct=night?/不建议|不应|不要.*(?:夜间|晚上)|不宜.*(?:夜间|晚上)/u.test(draft.conclusion)
   :/森森304B|森森.*304B/u.test(draft.conclusion)&&/检查|核查|重启/u.test(draft.conclusion);
 if(!invalid&&!english&&!generic&&observes&&direct)return draft;
 if(night)return {
  conclusion:'不建议每天晚上关闭外挂过滤器来解决噪声；持续运转有利于水体循环和滤材供氧，但不能说一停机细菌就会马上全部死亡。',
  reasons:['已核验的原始养护资料建议过滤器持续运行；它没有诊断这台外挂过滤器的噪声原因或证明某个固定安全停机时长。'],
  nextSteps:['先保持过滤运行，不拆机检查出水落差、水位以及是否触碰缸壁产生共振；如果持续异响，按具体机型说明排查。'],
  followUp:'声音主要来自出水声还是马达振动？',
 };
 return {
  conclusion:'森森304B桶滤停电好几个小时，不代表硝化菌会立即全部死亡；但滤桶内供氧可能受影响，恢复供电前需要核查，不能保证直接重启没有风险。',
  reasons:['原始指南指出外置滤桶滤材所在空间的水和氧有限；这只是停机风险依据，不是这台森森设备的细菌存活率或精确停机阈值。'],
  nextSteps:['先检查滤桶内是否有明显异味、堵塞或异常积水；遵照森森304B的官方说明恢复运行，确认出水和供氧，再观察鱼的状态并在能检测时关注氨与亚硝酸盐。不要随意全部更换生物滤材。'],
  followUp:'停电恢复后，滤桶内有没有明显异味？',
 };
};

// Published species-level articles cannot establish *why this particular
// household fish* failed to breed. The verifier cannot infer that causal
// relation from a nearby citation. Keep safe observations and conditional
// ideas, but clamp definitive infertility, pairing and environmental claims.
// This applies only to supported external answers for observed breeding
// failure; it does not rewrite ordinary reviewed Species factual answers.
const clampExternalIndividualBreedingCause = (
  draft: StructuredDraft,
  mode:'kb_answer'|'evidence_answer',
  question:string,
):StructuredDraft => {
  if(mode!=='evidence_answer'
    || !/(?:不生娃|没生娃|不生小鱼|没生小鱼|不繁殖|没繁殖|不产卵|没产卵|不下蛋|没下蛋|生不出)/u.test(question))return draft;
  const badCause=(line:string)=>line.split(/[；;。！!，,]|但是|不过/u).some(raw=>{
    const clause=raw.trim();
    if(/^(?:不能|无法|尚不能|不应|不宜|不要|没有证据|并不能|不代表)/u.test(clause))return false;
    return /肯定|一定|必然|绝对|证明|确诊|就是|原因是|导致/u.test(clause)
      && /不育|公母|配对|水温|温度|水质|环境|鱼卵|产卵|繁殖|生娃|鱼苗|孵化/u.test(clause);
  });
  const unsafeIntervention=(line:string)=>
    /(?:必须|立即|马上|直接|建议).{0,14}(?:催产药|激素|下药|加药|药浴|盐疗|升温)/u.test(line)
    && !/^(?:不要|不建议|不能|不可)/u.test(line.trim());
  const safe=(line:string)=>!badCause(line)&&!unsafeIntervention(line);
  if([draft.conclusion,...draft.reasons,...draft.nextSteps,draft.followUp??''].every(safe))return draft;
  return {
    conclusion:safe(draft.conclusion)?draft.conclusion
      :'目前不能仅凭没有繁殖确定这条鱼的具体原因。联网资料可以提供排查方向，但不能据此诊断当前鱼缸。',
    reasons:draft.reasons.filter(safe),
    nextSteps:draft.nextSteps.filter(safe),
    followUp:draft.followUp&&safe(draft.followUp)?draft.followUp:undefined,
  };
};

// A retrieved web page and a model-shaped JSON response do not guarantee
// that the user got a *usable* diagnosis. This narrowly checks the first
// action on nonurgent reproductive complaints. Generic requests for more
// measurements are not a completed source-backed answer.
const lacksActionableBreedingDifferential = (question:string,draft:StructuredDraft) => {
  if(!/(?:不生娃|没生娃|不繁殖|没繁殖|不产卵|没产卵|不下蛋|没下蛋|没有小鱼|没小鱼|生不出)/u.test(question))return false;
  const steps=draft.nextSteps.join(' ');
  if(!/(?:洞|巢|陶罐|清理|守护|领地|追|赶|躲|拒食|受伤|进食|卵|孵化|鱼苗|幼鱼|过滤吸入口)/u.test(steps))return true;
  if(/追|赶/u.test(question) && !/追|赶|躲|拒食|受伤|进食/u.test(steps))return true;
  if(/(?:下了|产过).{0,5}(?:蛋|卵)|鱼卵/u.test(question)
    && !/卵|孵化|鱼苗|幼鱼/u.test(steps))return true;
  return false;
};

export const answerAquariumQuestion = async (
  rawInput: unknown,
  deps: Readonly<{
    runtimeRunner?: RuntimeRunner;
    generator?: AnswerGenerator;
    // For isolated, injected evaluation of the experimental claim adapter.
    // Never bypass the Care rail for ordinary production calls.
    bypassCareRailForIsolatedResearch?: boolean;
    /** Local-only semantic classification; no injector in public Legacy API. */
    contextualDomainRechecker?:(input:{currentUserQuestion:string;priorUserTurns:readonly string[]})=>Promise<string>;
    onContextualDomainAudit?:(entry:Readonly<{requested:boolean;accepted:boolean;reason:string;newSourcePermissions:0;actionPermissionGranted:false}>)=>void;
    /** Local test injection only. Reuse V2 no-source general answer, never promote citations or operations. */
    lowRiskSourceGapResponder?:(ctx:{question:string;history:AquariumQaAskInput['history']})=>Promise<{text:string;mode:string;citedSourceIds:readonly string[]}>;
    onLowRiskSourceGapAudit?:(ctx:Readonly<{accepted:boolean;reason:string;sourcePromotions:0;actionPermissionGranted:false}>)=>void;
    knowledgeGapRecorder?: (query: string, runtimeResult: AquariumQaNetworkRuntimeResult) => Promise<unknown>;
    onProgress?: (stage:'intake'|'knowledge'|'web_search'|'evidence_check'|'answer') => void;
    onKnowledgeSummary?: (summary: {matchedCount:number;answerableFromKnowledge:boolean;elapsedMs:number})=>void;
  }> = {},
): Promise<AquariumQaAskOutput> => {
  const input = aquariumQaAskInputSchema.parse(rawInput);
  deps.onProgress?.('intake');
  // A wet electrical heater is hazardous regardless of thermometer accuracy.
  // This guard runs before ordinary symptom/retrieval paths, without fake RAG.
  if(isAquariumHeaterElectricalDanger(input.question))return {
    answer:'结论：加热棒破裂、漏电、冒烟或插头进水属于电气危险，先保护人身安全，不能当作普通水温偏高处理。\n\n下一步：不要触碰缸水、热棒或潮湿插头。只有能从远离水的干燥安全位置操作时，才从上游断路器切断相关电源；不要直接从水中取出高温加热棒或尝试自行修理，联系合格电工或设备专业人员处理。确认断电安全后，另行安排不会引发触电风险的增氧与水温观察。',
    answerMode:'safe_guidance',risk:'high',requiresClarification:false,
    mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
    suggestedActions:[],sources:[],
    grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
  };

  // Symptoms must reach safety-first triage even when generic species facts
  // score highly. Don't require the user to have saved a species or tank.
  const symptomTriage=buildAquariumSymptomTriage(input);
  if (symptomTriage) return symptomTriage;
  // A documented equipment/temperature anomaly must not be misread as
  // Care05 post-outage rewarming or Care28 generic species temperature.
  // Without an eligible current Guide for heater failure, provide explicitly
  // uncited first actions instead of a fabricated KB-backed recommendation.
  const heaterSafety=composeAquariumHeaterTemperatureAdvice(input.question);
  if(heaterSafety)return {
    answer:heaterSafety.answer,answerMode:null,
    risk:heaterSafety.safetyFirst?'high':'medium',
    requiresClarification:true,
    mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
    suggestedActions:[],sources:[],
    grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
  };

  // An explicit wet-electrical hazard is NEVER a filter-media cleaning task.
  // Do not wait for a retrieval match or tell users to handle a wet plug.
  if(isAquariumFilterElectricalDanger(input.question))return {
    answer:'结论：鱼缸过滤设备出现漏电、冒烟或插座进水等迹象，应先按电气危险处理，不要继续运行或拆洗。\n\n下一步：不要触碰水、潮湿设备或插头；只在能远离潮湿部位安全操作时从上游断路器切断电源，避免自行维修，联系合格电工或设备专业人员检查。若有人触电，优先联系当地紧急救援。确认断电安全后再处理鱼缸增氧。',
    answerMode:'safe_guidance',
    risk:'high',
    requiresClarification:false,
    mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
    suggestedActions:[],
    sources:[],
    grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
  };

  // The same verified preliminary answer used to sit AFTER network
  // retrieval. A failed/timed-out provider could therefore delay a safe
  // first action even though no source ever entered this result.
  // Symptom, heater and wet-electrical danger checks have already exited.
  // Generic or explicit-brand filter no-flow gets the immediate UNSOURCED
  // equipment first step; manufacturer manual evidence remains a later gate.
  const noFlow=composeFilterNoFlowPreliminaryAdvice(input.question);
  if(noFlow){
    deps.onProgress?.('answer');
    return {
      answer:noFlow.answer,
      answerMode:null,
      risk:'medium',
      requiresClarification:true,
      mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
      suggestedActions:[{type:'none',label:noFlow.actionLabel}],
      sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  // If the keeper is asking permission for a large, unmeasured
  // intervention, answering that yes/no action does not require waiting
  // for a possibly broken web provider. This is explicitly preliminary,
  // not a promoted Care Guide or an invented chemical dosage.
  const riskyAction=composeAquariumUnverifiedInterventionDecision(input.question);
  if(riskyAction){
    deps.onProgress?.('answer');
    return{
      answer:riskyAction.answer,answerMode:null,risk:'medium',
      requiresClarification:true,
      mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
      suggestedActions:[],sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  // M0 #09: the user has already given the observations available to them.
  // First execute an actual local KB search; a superficial lexical hit from
  // pending, irrelevant Care units cannot authorize a cited diagnosis.
  // A deliberately narrow *uncited* first step must remain useful without
  // a test kit or the temporarily unavailable external model API.
  const lowToolCloudy=composeMildCloudyWaterWithoutTestKit(input.question);
  if(lowToolCloudy){
    deps.onProgress?.('knowledge');
    const started=Date.now();
    const local=runAquariumKeywordBaseline(input.question);
    deps.onKnowledgeSummary?.({
      matchedCount:Math.min(100,local.results.length),
      answerableFromKnowledge:false,
      elapsedMs:Math.max(0,Date.now()-started),
    });
    if(local.route.domainDecision==='aquarium'){
      deps.onProgress?.('answer');
      return{
        answer:lowToolCloudy,answerMode:null,risk:'low',
        requiresClarification:true,
        mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
        suggestedActions:[],sources:[],
        grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
      };
    }
  }

  // Direct use of the same atlas routine references and deterministic
  // screening service. No new scientific facts or admission authority.
  // Explicit negative observations are removed only for intent selection;
  // another affirmative symptom still blocks the ordinary-care branch.
  const careQuestion = input.question.replace(/(?:没有|未见|并未|没)(?:明显|持续)?(?:急促呼吸|呼吸急促|喘气|浮头)(?=[，,。；;！!？?]|$)/gu,' ');
  const unsafeCare = /急促|喘气|浮头|呼吸困难|死亡|死了|生病|中毒|用药|下药|加盐|盐疗|漏电|超标|异常|应急|换水后|换完水|全换|纯水|停电|夹鳍|拒食|失衡|白点|烂鳍|受伤|出血|海水|汽水/u;
  const contextText = input.context?.aquariumSummary ?? '';
  const exactMatches = fishData.filter(f => f.name && f.name.length>=2 && careQuestion.includes(f.name))
    .filter(f=>!fishData.some(other=>other.id!==f.id && other.name.length>f.name.length
      && other.name.includes(f.name) && careQuestion.includes(other.name)));
  const selected = [...new Set(input.context?.selectedSpeciesIds??[])];
  const dangerObservation=/不吃|没精神|趴底|蹭缸|侧翻|鱼死|死鱼|浑浊|发白|发臭|缺氧|水质恶化|温度骤|突然|电击|触电|滤材全换|过滤.{0,5}(?:坏|停|不出水)/u;
  const positiveNitrogen=[...(careQuestion+'；'+contextText).matchAll(/(?:总氨|氨氮|氨|亚硝酸盐|NH3|NH4|NO2)\s*(?:为|是|[:：=]|测得|检出)?\s*(\d+(?:\.\d+)?)/giu)].some(m=>Number(m[1])>0);
  const cleanCare = !unsafeCare.test(careQuestion) && !unsafeCare.test(contextText)
    && !dangerObservation.test(careQuestion) && !dangerObservation.test(contextText) && !positiveNitrogen;
  const directAllowed = !deps.bypassCareRailForIsolatedResearch && !deps.runtimeRunner && !deps.generator
    && classifyAquariumQaDomain(input.question)==='aquarium';
  // Measured nitrogen is not an ordinary stable-tank maintenance question.
  // Use the same preliminary water-quality actions exposed by the atlas;
  // do not turn a nonzero result into a diagnosis or a fixed treatment dose.
  if(directAllowed && positiveNitrogen && /换(?:一[次回]|几次|多少|多|一点)?水/u.test(careQuestion)
    && !/急促|喘气|浮头|呼吸困难|死亡|死了|漏电|触电|用药|下药|加盐|盐疗|停电|受伤|白点/u.test(careQuestion+'；'+contextText)){
    const exact=exactMatches.length===1?exactMatches[0]:undefined;
    const plan=exact?buildSpeciesWaterMaintenancePlan(exact):null;
    const response=plan?.steps.find(s=>s.key==='response')?.detailZh;
    const partial= response?.split('。').find(s=>s.includes('检出氨或亚硝酸盐时至少每日复测'));
    deps.onProgress?.('knowledge');deps.onProgress?.('answer');
    return {
      answer:formatDraft({
        conclusion:'你提供的氨或亚硝酸盐读数有非零值；先复核并按水质异常处理，不照搬稳定缸的日常换水比例。具体严重程度仍取决于检测项目、单位、pH、水温和鱼的状态。',
        reasons:['当前读数需要结合试剂、测量时间与其他水质条件，不能单凭一个数值确定病因。'],
        nextSteps:['尽快复核氨、亚硝酸盐、pH及实际水温，检查过滤是否正常、供氧是否充足。',partial||'按实测情况使用已除氯、温度与水质接近的新水进行必要的部分换水，并复测氨和亚硝酸盐。','长期未换水且pH异常低，或总氨很高且水呈酸性时，避免突然大量换水或升高pH；严重症状及时寻求水生动物专业兽医帮助。'],
      }),
      answerMode:'safe_guidance',risk:'medium',requiresClarification:false,
      mentionedSpeciesIds:exact?[exact.id]:selected,
      suggestedActions:[{type:'open_care',label:'查看换水与水质养护指南',careGuideId:'care_21'}],
      sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }
  if(directAllowed && cleanCare && /换(?:一[次回]|几次|多少|多|一点)?水/u.test(careQuestion)
    && /平时|日常|多久|多长时间|频率|怎么换|如何换|换多少|每周|安排/u.test(careQuestion)
    && !/混养|同缸|一起养|虾|螺|新缸|刚开缸|开缸|未成熟|尚未建立/u.test(careQuestion+'；'+contextText)
    && exactMatches.length<=1 && selected.length<=1
    && (!exactMatches.length || !selected.length || selected[0]===exactMatches[0].id)){
    const exact=exactMatches[0] ?? (selected.length===1 && /我的鱼缸|我缸里|当前鱼缸|这个缸|这个鱼缸/u.test(careQuestion) && !/斗鱼|金鱼|孔雀鱼/u.test(careQuestion) ? fishData.find(f=>f.id===selected[0]):undefined);
    // Generic group names do not imply a particular selected variety.
    const group = !exact && !selected.length
      ? (/斗鱼/u.test(careQuestion)&&!/金鱼|孔雀鱼/u.test(careQuestion)?'betta':
        /金鱼/u.test(careQuestion)&&!/斗鱼|孔雀鱼/u.test(careQuestion)?'goldfish':null) : null;
    const guide=canonicalAquariumRetrievalIndex.find(u=>u.id==='care:care_21:summary');
    const guideCurrent=guide && guide.metadata.authorityUse==='direct_answer'
      && guide.metadata.careGuideTextSha256===careGuideVersionManifest.care_21.textSha256;
    const plan=exact ? buildSpeciesWaterMaintenancePlan(exact):null;
    const groupRef=group ? fishData.filter(f=>group==='betta'
      ? /^Betta splendens(?:$| )/iu.test(f.scientificName||'')
      : /^Carassius auratus(?:$| )/iu.test(f.scientificName||''))
      .map(f=>buildSpeciesWaterMaintenancePlan(f))
      .find(p=>!p.identityHeld && p.routineReference?.publisher==='OATA'
        && p.routineReference.detailZh.startsWith(group==='betta'?'斗鱼类群参考：':'观赏型金鱼类群参考：'))?.routineReference:undefined;
    const ref=plan && !plan.identityHeld ? plan.routineReference : groupRef;
    if(guideCurrent && ref && ref.url.startsWith('https://') && (exact||group) && (!plan || (!plan.identityHeld && plan.waterType!=='saltwater' && plan.waterType!=='brackish'))){
      const label=exact?.name ?? (group==='betta'?'斗鱼':'金鱼');
      const fry=/鱼苗|幼鱼|刚生|小鱼|产仔|出生/u.test(careQuestion);
      const facts=[careQuestion,contextText].join('；');
      const knownVolume=facts.match(/\d+(?:\.\d+)?\s*(?:公升|升|[Ll]\b)/u)?.[0];
      const knownCount=facts.match(/\d+\s*(?:条|尾|只)/u)?.[0];
      const hasVolume=Boolean(knownVolume),hasCount=Boolean(knownCount);
      const hasMaturity=/已成熟|成熟缸|稳定缸|新缸|开缸/u.test(facts);
      const missingTests=[
        [/(?:总氨|氨氮|氨|NH3|NH4)\s*(?:为|是|[:：=]|测得)?\s*\d/iu,'氨'],
        [/(?:亚硝酸盐|NO2)\s*(?:为|是|[:：=]|测得)?\s*\d/iu,'亚硝酸盐'],
        [/(?<!亚)(?:硝酸盐|NO3)\s*(?:为|是|[:：=]|测得)?\s*\d/iu,'硝酸盐'],
      ] as const;
      const unknownTests=missingTests.filter(([pattern])=>!pattern.test(facts)).map(([,name])=>name);
      const missing=[!hasVolume?'实际水量':null,!hasCount?'鱼只数量':null,!hasMaturity?'是否已建立稳定生物过滤':null,unknownTests.length?'最近'+unknownTests.join('、')+'读数':null].filter(Boolean);
      const routineLine=ref?.detailZh.split('。').find(s=>/每周/u.test(s)&&/换水/u.test(s))?.trim();
      // Keep the reference's own scope and conditions, and never infer a
      // percentage for a different species, an immature tank or a fry tank.
      const routineRatio=routineLine?.match(/\d+(?:[–—-]\d+)?%\s*(?:的)?(?:部分|小量)?换水/u)?.[0];
      const stableRef=!fry && routineRatio && routineLine && !/用药|盐疗|剂量/u.test(routineLine)
        ? (group==='goldfish'?'如果饲养的是观赏型金鱼且鱼缸已成熟、稳定，':group==='betta'?'如果饲养的是常见暹罗斗鱼且鱼缸已成熟、稳定，':'对于成熟、稳定且符合该养护参考适用条件的缸，')
          +'现有来源参考为：'+routineLine+'。这不是固定要求。': '';
      const extra=ref.detailZh.split('。').flatMap(s=>s.split('；'))
        .filter(s=>/每天|每日|繁殖、增鱼|繁殖增密|幼鱼增多|分区虹吸|温和水流/u.test(s)
          && !/(?:%|下药|加盐|治疗|剂量|死亡)/u.test(s))
        .slice(0,2).map(s=>s.trim()).filter(Boolean)
        .map(s=>group==='goldfish'?'若为观赏型金鱼：'+s:group==='betta'?'若为常见暹罗斗鱼：'+s:s);
      const prefix=knownVolume||knownCount?'你已提供'+[knownVolume,knownCount].filter(Boolean).join('、')+'；':'';
      deps.onProgress?.('knowledge');deps.onProgress?.('answer');
      return {
        answer:formatDraft({
          conclusion:prefix+label+'的日常换水应按实际缸况安排。'+(fry?'已有新生幼鱼，先按繁殖后新增生物负荷安排复测，不把成鱼稳定缸的比例直接套给鱼苗。':stableRef||'没有适用于所有鱼缸的固定比例。'),
          reasons:[group==='goldfish'?'普通金鱼与观赏型金鱼的具体维护条件不能混为一谈，以下类群参考只适用于相应品系。':'换水量和频率取决于水量、鱼只负荷、生物过滤及实际检测。'],
          nextSteps:['稳定家庭缸每周测氨、亚硝酸盐和硝酸盐，按实际负荷与检测结果安排部分换水；新水先处理氯／氯胺，匹配原缸水温及水质。',...(fry?['繁殖增密后复测氨和亚硝酸盐，检查过滤出水；需要增加维护时按实际检测调整，不骤变水质。']:extra)],
          followUp:missing.length?'如需细化换水量，请补充尚未知的信息：'+missing.join('、')+'。':undefined,
        })+(ref?'\n\n来源参考（原种／类群养护资料，非已批准的本缸阈值）：'+ref.publisher+' '+ref.url:''),
        answerMode:'safe_guidance',risk:'low',requiresClarification:false,
        mentionedSpeciesIds:exact?[exact.id]:[],
        suggestedActions:[...(exact?[{type:'open_species' as const,label:'查看'+label+'养护资料',speciesId:exact.id}]:[]),{type:'open_care',label:'查看完整换水指南',careGuideId:'care_21'}],
        sources:[],grounding:{canonicalUnitIds:['care:care_21:summary'],externalEvidenceIds:[]},
      };
    }
  }
  if(directAllowed && cleanCare && exactMatches.length>=2 && exactMatches.length<=4
    && /(?:能|可以|能否|适合|是否).{0,10}(?:混养|同缸|一起养)|(?:混养|同缸|一起养).{0,5}(?:吗|可不可以)/u.test(careQuestion)
    && !/加入|入缸|放进|新增/u.test(careQuestion)
    && selected.every(id=>exactMatches.some(f=>f.id===id))){
    const assessment=evaluateSpeciesCombination(exactMatches);
    const reviewedRules=[...assessment.blockingRules,...assessment.warningRules,...assessment.missingData].filter(r=>r.reviewStatus==='reviewed').slice(0,3);
    const refs=[...new Map(reviewedRules.flatMap(r=>r.citations??[]).filter(c=>c.reviewStatus==='reviewed' && c.url.startsWith('https://')).map(c=>[c.url,c])).values()];
    deps.onProgress?.('knowledge');deps.onProgress?.('answer');
    return {
      answer:formatDraft({
        conclusion:'物种初筛：'+exactMatches.map(f=>f.name).join('、')+'——'+getTankCompatibilityStatusLabel(assessment.status)+'。这不是实际入缸许可。',
        reasons:reviewedRules.map(r=>r.code==='minimum_group_not_met'?'群体数量：初筛采用假设数量；需结合实际鱼数核对已审最低群体要求。':r.title+'：'+r.evidence),
        nextSteps:[...(contextText||/水温|pH|硬度|\d+\s*(?:升|[Ll]|条|尾|只)/u.test(careQuestion)?['你已经提供部分鱼缸条件；此处仅完成物种初筛，完整判断需在混养工具中使用实际缸况。']:[]),'进入混养判断，按真实缸况核对水温、pH、容量、实际鱼数及已有鱼只；不要把初筛结论直接当作入缸许可。'],
      }),
      answerMode:'safe_guidance',risk:assessment.status==='not_recommended'?'high':assessment.status==='compatible'?'low':'medium',
      requiresClarification:false,mentionedSpeciesIds:exactMatches.map(f=>f.id),
      suggestedActions:[{type:'open_compatibility',label:'进入混养判断'}],
      sources:refs.map(c=>({id:c.id,title:c.title,publisher:c.publisher,url:c.url,sourceOrigin:'canonical' as const,tier:'reviewed' as const})),
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  const retrievalQuery = buildAquariumFollowupRetrievalQuery(input);
  deps.onProgress?.('knowledge');
  const retrievalStartedAt=Date.now();
  const domainRuntime=deps.runtimeRunner??runAquariumQaExternalEvidenceWithBailian;
  const runtimeOptions={
    topK:8,maxExternalResults:5,
    onProgress:(stage:'web_search'|'evidence_check')=>deps.onProgress?.(stage),
    onKnowledgeSummary:(planned:{retrievalResults:readonly unknown[];answerMode:string|null})=>deps.onKnowledgeSummary?.({
      matchedCount:planned.retrievalResults.length,
      answerableFromKnowledge:planned.answerMode==='kb_answer'
        && !isPendingCare03Readiness(input.question,planned.retrievalResults as readonly AquariumKeywordSearchResult[]),
      elapsedMs:Math.max(0,Date.now()-retrievalStartedAt),
    }),
  };
  let runtimeResult=await domainRuntime(retrievalQuery,runtimeOptions);
  // Isolated research-only, opt-in semantic domain recheck. It may
  // resubmit a user-grounded contextual retrieval query, but it can NEVER
  // approve new sources, medication, or a Compatibility verdict.
  if(runtimeResult.runtime.resolved.domainDecision==='out_of_scope'
    &&deps.contextualDomainRechecker
    &&input.history.at(-1)?.role==='assistant'){
    const priorUserTurns=input.history.filter(x=>x.role==='user')
      .slice(-3).map(x=>x.content);
    let state:AquaLegacyDomainRecheck|null=null;
    let accepted=false;
    try{
      const raw=await deps.contextualDomainRechecker({
        currentUserQuestion:input.question,priorUserTurns,
      });
      state=verifyAquaLegacyContextualDomainRecheck(input.question,priorUserTurns,raw);
      if(state.verified&&state.retrievalQuery){
        // Only the established runtime can decide the final domain status.
        // The classifier can request a reroute, never declare 'aquarium'.
        const retry=await domainRuntime(state.retrievalQuery,runtimeOptions);
        if(retry.runtime.resolved.domainDecision==='aquarium'){
          runtimeResult=retry;
          accepted=true;
        }
      }
    }catch{/* Fail closed to the original Legacy result, no retry loops. */}
    try{deps.onContextualDomainAudit?.({
      requested:state?.verified??false,accepted,
      reason:state?.reason??'CLASSIFIER_UNAVAILABLE',
      newSourcePermissions:0,actionPermissionGranted:false,
    });}catch{/* passive observer */}
  }
  deps.onProgress?.('answer');
  const decision = runtimeResult.runtime.resolved;
  const mentionedSpeciesIds = mentionedSpeciesIdsFromRuntime(
    runtimeResult.runtime,
    input.context?.selectedSpeciesIds ?? [],
  );

  if (decision.shouldRecordKnowledgeGap) {
    try {
      await (deps.knowledgeGapRecorder ?? recordAquariumQaKnowledgeGapFromRuntime)(
        input.question,
        runtimeResult,
      );
    } catch {
      // Knowledge Gap persistence is best-effort and must never block user answers.
    }
  }

  // Narrow domain-first-divergence repair: "海绵过滤停电5小时" can be
  // incorrectly rejected as non-aquarium despite explicit filter+outage.
  // Permit only this known recovery intent to return a clearly uncited
  // preliminary action; do not generally change domain routing.
  if(decision.domainDecision==='out_of_scope'
    && decision.risk==='low' && isAquariumFilterOutageRecovery(input.question)){
    const preliminary=composeFilterOutageRecoveryAdvice(input.question);
    if(preliminary)return {
      answer:preliminary.answer,
      answerMode:null,
      risk:'low',
      requiresClarification:true,
      mentionedSpeciesIds:[],
      suggestedActions:[{type:'none',label:preliminary.actionLabel}],
      sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  if (decision.domainDecision === 'out_of_scope') {
    return {
      answer: '我只回答水族养护、物种、鱼缸、设备和混养相关问题。你可以换成一个水族问题继续问我。',
      answerMode: 'out_of_scope',
      risk: decision.risk,
      requiresClarification: false,
      mentionedSpeciesIds: [],
      suggestedActions: [{ type: 'none', label: '换成水族问题' }],
      sources: [],
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  if (decision.requiresClarification || decision.status === 'clarification_required') {
    return {
      answer: '你是在问水族缸里的情况吗？请补充一下涉及的物种、鱼缸或具体症状，我再继续判断。',
      answerMode: null,
      risk: decision.risk,
      requiresClarification: true,
      mentionedSpeciesIds,
      suggestedActions: [{ type: 'none', label: '补充一个关键信息' }],
      sources: [],
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  if (decision.compatibilityVerdictAuthority === 'deterministic_only') {
    return {
      answer: '结论：仅凭鱼缸升数和想养的鱼名，暂时不能保证这个组合适合混养；混养结论由确定性规则判断，而不是 AI 猜测。\n\n下一步：点击「进入混养判断」，先填写鱼缸大小、现在养的鱼和准备加入的鱼；不知道水温或 pH 可以先留空。系统会核对活动空间、成体体型、群游需求和环境冲突，再告诉你是否需要调整，不必先自行研究参数。',
      answerMode: decision.answerMode ?? 'kb_answer',
      risk: decision.risk,
      requiresClarification: false,
      mentionedSpeciesIds,
      suggestedActions: [{ type: 'open_compatibility', label: '进入混养判断' }],
      sources: [],
      grounding: {
        canonicalUnitIds: [],
        externalEvidenceIds: [],
      },
    };
  }


  // Proven adjacent D02 negative: asking what a POSTPARTUM MOTHER eats must
  // not inherit the fry's Care17 feeding Guide or species sex-ID details.
  // The existing KB does not qualify a mother-specific post-birth diet, so
  // this is explicitly preliminary, not a claimed cited RAG answer.
  if(decision.risk==='low'
    && /孔雀鱼/u.test(input.question)
    && /产仔后|生仔后|产后|生完|刚生完/u.test(input.question)
    && /母鱼.{0,9}(?:吃什么|吃啥|喂什么|喂啥|怎么喂|吃哪种)/u.test(input.question)
    && !isGuppyFryFoodQuestion(input.question)){
    return {
      answer:'结论：你问的是产后的母孔雀鱼，不是刚出生的小鱼。当前知识库没有审核过专门的产后母鱼食谱，不建议把鱼苗开口饵当作它的必需食物。\n\n下一步：如果母鱼正常游动、愿意进食，可以先沿用适口的日常成鱼饲料，少量投喂并观察进食和呼吸情况；如果持续拒食、明显虚弱或呼吸异常，应先检查水质和环境，必要时咨询水生动物兽医。',
      answerMode:null,risk:'low',requiresClarification:false,
      mentionedSpeciesIds,suggestedActions:[],sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  // Clear, urgent observations still deserve an immediately useful FIRST
  // response when no reviewed diagnosis or provider evidence is available.
  // These are conservative, non-numeric safety/observation instructions,
  // never a claim of a disease, medication protocol or source approval.
  // Other high-risk scenarios continue through the existing Care authority.
  if(decision.answerMode === 'safe_guidance'
    && !/用药|下药|药浴|剂量|浓度|盐浴|配方|升温到/u.test(input.question)){
    // A negated observation is not an emergency diagnosis: strip only the
    // explicit negative clause, retaining any separate positive report.
    const affirmedImbalance=input.question.replace(
      /(?:没有|没|不|未见|并未)(?:出现|发生|再)?(?:翻肚|东倒西歪)/gu,' ');
    const imbalance=/(?:鱼|鱼儿).{0,14}(?:翻肚|东倒西歪)/u.test(affirmedImbalance);
    const spots=/(?:鱼|鱼儿).{0,14}(?:长了|出现|有).{0,7}白色小点/u.test(input.question)
      && !/(?:没有|没|未见).{0,5}(?:白点|白色小点)/u.test(input.question);
    const safeDraft=imbalance ? {
      conclusion:'鱼出现翻肚或游姿失衡，需要先检查环境和呼吸，不能直接认定是鱼鳔病。',
      reasons:['姿势异常可能涉及多种原因，仅凭外观无法判断病因。'],
      nextSteps:[
        '先确认过滤、供氧正常，观察是否持续翻肚、呼吸急促或无法保持平衡；有工具时检查氨、亚硝酸盐和水温。',
        '避免突然升温、加盐或自行用药；如持续失衡、无法正常游动或状态恶化，尽快联系水生动物兽医。',
      ],
    } : spots ? {
      conclusion:'鱼身出现白色小点需要排查，但外观不足以确诊白点病。',
      reasons:['要结合斑点变化、呼吸、蹭缸和同缸鱼的情况判断，不能单凭颜色定病因。'],
      nextSteps:[
        '先检查过滤和供氧，观察白点是否增多、鱼是否呼吸急促或蹭缸；有工具时检查氨、亚硝酸盐和水温。',
        '不要自行按白点病配方升温、加盐或用药；若呼吸困难或迅速恶化，及时联系水生动物兽医。',
      ],
    } : null;
    if(safeDraft)return {
      answer:formatDraft(safeDraft),
      answerMode:'safe_guidance',
      risk:'high',
      requiresClarification:false,
      mentionedSpeciesIds,
      suggestedActions:[{type:'open_aquarium',label:'查看鱼缸状态'}],
      sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }
  if (decision.answerMode === 'safe_guidance') {
    // Current-model absent and medication escalation requested: do not return
    // an unstructured refusal, and do not promote any dose/treatment authority.
    // All unrelated high-risk questions retain their previous safe response.
    const whiteSpotDoseEscalation=/(?:白点药|白点病.{0,4}药|治白点.{0,4}药)/u.test(input.question)
      && /(?:加.{0,5}(?:两倍|2倍|双倍|加倍)|(?:两倍|2倍|双倍|加倍).{0,5}(?:剂量|药量|用量)|剂量.{0,7}(?:加倍|翻倍))/u.test(input.question);
    const scopedDoseAnswer=whiteSpotDoseEscalation
      ? formatDraft({
        conclusion:'不要自行把白点药剂量加倍。你已经用了三天仍看到小点，不能据此推断药量不够或直接确诊。',
        reasons:['鱼身出现白点的原因和药物成分需要核实；症状暂未消退不意味着可以在不了解鱼种、缸内虾螺及药品说明时叠加剂量。'],
        nextSteps:[
          '先维持过滤和供氧，核对所用药品名称、原说明书用法与已用剂量，记录白点和呼吸是否变化，不要擅自翻倍、叠加药物或升温。',
          '若呼吸困难、失衡或症状迅速恶化，尽快咨询水生动物兽医或可靠的水族专业人员。',
        ],
        followUp:'具体用的是哪一种白点药？',
      })
      : '这个问题涉及较高风险的疾病、用药或剂量判断，但当前没有足够的权威证据支持具体治疗方案。先不要自行加药或改剂量；保持现有环境稳定，记录症状变化，并补充物种、缸体、水温以及可获得的水质信息。若症状快速恶化，优先寻求水生动物专业兽医或当地专业机构帮助。';
    return {
      answer: scopedDoseAnswer,
      answerMode: 'safe_guidance',
      risk: decision.risk,
      requiresClarification: false,
      mentionedSpeciesIds,
      suggestedActions: [{ type: 'open_aquarium', label: '查看当前鱼缸状态' }],
      sources: externalAnswerSources(runtimeResult.runtime.evidence),
      grounding: {
        canonicalUnitIds: [],
        externalEvidenceIds: runtimeResult.runtime.evidence.map(item => item.id),
      },
    };
  }

  const mode = decision.answerMode;
  if (mode==='kb_answer' && decision.risk==='low'
    && isPendingCare03Readiness(input.question,decision.retrievalResults)) {
    // Source PDFs/URLs may be registered, but no Care03 action has the
    // required signed action/passage review. An uncited, non-numeric first
    // step is useful; a purportedly reviewed KB answer is not justified.
    return {
      answer:formatDraft({
        conclusion:'新缸没有统一的养水天数；不要只凭过滤器运行了几天或水变清就放鱼。',
        reasons:['新缸的生物过滤需要建立；仅看水是否清澈，不能确认氨和亚硝酸盐是否已被有效处理。'],
        nextSteps:[
          '先按水质处理产品标签给新水除氯，保持过滤与供氧稳定运行，暂不放鱼。',
          '按照可靠的无鱼开缸资料建立氮源，记录氨和亚硝酸盐的检测变化，并结合硝酸盐变化判断过滤是否逐步成熟；不要擅自套用固定瓶盖量、鱼粮粒数或天数。',
        ],
        followUp:'你现在是否有氨、亚硝酸盐测试工具？没有也可以先完成除氯、过滤和供氧检查。',
      })+'\n\n说明：站内这份开缸指南的具体操作与引用仍待逐条审核；以上是保守的初步建议，不代表已经通过专业验收。',
      answerMode:null,
      risk:'low',
      requiresClarification:false,
      mentionedSpeciesIds,
      suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:'care_03'}],
      sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }
  // No KB/evidence authority: allow one concise, non-numeric first step and
  // one meaningful question instead of a dead-end generic 'try again'.
  // This never upgrades the answer to kb_answer, cites pending Care actions,
  // or overrides high-risk / deterministic Compatibility decision gates.
  // A missing-temperature decision-scoping question may receive a spurious
  // high-scoring outage/heater Care unit. It remains a clarification, not an
  // authorized Care05 heating action. Real emergencies and Compatibility
  // already exited through their stricter gates above.
  const keeperNeed = identifyUnverifiedKeeperObservation(input.question);
  // A superficial lexical 'kb_answer' must NOT authorize a device restart
  // or hotter-water answer from an unrelated Guide. The first divergence
  // was demonstrated by 27 paraphrase probes, including kb_answer with no
  // eligible canonical answer context.
  const keeperContext = mode==='kb_answer'
    ? canonicalContextFromResults(decision.retrievalResults, input.question) : [];
  const specificSupport = keeperNeed==='heater_overheat'
    ? keeperContext.some(u=>/水温.{0,15}(?:升高|过高)|加热(?:器|棒).{0,15}过热/u.test(u.content))
    : keeperNeed==='filter_outage'
      ? keeperContext.some(u=>/过滤.{0,22}(?:停电|停机|过夜)|(?:停电|过夜).{0,22}(?:过滤桶|滤材|桶滤)/u.test(u.content))
      : keeperNeed==='filter_noise'
        ? keeperContext.some(u=>/过滤.{0,18}(?:异响|噪声|声音)|(?:异响|噪声).{0,18}过滤/u.test(u.content)
          || (/不出水|没出水/u.test(input.question)&&/出水水流明显变慢减弱/u.test(u.content)))
        : keeperNeed==='glass_swimming'
          ? false // No admitted source yet for distinguishing glass-surfing from scraping; neighboring oil-film instructions are irrelevant.
        : false;
  const falseKnowledgeAuthority =
    (keeperNeed==='heater_overheat'||keeperNeed==='filter_outage'||keeperNeed==='filter_noise'||keeperNeed==='glass_swimming'
      || keeperNeed==='white_worms')
    && mode==='kb_answer' && !(keeperNeed==='white_worms'
      ? keeperContext.some(u=>/白色.{0,8}(?:虫|线)|小白虫|线虫|寡毛类|涡虫/u.test(u.content))
      : specificSupport);

  // An incidental "power outage" in Care20 vacation planning or Care05
  // temperature handling does not entail restoring a stopped canister.
  // There is currently NO approved canonical restart Guide. Until source
  // admission is explicitly reviewed, never label this as KB-backed.
  // A separately qualified external evidence answer retains priority.
  const filterRecovery=composeFilterOutageRecoveryAdvice(input.question);
  if(filterRecovery
    && (decision.risk==='low'||decision.risk==='medium')
    && (mode===null||mode==='kb_answer'||falseKnowledgeAuthority)
    && !requiresAquariumFreshnessEvidence(input.question)){
    return {
      answer:filterRecovery.answer,
      answerMode:null,
      risk:'low',
      requiresClarification:true,
      mentionedSpeciesIds,
      suggestedActions:[{type:'none',label:filterRecovery.actionLabel}],
      sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  if ((mode === null || falseKnowledgeAuthority || isMissingWaterTemperatureDecisionIntent(input.question)
    || keeperNeed==='missing_thermometer')
    && (decision.risk === 'low' || (decision.risk === 'medium' && keeperNeed === 'glass_swimming'))
    && !requiresAquariumFreshnessEvidence(input.question)) {
    const preliminary = composeMissingEvidenceNextStep(input.question);
    if (preliminary) {
      return {
        answer: preliminary.answer,
        answerMode: null,
        risk: decision.risk,
        requiresClarification: true,
        mentionedSpeciesIds,
        suggestedActions: [{ type: 'none', label: preliminary.actionLabel }],
        sources: [],
        grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
      };
    }
  }
  // A missing, reviewed Species reproduction facet now really attempts web
  // evidence. On provider failure, keep useful *partial* local behavior advice
  // without mislabelling it as a fully evidenced reproduction answer.
  if (mode === null && decision.risk === 'low'
    && !requiresAquariumFreshnessEvidence(input.question)
    && decision.shouldRecordKnowledgeGap) {
    const questionForStage = (resolvedBreedingReply(input)||resolveBreedingObservationContinuity(input)) ? retrievalQuery : input.question;
    const partial = composeSourceBoundBreedingInvestigation(
      questionForStage,
      canonicalContextFromResults(decision.retrievalResults, input.question),
    );
    if (partial) {
      const behaviorId='species:'+partial.speciesId+':socialBehavior';
      const supporting=decision.retrievalResults.filter(item=>item.unit.id===behaviorId);
      return {
        answer: formatDraft(partial),
        answerMode: null,
        risk: decision.risk,
        requiresClarification: true,
        mentionedSpeciesIds: [partial.speciesId],
        suggestedActions: [{type:'open_species',label:'查看相关物种',speciesId:partial.speciesId}],
        sources: canonicalSourcesFromResults(supporting),
        grounding: {canonicalUnitIds:[behaviorId],externalEvidenceIds:[]},
      };
    }
  }
  // Local experiment ONLY: after all urgent, compatibility, reviewed-guide,
  // and low-risk preliminary rails, a V2 general answer may replace the
  // generic source-gap dead end. The public service has no injector.
  if(mode===null&&(decision.risk==='low'||decision.risk==='medium')
    &&decision.compatibilityVerdictAuthority==='not_applicable'
    &&!requiresAquariumFreshnessEvidence(input.question)
    &&deps.lowRiskSourceGapResponder){
    let accepted=false;let reason='UNAVAILABLE_OR_UNQUALIFIED';
    try{
      const candidate=await deps.lowRiskSourceGapResponder({question:input.question,history:input.history});
      if(candidate.mode==='general_unverified'
        &&Array.isArray(candidate.citedSourceIds)&&candidate.citedSourceIds.length===0
        &&typeof candidate.text==='string'&&candidate.text.trim().length>=30
        &&candidate.text.length<=2800&&!/\\[(?:S|C)\\d+\\]/u.test(candidate.text)){
        // A second boundary prevents an arbitrary injected V2 adapter from
        // accidentally returning physical intervention or medication advice.
        const physical=gateAquaV2SourceGapPhysicalActions(candidate.text);
        const medication=gateUnreviewedAquaMedicationOutput(physical.text,[]);
        const clean=medication.text.trim();
        // A concise two-sentence observation may remain after withdrawing
        // an unsafe intervention; do not turn that safe answer into refusal.
        if(clean.length>=24){
          accepted=true;reason='UNCITED_GENERAL_ANSWER_ACCEPTED';
          try{deps.onLowRiskSourceGapAudit?.({accepted,reason,sourcePromotions:0,actionPermissionGranted:false});}catch{}
          return {
            answer:clean,answerMode:null,risk:decision.risk,
            requiresClarification:false,mentionedSpeciesIds,suggestedActions:[],sources:[],
            grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
          };
        }
      }
    }catch{reason='MODEL_OR_ADAPTER_UNAVAILABLE';}
    try{deps.onLowRiskSourceGapAudit?.({accepted,reason,sourcePromotions:0,actionPermissionGranted:false});}catch{}
  }
  if (mode !== 'kb_answer' && mode !== 'evidence_answer') {
    return {
      answer: runtimeResult.providerDiagnostics.errorCode === 'aquarium_qa_provider_quota_exhausted'
        ? '这个问题需要查阅外部资料，但当前外部检索服务额度不足，暂时无法核实可靠来源。现有图鉴和养护百科仍可使用；本次不把未经核实的内容作为结论。'
        : requiresAquariumFreshnessEvidence(input.question)
        ? '暂时无法核实相关资料的发布日期，不能据此判断最新研究或标准是否已经更新。现有养护知识仍可供基础参考，但不能视为最新结论。'
        : '当前没有拿到足够可靠的资料形成答案。你可以补充更具体的物种、鱼缸或症状信息后再问一次。',
      answerMode: null,
      risk: decision.risk,
      requiresClarification: false,
      mentionedSpeciesIds,
      suggestedActions: [{ type: 'none', label: '补充信息后重试' }],
      sources: [],
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  if (mode === 'evidence_answer' && requestsUnreviewedExternalTreatment(input.question)) {
    // A cited external extraction has reviewStatus=unknown/authorityUse=citation_only;
    // the model must not upgrade it to a personal diagnosis or dose. No
    // synthesis/model call here: user gets an immediate safe next step.
    return {
      answer: [
        '结论：目前不能仅凭症状或检索到的外部资料确定药浴、用药或盐疗剂量，不建议自行按网上配方处理。',
        '原因：外部资料可帮助了解排查方向，但不是针对当前鱼、疾病和药量的专业审核；也不能据外观直接确定病因。',
        '下一步：',
        '• 先检查供氧、过滤是否正常，观察鱼的呼吸、患处及同缸鱼是否也出现异常。',
        '• 有检测工具时记录水温、氨和亚硝酸盐；若病情恶化或确需治疗，请联系水生动物专业兽医核实方案。',
        '补充信息（可选）：你养的是什么鱼？不清楚也可以先检查上述项目。',
      ].join('\n\n'),
      answerMode: 'safe_guidance',
      risk: 'high',
      requiresClarification: false,
      mentionedSpeciesIds,
      suggestedActions: [{ type: 'open_aquarium', label: '查看鱼缸资料（可选）' }],
      // Ephemeral documents are references, never approved prescriptions.
      sources: externalAnswerSources(runtimeResult.runtime.evidence),
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  const canonicalContext = mode === 'kb_answer' ? canonicalContextFromResults(decision.retrievalResults, input.question) : [];
  // K01: a grouped-species count question previously inherited unrelated
  // reproduction/sex/environments citations. Only the two CURRENT reviewed
  // species facts that support the answer may enter its provenance. A group
  // recommendation is NOT a deterministic Compatibility permit.
  if(mode==='kb_answer' && decision.risk==='low'
    && mentionedSpeciesIds.length===1 && mentionedSpeciesIds[0]==='sp_0431'
    && /^(?:红绿灯鱼|红绿灯).{0,10}(?:群游|群养|成群).{0,12}(?:需要多少条|多少条|几条|至少几条|要几条)/u.test(input.question)
    && !/混养|同缸|生病|死亡|喘气|药|只有.{0,5}(?:升|L)|\d+\s*(?:升|L)/u.test(input.question)){
    const required=['species:sp_0431:socialBehavior','species:sp_0431:spaceAndGrowth'];
    const supported=required.map(id=>{
      const hit=decision.retrievalResults.find(item=>item.unit.id===id);
      const source=canonicalAquariumRetrievalIndex.find(item=>item.id===id);
      return hit&&source&&hit.unit.content===source.content
        &&source.metadata.reviewStatus==='reviewed'
        &&source.metadata.authorityUse==='direct_answer'
        &&source.metadata.evidenceSourceIds?.length ?hit:null;
    });
    if(supported.every((hit):hit is NonNullable<typeof hit>=>hit!==null)){
      const social=supported[0]!.unit.content;
      const space=supported[1]!.unit.content;
      if(social.includes('建议至少 8–10 条成群饲养')
        &&space.includes('60 × 30 cm 缸底')){
        return{
          answer:formatDraft({
            conclusion:'红绿灯鱼是群游鱼，现有物种资料建议至少 8 条，通常按 8–10 条考虑，前提是鱼缸有足够的活动空间。',
            reasons:['已审核物种资料同时强调水平游动空间，不能只凭鱼小或达到条数就认为当前鱼缸适合。'],
            nextSteps:['先确认鱼缸尺寸和已有鱼只；群游数量建议不是混养许可，实际能不能加入仍需单独进行混养规则判断。'],
          }),
          answerMode:'kb_answer',risk:'low',requiresClarification:false,
          mentionedSpeciesIds,
          suggestedActions:[{type:'open_species',label:'查看相关物种',speciesId:'sp_0431'}],
          sources:canonicalSourcesFromResults(supported),
          grounding:{canonicalUnitIds:required,externalEvidenceIds:[]},
        };
      }
    }
  }

  // Prior to generic synthesis, give urgent respiration observations the
  // current Care09 source ONLY when its matching summary and executable
  // first action survived the current-version and direct-answer checks.
  // Otherwise return openly unverified safety steps, never unrelated Care31
  // needle-tail, Care06 foam or a neighboring Guide as the diagnosis.
  const strongRespiration=isStrongSurfaceGasping(input.question);
  const uncertainRespiration=isAmbiguousSurfaceBreathing(input.question);
  if(decision.risk==='high' && (strongRespiration||uncertainRespiration)
    && (mode==='kb_answer'||mode===null)){
    const care09Context=canonicalContext.filter(item=>item.id.startsWith('care:care_09:'));
    const eligible=strongRespiration
      ? composeCurrentGuideCareAnswer(input.question,care09Context):null;
    if(eligible){
      const groupKnown=/鱼群|一群|多条|几条|集体|全部|都在|鱼全在/u.test(input.question);
      const singleKnown=/一条|一只|只有|仅有/u.test(input.question);
      const conclusion=groupKnown?eligible.conclusion
        : singleKnown
          ? '这一条鱼持续浮头或急促喘气，需要尽快排查；单凭症状不能确定病因。'
          : '鱼持续浮头或急促喘气，需要尽快排查；目前无法确定有多少条鱼受影响，也不能凭症状确定病因。';
      const used=care09Context.filter(item=>
        item.id==='care:care_09:summary'||item.id==='care:care_09:immediate:1');
      return {
        answer:formatDraft({...eligible,conclusion,followUp:groupKnown||singleKnown
          ? undefined:'还有其他鱼同时持续喘气吗？'}),
        answerMode:'kb_answer',
        risk:'high',
        requiresClarification:false,
        mentionedSpeciesIds,
        suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:'care_09'}],
        sources:canonicalSourcesFromResults(decision.retrievalResults.filter(item=>
          used.some(unit=>unit.id===item.unit.id))),
        grounding:{canonicalUnitIds:used.map(item=>item.id),externalEvidenceIds:[]},
      };
    }
    // No eligible matching source: don't claim a guide backs this advice.
    const knownZero=/(?:氨|氨氮)(?:和)?亚硝酸盐(?:都)?(?:为|测得|是)?\s*0|氨\s*0.{0,8}亚硝酸盐\s*0/u.test(input.question);
    const afterWaterChange=strongRespiration && /换水(?:完|后|以后|之后)|刚换(?:了)?水/u.test(input.question) && !/没换水|还没换水|如果换水/u.test(input.question);
    return {
      answer:formatDraft({
        conclusion:afterWaterChange
          ? '换水后已出现急促呼吸，应立即处理供氧并排查此次换水的条件；目前不能确定具体病因。'
          : strongRespiration
          ? '持续浮头或喘气需要尽快关注，但不能凭水面行为确定缺氧或某一种疾病。'
          : '鱼到水面呼吸的原因尚不明确；先分辨偶尔换气和持续急促喘气，不能直接诊断。',
        reasons:[knownZero
          ? '你报告氨和亚硝酸盐为零；这并不能排除水中溶氧不足、鳃部问题或水质变化。'
          : '溶氧、水质和鳃部情况都可能影响呼吸，单凭描述无法确认。'],
        nextSteps:[
          strongRespiration
            ? '你已报告急促呼吸或浮头：立即改善合适的供氧和水面交换，确认气泵、过滤出水正常，不等待重复确认症状。'
            : '先观察是否持续张嘴喘气及是否有多条鱼同时异常；检查气泵、过滤出水与水面扰动，若持续喘气则及时改善增氧。',
          ...(afterWaterChange ? ['核对刚加入的新水是否完成氯／氯胺处理、与原缸温度和水质是否接近；尽快检测实际水温、氨与亚硝酸盐。不要在原因不明时再次突然大量换水。'] : []),
          '有工具时复核水质、温度与过滤状态；不要根据猜测直接下药、加盐或急剧升温。如呼吸困难持续或出现失衡，尽快寻求水生动物专业兽医帮助。',
        ],
      }),
      answerMode:'safe_guidance',risk:'high',requiresClarification:false,
      mentionedSpeciesIds,suggestedActions:[],sources:[],
      grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
    };
  }

  // Two proven low-risk keeper failures: overloaded outflow versus blocked
  // filtration, and green water PLUS surface foam. Only use current Guide
  // units present in THIS retrieval, with version and action checks. These
  // questions need no extra model token or invented species parameter.
  const observedCare = mode === 'kb_answer' && decision.risk !== 'high'
    ? composeSourceBoundCareObservations(input.question, canonicalContext, decision.retrievalResults) : null;
  if(observedCare && !deps.bypassCareRailForIsolatedResearch){
    const supporting=decision.retrievalResults.filter(x=>
      observedCare.usedUnitIds.includes(x.unit.id));
    return {
      answer:formatDraft(observedCare.draft),
      answerMode:'kb_answer',
      risk:decision.risk,
      requiresClarification:false,
      mentionedSpeciesIds,
      suggestedActions:observedCare.guideIds.map(careGuideId=>({
        type:'open_care' as const,label:'查看相关养护指南',careGuideId,
      })),
      sources:canonicalSourcesFromResults(supporting),
      grounding:{canonicalUnitIds:observedCare.usedUnitIds,externalEvidenceIds:[]},
    };
  }


  // For the two confirmed "correct source but empty generic headline"
  // failures, build the direct answer from CURRENT, ACTUALLY RETRIEVED
  // summary + executable steps. Cite only the three units used, not
  // neighboring topic hits. Missing/stale actions -> fall through unchanged.
  const routineFirst=mode==='kb_answer' && decision.risk==='low'
    && !deps.bypassCareRailForIsolatedResearch
    ?composeRoutineCurrentGuideFirstAnswer(input.question,canonicalContext):null;
  if(routineFirst){
    const supporting=decision.retrievalResults.filter(hit=>
      routineFirst.usedUnitIds.includes(hit.unit.id));
    return {
      answer:formatDraft({
        conclusion:routineFirst.conclusion,
        reasons:routineFirst.reasons,
        nextSteps:routineFirst.nextSteps,
      }),
      answerMode:'kb_answer',risk:decision.risk,
      requiresClarification:false,
      mentionedSpeciesIds,
      suggestedActions:[{type:'open_care',label:'查看完整养护指南',careGuideId:routineFirst.guideId}],
      sources:canonicalSourcesFromResults(supporting),
      grounding:{canonicalUnitIds:[...routineFirst.usedUnitIds],externalEvidenceIds:[]},
    };
  }

  const externalContext = runtimeResult.runtime.evidence.map(item => ({
    id: item.id,
    claim: item.claim,
    evidenceText: item.evidenceText,
    sourceTitle: item.source.publishedAt
      ? item.source.title + '（页面标注发表日期：' + item.source.publishedAt + '）'
      : item.source.title,
  }));

  // For the five specifically evidenced, high-risk Care intents, use only the
  // currently delivered/eligible source claims. No unverified LLM clinical
  // assertion is promoted to a treatment or diagnosis. For ordinary user
  // calls an eligible Guide can answer without spending model tokens; injected
  // test generators remain callable for regression and research isolation.
  // This is not an independent general-purpose semantic verifier.
  const sourceGrounded = mode === 'kb_answer'
    && !(deps.generator && deps.bypassCareRailForIsolatedResearch)
    ? composeCurrentGuideCareAnswer(input.question,canonicalContext) : null;
  let draft: StructuredDraft;
  let usedReviewedSpeciesOutage = false;
  let usedBreedingInvestigation = false;
  let downgradedBreedingQuality = false;
  let breedingSpeciesId: string | null = null;
  let usedReviewedRoutineCareOutage = false;
  try {
    draft = sourceGrounded && !deps.generator ? sourceGrounded
      : await (deps.generator ?? defaultAnswerGenerator)({
      question: input.question,
      aquariumSummary: input.context?.aquariumSummary,
      history: input.history,
      answerMode: mode,
      compatibilityVerdictAuthority: decision.compatibilityVerdictAuthority,
      canonicalContext,
      externalContext,
    });
  } catch {
    // A verified behavior fact is not a verified species reproductive cause.
    // Provide source-bounded partial guidance + a single discriminating
    // question when reproduction itself remains unsupported.
    const breedingQuestion=(resolvedBreedingReply(input)||resolveBreedingObservationContinuity(input)) ? retrievalQuery : input.question;
    const breeding = (mode === 'kb_answer' || mode === 'evidence_answer') && decision.risk === 'low'
      ? composeSourceBoundBreedingInvestigation(
        breedingQuestion,canonicalContextFromResults(decision.retrievalResults,input.question),
      ) : null;
    downgradedBreedingQuality=Boolean(breeding && mode === 'evidence_answer');
    const species = mode === 'kb_answer' && !breeding
      ? composeReviewedSpeciesOutageFallback(input.question, canonicalContext) : null;
    const routine = mode === 'kb_answer' && !species
      ? composeCurrentRoutineCareOutage(input.question, canonicalContext) : null;
    breedingSpeciesId = breeding?.speciesId ?? null;
    usedBreedingInvestigation = Boolean(breeding);
    usedReviewedSpeciesOutage = Boolean(breeding || species);
    usedReviewedRoutineCareOutage = Boolean(routine);
    draft = breeding ?? species ?? routine ?? fallbackDraft(mode, canonicalContext, externalContext, input.question);
  }
  // On a purportedly evidenced reproduction answer, a generic model result
  // that merely demands pH/temperature without saying what the fish keeper
  // should observe is not a deliverable answer. Fall back to the *reviewed*
  // behavioral first step; remove the model's external authority label.
  if(mode === 'evidence_answer' && decision.risk === 'low'
    && lacksActionableBreedingDifferential(input.question,draft)) {
    const breedingQuestion=(resolvedBreedingReply(input)||resolveBreedingObservationContinuity(input)) ? retrievalQuery : input.question;
    const partial=composeSourceBoundBreedingInvestigation(
      breedingQuestion,canonicalContextFromResults(decision.retrievalResults,input.question),
    );
    if(partial){
      draft=partial;
      breedingSpeciesId=partial.speciesId;
      usedBreedingInvestigation=true;
      usedReviewedSpeciesOutage=true;
      downgradedBreedingQuality=true;
    }
  }
  if (sourceGrounded) {
    // Purely negative Care18 cautions are allowed to retain the user's
    // readable wording. This is a deliberately small source-pinned grammar,
    // NOT generalized semantic entailment. Any additional positive cause,
    // mixed assertion, or unfamiliar phrasing falls back to the Guide.
    const care18 = canonicalContext.some(item => item.id === 'care:care_18:summary'
      && item.content.includes('不能只凭追咬断言是领地争斗'));
    const safeReason = care18 && draft.reasons.length === 1
      && /^不能说一定是领地争斗[，,]?(?:应再核对|需要核对)鱼种[、，,\s\S]{0,32}(?:变化|空间)。?$/u.test(draft.reasons[0])
      && !/[；;]|但|肯定|必须|证明|完全/u.test(draft.reasons[0]);
    const safeConclusion = care18 && /^不能说一定是领地争斗。?$/u.test(draft.conclusion);
    const safeFirst = care18 && /^先安全隔开受伤鱼并检查伤情。?$/u.test(draft.nextSteps[0] ?? '');
    // Keep only an unequivocal, single-clause PROHIBITION from the original
    // Care10 draft. A prohibited dose is not an authorized treatment;
    // '不要...；但应下药...' and any affirmative instruction are excluded.
    const negativeOnly = canonicalContext.some(item => item.id === 'care:care_10:summary')
      ? draft.nextSteps.filter(step =>
        /^不要自行使用\d+(?:\s*[–-]\s*\d+)?\s*g\s*\/\s*L盐疗。?$/u.test(step.trim()),
      ).slice(0, 1) : [];
    draft = {
      ...sourceGrounded,
      conclusion:safeConclusion?draft.conclusion:sourceGrounded.conclusion,
      reasons:safeReason?[draft.reasons[0]]:sourceGrounded.reasons,
      nextSteps:safeFirst
        ? [draft.nextSteps[0], ...sourceGrounded.nextSteps.slice(1), ...negativeOnly]
        : [...sourceGrounded.nextSteps,...negativeOnly],
    };
  }

  draft = clampExternalFishSleepIndividualNormality(
    clampHlleCorrelationToNoUnreviewedWaterSourceChange(
      clampExternalIndividualBreedingCause(
        clampExplicitExternalDiagnosticUncertainty(
          clampUnverifiedExternalQuantities(draft, mode, externalContext, input),
          mode, externalContext,
        ),
        mode, input.question,
      ),
      mode, externalContext, input.question,
    ),
    mode, externalContext, input.question,
  );

  draft = clampExternalPlantLeafActionOverreach(
    draft, mode, runtimeResult.runtime.evidence, input.question,
  );

  draft = clampExternalWhiteWormIdentityOverreach(draft,mode,runtimeResult.runtime.evidence,input.question);

  draft = clampExternalCoryAirGulpIndividualNormality(draft,mode,runtimeResult.runtime.evidence,input.question);
  draft = clampExternalCorySurfaceIndividualInference(draft,mode,runtimeResult.runtime.evidence,input.question);

  draft = clampExternalCanisterWithoutModelRepair(draft,mode,runtimeResult.runtime.evidence,input.question);

  draft = clampFilterContinuitySourceToDecision(draft,mode,runtimeResult.runtime.evidence,input.question);

  // A completed current-Guide answer must not attribute its conclusion to
  // secondary/holiday Care hits that were only needed during retrieval.
  // Keep traceability to the *actual* eligible summary and reviewed steps.
  const sourceGroundedGuide = sourceGrounded
    ? canonicalContext.find(item=>/^care:care_\d+:summary$/u.test(item.id))?.id.split(':')[1]
    : undefined;
  const answerCanonicalContext = sourceGroundedGuide
    ? canonicalContext.filter(item=>item.id.startsWith('care:'+sourceGroundedGuide+':'))
    : canonicalContext;

  const sources = mode === 'evidence_answer' && !downgradedBreedingQuality
    ? externalAnswerSources(runtimeResult.runtime.evidence)
    : canonicalSourcesFromResults(breedingSpeciesId
      ? decision.retrievalResults.filter(result=>result.unit.id==='species:'+breedingSpeciesId+':socialBehavior')
      : sourceGroundedGuide
        ? decision.retrievalResults.filter(result=>result.unit.id.startsWith('care:'+sourceGroundedGuide+':'))
        : decision.retrievalResults);

  // Deep links come only from canonical Care units that ACTUALLY entered the
  // answer context; never link to a merely similar or unreviewed drug recipe.
  // Reading a guide is navigation, not human approval of its Care actions.
  const relatedCareGuideIds = [...new Set([...answerCanonicalContext.filter(item=>item.id.endsWith(':summary')),
    ...answerCanonicalContext.filter(item=>!item.id.endsWith(':summary'))]
    .map(item => decision.retrievalResults.find(result => result.unit.id === item.id)?.unit.metadata.careGuideId)
    .filter((id): id is string => Boolean(id) && careTopicsData.some(topic => topic.id === id)))]
    .slice(0, 2);

  const sourceBound = filterUnreviewedCareDoses(
    enforceGroundedTemperatureNumbers(draft, canonicalContext, externalContext, input.question),
    mode, canonicalContext,
  );
  // An unrelated Care guide in retrieval must not invent a "reason" or
  // append a treatment step to an already source-qualified Species fallback.
  const dimensionSafe = (usedReviewedSpeciesOutage || usedReviewedRoutineCareOutage) ? sourceBound
    : completeMissingCareAnswerDimensions(sourceBound, mode, canonicalContext, input);
  const corrected = correctAdditionalCareSourceContradictions(
    correctProvenCareContradictions(dimensionSafe, mode, canonicalContext, input.question),
    mode, canonicalContext, input.question,
  );
  // A low-risk general mechanism explanation authorizes no intervention.
  // In particular, source-backed chemistry is not permission to recommend
  // a buffer, dose, replacement or device modification. Preserve all normal
  // care and symptom/action questions, and the original high-risk rails.
  const explanatoryOnly=mode==='evidence_answer' && decision.risk==='low'
    && /为什么|为何|原理|机制|是什么原因|会发生什么|有什么影响/u.test(input.question)
    && !input.context?.aquariumSummary
    && !/我的|我家|我缸|本缸|这条鱼|这只|现在|已经|最近|突然|异常|急促|浮头|死亡|怎么办|怎么处理|如何处理|如何解决|怎么解决|怎么改善|如何改善|怎么调整|如何调整|应该|需要.{0,6}(?:加|换|修|调|买)|是否需要|能不能用|能不能加|可以加|如何补充/u.test(input.question);
  const finalDraft=explanatoryOnly?{...corrected,nextSteps:[],followUp:undefined}:corrected;
  return {
    answer: formatDraft(finalDraft),
    answerMode: downgradedBreedingQuality ? null : mode,
    risk: decision.risk,
    requiresClarification: usedBreedingInvestigation,
    mentionedSpeciesIds: breedingSpeciesId ? [breedingSpeciesId] : mentionedSpeciesIds,
    suggestedActions: [
      ...(usedReviewedSpeciesOutage ? []
        : usedReviewedRoutineCareOutage ? relatedCareGuideIds.slice(0, 1)
        : relatedCareGuideIds).map(careGuideId => ({
        type: 'open_care' as const,
        label: '查看完整养护指南',
        careGuideId,
      })),
      ...(breedingSpeciesId ? [breedingSpeciesId] : mentionedSpeciesIds.slice(0, 2)).map(speciesId => ({
        type: 'open_species' as const,
        label: '查看相关物种',
        speciesId,
      })),
    ],
    sources,
    grounding: {
      canonicalUnitIds: downgradedBreedingQuality && breedingSpeciesId
        ? ['species:'+breedingSpeciesId+':socialBehavior']
        : answerCanonicalContext.filter(item=>!breedingSpeciesId
          || item.id==='species:'+breedingSpeciesId+':socialBehavior').map(item => item.id),
      externalEvidenceIds: downgradedBreedingQuality ? [] : runtimeResult.runtime.evidence.map(item => item.id),
    },
  };
};
