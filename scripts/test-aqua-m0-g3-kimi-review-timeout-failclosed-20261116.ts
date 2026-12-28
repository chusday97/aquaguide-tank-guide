/** G3 local Kimi reviewer-timeout safety regression. NO NETWORK.
 * Real typed runner executes source retrieval with a mocked BaiLian endpoint;
 * after a legitimate fused draft, independent reviewer times out.
 * It must fail closed, rather than launching a paid general fallback or
 * displaying the Writer's unverified source claim as scientific fact.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
for(const [k,v] of Object.entries({
  AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
  AQUA_G3_DOCUMENT_FIRST_CANARY:'1',AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
   AQUA_G3_ANSWER_PROVIDER:'bailian',
   AQUA_G3_ANSWER_MODEL:'kimi-k3',AQUA_G3_KIMI_REVIEW_EFFORT:'low',
 AI_BASE_URL:'https://test.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',
 AI_API_KEY:'mock-only-do-not-use-network',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.8-max-0902'
}))process.env[k]=v;
const corpus=buildAquaG3DocumentCorpus();
const fish=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aqueon:fish-day-night-rest-cause');
assert.ok(fish);
const originals=globalThis.fetch;let calls=0;
globalThis.fetch=(async (_url,opts)=>{
  const body=JSON.parse(String(opts?.body)) as {model?:string;
   reasoning_effort?:string;enable_thinking?:boolean;
   messages?:Array<{content:string}>};
 assert.equal(body.model,'kimi-k3');
 assert.equal(String(_url),
  'https://test.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions');
 const system=body.messages?.[0]?.content??'';
 calls++;
 if(calls===1){
   assert.match(system,/AQUA_G3_DOC_FUSED/u);
   assert.equal(body.reasoning_effort,undefined,
    'Writer must retain its original default thinking strength');
  const draft={ids:[fish.id],claims:[{
   id:'candidate1',passageId:fish.id,kind:'observation',
   text:'多数水族鱼是昼行性的，白天活动而晚上休息。'
  }],articlePlan:{leadClaimIds:[],distinctionClaimIds:['candidate1']},
  nextCheck:'观察鱼白天活动和夜间休息是否变化',nextCheckChoices:[]};
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(draft)}}]}),
   {status:200,headers:{'content-type':'application/json'}});
 }
 if(calls===2){
   assert.match(system,/AQUA_G3_DOC_REVIEW/u);
   assert.equal(body.reasoning_effort,'low',
    'independent Reviewer alone must use low reasoning');
   assert.equal(body.enable_thinking,true,
    'Reviewer must still use the thinking model');
  throw new DOMException('mock-independent-review-timeout','TimeoutError');
 }
 throw Error('UNEXPECTED_EXTRA_KIMI_REQUEST_'+calls);
}) as typeof fetch;
try{
 const traces:Array<{stage:string;detail?:unknown}>=[];
 const events=[];
 for await(const e of createAquaM0TypedRunner({onTrace:e=>traces.push(e)})({
  question:'为什么鱼缸里一些鱼熄灯后逐渐停下来，白天却又四处游动？',
  history:[]
 }))events.push(e);
  console.log('AQUA_KIMI_TIMEOUT_MOCK_TRACE',JSON.stringify({
   calls,eventKinds:events.map(x=>x.type),
   keyStages:traces.filter(x=>['aqua_model_backend_selected',
    'g3_document_first_canary','g3_kimi_budget_fail_closed'].includes(x.stage))
    .map(x=>({stage:x.stage,detail:x.detail}))}));
 assert.equal(calls,2,'no second retrieval and no general_fallback after failed independent NLI');
 assert.ok(events.some(x=>x.type==='error'&&x.code==='answer_contract_invalid'));
 assert.ok(!events.some(x=>x.type==='result'));
 assert.ok(!events.some(x=>x.type==='sources'),
  'the unverified Writer source is not a verified citation');
 assert.equal(traces.filter(x=>x.stage==='qwen_model_call_timing').length,2);
 assert.ok(traces.some(x=>x.stage==='g3_kimi_budget_fail_closed'));
 assert.ok(!traces.some(x=>x.stage==='g3_independent_source_review_attempt'),
  'review timeout cannot create a supported verdict');
 console.log('AQUA_G3_KIMI_REVIEW_TIMEOUT_NO_FALLBACK_NO_FALSE_CITATION_PASS');
}finally{
 globalThis.fetch=originals;
}
