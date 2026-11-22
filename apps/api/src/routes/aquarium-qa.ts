import { Router } from 'express';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { answerAquariumQuestion, aquariumQaAskInputSchema } from '../aquarium-qa-answer-service';
import {answerAquariumReviewedSourceApiLocal,isAquaReviewedSourceApiLocal} from '../aquarium-qa-reviewed-source-condition-local';
import { FeedbackRateLimiter } from '../feedback-rate-limit';
import { ApiError, asyncRoute, sendData } from '../http';

export const aquariumQaRouter = Router();

const HOUR_MS = 60 * 60 * 1000;
const MAX_QA_REQUESTS_PER_HOUR = 20;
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
type QaAnswer = typeof answerAquariumQuestion;
export const writeAquariumQaStream = async (
  response: Response, body: unknown, answer: QaAnswer = answerAquariumQuestion,
) => {
  response.status(200);
  response.setHeader('Content-Type','text/event-stream; charset=utf-8');
  response.setHeader('Cache-Control','no-cache, no-transform');
  response.setHeader('X-Accel-Buffering','no');
  response.setHeader('Connection','keep-alive');
  response.flushHeaders?.();
  const startedAt=Date.now();
  let activeStage:QaStage|null=null;
  const emit=(event:'progress'|'knowledge_summary'|'heartbeat'|'result'|'error',data:unknown)=>{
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
    const result=await answer(body,{onProgress:(stage:QaStage)=>{
      activeStage=stage;
      emit('progress',{stage});
    },onKnowledgeSummary:summary=>{
      emit('knowledge_summary',summary);
    }});
    emit('result',result);
  }catch(error){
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

// This is the ACTUAL route. The audited, local-only canary cannot be
// selected in NODE_ENV=production; all other traffic remains on legacy.
const activeAquariumQaAnswer=():typeof answerAquariumQuestion=>
 isAquaReviewedSourceApiLocal()?answerAquariumReviewedSourceApiLocal:answerAquariumQuestion;

aquariumQaRouter.post('/aquarium-qa/ask/stream', asyncRoute(async (request, response) => {
  const input=checkAquariumQaInput(request.body);
  checkAquariumQaRate(request.ip || 'anonymous',response);
  await writeAquariumQaStream(response,input,activeAquariumQaAnswer());
}));
aquariumQaRouter.post('/aquarium-qa/ask', asyncRoute(async (request, response) => {
  const input=checkAquariumQaInput(request.body);
  checkAquariumQaRate(request.ip || 'anonymous',response);
  try {
    const result = await activeAquariumQaAnswer()(input);
    return sendData(request, response, result);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ApiError(400, 'VALIDATION_ERROR', '问答输入无效。', error.flatten());
    }
    throw error;
  }
}));
