/**
 * Aqua G3 new four-domain REAL local user-turn acceptance.
 * Natural question and new observation differ from previous 2026-11-17/19
 * assay texts. No predefined answers, fake model, injected review or retries.
 * Uses existing local Ollama qwen3.5:9b for separate Writer and Reviewer
 * requests, plus real BaiLian Embedding/Rerank on SHA-verified sources.
 *
 * Local HTTP SSE only. Appends one JSONL row per actual request to preserve
 * evidence if a later turn/model fails. Never writes original QA data.
 */
import {writeFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createAquaV2FrontendPreviewApp}
 from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner}
 from './aqua-rag-m0-typed-runner';

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_HYBRID_RETRIEVAL_CANARY:'1',
 AQUA_G3_HYBRID_PROVIDER:'bailian',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_LOCAL_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY:'1',
 AQUA_G3_WRITER_REVIEWER_DIAG_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'ollama',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'0',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1'
});
const scenarios=[
 {domain:'disease',
  first:'我的小灯鱼这两天偶尔向一侧歪着游，但还有食欲，同缸其他鱼暂时没这种情况。我能只凭歪游就确认是鱼鳔病吗？有什么可信的其他可能？',
  follow:'补充：我核对水质记录，歪游似乎在缸内参数波动较大的早晨更常见，但还没有测到明确超标。这个新观察能支持或削弱哪些解释？'},
 {domain:'mixing',
  first:'新合缸的两条小鱼会追着彼此跑，但追一阵就停下，随后还能各自游开。这算必须马上分隔的持续攻击吗？证据怎么判断？',
  follow:'补充：今天其中一条几次追咬另一条，后者一直躲到角落，不再主动出来。与前一次短暂追逐相比，风险判断有什么改变？'},
 {domain:'water',
  first:'我换了部分滤棉以后缸水有点灰白，近看像有细微粉末，但水没有明显异味。怎样区分滤材粉尘与细菌性浑浊？',
  follow:'补充：五小时后底部多了些细粉沉积，水比刚换滤棉时透亮一些，可上层还隐约泛白。这些变化分别支持哪些可能性？'},
 {domain:'care',
  first:'新种的水草是旧叶渐渐透明，新叶倒还在长，只是比原先的叶片窄。怎么比较转水适应和缺营养这两种解释？',
  follow:'补充：我检查了买来当天的照片，透明的是原来的宽叶，之后长出来的窄叶仍然健康，同缸另一种水草也没有类似问题。排序需要改变吗？'}
] as const;
const domainSuffix=process.env.AQUA_G3_NOVEL_DOMAIN??'all';
if(!['all','disease','mixing','water','care'].includes(domainSuffix))
 throw Error('AQUA_G3_NOVEL_DOMAIN_INVALID');
