/** One bounded local four-domain test; observed results, not canned answers. */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const cases=[
 {area:'fish_health',q:'我的观赏鱼背鳍边缘泛红，但依然进食，可能是什么原因？'},
 {area:'plant',q:'鱼缸里水榕老叶出现小孔，新叶却正常，这种差异能说明什么？'},
 {area:'water',q:'新开一周的鱼缸水发白，过滤一直运转，应该怎么判断原因？'},
 {area:'device',q:'鱼缸气泵声音突然变大，但出气量没有变，可能是什么原因？'},
];
const output=[];
for(const row of cases){
 const trace:Array<{stage:string;detail?:unknown}>=[];
 const events=[];
 const start=Date.now();
 for await(const e of createAquaM0TypedRunner({onTrace:x=>trace.push(x)})({
  question:row.q,history:[]})){
  if(e.type==='result'||e.type==='error'){events.push(e);break;}
  if(e.type==='sources')events.push(e);
 }
 const result=events.find(e=>e.type==='result'||e.type==='error');
 const sources=events.flatMap(e=>e.type==='sources'?e.sources:[])
  .flatMap(s=>s.sourceLinks);
 const answer=result?.type==='result'?result.text:'';
 const quality:AssistantAskOutput={
  answer,answerMode:sources.length?'evidence_answer':null,
  risk:'medium',requiresClarification:false,mentionedSpeciesIds:[],
  suggestedActions:[],sources:sources.map(s=>({
   id:s.sourceId,title:s.title,publisher:'publisher',
   url:s.url,sourceOrigin:'external_ephemeral',tier:'authoritative'
  })),
  grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(s=>s.sourceId)}
 };
 const scored=answer?evaluateAquaAnswerQuality({question:row.q,answer:quality}):null;
 output.push({area:row.area,status:result?.type??'none',
  err:result?.type==='error'?result.code:null,
  answered:answer.length>0,chars:answer.length,
  answerExcerpt:answer.slice(0,300),
  sourceCount:sources.length,quality:scored?.status??'not_scored',
  issueCodes:scored?.issueCodes??[],
  independentReviewerTraces:trace.filter(t=>
   /reviewer|independent_review|final_admission/.test(t.stage)).map(t=>t.stage).slice(-8),
  elapsedMs:Date.now()-start});
}
console.log('AQUA_FOUR_DOMAIN_LIVE_DIAGNOSTIC',JSON.stringify(output));
