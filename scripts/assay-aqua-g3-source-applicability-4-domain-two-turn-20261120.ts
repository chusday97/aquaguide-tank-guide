/**
 * Independent four-domain natural-language FIRST + real History2 assay.
 * A user could ask these without seeing the publisher excerpts. The prompts
 * are not written from gold source IDs. No prewritten answers, injections,
 * production calls or artificial Reviewer verdicts.
 *
 * One domain per process: AQUA_G3_NOVEL_DOMAIN=disease|mixing|water|care
 * Saves a unique, exclusive report; never overwrites earlier evidence.
 */
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
const cases={
 disease:{
  first:'我养的一条金鱼这两天偶尔侧着浮在水面，游动一阵又会沉下去，也没有白点。能说说哪些可能性需要区分吗？',
  follow:'补充：今天没喂食前它也会侧着浮，其他鱼一直正常。这样更支持或削弱哪些可能原因？'
 },
 mixing:{
  first:'红绿灯鱼和一群小樱花虾还没放进同一个缸。先不考虑我家鱼缸尺寸，这两种生物在不同体型阶段会有什么捕食风险？',
  follow:'补充：这群虾有刚出生的小虾，但成年虾体型比较大。这个新信息会怎样改变混养风险判断？'
 },
 water:{
  first:'我的鱼缸最近水突然像罩了一层薄雾，水里也能看到小点漂浮，鱼活动正常。该如何判断是悬浮颗粒还是细菌引起？',
  follow:'补充：到了第二天，小点少了，但整体的雾状水色没消失。这个变化分别支持或削弱哪种解释？'
 },
 care:{
  first:'刚买回来种下的水草有些叶片变得透明发软，但同一株还在长出绿色新叶。通常怎么判断这是适应变化还是需要调整养护？',
  follow:'补充：两周后透明的旧叶已经掉落，新叶依旧是绿色，而且叶型比买来时细。哪些解释更有证据？'
 }
} as const;
type Domain=keyof typeof cases;
const domain=process.env.AQUA_G3_NOVEL_DOMAIN as Domain;
if(!Object.hasOwn(cases,domain))
 throw Error('AQUA_G3_NOVEL_DOMAIN_REQUIRED:disease|mixing|water|care');
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_HYBRID_RETRIEVAL_CANARY:'1',
 AQUA_G3_HYBRID_PROVIDER:'bailian',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_WRITER_REVIEWER_DIAG_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'0',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 DISABLE_HMR:'true'
});
if(!getAquaModelScopeConfig().apiKey)
 throw Error('AQUA_NOVEL_REAL_MODELSCOPE_KEY_REQUIRED');
