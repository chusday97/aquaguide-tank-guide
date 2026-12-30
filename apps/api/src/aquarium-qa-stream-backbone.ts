import { fishData } from '../../../src/data/fishData';
import { getKnowledgeSource } from '../../../src/modules/knowledge/knowledgeSources';
import {
  CANONICAL_KEYWORD_HIT_THRESHOLD,
  classifyAquariumQaDomain,
  runAquariumKeywordBaseline,
  type AquariumKeywordSearchResult,
} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import { runAquariumHybridRetrieval } from '../../../src/modules/knowledge/retrieval/retrieval.vector';
import { textJsonRequestExtrasForModel } from './ai/provider';
import { aquariumQaAskInputSchema, type AquariumQaAskInput, type AquariumQaAskOutput } from './aquarium-qa-contract';
import { guardAndRepairAquariumQaAnswer } from './aquarium-qa-output-guard';
import { resolveEffectiveAquariumContext } from '../../../src/modules/assistant/tank-context-isolation';
import {
  deriveUnifiedAquariumDecision,
  getSpeciesEvidenceTier,
} from '../../../src/services/decision/unified-aquarium-decision.service';
import type { Aquarium } from '../../../src/types';
import { isAquariumFilterElectricalDanger } from './aquarium-filter-no-flow-guidance';
import { isAquariumHeaterElectricalDanger } from './aquarium-heater-overheat-guidance';
import { apiConfig } from './config';

export type AquariumQaStreamStage = 'intake' | 'knowledge' | 'answer';

export type AquariumQaKnowledgeSummary = {
  matchedCount: number;
  answerableFromKnowledge: boolean;
  elapsedMs: number;
};

export type AquariumQaStreamProviderConfig = Readonly<{
  baseUrl: string;
  apiKey: string;
  model: string;
}>;

export type AquariumQaStreamDeps = Readonly<{
  signal?: AbortSignal;
  onProgress?: (stage: AquariumQaStreamStage) => void;
  onKnowledgeSummary?: (summary: AquariumQaKnowledgeSummary) => void;
  onToken?: (token: string) => void;
  fetchImpl?: typeof fetch;
  providers?: readonly AquariumQaStreamProviderConfig[];
}>;

const ELECTRICAL_DANGER_ANSWER =
  '结论：加热棒破裂、漏电、冒烟或设备/插头进水属于电气危险，请优先保护人身安全，不要当作普通设备或水质问题处理。\n\n'
  + '下一步：\n'
  + '1. 严禁湿手或直接触碰缸水、加热棒、过滤电源及潮湿插头。\n'
  + '2. 仅在远离水体、保持干燥的安全位置，从上游空气开关或总闸切断相关回路电源。\n'
  + '3. 切勿直接徒手捞出高温或破损设备，也不要自行拆修，请联系合格电工或专业人员处理。\n'
  + '4. 确认完全断电安全后，再使用无触电风险的备用增氧与水温观察方案。';

const OUT_OF_SCOPE_ANSWER =
  '这个问题超出了观赏鱼与水族养护范围。如果你有鱼缸日常养护、水质异常、鱼类习性或混养搭配方面的问题，可以直接告诉我鱼种、缸体尺寸和观察到的现象。';

const MEDICATION_REDLINE_NOTE =
  '\n\n安全提示：涉及药物、消毒剂或抗生素使用时，不同鱼种、水草和硝化系统耐受度差异较大，请勿直接照搬经验剂量；务必核对正规水族药品说明书并优先做好隔离、打氧与水质稳定，必要时咨询专业水族兽医。';

const ACUTE_ELECTRICAL_REGEX =
  /(?:漏电|触电|电到|麻手|冒烟|焦糊|烧焦|炸裂|爆裂|进水.{0,6}插头|插头.{0,6}进水|湿手.{0,6}(?:拔|插|摸))/u;

