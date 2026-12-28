import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,parseCheckedGeneralFactSelection,
 renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
// This legacy fixture intentionally tests the 2-call selector fallback.
// Production source-first fast path is tested independently.
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='0';
const question='过滤桶出水变小，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:'过滤桶出水变小',
 target:'过滤器出水流量减少的原因',
 searchTerms:['过滤器出水变小','滤材堵塞','水泵故障','管路狭窄']};
const facts=findCheckedGeneralEnvironmentalFacts(question,intent);
assert.ok(facts.length>=2,'verified public general filter facts must cover causes and observational distinction');
assert.ok(facts.every(f=>f.actionPermission===false&&f.expertSigned===false&&f.licenseReviewed===false));
assert.ok(facts.some(f=>f.factFacet==='general_contributing_factor'));
assert.ok(facts.some(f=>f.factFacet==='observable_classification'));
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('洗衣机滤网出水变小',intent),[],
 'non aquarium appliances are excluded');
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('过滤桶拆机清洗叶轮的操作步骤',intent),[],
 'no physical equipment maintenance authorization from facts');
const selector={questionAnchor:'过滤桶出水变小',selectedFactIds:facts.map(f=>f.id),
 readOnlyCheck:'观察出水口水流是否比过去明显变弱，并查看水体是否同时变浑浊。'};
const validated=parseCheckedGeneralFactSelection(JSON.stringify(selector),question,facts);
assert.ok(validated);
const answer=renderCheckedGeneralFactAnswer(facts,validated!);
assert.match(answer.text,/过滤|水流|流量/u);
assert.match(answer.text,/杂质|滤材|堵塞|效率/u);
assert.doesNotMatch(answer.text,/根据绿色出现的位置|直接拆机|可以清洗叶轮|拔插电源/u);
assert.equal(parseCheckedGeneralFactSelection(JSON.stringify({...selector,
 readOnlyCheck:'观察出水变慢之后马上拆机清洗叶轮。'}),question,facts),null);
const prev=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let count=0;const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  count++;
  if(count===1)return JSON.stringify(intent);
  if(count===2)return JSON.stringify(selector);
  throw Error('no more model calls allowed');
 }});
 for await(const e of runner({question,history:[]}))events.push(e);
 const final=events.find(e=>e.type==='result');
 assert.ok(final,'a source-backed general filter explanation should not fall through to unsafe Qwen mechanisms');
 assert.equal(count,2);
 assert.ok(final.citedSourceIds.length>=1);
 assert.match(final.text,/过滤|水流|流量/u);
 assert.equal(events.some(e=>e.type==='error'),false);
 console.log('AQUA_FILTER_PUBLIC_FACT_READONLY_ACTION_HOLD_PASS',final.text);
}finally{
 if(prev===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prev;
}