const eventsByTurn:Array<{stage:string;detail?:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:3,
 runner:createAquaM0TypedRunner({onTrace:x=>eventsByTurn.push(x)})
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 server.once('listening',resolve);server.once('error',reject);
});
const addr=server.address();
if(!addr||typeof addr==='string')throw Error('NO_LOCAL_SSE_ADDRESS');
const endpoint='http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream';
const send=async(phase:'first'|'followup',question:string,
 history:Array<{role:'user'|'assistant';content:string}>)=>{
 const before=Date.now(),at=eventsByTurn.length;
 let httpStatus=0,body='',transportError='';
 try{
  const response=await fetch(endpoint,{
   method:'POST',headers:{'content-type':'application/json',
    accept:'text/event-stream'},
   body:JSON.stringify({question,history}),
   signal:AbortSignal.timeout(115000)
  });
  httpStatus=response.status;body=await response.text();
 }catch(e){
  transportError=e instanceof Error?e.name:String(e);
 }
 const data=new Map<string,unknown>(),events:string[]=[];
 for(const chunk of body.split(/\r?\n\r?\n/u)){
  const event=chunk.match(/^event: ([a-z_]+)/mu)?.[1];
  const content=chunk.match(/^data: (.+)$/mu)?.[1];
  if(!event||!content)continue;
  events.push(event);
  try{data.set(event,JSON.parse(content))}catch{}
 }
 const result=data.get('result') as {answer?:string;
  sources?:Array<{url?:string}>;
  qualityGate?:{status?:string;issueCodes?:string[]}}|undefined;
 const answer=result?.answer??'';
 const trace=eventsByTurn.slice(at);
 const byStage=(name:string)=>trace.filter(x=>x.stage===name)
  .map(x=>x.detail);
 const independent=byStage('g3_independent_source_review_attempt') as
  Array<{reviewed?:Array<{
   id?:string;sourceId?:string;status?:string;reason?:string;
   questionRelevance?:boolean;taskEffectRelation?:string;
   sourceEffectProofAdmitted?:boolean;questionFocusQuote?:string;
   originalEffectQuote?:string;originalSpan?:string;
   alternativeCoverage?:unknown;
  }>;approved?:unknown[];
   rejected?:Array<{claimId:string;reason:string}>;
   draftEvidence?:Array<{id:string;sourceId:string;kind:string;
    writerText:string;originalEnglish:string}>;
   reviewedBothAlternatives?:boolean;
   reviewerVerifiedSides?:unknown[];comparedSides?:string[];
   taskComplete?:boolean;nextCheckAdmitted?:boolean}>;
 const g3=byStage('g3_document_first_canary').at(-1) as
  {finalAnswerComplete?:boolean;admittedClaims?:number;
   outcome?:string;status?:string}|undefined;
 const task=byStage('g3_first_answer_evidence_task').at(-1) as
  {complete?:boolean;intent?:string;level?:string;
   hasSourceSupportedCause?:boolean}|undefined;
 const qa= result?.qualityGate?.status??null;
 const citations=(result?.sources??[]).map(s=>s.url).filter(Boolean);
 const modelCalls=byStage('qwen_model_call_timing') as
  Array<{modelStage?:string;outcome?:string;elapsedMs?:number}>;
 const stages=[...new Set(trace.map(x=>x.stage))];
 const reviewed=independent.length>0&&independent.some(x=>(x.approved?.length??0)>0);
 const accepted=Boolean(httpStatus===200&&answer.length>80
  &&citations.length>0&&qa==='pass'
  &&reviewed&&task?.complete===true&&g3?.finalAnswerComplete===true);
 return{
  phase,question,questionSha256:createHash('sha256').update(question).digest('hex'),
  historyTurns:history.length,httpStatus,transportError,
  elapsedMs:Date.now()-before,events,
  answer,answerLength:answer.length,sourceUrls:citations,
  qaStatus:qa,issueCodes:result?.qualityGate?.issueCodes??[],
  sourceReviewed:reviewed,accepted,
  taskQuality:task??null,documentQuality:g3??null,
  modelCalls,
  independentReviews:independent.map(x=>({
   approved:x.approved??[],rejected:x.rejected??[],
   draftEvidence:(x.draftEvidence??[]).map(e=>({
    ...e,originalEnglish:e.originalEnglish.slice(0,600)})),
   reviewedBothAlternatives:x.reviewedBothAlternatives??null,
   comparedSides:x.comparedSides??[],
   reviewerVerifiedSides:x.reviewerVerifiedSides??[],
   taskComplete:x.taskComplete??false,
   nextCheckAdmitted:x.nextCheckAdmitted??false,
   fields:(x.reviewed??[]).map(row=>({
    claimId:row.id,sourceId:row.sourceId,status:row.status,
    questionRelevance:row.questionRelevance,
    taskEffectRelation:row.taskEffectRelation,
    sourceEffectProofAdmitted:row.sourceEffectProofAdmitted,
    questionFocusQuote:row.questionFocusQuote??'',
    originalEffectQuote:row.originalEffectQuote??'',
    originalSpan:row.originalSpan??'',
    alternativeCoverage:row.alternativeCoverage??null,
    reason:row.reason??''
   }))
  })),
  otherDiagnosticStages:stages.filter(x=>
   /(?:failure|timeout|rejected|review|source_gap|route|modelscope)/u.test(x))
 };
};
const tasks=cases[domain];
let first:Awaited<ReturnType<typeof send>>|null=null;
let follow:Awaited<ReturnType<typeof send>>|null=null;
let error:string|null=null;
try{
 first=await send('first',tasks.first,[]);
 // A partial first answer can still be a real previous turn in the chat;
 // it is diagnostic History2, NEVER counted as successful two-turn QA.
 const history:Array<{role:'user'|'assistant';content:string}>=[
  {role:'user',content:tasks.first}
 ];
 if(first.answer)history.push({role:'assistant',content:first.answer});
 follow=await send('followup',tasks.follow,history);
}catch(e){error=e instanceof Error?e.message:String(e)}
finally{server.close();}
const report={
 name:'AQUA_G3_FOURDOMAIN_NOVEL_FIRST_AND_HISTORY2_REAL_SSE',
 domain,createdAt:new Date().toISOString(),
 existingPublisherOnly:true,networkSourceDiscovery:false,
 realBailianEmbeddingAndRerank:true,realModelScopeWriterAndReviewer:true,
 injectedAnswers:false,simulatedModelCalls:false,
 retryToSuccess:false,
 first,
 followup:follow,
 validTwoTurn:Boolean(first?.accepted&&follow?.accepted),
 diagnosticHistory2WhenPriorFirstNotAccepted:!first?.accepted,
 error,
 scientificallyApprovedIndividualDecision:false,
 physicalActionPermissionGranted:false,
 productionChanged:false
};
const path='evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_'+domain.toUpperCase()+'_20261120.json';
writeFileSync(path,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log('AQUA_G3_NOVEL_DOMAIN_REAL_RESULT',JSON.stringify({
 domain,first:{http:first?.httpStatus,elapsedMs:first?.elapsedMs,
  reviewed:first?.sourceReviewed,accepted:first?.accepted,
  qa:first?.qaStatus,answerLength:first?.answerLength,
  g3:first?.documentQuality,task:first?.taskQuality},
 followup:{http:follow?.httpStatus,elapsedMs:follow?.elapsedMs,
  reviewed:follow?.sourceReviewed,accepted:follow?.accepted,
  qa:follow?.qaStatus,answerLength:follow?.answerLength,
  g3:follow?.documentQuality,task:follow?.taskQuality},
 error,validTwoTurn:report.validTwoTurn,report:path
}));
if(!report.validTwoTurn)process.exitCode=2;