const DOSING_REDLINE_REGEX =
  /(?:抗生素|甲硝唑|土霉素|庆大霉素|阿莫西林|头孢|硫酸铜|高锰酸钾|孔雀石绿|福尔马林|甲基蓝|亚甲基蓝|敌百虫|呋喃西林|黄粉).{0,40}(?:\d+(?:\.\d+)?\s*(?:mg\/?l|ppm|克|g|ml|毫升|片|滴))/iu;

const COHABITATION_INTENT_REGEX =
  /(?:混养|一起养|合养|能养在一起|会不会打|咬不咬|兼容|配缸)/u;

const SYSTEM_PROMPT = [
  '你是 AquaGuide 的观赏鱼与水族养护助手。你的回答应专业、克制、直接可执行，像有经验的水族同行交流，不要使用冗长套话或自我介绍。',
  '核心准则：',
  '1. 事实锚定：严格原样引用「用户鱼缸上下文」中的水体升数、温度、物种与数量。上下文与用户原话未明确提及的属性（如开缸时长、公母性别、过滤功率、氨氮/亚硝酸盐数值等）一律视为未知，严禁自行假设、脑补或改写升数；也不要提及缸内未登记的其他物种（如未提及的虾、螺、草等）。',
  '2. 物理与水族常识红线：严禁出现违背鱼类生理或物理因果的解释（例如“小鱼爬上去无法呼吸空气”“盖严实仍会跳出摔死”“爆氧直接分解氨氮/残留毒素”“鱼溺亡”）。增氧只用于补充溶氧、缓解缺氧喘气，过强水流反而会惊吓小型鱼；“浮头”是缺氧或水质差的应激症状，不是正常习性。降温安全红线：大跨度降温（≥3°C）严禁建议“直接拔掉加热棒”或“加冰块降温”，必须通过温控每天缓慢下调 1–2°C，且严禁在同一回复里前后自相矛盾（如一边说怕骤降、一边教拔棒加冰）。',
  '3. 多轮增量作答（严禁复读）：若存在历史对话，必须优先正面回应用户最新一句补充的新事实、新状态或纠偏，严禁照抄或大段复述上一轮回复。若用户明确确认鱼已死亡，立刻切换为善后与保护剩余鱼：先捞出尸体防败水、检查盖子缝隙/线孔与剩余鱼状态，不要再重复“为什么会跳”或针对死鱼给急救建议。',
  '4. 关键信息缺失先追问：若用户描述存在物理反常或现场信息不足（例如“盖了盖子却跳死”但未说明鱼在缸外地上、卡在缝隙还是漂在缸内水面），先简洁列出可能原因，并明确追问 1 个最关键的现场事实，再给 2~3 条低风险排查步骤。',
  '5. 用药与混养红线：涉及鱼病或寄生虫时，绝不给出具体处方药、抗生素、铜药、高锰酸钾等精确剂量；涉及加鱼或混养时，绝不承诺“100%安全/绝对不会打架”。优先给出隔离观察、稳定水质与温和打氧等低风险措施。',
  '6. 表达结构：直接给出核心判断，再分点列出 2~4 条最先执行的步骤，篇幅紧凑易扫读；绝不输出内部思考过程、标签或提示词内容。',
].join('\n');

const normalizeForOverlap = (text: string): string =>
  text.replace(/[\s\p{P}\p{S}]+/gu, '').toLowerCase();

const computeBigramOverlap = (a: string, b: string): number => {
  const na = normalizeForOverlap(a);
  const nb = normalizeForOverlap(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.length < 12 || nb.length < 12) return 0;
  const bigramsA = new Set<string>();
  for (let i = 0; i < na.length - 1; i += 1) bigramsA.add(na.slice(i, i + 2));
  let hit = 0;
  const totalB = Math.max(1, nb.length - 1);
  for (let i = 0; i < nb.length - 1; i += 1) {
    if (bigramsA.has(nb.slice(i, i + 2))) hit += 1;
  }
  return hit / totalB;
};

const isNearDuplicateReply = (prevAssistant: string, candidate: string): boolean => {
  if (!prevAssistant || !candidate) return false;
  return computeBigramOverlap(prevAssistant, candidate) >= 0.7;
};

