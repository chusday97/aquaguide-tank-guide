import { Router } from 'express';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { aquariumQaAskInputSchema, type AquariumQaAskOutput } from '../aquarium-qa-contract';
import { answerAquariumQuestionStream } from '../aquarium-qa-stream-backbone';
import {getAquaCareReadOnlyReference,selectAquaCareReadOnlyGuide} from '../../../../src/modules/assistant/care-readonly-reference';
import { FeedbackRateLimiter } from '../feedback-rate-limit';
import { ApiError, asyncRoute, sendData } from '../http';

export const aquariumQaRouter = Router();

const HOUR_MS = 60 * 60 * 1000;
const MAX_QA_REQUESTS_PER_HOUR = process.env.NODE_ENV === 'production' ? 20 : 200;
const aquariumQaRateLimiter = new FeedbackRateLimiter({
  windowMs: HOUR_MS,
  maxSubmissions: MAX_QA_REQUESTS_PER_HOUR,
  maxKeys: 10_000,
});

const checkAquariumQaRate = (key: string, response: Response) => {
  if (!aquariumQaRateLimiter.check(key)) {
    response.setHeader('Retry-After',String(aquariumQaRateLimiter.retryAfterSeconds(key)));
    throw new ApiError(429, 'RATE_LIMITED', '本小时的问答次数已用完，请在提示时间后再试。');
  }
};

// Reject malformed input BEFORE the costly-request allowance is consumed.
// Both streaming and JSON callers use the same bounded input contract;
// 400-level validation errors should never exhaust a shared-IP allowance.
const checkAquariumQaInput=(raw:unknown)=>{
  const parsed=aquariumQaAskInputSchema.safeParse(raw);
  if(!parsed.success){
    throw new ApiError(400,'VALIDATION_ERROR','提问内容不符合要求，请修改后重试。');
  }
  return parsed.data;
};

// Streaming transport for truthful, server-observed work stages. It NEVER
// returns internal model chain-of-thought, prompts, raw evidence or secrets.
// The original JSON /ask route remains intact for older clients.
type QaStage = 'intake'|'knowledge'|'web_search'|'evidence_check'|'answer';
type QaAnswer = (
  rawInput: unknown,
  deps?: Readonly<{
    signal?: AbortSignal;
    onProgress?: (stage: QaStage) => void;
    onKnowledgeSummary?: (summary: { matchedCount: number; answerableFromKnowledge: boolean; elapsedMs: number }) => void;
    onToken?: (token: string) => void;
  }>,
) => Promise<AquariumQaAskOutput>;
// Leave time to emit the terminal response before the 30s host limit.
const QA_TIMEOUT_MS = 28_000;
const QA_TIMEOUT_MESSAGE = '回答超时，请重试或使用养护指南。';

class QaDeadlineError extends ApiError {
  constructor() {
    super(504, 'DEPENDENCY_UNAVAILABLE', QA_TIMEOUT_MESSAGE);
  }
}

