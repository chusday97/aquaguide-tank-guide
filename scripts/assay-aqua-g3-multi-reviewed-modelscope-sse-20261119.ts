/** Real Qwen Writer + independent Qwen Reviewer on 2–4 CANONICAL
 * already-reviewed facts. Same localhost Express SSE as actual Aqua UI.
 * A source-only fallback is always PRODUCT FAIL for dynamic explanation.
 */
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const config=getAquaModelScopeConfig();
if(!config.apiKey)throw Error('REAL_MODELSCOPE_KEY_REQUIRED');
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY:'1',
 AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY:'1',
 AQUA_G3_UNIFIED_FACT_WRITER_CANARY:'0',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_LOCAL_FIELD_DIAGNOSTIC:'1'
});
const cases=[
 {domain:'two_species_two_dimensions',
  q:'我在比较两种观赏鱼的鱼缸养护资料：黑裙鱼和月光鱼的水温与pH范围各是什么？两者有哪些不同？',
  facts:['黑裙鱼的已审核水温范围为20–26℃','月光鱼的已审核水温范围为20–26℃','黑裙鱼的已审核pH范围为6–7','月光鱼的已审核pH范围为7–8.2']},
 {domain:'same_species_two_dimensions',
  q:'黑裙鱼的鱼缸养护资料里，水温与成体体长的已审核数据分别是多少？这两条资料能一起说明什么？',
  facts:['黑裙鱼的已审核水温范围为20–26℃','黑裙鱼的已审核最大成体体长记录为7.5厘米']}
];
const logs:Array<{stage:string;detail?:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:7,
 runner:createAquaM0TypedRunner({onTrace:x=>logs.push(x)})
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>((ok,bad)=>{server.once('listening',ok);server.once('error',bad)});
const address=server.address();
if(!address||typeof address==='string')throw Error('LOCAL_SERVER_START_FAILED');
const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
let accepted=0;
try{
 for(const item of cases.filter(x=>!process.env.AQUA_G3_MULTI_ASSAY_DOMAIN
  ||x.domain===process.env.AQUA_G3_MULTI_ASSAY_DOMAIN)){
  const started=Date.now(),last=logs.length;
  let body='',http=0,error='';
  try{
   const resp=await fetch(url,{method:'POST',
    headers:{'content-type':'application/json','accept':'text/event-stream'},
    body:JSON.stringify({question:item.q,history:[]}),
    signal:AbortSignal.timeout(145000)});
   http=resp.status;body=await resp.text();
  }catch(e){error=e instanceof Error?e.name:'unknown';}
  const events=new Map<string,unknown>();
  for(const line of body.split(/\r?\n\r?\n/u)){
   const kind=line.match(/^event: ([a-z_]+)/mu)?.[1];
   const raw=line.match(/^data: (.+)$/mu)?.[1];
   if(kind&&raw){try{events.set(kind,JSON.parse(raw))}catch{}}
  }
  const result=events.get('result') as {answer?:string;sources?:Array<{url?:string}>;
   qualityGate?:{status:string;issueCodes:string[]}}|undefined;
  const texts=result?.answer??'';
  const trace=logs.slice(last);
  const selection=trace.find(x=>x.stage==='g3_multi_reviewed_retrieval')?.detail as
   {facts?:number;sources?:number}|undefined;
  const writer=trace.find(x=>x.stage==='g3_multi_reviewed_writer_contract')?.detail as
   {accepted?:boolean;newClaims?:number}|undefined;
  const reviewer=trace.find(x=>x.stage==='g3_multi_reviewed_independent_new_claim_audit')?.detail as
   {reviewerReturnedValidSchema?:boolean;approved?:number;rejected?:number}|undefined;
  const modelCalls=trace.filter(x=>x.stage==='qwen_model_call_timing').map(x=>x.detail);
  const writerDiagnostic=trace.find(x=>x.stage==='g3_multi_reviewed_writer_field_diagnostic')?.detail??null;
  const fieldReview=trace.find(x=>x.stage==='g3_multi_reviewed_field_level_evidence')?.detail??null;
  const allFacts=item.facts.every(s=>texts.includes(s));
  const pass=http===200&&allFacts&&Boolean(reviewer?.approved)
   &&!texts.includes('PARTIAL')&&(result?.qualityGate?.status==='pass');
  const row={domain:item.domain,http,elapsedMs:Date.now()-started,
   selectedFacts:selection?.facts??0,selectedSources:selection?.sources??0,
   writer,writerDiagnostic,fieldReview,reviewer,modelCalls,quality:result?.qualityGate??null,
   sourceUrls:(result?.sources??[]).map(x=>x.url),
   reviewedFactsPresent:allFacts,
   dynamicTaskPASS:pass,answerExcerpt:texts.slice(0,950),
   noNewPublisherFetch:!trace.some(x=>x.stage==='g3_dynamic_publisher_candidates'),
   error};
  console.log('AQUA_G3_MULTI_REVIEWED_QWEN_WRITER_INDEPENDENT_REVIEWER',JSON.stringify(row));
  if(pass)accepted++;
 }
 console.log('AQUA_G3_MULTI_REVIEWED_REAL_SUMMARY',{accepted,total:cases.length,
  scope:'local_opt_in_dynamic_new_claim_only_not_release'});
 if(accepted!==cases.length)process.exitCode=2;
}finally{
 await new Promise<void>(done=>server.close(()=>done()));
 await app.close();
}