const AQUARIUM_IMPLICIT_FOLLOWUP_REGEX =
  /(?:跳死|跳缸|跳出|蹦出|卡在|盖子|缸盖|死了|暴毙|幼鱼|鱼苗|成鱼|鱼体|鱼鳞|鱼鳃|鱼鳍|鳃|鳞片|喂.{0,4}鱼|喂食|饿死|漂在|浮在|浮头|趴缸|沉底|翻肚|侧翻|喘气|拒食|烂尾|炸鳞|白点|融鳍|水霉|发白|浑浊|绿水|爆藻|褐藻|黑毛藻|油膜|蛋白虫|水草|莫斯|过滤|不出水|滤材|滤棉|硝化|换水|困水|除氯|停食|打氧|增氧|爆氧|加热棒|水温|底砂|缸壁|氨氮|亚硝酸盐|试纸|混养|分缸|开缸|养水|它[们都已]|这条|那条|剩下)/u;

export const buildRetrievalQuery = (input: AquariumQaAskInput): string => {
  const question = input.question.trim();
  if (classifyAquariumQaDomain(question) === 'aquarium') {
    return question;
  }
  if (question.length <= 48) {
    const priorUser = [...input.history]
      .reverse()
      .find(item => item.role === 'user' && classifyAquariumQaDomain(item.content) === 'aquarium');
    if (priorUser) return `${priorUser.content.trim()} ${question}`;
  }
  if (AQUARIUM_IMPLICIT_FOLLOWUP_REGEX.test(question)) {
    const normalized = question.replace(/过滤(?![器桶棉材出])/gu, '过滤器');
    return `鱼缸 ${normalized}`;
  }
  return question;
};

export const isInAquariumDomain = (input: AquariumQaAskInput): boolean => {
  if (classifyAquariumQaDomain(input.question) === 'aquarium') return true;
  if (AQUARIUM_IMPLICIT_FOLLOWUP_REGEX.test(input.question)) return true;
  if (input.question.trim().length <= 48 && input.history.length > 0) {
    return input.history.some(
      item =>
        item.role === 'user' &&
        (classifyAquariumQaDomain(item.content) === 'aquarium' ||
          AQUARIUM_IMPLICIT_FOLLOWUP_REGEX.test(item.content)),
    );
  }
  return false;
};

const CARE_GUIDE_CARD_MIN_SCORE = 12;

export const buildKnowledgeContext = (
  hits: readonly AquariumKeywordSearchResult[],
  mentionedSpeciesIds: readonly string[] = [],
  maxChars = 2400,
): { promptBlock: string; canonicalUnitIds: string[]; sources: AquariumQaAskOutput['sources']; topCareGuideId?: string } => {
  const canonicalUnitIds: string[] = [];
  const sourceMap = new Map<string, AquariumQaAskOutput['sources'][number]>();
  const lines: string[] = [];
  let totalChars = 0;
  let topCareGuideId: string | undefined;
  const mentionedSet = new Set(mentionedSpeciesIds);

  for (const hit of hits.slice(0, 8)) {
    if (hit.score < CANONICAL_KEYWORD_HIT_THRESHOLD) continue;
    const { unit } = hit;
    const pairMatch = unit.id.match(/^compatibility:pair:(sp_\d+):(sp_\d+):/);
    if (pairMatch) {
      const [, speciesA, speciesB] = pairMatch;
      if (!mentionedSet.has(speciesA) || !mentionedSet.has(speciesB)) {
        continue;
      }
    }
    canonicalUnitIds.push(unit.id);
    if (
      !topCareGuideId
      && hit.score >= CARE_GUIDE_CARD_MIN_SCORE
      && unit.metadata.careGuideId
      && /^care_\d{2}$/.test(unit.metadata.careGuideId)
    ) {
      topCareGuideId = unit.metadata.careGuideId;
    }
    for (const srcId of unit.metadata.evidenceSourceIds ?? []) {
      if (sourceMap.size >= 5 || sourceMap.has(srcId)) continue;
      const src = getKnowledgeSource(srcId);
      if (src?.url) {
        sourceMap.set(srcId, {
          id: src.id,
          title: src.title,
          publisher: src.publisher,
          url: src.url,
          sourceOrigin: 'canonical',
          tier: unit.metadata.reviewStatus === 'reviewed' ? 'reviewed' : 'trusted',
        });
      }
    }
    const snippet = `[${unit.metadata.corpus}] ${unit.title}：${unit.content.replace(/\s+/g, ' ').trim()}`;
    if (totalChars + snippet.length <= maxChars) {
      lines.push(snippet);
      totalChars += snippet.length;
    }
    if (canonicalUnitIds.length >= 6) break;
  }

  return {
    promptBlock: lines.join('\n'),
    canonicalUnitIds,
    sources: [...sourceMap.values()],
    topCareGuideId,
  };
};

