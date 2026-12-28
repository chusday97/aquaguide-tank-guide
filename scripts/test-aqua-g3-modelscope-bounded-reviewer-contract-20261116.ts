/**
 * ModelScope G3 bounded reviewer: local opt-in execution mode only.
 * Real independent source review remains mandatory. This test proves
 * non-canary traffic stays in thinking mode and that hallucinated USER
 * quotes/source effects cannot pass the new strict reviewer gate.
 */
import assert from 'node:assert/strict';
import {callAquaModelScope,verifyAquaModelScopeDocumentEnvelope}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
Object.assign(process.env,{
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_MODELSCOPE_TOKEN:'unit-test-only-NOT_REAL',
 AQUA_MODELSCOPE_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AQUA_MODELSCOPE_BASE_URL:'https://api-inference.modelscope.cn/v1',
});
const q='鱼缸新手问一个具体原因是什么？';
const english='Some aquarium equipment vibrations cause movement and occasional contact with nearby objects.';
const passages=[{id:'publisher-original#0',originalEnglish:english}];
const claim={id:'c1',passageId:passages[0].id,kind:'cause',
 text:'设备振动可能使设备移动。'};
const user=JSON.stringify({question:q,historyUser:[],
 claims:[claim],passages});
const system='AQUA_G3_DOC_REVIEW AQUA_G3_TASK_EFFECT_PROOF AQUA_G3_REVIEW_USER_FOCUS_VERBATIM';
const decision={
 id:claim.id,passageId:claim.passageId,
 status:'supported',verifiedRelation:'cause',originalSpan:english,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'Independent source relationship only',
 taskEffectProof:{relation:'specific_function',questionFocusQuote:q,
  originalEffectQuote:'vibrations cause movement'}
};
const good={decisions:[decision]};
verifyAquaModelScopeDocumentEnvelope(good,system,user);
const bad=[
 {...decision,taskEffectProof:{...decision.taskEffectProof,
  questionFocusQuote:'设备振动可能使设备移动。'}},
 {...decision,taskEffectProof:{...decision.taskEffectProof,
  originalEffectQuote:'not actually in original publisher text'}},
 {...decision,taskEffectProof:{...decision.taskEffectProof,
  originalEffectQuote:'short'}},
 {...decision,originalSpan:'source fact not in publisher quote'},
 {...decision,supportAxes:{subject:true,condition:false,
  relation:'true',conclusion:true}}
];
for(const d of bad)
 assert.throws(()=>verifyAquaModelScopeDocumentEnvelope(
  {decisions:[d]},system,user),/AQUA_MODELSCOPE_REVIEWER_/);
// Field-level diagnostic taxonomy. Any malformed reviewer field FAILS CLOSED:
 // do not silently repair id, original English, four axes or task proof.
 const fieldFailures=[
  [{...decision,id:''},'DECISION_SOURCE_INVALID_ID'],
  [{...decision,passageId:'made-up-source-id'},'DECISION_SOURCE_INVALID_PASSAGE_ID'],
  [{...decision,status:'approved'},'DECISION_SOURCE_INVALID_STATUS'],
  [{...decision,verifiedRelation:'definitely_cause'},'DECISION_SOURCE_INVALID_RELATION'],
  [{...decision,originalSpan:'short'},'DECISION_SOURCE_INVALID_ORIGINAL_SPAN'],
  [{...decision,questionRelevance:'true'},'DECISION_SOURCE_INVALID_QUESTION_RELEVANCE'],
  [{...decision,reason:null},'DECISION_SOURCE_INVALID_REASON'],
  [{...decision,taskEffectProof:undefined},'TASK_PROOF_MISSING']
 ] as const;
 for(const [corrupted,code] of fieldFailures)
  assert.throws(()=>verifyAquaModelScopeDocumentEnvelope(
   {decisions:[corrupted]},system,user),new RegExp('AQUA_MODELSCOPE_REVIEWER_'+code));
 assert.throws(()=>verifyAquaModelScopeDocumentEnvelope(
  {decisions:[]},system,user),/REVIEWER_DECISION_COUNT_MISMATCH/);
const requests:Array<{system:string;body:Record<string,unknown>}>=[];
const fake:typeof fetch=async(_url,init)=>{
 const body=JSON.parse(String(init?.body)) as Record<string,unknown>;
 const msgs=body.messages as Array<{role:string;content:string}>;
 requests.push({body,system:msgs[0].content});
 return new Response(JSON.stringify({
  choices:[{message:{content:JSON.stringify(good)},finish_reason:'stop'}],
  usage:{prompt_tokens:100,completion_tokens:150}
 }),{status:200,headers:{'content-type':'application/json'}});
};
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='0';
await callAquaModelScope([{role:'system',content:system},
 {role:'user',content:user}],undefined,{fetcher:fake});
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
await callAquaModelScope([{role:'system',content:system},
 {role:'user',content:user}],undefined,{fetcher:fake});
await callAquaModelScope([{role:'system',content:
 'AQUA_G3_DOC_REVIEW AQUA_G3_TASK_EFFECT_PROOF'},
 {role:'user',content:user}],undefined,{fetcher:fake});
const thought=requests.map(x=>
 (x.body.chat_template_kwargs as {enable_thinking:boolean}).enable_thinking);
assert.deepEqual(thought,[true,false,true]);
assert.ok(requests.every(x=>x.body.model==='Qwen/Qwen3.5-35B-A3B'));
console.log('AQUA_MODELSCOPE_LOCAL_BOUNDED_REVIEWER_ROUTING_AND_QUOTE_NEGATIVES_PASS');