const reportPath='evals/aquarium-qa/AQUA_G3_FOUR_NOVEL_DOMAINS_TRUE_SSE_HISTORY2_20261120_'+domainSuffix+'.jsonl';
const originalSha=createHash('sha256').update(JSON.stringify(scenarios)).digest('hex');
writeFileSync(reportPath,JSON.stringify({
 type:'header',executedAt:new Date().toISOString(),
 scenarioSha:originalSha,sourceMode:'existing_sha_verified_only',
 indexModel:'qwen3.7-text-embedding-flash',
 rerankModel:'qwen3.7-text-rerank',
 writerModel:'local_ollama_qwen3.5:9b',
 reviewerModel:'separate_local_ollama_qwen3.5:9b_request_not_independent_model',
 syntheticOutput:false,allowRetry:false,
 protected:['no_prod','no_db','no_n8n_v5','no_git_commit','no_deploy'],
 acceptance:'source_relevance_and_user_task_completion_must_be_independently_audited'
})+'\n',{flag:'wx'});
const rows:Array<Record<string,unknown>>=[];
const logs:Array<{stage:string;detail?:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:10,
 runner:createAquaM0TypedRunner({onTrace:r=>logs.push(r)})
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 server.once('listening',resolve);server.once('error',reject)
});
const address=server.address();
if(!address||typeof address==='string')throw Error('AQUA_G3_PREVIEW_NO_LOCAL_PORT');
const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
const request=async(domain:string,phase:'first'|'follow',question:string,
 history:Array<{role:'user'|'assistant';content:string}>)=>{
 const started=Date.now(),traceStart=logs.length;
 let http:number|null=null,text='',transportError:string|null=null;
 try{
  const res=await fetch(url,{
   method:'POST',headers:{'content-type':'application/json','accept':'text/event-stream'},
   body:JSON.stringify({question,history}),
   signal:AbortSignal.timeout(155000)});
  http=res.status;text=await res.text();
 }catch(err){
  transportError=err instanceof Error?err.message:String(err);
 }
 const events:string[]=[];
 const data=new Map<string,unknown>();
 for(const part of text.split(/\r?\n\r?\n/u)){
  const ev=part.match(/^event:\s*([a-z_]+)/mu)?.[1];
  const raw=part.match(/^data:\s*(.+)$/mu)?.[1];
  if(!ev||!raw)continue;
  events.push(ev);
  try{data.set(ev,JSON.parse(raw))}catch{}
 }
 const result=data.get('result') as {
  answer?:string;qualityGate?:{status?:string;issueCodes?:string[]};
  sources?:Array<{url?:string}>} |undefined;
 const answer=result?.answer??'';
 const trace=logs.slice(traceStart);
 const traceMatches=(name:string)=>trace.filter(t=>t.stage===name).map(t=>t.detail);
 const fieldAudits=traceMatches('g3_independent_source_review_attempt');
 const calls=traceMatches('qwen_model_call_timing');
 const summary=traceMatches('g3_document_first_canary').at(-1)??null;
 const task=traceMatches('g3_first_answer_evidence_task').at(-1)??null;
 const sourceURLs=(result?.sources??[]).map(s=>s.url).filter(Boolean);
 const item={
  type:'turn',domain,phase,http,question,questionSha:
   createHash('sha256').update(question).digest('hex').slice(0,16),
  historyLength:history.length,elapsedMs:Date.now()-started,
  transportError,
  eventTypes:events,answer,answerChars:answer.length,
  sourceURLs,sourceCitationsVisible:/\[S\d+\]/u.test(answer),
  qualityStatus:result?.qualityGate?.status??null,
  issueCodes:result?.qualityGate?.issueCodes??[],
  documentQuality:summary,taskQuality:task,
  fieldAudits,
  modelCalls:calls,modelCallCount:calls.length,
  noRetry:true
 };
 rows.push(item);
 appendFileSync(reportPath,JSON.stringify(item)+'\n');
 console.log('AQUA_G3_NOVEL_FOURDOMAIN_TRUE_SSE',
  JSON.stringify({domain,phase,http,elapsedMs:item.elapsedMs,
   answerChars:answer.length,sourceCount:sourceURLs.length,
   qualityStatus:item.qualityStatus,transportError,
   auditedClaims:(fieldAudits.at(-1) as {approved?:unknown[]}|undefined)?.approved?.length??0,
   modelCallCount:calls.length,
   documentOutcome:(summary as {outcome?:string}|null)?.outcome??null,
   taskComplete:(task as {complete?:boolean}|null)?.complete??null
  }));
 return answer;
};
try{
 const chosen=scenarios.filter(s=>!process.env.AQUA_G3_NOVEL_DOMAIN
  ||s.domain===process.env.AQUA_G3_NOVEL_DOMAIN);
 if(!chosen.length)throw Error('AQUA_G3_NOVEL_DOMAIN_FILTER_NO_MATCH');
 for(const s of chosen){
  const first=await request(s.domain,'first',s.first,[]);
  if(first){
   await request(s.domain,'follow',s.follow,[
    {role:'user',content:s.first},{role:'assistant',content:first}
   ]);
  }else{
   const skipped={type:'skipped',domain:s.domain,phase:'follow',
    reason:'no_real_first_answer'};
   rows.push(skipped);appendFileSync(reportPath,JSON.stringify(skipped)+'\n');
   console.log('AQUA_G3_NOVEL_FOLLOWUP_SKIPPED',s.domain);
  }
 }
 appendFileSync(reportPath,JSON.stringify({type:'summary',
  completedTurns:rows.filter(r=>r.type==='turn').length,
  skipped:rows.filter(r=>r.type==='skipped').length,
  successNotInferredFromHTTP200:true,
  date:new Date().toISOString()})+'\n');
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
