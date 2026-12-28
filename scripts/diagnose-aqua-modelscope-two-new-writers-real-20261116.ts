/** Publisher-grounded first Writer diagnostic, on NEW Aqua questions.
 * Exactly one real ModelScope call per question; stops BEFORE independent
 * Reviewer, so no unreviewed answer is displayed or treated as accepted.
 */
import {runAquaG3DocumentFirst} from './aqua-rag-m0-document-first-runtime';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY='1';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
const tests=[
 {id:'unseen_plant_new_leaf_holes',
  question:'水草新长出的叶片出现零星小孔，旧叶却没有。能据此直接认定缺钾吗？'},
 {id:'unseen_filter_airflow_noise',
  question:'鱼缸过滤器出水时偶尔夹着气泡，同时发出断续的咕噜声，这可能和什么有关？'}
];
for(const test of tests){
 const started=Date.now(),usage:unknown[]=[];
 let first:Record<string,unknown>|null=null,calls=0;
 let structuralError:string|null=null;
 try{
  await runAquaG3DocumentFirst({
   question:test.question,historyUser:[],
   generate:async(messages,signal)=>{
    if(!messages[0]?.content.includes('AQUA_G3_DOC_FUSED'))
     throw Error('AQUA_MODELSCOPE_DIAG_STOP_BEFORE_INDEPENDENT_REVIEW');
    if(calls>=1)throw Error('AQUA_MODELSCOPE_DIAG_NO_SECOND_WRITER');
    calls++;
    try{
     const raw=await callAquaModelScope(messages,
      signal?AbortSignal.any([signal,AbortSignal.timeout(24000)])
       :AbortSignal.timeout(24000),
      {onMetrics:m=>usage.push(m)});
     first=JSON.parse(raw) as Record<string,unknown>;
     return raw;
    }catch(e){
     structuralError=e instanceof Error?e.message.slice(0,125):'unknown';
     throw e;
    }
   }
  });
 }catch(e){
  const s=e instanceof Error?e.message:'unknown';
  if(!s.startsWith('AQUA_MODELSCOPE_DIAG_STOP')
   &&!structuralError)structuralError=s.slice(0,125);
 }
 console.log('AQUA_MODELSCOPE_NEW_WRITER_REAL',JSON.stringify({
  id:test.id,elapsedMs:Date.now()-started,modelCalls:calls,usage,
  validContract:Boolean(first),
  selectedPublisherIds:first&&Array.isArray(first.ids)?first.ids:[],
  atomicClaimKinds:first&&Array.isArray(first.claims)
   ?(first.claims as Array<{kind?:string}>).map(x=>x.kind):[],
  claimCount:first&&Array.isArray(first.claims)?first.claims.length:null,
  firstWriterError:structuralError,
  independentReviewerExecuted:false,
  acceptedPublisherClaims:0,
  sourceAuthorityGranted:false
 }));
 if(!first)process.exitCode=2;
}