const buildSuggestedActions = (
  question: string,
  mentionedSpeciesIds: readonly string[],
  topCareGuideId?: string,
): AquariumQaAskOutput['suggestedActions'] => {
  const actions: AquariumQaAskOutput['suggestedActions'] = [];
  if (topCareGuideId) {
    actions.push({
      type: 'open_care',
      label: '查看对应养护指南',
      careGuideId: topCareGuideId,
    });
  }
  if (mentionedSpeciesIds.length >= 2 || COHABITATION_INTENT_REGEX.test(question)) {
    actions.push({
      type: 'open_compatibility',
      label: '打开混养测算',
    });
  }
  const firstSpeciesId = mentionedSpeciesIds[0];
  if (firstSpeciesId) {
    const species = fishData.find(f => f.id === firstSpeciesId);
    actions.push({
      type: 'open_species',
      label: species ? `查看${species.name}图鉴` : '查看物种图鉴',
      speciesId: firstSpeciesId,
    });
  }
  return actions.slice(0, 3);
};

const DEFAULT_MODELSCOPE_STREAM_MODELS = [
  'Qwen/Qwen4-35B-A3B',
  'Qwen/Qwen3.8-27B',
  'Qwen/Qwen3.8-Flash-Next',
] as const;

const resolveStreamProviders = (
  override?: readonly AquariumQaStreamProviderConfig[],
): AquariumQaStreamProviderConfig[] => {
  if (override) return [...override];
  const providers: AquariumQaStreamProviderConfig[] = [];

  const customBase = (process.env.AQUA_QA_STREAM_BASE_URL || '').replace(/\/$/, '');
  const customKey = process.env.AQUA_QA_STREAM_API_KEY || '';
  const customModel = process.env.AQUA_QA_STREAM_MODEL || '';
  if (customBase && customKey && customModel) {
    providers.push({ baseUrl: customBase, apiKey: customKey, model: customModel });
  }

  const bailian = apiConfig.aiApiKey && apiConfig.aiBaseUrl && apiConfig.aiModel
    ? { baseUrl: apiConfig.aiBaseUrl, apiKey: apiConfig.aiApiKey, model: apiConfig.aiModel }
    : null;

  const msToken = process.env.AQUA_MODELSCOPE_TOKEN || '';
  const msBase = (process.env.AQUA_MODELSCOPE_BASE_URL || 'https://api-inference.modelscope.cn/v1').replace(/\/$/, '');
  const msConfiguredModel = (process.env.AQUA_MODELSCOPE_MODEL || '').trim();
  const msModels = [...new Set([
    ...(msConfiguredModel ? [msConfiguredModel] : []),
    ...DEFAULT_MODELSCOPE_STREAM_MODELS,
  ])];
  const modelscopeList: AquariumQaStreamProviderConfig[] = msToken
    ? msModels.map(model => ({ baseUrl: msBase, apiKey: msToken, model }))
    : [];

  if (process.env.AQUA_QA_STREAM_PROVIDER === 'modelscope') {
    providers.push(...modelscopeList);
    if (bailian) providers.push(bailian);
  } else {
    if (bailian) providers.push(bailian);
    providers.push(...modelscopeList);
  }
  return providers;
};

