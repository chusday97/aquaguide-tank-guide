/** Real local Express SSE / ModelScope Qwen on NEW reviewed canonical fields.
 * No generated question->answer fixtures. All answers from CURRENT source
 * registry. Quality evaluation is separate from HTTP 200 and citations.
 */
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
// The provider loads Aqua's own ignored .env.local only for the scoped G3 canary.
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const config=getAquaModelScopeConfig();
if(!config.apiKey)throw Error('REAL_MODELSCOPE_KEY_REQUIRED');
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY:'1',
 AQUA_G3_UNIFIED_FACT_WRITER_CANARY:process.env.AQUA_G3_UNIFIED_TEST_WRITER==='0'?'0':'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1'
});
const questions=[
 {domain:'species',q:'黑裙鱼适合的水温区间是多少？',must:'20–26℃'},
 {domain:'species',q:'想确认月光鱼的水温范围，已审核的物种资料记录多少？',must:'20–26℃'},
 {domain:'care',q:'鱼缸拥挤会不会增加鱼之间争斗的可能性？',must:'拥挤'}
];
const traces:Array<{stage:string;detail?:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:t=>traces.push(t)})
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>((ok,bad)=>{server.once('listening',ok);server.once('error',bad)});
const addr=server.address();if(!addr||typeof addr==='string')throw Error('NO_LOCAL_SERVER');
const url='http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream';
const rows=[];
try{
 for(const task of questions.filter(t=>!process.env.AQUA_G3_UNIFIED_ASSAY_DOMAIN||t.domain===process.env.AQUA_G3_UNIFIED_ASSAY_DOMAIN)){
  const started=Date.now(),startIndex=traces.length;
  let http=0,body='',error='';
  try{
   const resp=await fetch(url,{method:'POST',headers:{
    'content-type':'application/json','accept':'text/event-stream'
   },body:JSON.stringify({question:task.q,history:[]}),signal:AbortSignal.timeout(95000)});
   http=resp.status;body=await resp.text();
  }catch(e){error=e instanceof Error?e.message:String(e);}
  const eventData=new Map<string,unknown>();
  for(const part of body.split(/\r?\n\r?\n/u)){
   const kind=part.match(/^event: ([a-z_]+)/mu)?.[1];
   const literal=part.match(/^data: (.+)$/mu)?.[1];
   if(kind&&literal){try{eventData.set(kind,JSON.parse(literal))}catch{}}
  }
  const raw=eventData.get('result') as {answer?:string;qualityGate?:{
   status?:string;issueCodes?:string[]};sources?:Array<{url?:string}>}|undefined;
  const evidence=traces.slice(startIndex);
  const lookup=evidence.find(t=>t.stage==='g3_unified_reviewed_retrieval')?.detail as
   {status?:string;kind?:string}|undefined;
  const audit=evidence.find(t=>t.stage==='g3_unified_fact_writer_audit')?.detail as
   {accepted?:boolean}|undefined;
  const shape=evidence.find(t=>t.stage==='g3_unified_fact_writer_shape_audit')?.detail??null;
  const answer=raw?.answer??'';
  const sourceLinks=(raw?.sources??[]).map(s=>s.url).filter(Boolean);
  const data={domain:task.domain,q:task.q,http,elapsedMs:Date.now()-started,
   qualityStatus:raw?.qualityGate?.status??'no_quality_result',
   qualityIssues:raw?.qualityGate?.issueCodes??[],
   sourceLinks,reviewedRetrieval:lookup?.status??'not_routed',
   canonicalKind:lookup?.kind??null,writerAdmitted:audit?.accepted??false,writerShape:shape,
   requiredFactPresent:answer.includes(task.must),
   answerExcerpt:answer.slice(0,390),error,
   noExternalPublisherLookup:!evidence.some(t=>t.stage==='g3_dynamic_publisher_candidates'),
   localOnly:true};
  console.log('AQUA_G3_UNIFIED_REVIEWED_REAL_SSE',JSON.stringify(data));rows.push(data);
 }
 const passed=rows.filter(x=>x.http===200&&x.reviewedRetrieval==='reviewed_direct_fact'
  &&x.sourceLinks.length>0&&x.requiredFactPresent&&x.noExternalPublisherLookup);
 console.log('AQUA_G3_UNIFIED_REVIEWED_REAL_SUMMARY',JSON.stringify({
  passed:passed.length,total:rows.length,writerAccepted:rows.filter(x=>x.writerAdmitted).length,
  productQualityPassed:rows.filter(x=>x.qualityStatus==='pass').length,
  note:'Does not prove general G3 four-domain multitur n or scientific expert signoff'
 }));
 if(passed.length!==rows.length)process.exitCode=2;
}finally{
 await new Promise<void>(done=>server.close(()=>done()));
 await app.close();
}
