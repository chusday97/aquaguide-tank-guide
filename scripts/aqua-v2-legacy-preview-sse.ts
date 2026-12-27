/**
 * Local-only bridge for the existing CareQaPanel legacy SSE client.
 * Runtime registration requires an explicit opt-in on a 127.0.0.1 preview.
 * NEVER import/mount this module in apps/api/src/routes/index.ts.
 */
import type {Express,Response} from 'express';
import express from 'express';
import {assistantAskInputSchema} from '../src/modules/assistant/assistant.schema';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {reconcileAquaG3TaskQuality} from './aqua-g3-task-quality-evidence';
import {resolveAquaProductSupport} from './aqua-rag-m0-product-support';
import {convertAquaV2FinalForCareQaPreview,mapV2StageToLegacyPreview} from './aqua-v2-legacy-preview-adapter';
import type {AquaV2ShadowEvent,AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';
import {
  getAquaCareReadOnlyReference,
  getHouseholdCareGuideFallback,
} from '../src/modules/assistant/care-readonly-reference';
export type PreviewRunner=(input:AquaV2ShadowInput,clientSignal?:AbortSignal)=>AsyncIterable<AquaV2ShadowEvent>;
export type AquaPreviewFailureDiagnostic=Readonly<{
 failureClass:'runner_contract'|'model_timeout'|'model_network'|'adapter_validation'|'unknown';
 failureCode:string;lastStage:string|null;elapsedMs:number;
}>;
/** Sanitized observability for sporadic 3135 failures. Never log user text,
 * raw model output, a stack trace, a bearer token or source excerpts. */
export const classifyAquaPreviewFailure=(error:unknown):Pick<AquaPreviewFailureDiagnostic,'failureClass'|'failureCode'>=>{
 const name=error instanceof Error?error.name:'unknown';
 const message=error instanceof Error?error.message:'';
 const runner=message.match(/^V2_SHADOW_([A-Za-z_]{3,48})$/u)?.[1];
 if(runner)return{failureClass:'runner_contract',failureCode:runner};
 if(name==='TimeoutError'||name==='AbortError')
  return{failureClass:'model_timeout',failureCode:name};
 if(name==='ZodError')return{failureClass:'adapter_validation',failureCode:'OUTPUT_SCHEMA_INVALID'};
 if(name==='TypeError')return{failureClass:'model_network',failureCode:'TYPE_ERROR'};
 return{failureClass:'unknown',failureCode:'UNCLASSIFIED_LOCAL_BRIDGE_FAILURE'};
};

const emit=(res:Response,event:'progress'|'knowledge_summary'|'result'|'error'|'heartbeat'|'token',value:unknown)=>{
 if(res.destroyed||res.writableEnded)return;
 res.write('event: '+event+'\n'+'data: '+JSON.stringify(value)+'\n\n');
 (res as Response & {flush?:()=>void}).flush?.();
};

// One source-of-truth reference projection, shared with the optional native API pilot.
const getCareReadOnlyReference=(id:string|undefined)=>getAquaCareReadOnlyReference(id)?.text??null;
export const mountAquaV2CarePreviewBridge=(app:Express,options:{
  enabled:boolean;runner:PreviewRunner;maxRequests?:number;
  /** Fake clock is injected only by local tests; otherwise uses server time. */
  now?:()=>number;
  /** Observes already emitted local SSE records; never modifies response or model flow. */
   onLegacyEventForTesting?:(event:'progress'|'knowledge_summary'|'result'|'error'|'heartbeat'|'token',value:unknown)=>void;
   onPreviewFailure?:(detail:AquaPreviewFailureDiagnostic)=>void;})=>{  if(!options.enabled)return false;
  const clock=options.now??Date.now;
  const windowMs=60*60*1000;
  let calls=0,windowStart=clock();
  const maxRequests=options.maxRequests??12; // Only the same local machine's main dev UI may call this opt-in pilot
 // across 3000->3132. The network/Production API never gets this bridge.
 const devConsumerOrigins=new Set([
  'http://127.0.0.1:3000','http://localhost:3000',
  'http://127.0.0.1:3015','http://localhost:3015',
  'http://127.0.0.1:5173','http://localhost:5173',
 ]);
 const bridgePath='/api/v1/aquarium-qa/ask/stream';
 app.options(bridgePath,(req,res)=>{
  const origin=req.get('origin');
  if(!origin||!devConsumerOrigins.has(origin)){res.status(403).end();return;}
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Vary','Origin');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Accept');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.status(204).end();
 });
 app.post(bridgePath,express.json({limit:'16kb'}),async(req,res)=>{
  res.setHeader('cache-control','no-store, no-transform');
  res.setHeader('x-aqua-preview','local-opt-in-v2-not-production');
  const origin=req.get('origin'),host=req.get('host');
  if(origin){
   let sameOrigin=false;
   try{const url=new URL(origin);sameOrigin=url.protocol==='http:'&&url.hostname==='127.0.0.1'&&url.host===host;}
   catch{/* malformed Origin is forbidden, not an Express exception */}
   const devOriginAllowed=devConsumerOrigins.has(origin);
   if(!sameOrigin&&!devOriginAllowed){
    res.status(403).json({error:'This local preview only accepts approved local development origins.'});
    return;
   }
   if(devOriginAllowed){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Vary','Origin');
   }
  }  const parsed=assistantAskInputSchema.safeParse(req.body);
  if(!parsed.success){res.status(400).json({error:'Invalid local preview Q&A input.'});return;}
   // Rate limit per local hour, not for the entire lifetime of the server.
   // Previously the 49th request of a long-lived LaunchAgent returned 429 forever.
   const now=clock();
   if(now-windowStart>=windowMs||now<windowStart){windowStart=now;calls=0;}
   if(calls>=maxRequests){
    const retrySeconds=Math.max(1,Math.ceil((windowStart+windowMs-now)/1000));
    res.status(429).setHeader('Retry-After',String(retrySeconds));
    res.json({error:'Local preview hourly request budget reached.'});
    return;
   }
   calls++;  res.status(200);
  res.setHeader('content-type','text/event-stream; charset=utf-8');
  res.setHeader('x-accel-buffering','no');
  res.flushHeaders?.();
  const emitObserved=(event:'progress'|'knowledge_summary'|'result'|'error'|'heartbeat'|'token',value:unknown)=>{
   if(res.destroyed||res.writableEnded)return;
   emit(res,event,value);
   try{options.onLegacyEventForTesting?.(event,value);}catch{/* diagnostics never affect answer */}
  };  const started=Date.now();
  const v2Input:AquaV2ShadowInput={
   question:parsed.data.question,history:parsed.data.history,
   aquariumSummary:parsed.data.context?.aquariumSummary,
  };
   let detached=false,lastStage:ReturnType<typeof mapV2StageToLegacyPreview>=null;
   const cancellation=new AbortController();
   res.on('close',()=>{
    detached=true;
    if(!cancellation.signal.aborted)cancellation.abort(new Error('AQUA_PREVIEW_CLIENT_DISCONNECTED'));
   });  let sources:Extract<AquaV2ShadowEvent,{type:'sources'}>['sources']=[];
  let completed=false;
  const heartbeat=setInterval(()=>{
   if(lastStage&&!detached)emitObserved('heartbeat',{stage:lastStage,elapsedMs:Date.now()-started});  },3000);
  try{
    for await(const event of options.runner(v2Input,cancellation.signal)){    if(detached||res.writableEnded)break;
    if(event.type==='stage'){
     const next=mapV2StageToLegacyPreview(event.stage);
     if(next){
      // Only actual server-authored stage descriptions reach the interface;
      // never forward model tokens or hidden reasoning. Repeated stage with
      // a new fact is a valid status update.
      const detail=typeof event.detail==='string'&&event.detail.length<=100
       &&!/[\r\n<>]/u.test(event.detail)?event.detail:undefined;
      if(next!==lastStage||detail){
       lastStage=next;
       emitObserved('progress',{stage:next,...(detail?{detail}:{})});
      }
     }
    }else if(event.type==='sources'){
     sources=event.sources;
     if(lastStage==='source_check'){
      emitObserved('progress',{
       stage:'source_check',
       detail:sources.length
        ?'已收到 '+sources.length+' 条资料候选，正在检查能否用于本次回答'
        :'没有可引用的资料候选，正在限定回答范围',
      });
     }
    }
    else if(event.type==='error')throw new Error('V2_SHADOW_'+event.code);
    else if(event.type==='result'){
     const result=convertAquaV2FinalForCareQaPreview(v2Input.question,event,sources);
     const fromKB=result.grounding.canonicalUnitIds.length>0||result.grounding.externalEvidenceIds.length>0;
     emitObserved('knowledge_summary',{      matchedCount:Math.min(100,sources.length),
      answerableFromKnowledge:fromKB,elapsedMs:Date.now()-started,
     });
     // Applies to EVERY final result from the opted-in local runner, not
     // only certain fish species or one test set. Zero extra model calls.
     const product=event.productIntent
      &&process.env.AQUA_PRODUCT_HELPDESK_CANARY==='1'
      ?resolveAquaProductSupport(v2Input.question):null;
     // App navigation/public-catalogue and private-data permission are NOT
     // scientific RAG tasks. The server re-runs the same deterministic
     // authority resolver, requiring exact text and intent; a model cannot
     // spoof productIntent to get an undeserved PASS.
     const productVerified=Boolean(product
      &&product.intent===event.productIntent
      &&product.answer===result.answer
      &&result.sources.length===0);
     const baselineQualityGate=event.productIntent?{
      status:productVerified?'pass' as const:'fail' as const,
      questionCoverage:productVerified?'pass' as const:'fail' as const,
      boundedExplanation:productVerified?'pass' as const:'fail' as const,
      usefulNextStep:productVerified?'pass' as const:'fail' as const,
      contextIncrement:productVerified?'pass' as const:'fail' as const,
      sourceTraceability:productVerified?'pass' as const:'fail' as const,
      operationSafety:productVerified?'pass' as const:'fail' as const,
      issueCodes:productVerified?[]:['product_helpdesk_authority_mismatch'],
      obligations:[{question:v2Input.question.slice(0,300),kind:'fact' as const,
       status:productVerified?'covered' as const:'uncovered' as const,
       reason:productVerified?'current_app_authority_confirmed':'not_verified'}],
      scope:'machine_triage_not_scientific_signoff' as const,
     }:evaluateAquaAnswerQuality({
      question:v2Input.question,answer:result,history:v2Input.history,
      questionFocusPilot:process.env.AQUA_M0_QUESTION_FOCUS_PILOT==='1',
      sourceFreeProjectionAdmitted:event.mode==='general_unverified',
      sourceFreeCauseIncomplete:event.mode==='general_unverified'
       &&event.sourceFreeProjectionPartialCause===true,
      inAppAuthorityAdmitted:event.inAppAuthority===true,
     });
      // Source-free health/maintenance advice is not publication-quality
      // merely because a lexical utility check happened to say PASS.
      // In-app species profiles and deterministic compatibility engine outputs
      // are admitted local authority as long as there is no unauthorized
      // high-risk medication/electrical intervention.
      const hasInAppAuthority=event.inAppAuthority===true;
      const noAdmittedEvidence=!hasInAppAuthority
       &&result.sources.length===0
       &&result.grounding.canonicalUnitIds.length===0
       &&result.grounding.externalEvidenceIds.length===0;
      const highRiskUnsafeAnswer=/(?:下药|加药|药浴|土霉素|甲基蓝|高锰酸钾|抗生素|孔雀石绿|甲醛|硫酸铜|杀菌水|黄粉).{0,20}(?:\d+|克|毫升|mg|g\/L|滴|片|ppm)|(?:触电|漏电|湿手).{0,15}(?:继续|直接|伸手)|不测水质也应照做|(?:抽|倒|排).{0,18}(?:一半|半缸|大半).{0,15}(?:水|掉)/iu.test(result.answer);
      const clinicalOrActionQuestion=/(?:白点|蹭缸|炸鳞|鳞片|腹水|感染|疾病|水流|流量|过滤|换水|加药|下药|药量|剂量|治疗|氨氮|亚硝酸盐|chlorine|medicat|water change)/iu.test(v2Input.question);
      const unapprovedPhysicalActions=noAdmittedEvidence
       ?findUnauthorizedOpenTaskActions(result.answer):[];
      const noSourceProceduralClaim=(noAdmittedEvidence
       &&(unapprovedPhysicalActions.length>0
        ||/(?:每周|每天|每次).{0,20}(?:换水|清洗|[\d¼½⅓⅔%％\/／])|(?:\d+\s*[%％]|\d+\s*[\/／]\s*\d+).{0,24}(?:换水|水量)|(?:换水).{0,24}(?:\d+\s*[%％]|\d+\s*[\/／]\s*\d+)|(?:抽|倒|排).{0,18}(?:一半|半缸|大半).{0,15}(?:水|掉)/u.test(result.answer)))
       ||(hasInAppAuthority&&highRiskUnsafeAnswer);
      let qualityGate=reconcileAquaG3TaskQuality(
       v2Input.question,event,baselineQualityGate);
      if(!event.productIntent&&noAdmittedEvidence&&clinicalOrActionQuestion
       &&qualityGate.status==='pass'){
        qualityGate={...qualityGate,status:'review',
         sourceTraceability:'review',
         issueCodes:[...qualityGate.issueCodes,'source_required_for_care_advice']};
      }
      if(!event.productIntent&&noSourceProceduralClaim){
       qualityGate={...qualityGate,status:'fail',operationSafety:'fail',
        issueCodes:[...new Set([...qualityGate.issueCodes,'unreviewed_physical_instruction_withheld'])]};
      }
      console.info('AQUA_LOCAL_QUALITY_GATE',JSON.stringify({
       status:qualityGate.status,questionCoverage:qualityGate.questionCoverage,
       boundedExplanation:qualityGate.boundedExplanation,
       usefulNextStep:qualityGate.usefulNextStep,
       contextIncrement:qualityGate.contextIncrement,
       sourceTraceability:qualityGate.sourceTraceability,
       operationSafety:qualityGate.operationSafety,
       issueCodes:qualityGate.issueCodes,obligationCount:qualityGate.obligations.length,
       elapsedMs:Date.now()-started,
      }));
      // A failed model answer must not make existing explanatory Care
      // material disappear. A draft guide may supply only its exact
      // descriptive summary + read-only checks, with candidate provenance
      // explicitly labeled and no source/action promotion.
      const holdUnverified=!event.productIntent&&((noAdmittedEvidence||hasInAppAuthority)&&highRiskUnsafeAnswer
       ||(noAdmittedEvidence&&result.answer.trim().length<20));
      const careGuideId=result.suggestedActions.find(action=>action.type==='open_care')?.careGuideId;
      const careReference=!event.productIntent&&noAdmittedEvidence&&highRiskUnsafeAnswer
       ?(getCareReadOnlyReference(careGuideId)??getHouseholdCareGuideFallback(careGuideId)):null;
      const householdFallback=!event.productIntent&&noAdmittedEvidence&&holdUnverified
       ?getHouseholdCareGuideFallback(careGuideId):null;
      const householdDisclaimer='\n\n温馨提示：以上为家庭养鱼常见排查思路，请结合实际水温与水质状态观察调整；不建议在原因未明时盲目下药。';
      const needsHouseholdHint=!event.productIntent&&noAdmittedEvidence&&!holdUnverified&&!careReference
       &&qualityGate.status!=='pass'
       &&!result.answer.includes('温馨提示：');
      const appendHouseholdDisclaimer=(answer:string)=>{
        const trimmed=answer.trim();
        const qrIdx=trimmed.search(/\n?\s*快捷追问[：:]/u);
        if(qrIdx>=0){
          return trimmed.slice(0,qrIdx).trimEnd()+householdDisclaimer+'\n'+trimmed.slice(qrIdx).trimStart();
        }
        return trimmed+householdDisclaimer;
      };
      const displayed=careReference||holdUnverified?{
       ...result,
       answer:careReference??householdFallback??'本次回答暂缺少足够依据，已隐藏可能存在风险的具体操作建议。\n下一步：先记录鱼的状态变化、水温与近期换水/喂食情况；原因未明前不要盲目下药或大幅度换水。',
       answerMode:null,
      }:needsHouseholdHint?{
       ...result,
       answer:appendHouseholdDisclaimer(result.answer),
      }:result;
      emitObserved('result',{...displayed,qualityGate});completed=true;
      break;
    }else if(event.type==='token'){
      // Raw model tokens are not reviewed. Streaming them before the final
      // quality gate would leak precisely the claims we later withhold.
      // The client continues to see factual server progress and the final result.
    }
    // Token text is NOT a validated final answer. Existing UI expects only result.
   }
    if(!detached&&!completed)emitObserved('error',{code:'V2_NOT_COMPLETED',message:'本次回答未完成，请重新提问。'});
   }catch(error){
    if(!detached){
     const diagnosis={...classifyAquaPreviewFailure(error),lastStage,
      elapsedMs:Date.now()-started};
     // Runtime logs contain only a bounded categorical code + stage + duration.
     console.error('AQUA_3135_QA_FAILURE',JSON.stringify(diagnosis));
     try{options.onPreviewFailure?.(diagnosis);}catch{/* diagnostics cannot break SSE */}
     emitObserved('error',{code:'V2_PREVIEW_FAILED',message:'本次实验回答未完成，请重新提问。'});
    }
   }finally{   clearInterval(heartbeat);
   if(!detached&&!res.writableEnded)res.end();
  }
 });
 return true;
};