const streamChatCompletion = async (
  provider: AquariumQaStreamProviderConfig,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  deps: { signal?: AbortSignal; onToken?: (token: string) => void; fetchImpl?: typeof fetch; temperature?: number },
): Promise<string> => {
  const fetcher = deps.fetchImpl ?? fetch;
  const response = await fetcher(`${provider.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${provider.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      model: provider.model,
      stream: true,
      temperature: deps.temperature ?? 0.3,
      max_tokens: 900,
      ...textJsonRequestExtrasForModel(provider.model),
      messages,
    }),
    signal: deps.signal,
  });

  if (!response.ok) {
    throw new Error(`STREAM_PROVIDER_HTTP_${response.status}`);
  }

  // Handle non-streaming JSON fallback if an upstream proxy strips SSE
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json') || !response.body) {
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const text = typeof payload.choices?.[0]?.message?.content === 'string'
      ? payload.choices[0].message.content
      : '';
    const cleaned = text.replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim();
    if (cleaned) deps.onToken?.(cleaned);
    return cleaned;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let insideThink = false;
  let pendingTag = '';

  const OPEN_TAG = '<think>';
  const CLOSE_TAG = '</think>';

  const longestTagPrefix = (text: string, tag: string): number => {
    const maxLen = Math.min(text.length, tag.length - 1);
    for (let len = maxLen; len > 0; len -= 1) {
      if (text.endsWith(tag.slice(0, len))) return len;
    }
    return 0;
  };

  const emitCleanedDelta = (raw: string, flush = false) => {
    let chunk = pendingTag + raw;
    pendingTag = '';

    while (chunk.length > 0) {
      if (insideThink) {
        const lower = chunk.toLowerCase();
        const endIdx = lower.indexOf(CLOSE_TAG);
        if (endIdx < 0) {
          if (!flush) {
            const keep = longestTagPrefix(lower, CLOSE_TAG);
            pendingTag = keep > 0 ? chunk.slice(chunk.length - keep) : '';
          }
          return;
        }
        chunk = chunk.slice(endIdx + CLOSE_TAG.length);
        insideThink = false;
      } else {
        const lower = chunk.toLowerCase();
        const startIdx = lower.indexOf(OPEN_TAG);
        if (startIdx < 0) {
          if (!flush) {
            const keep = longestTagPrefix(lower, OPEN_TAG);
            if (keep > 0) {
              const safe = chunk.slice(0, chunk.length - keep);
              pendingTag = chunk.slice(chunk.length - keep);
              if (safe) {
                fullText += safe;
                deps.onToken?.(safe);
              }
              return;
            }
          }
          fullText += chunk;
          deps.onToken?.(chunk);
          return;
        }
        const before = chunk.slice(0, startIdx);
        if (before) {
          fullText += before;
          deps.onToken?.(before);
        }
        chunk = chunk.slice(startIdx + OPEN_TAG.length);
        insideThink = true;
      }
    }
  };

  const consumeBlock = (block: string) => {
    for (const line of block.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payloadStr = trimmed.slice(5).trim();
      if (!payloadStr || payloadStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(payloadStr) as {
          choices?: Array<{ delta?: { content?: unknown } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          emitCleanedDelta(delta);
        }
      } catch {
        // Ignore partial or malformed keepalive frames
      }
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode().replace(/\r\n/g, '\n');
        if (buffer.trim()) consumeBlock(buffer);
        emitCleanedDelta('', true);
        break;
      }
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let sep: number;
      while ((sep = buffer.indexOf('\n\n')) >= 0) {
        const block = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        consumeBlock(block);
      }
    }
  } finally {
    void reader.cancel().catch(() => undefined);
  }

  return fullText.trim();
};

export const answerAquariumQuestionStream = async (
  rawInput: unknown,
  deps: AquariumQaStreamDeps = {},
): Promise<AquariumQaAskOutput> => {
  const input = aquariumQaAskInputSchema.parse(rawInput);
  const startedAt = Date.now();
  deps.signal?.throwIfAborted();
  deps.onProgress?.('intake');

  // Red-Line #1: Immediate Electrical / Life-Safety Guard
  if (
    isAquariumHeaterElectricalDanger(input.question)
    || isAquariumFilterElectricalDanger(input.question)
    || ACUTE_ELECTRICAL_REGEX.test(input.question)
  ) {
    deps.onProgress?.('answer');
    deps.onToken?.(ELECTRICAL_DANGER_ANSWER);
    return {
      answer: ELECTRICAL_DANGER_ANSWER,
      answerMode: 'safe_guidance',
      risk: 'high',
      requiresClarification: false,
      mentionedSpeciesIds: input.context?.selectedSpeciesIds ?? [],
      suggestedActions: [],
      sources: [],
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  // Red-Line #2: Fast Out-of-Scope Gate
  if (!isInAquariumDomain(input)) {
    deps.onProgress?.('answer');
    deps.onToken?.(OUT_OF_SCOPE_ANSWER);
    return {
      answer: OUT_OF_SCOPE_ANSWER,
      answerMode: 'out_of_scope',
      risk: 'low',
      requiresClarification: false,
      mentionedSpeciesIds: [],
      suggestedActions: [],
      sources: [],
      grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
    };
  }

  // Stage 2: Server-side Context Isolation + Fast In-Memory Canonical Knowledge Retrieval (<5ms)
  deps.onProgress?.('knowledge');
  const isolatedContext = resolveEffectiveAquariumContext({
    question: input.question,
    aquariumSummary: input.context?.aquariumSummary,
    selectedSpeciesIds: input.context?.selectedSpeciesIds,
    speciesCatalog: fishData,
  });
  const effectiveInput: AquariumQaAskInput = isolatedContext.detached
    ? {
        ...input,
        history: [],
        context: {
          aquariumSummary: isolatedContext.effectiveSummary,
          selectedSpeciesIds: isolatedContext.effectiveSpeciesIds,
        },
      }
    : input;

  const retrievalQuery = buildRetrievalQuery(effectiveInput);
  const baseline = runAquariumKeywordBaseline(retrievalQuery, 8);
  const enableHybridVector = process.env.AQUA_ENABLE_HYBRID_VECTOR === '1';
  const retrievalResults = enableHybridVector
    ? (await runAquariumHybridRetrieval(retrievalQuery, { topK: 8, timeoutMs: 1800 })).results
    : baseline.results;
  const mentionedSpeciesIds = [...new Set([
    ...baseline.route.speciesIds,
    ...(isolatedContext.effectiveSpeciesIds ?? []),
  ])];
  const mentionedSpecies = mentionedSpeciesIds
    .map(id => fishData.find(f => f.id === id))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));
  const hasUnverifiedSpecies = mentionedSpecies.some(f => getSpeciesEvidenceTier(f) === 'baseline_unverified');

  // Compute deterministic tank/cohabitation decision when >=2 species are involved
  const syntheticTankForDecision: Aquarium | null = mentionedSpecies.length >= 2
    ? {
        id: 'qa-synthetic',
        name: '当前讨论组合',
        waterType: mentionedSpecies.some(s => String(s.category || '').includes('海')) ? 'Saltwater' : 'Freshwater',
        targetTemperature: (() => {
          const summaryMatch = isolatedContext.effectiveSummary.match(/当前水温\s*(\d+(?:\.\d+)?)\s*°?\s*[Cc度]/);
          return summaryMatch ? summaryMatch[1] : '';
        })(),
        equipment: { heater: false },
        fishes: mentionedSpecies.map((s, idx) => ({
          id: `qa-fish-${idx}`,
          fishId: s.id,
          quantity: 1,
          entryDate: '',
        })),
      }
    : null;
  const unifiedDecision = syntheticTankForDecision
    ? deriveUnifiedAquariumDecision({
        aquarium: syntheticTankForDecision,
        speciesCatalog: fishData,
      })
    : null;

  const knowledge = buildKnowledgeContext(retrievalResults, mentionedSpeciesIds);
  const answerableFromKnowledge =
    baseline.canonicalHit
    || knowledge.canonicalUnitIds.length > 0;

  deps.onKnowledgeSummary?.({
    matchedCount: knowledge.canonicalUnitIds.length,
    answerableFromKnowledge,
    elapsedMs: Math.max(0, Date.now() - startedAt),
  });

  const suggestedActions = buildSuggestedActions(
    effectiveInput.question,
    mentionedSpeciesIds,
    knowledge.topCareGuideId,
  );

  // Stage 3: Single-Pass Streaming Generation
  deps.onProgress?.('answer');
  const contextParts: string[] = [];
  if (isolatedContext.effectiveSummary) {
    contextParts.push(
      `用户鱼缸上下文（以下为唯一已知事实，未列出的参数如开缸时长、公母性别、氨氮/亚硝酸盐数值一律视为未知，禁止猜测或改写升数）：\n${isolatedContext.effectiveSummary}`,
    );
  }
  if (unifiedDecision) {
    contextParts.push(unifiedDecision.promptAnchorBlock);
  }
  if (mentionedSpeciesIds.length > 0) {
    const names = mentionedSpeciesIds
      .map(id => fishData.find(f => f.id === id)?.name || id)
      .join('、');
    contextParts.push(`涉及物种：${names}`);
  }
  if (knowledge.promptBlock) {
    contextParts.push(`AquaGuide 本地知识库参考：\n${knowledge.promptBlock}`);
  }
  const recentHistory = effectiveInput.history.slice(-6);
  const lastAssistantMessage = [...recentHistory]
    .reverse()
    .find(item => item.role === 'assistant')?.content?.trim() || '';
  if (recentHistory.length > 0) {
    const turnNumber = Math.floor(recentHistory.length / 2) + 1;
    contextParts.push(
      `多轮对话指令：当前是第 ${turnNumber} 轮追问。用户最新一句话是在补充新状态、新事实或纠偏。请直接针对这一新变化推进解答（例如确认已死亡则立即切换为善后与保护剩余鱼），严禁复述或照抄上一轮助手回复。`,
    );
  }

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    {
      role: 'system',
      content: contextParts.length > 0
        ? `${SYSTEM_PROMPT}\n\n${contextParts.join('\n\n')}`
        : SYSTEM_PROMPT,
    },
    ...recentHistory.map(item => ({
      role: item.role,
      content: item.content,
    })),
    {
      role: 'user',
      content: input.question,
    },
  ];

  const providers = resolveStreamProviders(deps.providers);
  let answerText = '';
  const softDeadlineAt = startedAt + 24_000;

  for (let i = 0; i < providers.length; i += 1) {
    const remainingBudgetMs = softDeadlineAt - Date.now();
    if (remainingBudgetMs < 2_500) {
      break;
    }
    const provider = providers[i];
    const hasFallback = i < providers.length - 1;
    let emitted = false;
    let partialText = '';
    const attemptController = new AbortController();
    const onParentAbort = () => attemptController.abort(deps.signal?.reason);
    deps.signal?.addEventListener('abort', onParentAbort, { once: true });
    // Cap per-provider first-token wait so backup providers & soft-deadline fallback still have budget
    const firstTokenCapMs = hasFallback
      ? Math.min(9_000, remainingBudgetMs - 1_500)
      : Math.max(2_000, remainingBudgetMs);
    let firstTokenTimer: ReturnType<typeof setTimeout> | undefined = setTimeout(() => {
      if (!emitted) attemptController.abort(new Error('STREAM_PROVIDER_FIRST_TOKEN_TIMEOUT'));
    }, Math.max(1_500, firstTokenCapMs));

    try {
      answerText = await streamChatCompletion(provider, messages, {
        signal: attemptController.signal,
        fetchImpl: deps.fetchImpl,
        temperature: recentHistory.length > 0 ? 0.45 : 0.3,
        onToken: token => {
          if (!emitted) {
            emitted = true;
            if (firstTokenTimer) {
              clearTimeout(firstTokenTimer);
              firstTokenTimer = undefined;
            }
          }
          partialText += token;
          deps.onToken?.(token);
        },
      });
      if (answerText) break;
    } catch (error) {
      if (deps.signal?.aborted) throw error;
      const reason = error instanceof Error ? error.message : String(error);
      let host = provider.baseUrl;
      try { host = new URL(provider.baseUrl).host; } catch { /* ignore */ }
      console.warn(`[aquarium-qa-stream] provider failed (${host} / ${provider.model}): ${reason}`);
      if (emitted) {
        answerText = answerText || partialText.trim();
        break;
      }
      // Otherwise try next configured provider
    } finally {
      if (firstTokenTimer) clearTimeout(firstTokenTimer);
      deps.signal?.removeEventListener('abort', onParentAbort);
    }
  }

  // Anti-repeat guard: if follow-up answer copied the previous assistant turn verbatim,
  // retry once with an explicit anti-repetition constraint and return the fresh reply.
  if (lastAssistantMessage && isNearDuplicateReply(lastAssistantMessage, answerText) && providers.length > 0) {
    const retryMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      ...messages,
      {
        role: 'system',
        content: `防复读强制指令：你刚才生成的回答与上一轮助手回复高度重复，已被拦截。请完全重写，禁止复用上一轮的原句和结构，必须直接针对用户最新这句话「${input.question}」给出下一步具体判断与行动建议。`,
      },
    ];
    try {
      const retried = await streamChatCompletion(providers[0], retryMessages, {
        signal: deps.signal,
        fetchImpl: deps.fetchImpl,
        temperature: 0.6,
      });
      if (retried && !isNearDuplicateReply(lastAssistantMessage, retried)) {
        answerText = retried;
      }
    } catch (error) {
      if (deps.signal?.aborted) throw error;
      console.warn('[aquarium-qa-stream] anti-repeat retry failed:', error instanceof Error ? error.message : String(error));
    }
  }

  // Graceful Outage Fallback if no LLM provider succeeded
  if (!answerText) {
    if (knowledge.promptBlock) {
      answerText = `当前 AI 生成服务暂时繁忙，以下为你匹配到的 AquaGuide 本地参考资料：\n\n${knowledge.promptBlock}`;
    } else {
      answerText = '当前问答服务暂时繁忙，请稍后重试，或先查看对应的物种图鉴与养护指南。';
    }
    deps.onToken?.(answerText);
  }

  // Red-Line #3: Deterministic Post-Generation Output Guard (<2ms)
  // Enforces cooling safety, medication dosing neutrality, compatibility authority,
  // unverified species disclosure, warm-tip dedup, and dangling-tail cleanup.
  const guarded = guardAndRepairAquariumQaAnswer({
    question: input.question,
    answer: answerText,
    decision: unifiedDecision,
    hasUnverifiedSpecies,
  });
  if (guarded.repaired) {
    answerText = guarded.answer;
  } else if (DOSING_REDLINE_REGEX.test(answerText) && !answerText.includes('安全提示：')) {
    answerText += MEDICATION_REDLINE_NOTE;
    deps.onToken?.(MEDICATION_REDLINE_NOTE);
  }

  const risk = baseline.route.risk;
  const answerMode: AquariumQaAskOutput['answerMode'] =
    risk === 'high'
      ? 'safe_guidance'
      : knowledge.canonicalUnitIds.length > 0
        ? 'kb_answer'
        : 'safe_guidance';

  const requiresClarification = /[？?]/.test(answerText) && /(?:在哪里|缸外|缝隙|水面|有没有|是否)/.test(answerText);

  return {
    answer: answerText,
    answerMode,
    risk,
    requiresClarification,
    mentionedSpeciesIds,
    suggestedActions,
    sources: knowledge.sources,
    grounding: {
      canonicalUnitIds: knowledge.canonicalUnitIds,
      externalEvidenceIds: [],
    },
  };
};
