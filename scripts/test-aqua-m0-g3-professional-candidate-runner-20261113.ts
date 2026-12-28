/** Integration contract: offline professional guide candidate topic, NO unreviewed
 * causal claims, drug/device operations or false attribution may enter Qwen.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_ONEPASS_TASK_PILOT='1';
const question='鱼缸水突然浑浊发白，先怎么区分？';
const trace:any[]=[];let inspected=false,modelCalls=0;
const generator=async(messages:Array<{role:string;content:string}>)=>{
 modelCalls++;
 const input=messages.find(m=>m.role==='user')?.content??'';
 if(messages[0]?.content.includes('提问理解器'))
  return JSON.stringify({task:'cause',subjectQuote:question,target:'鱼缸水浑浊发白',
    searchTerms:['水浑浊','缸水发白']});
 if(input.includes('pendingKnowledgeTopics')){
  const x=JSON.parse(input);
  assert.ok(x.pendingKnowledgeTopics.some((t:any)=>t.id.startsWith('professional-guide:')
   &&/Cloudy Water/.test(t.title)),JSON.stringify(x.pendingKnowledgeTopics));
  assert.equal(x.evidenceStatus,'no_admissible_source_for_answer');
  assert.equal(x.citationPermission,false);
  assert.equal(x.physicalActionPermission,false);
  assert.ok(!input.includes('Tetra Lifeguard'));
  assert.ok(!input.includes('Remove filter carbon'));
  assert.ok(!input.includes('1 tbs.'));
  assert.ok(!input.includes('HOLD_INDEPENDENT_AUTHORIZATION'));
  inspected=true;
  // Deliberately fail model generation here; the test verifies retrieved
  // context is safe, not that synthetic prose is a good user answer.
  throw new Error('E2E_TOPIC_CONTEXT_TEST_SENTINEL');
 }
 return JSON.stringify({questionAnchor:question,directAnswer:'水发白是一种现象，需要区分出现时机。',
   possibilities:[],nextCheck:'观察发白出现的时间及是否持续',followUp:null});
};
const r=createAquaM0TypedRunner({generate:generator,onTrace:x=>trace.push(x)});
const events:any[]=[];
for await(const e of r({question,history:[]})){
 events.push(e);if(e.type==='error'||e.type==='result')break;
}
assert.equal(inspected,true,'Staged guide topic must reach REAL model input as untrusted navigation only');
assert.ok(trace.some(x=>x.stage==='intent_first_topic_hints_only'
 &&x.detail?.professionalGuideCauseAuthority===false
 &&x.detail?.professionalGuideActionAuthority===false
 &&x.detail?.sourceFetchAtQuestionTime===false));
console.log('AQUA_G3_BATCH_TOPIC_TO_DYNAMIC_MODEL_SAFE_CONTEXT_PASS',
 JSON.stringify({modelCalls,reviewedCausesPromoted:0,actionsPromoted:0}));