const runQaRequest = async (
  response: Response,
  run: (signal: AbortSignal) => ReturnType<QaAnswer>,
  timeoutMs = QA_TIMEOUT_MS,
) => {
  const controller = new AbortController();
  const { signal } = controller;
  const cancel = () => controller.abort();
  const timer = setTimeout(() => controller.abort(new QaDeadlineError()), timeoutMs);
  response.once('close', cancel);
  try {
    if (response.destroyed) cancel();
    signal.throwIfAborted();
    const aborted = new Promise<never>((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
    return await Promise.race([aborted, run(signal)]);
  } finally {
    clearTimeout(timer);
    response.removeListener('close', cancel);
  }
};
export const writeAquariumQaStream = async (
  response: Response, body: unknown, answer: QaAnswer = activeAquariumQaAnswer(), timeoutMs = QA_TIMEOUT_MS,
) => {
  response.status(200);
  response.setHeader('Content-Type','text/event-stream; charset=utf-8');
  response.setHeader('Cache-Control','no-cache, no-transform');
  response.setHeader('X-Accel-Buffering','no');
  response.setHeader('Connection','keep-alive');
  response.flushHeaders?.();
  const startedAt=Date.now();
  let activeStage:QaStage|null=null;
  const emit=(event:'progress'|'knowledge_summary'|'heartbeat'|'token'|'result'|'error',data:unknown)=>{
    if(response.writableEnded||response.destroyed)return;
    response.write('event: '+event+'\n'+'data: '+JSON.stringify(data)+'\n\n');
    (response as Response & {flush?:()=>void}).flush?.();
  };
  // Keep the transport alive during genuine slow research. A heartbeat
  // confirms the server is connected, NOT that a new reasoning step ran.
  const heartbeat=setInterval(()=>{
    if(activeStage)emit('heartbeat',{stage:activeStage,elapsedMs:Date.now()-startedAt});
  },3000);
  try {
    const result=await runQaRequest(response, signal => answer(body,{
      signal,
      onProgress: (stage: QaStage) => {
        if (signal.aborted) return;
        activeStage=stage;
        emit('progress',{stage});
      },
      onKnowledgeSummary: summary => {
        if (!signal.aborted) emit('knowledge_summary',summary);
      },
      onToken: text => {
        if (!signal.aborted && text) emit('token', { text });
      },
    }), timeoutMs);
    emit('result',result);
  }catch(error){
    if (error instanceof QaDeadlineError) {
      emit('error',{code:'QA_TIMEOUT',message:QA_TIMEOUT_MESSAGE});
      return;
    }
    emit('error',{
      code:error instanceof ZodError?'VALIDATION_ERROR':'QA_FAILED',
      message:error instanceof ZodError?'提问内容不符合要求，请修改后重试。'
        :'暂时无法完成回答，请重试或使用养护指南。',
    });
  }finally{
    clearInterval(heartbeat);
    if(!response.writableEnded&&!response.destroyed)response.end();
  }
};

// Explicit DEV/TEST-only native API canary. Routine maintenance can use
// existing Care read-only content without waiting for a 28s external search;
// actual fish illness, electrical faults and emergencies still use legacy
// safety triage. No medication, dosing or new source permission is granted.
export const isAquaCareReferenceApiLocal=()=>
 (process.env.NODE_ENV==='test'||process.env.NODE_ENV==='development')
 &&process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY==='1';
export const isOrdinaryWaterChangeQuestion=(question:string)=>
 /换水|除氯|氯胺|困水|water chang/iu.test(question)
 &&/(?:日常|平时|每周|多久|频率|比例|多少|怎么|如何|标准|是否|必须|一次|常规|例行|water change)/iu.test(question)
 &&!/(?:白点|炸鳞|松果|腹水|缺氧|浮头|急促呼吸|喘气|倒立|翻肚|抽搐|大面积死亡|死亡|死鱼|中毒|疑似病|病鱼|发病|紧急|急救|突然|浑浊发臭|水质恶化|漏电|触电|湿手|冒烟|过滤停|停电|断电|\d+(?:\.\d+)?\s*(?:ppm|mg\/L)|(?:氨氮?|亚硝酸盐).{0,14}(?:超标|偏高|升高|测到|测得|超过))/iu.test(question);
export const answerAquariumWithCareReferenceLocal:QaAnswer=async(raw,deps={})=>{
 const { answerAquariumQuestion } = await import('../aquarium-qa-answer-service');
 if(!isAquaCareReferenceApiLocal())return answerAquariumQuestion(raw,deps);
 const question=aquariumQaAskInputSchema.parse(raw).question;
 const guideId=selectAquaCareReadOnlyGuide(question);
 const routineCare=guideId==='care_21'&&isOrdinaryWaterChangeQuestion(question);
 // A clinical/measurement emergency must NEVER be reclassified by the
 // downstream fallback even if the native result has no citations.
 if(guideId==='care_21'&&!routineCare)return answerAquariumQuestion(raw,deps);
 const reference=getAquaCareReadOnlyReference(guideId??undefined);
 // The same local, version-pinned reference that the model-fallback shows.
 // An ordinary maintenance question has no clinical intervention authority;
 // do not route it into a slow network lookup that can time out after 28s.
  if(routineCare&&reference){
   deps.onProgress?.('intake');  deps.onProgress?.('knowledge');
  deps.onProgress?.('answer');
  deps.onKnowledgeSummary?.({matchedCount:1,answerableFromKnowledge:false,elapsedMs:0});
  return {answer:reference.text,answerMode:null,risk:'low',
   requiresClarification:false,mentionedSpeciesIds:[],
   suggestedActions:[{type:'open_care',label:'查看对应家庭养护指南',careGuideId:reference.guideId}],
   sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
   qualityGate:{status:'review',questionCoverage:'review',boundedExplanation:'review',
    usefulNextStep:'review',contextIncrement:'review',sourceTraceability:'review',
    operationSafety:'pass',issueCodes:['T3_CARE_REFERENCE_NOT_REVIEWED'],obligations:[],
    scope:'machine_triage_not_scientific_signoff'},
  };
 }
 const original=await answerAquariumQuestion(raw,deps);
 if(!reference||original.sources.length>0||original.grounding.canonicalUnitIds.length>0
  ||original.grounding.externalEvidenceIds.length>0)return original;
 // Reviewed safety-first triage stays intact; only add a relevant guide link.
 if(original.answerMode==='safe_guidance')return {...original,
  suggestedActions:[...original.suggestedActions.filter(x=>x.type!=='open_care'),
   {type:'open_care' as const,label:'查看对应家庭养护指南',careGuideId:reference.guideId}]};
 if(original.answerMode!==null)return original;
 return {...original,answer:reference.text,
  suggestedActions:[...original.suggestedActions.filter(x=>x.type!=='open_care'),
   {type:'open_care' as const,label:'查看对应家庭养护指南',careGuideId:reference.guideId}]};
};
// Default to the minimalist single-pass streaming + deterministic guards
// backbone. Set AQUA_QA_ENGINE=legacy only if an explicit rollback is needed.
// Legacy v2/shadow modules are dynamically imported so default production
// builds can exclude them cleanly.
const activeAquariumQaAnswer=():QaAnswer=>
 process.env.AQUA_QA_ENGINE==='legacy'
  ? (async (raw, deps) => {
      const reviewed = await import('../aquarium-qa-reviewed-source-condition-local');
      if (reviewed.isAquaReviewedSourceApiLocal()) {
        return reviewed.answerAquariumReviewedSourceApiLocal(raw, deps);
      }
      if (isAquaCareReferenceApiLocal()) {
        return answerAquariumWithCareReferenceLocal(raw, deps);
      }
      const legacy = await import('../aquarium-qa-answer-service');
      return legacy.answerAquariumQuestion(raw, deps);
    })
  : answerAquariumQuestionStream;

aquariumQaRouter.post('/aquarium-qa/ask/stream', asyncRoute(async (request, response) => {
  const input=checkAquariumQaInput(request.body);
  checkAquariumQaRate(request.ip || 'anonymous',response);
  await writeAquariumQaStream(response,input,activeAquariumQaAnswer());
}));
aquariumQaRouter.post('/aquarium-qa/ask', asyncRoute(async (request, response) => {
  const input=checkAquariumQaInput(request.body);
  checkAquariumQaRate(request.ip || 'anonymous',response);
  try {
    const result = await runQaRequest(response, signal => activeAquariumQaAnswer()(input, { signal }));
    return sendData(request, response, result);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ApiError(400, 'VALIDATION_ERROR', '问答输入无效。', error.flatten());
    }
    throw error;
  }
}));
