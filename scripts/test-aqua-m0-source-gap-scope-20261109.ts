import assert from 'node:assert/strict';
import {parseSourceGapScope,renderSourceGapScope} from './aqua-rag-m0-source-gap-scope';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const q='昨天把滤棉换成新棉，鱼游得挺正常，是不是意味着水里溶氧肯定达标？';
const observation='鱼游得挺正常';
const conclusion='水里溶氧肯定达标';
const valid=JSON.stringify({mode:'unproved_observation',observationQuote:observation,conclusionQuote:conclusion});
assert.deepEqual(parseSourceGapScope(valid,q),{mode:'unproved_observation',observationQuote:observation,conclusionQuote:conclusion});
assert.match(renderSourceGapScope(parseSourceGapScope(valid,q)!)??'',/还不能确认/);
assert.equal(parseSourceGapScope(JSON.stringify({mode:'unproved_observation',observationQuote:'换了药水',conclusionQuote:conclusion}),q),null,'must bind exact observation to user text');
assert.equal(parseSourceGapScope(JSON.stringify({mode:'unproved_observation',observationQuote:observation,conclusionQuote:'鱼一定健康'}),q),null,'model cannot invent conclusion quote');
assert.equal(parseSourceGapScope('{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}',q)?.mode,'not_an_evidence_question');
assert.equal(parseSourceGapScope(JSON.stringify({mode:'unproved_observation',observationQuote:conclusion,conclusionQuote:conclusion}),q),null);
let modelCalls=0;
const log:Array<{stage:string;detail?:unknown}>=[];
const runner=createAquaM0TypedRunner({
 generate:async(messages)=>{
  modelCalls++;
  if(messages[0].content.includes('提问语义识别模块'))return valid;
  throw Error('Generic LLM answer must not invent low-oxygen biology in this case');
 },
 onTrace:r=>log.push(r),
});
const events:any[]=[];
for await(const event of runner({question:q,history:[]}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result);
assert.equal(modelCalls,1,'one semantic model extraction, no extra pathology generation');
assert.match(result.text,/鱼游得挺正常/);
assert.match(result.text,/水里溶氧肯定达标/);
assert.doesNotMatch(result.text,/低氧反应滞后|细菌代谢|亚硝酸盐|滤棉改变/);
assert.deepEqual(result.citedSourceIds,[]);
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
assert.ok(log.some(r=>r.stage==='source_gap_scope_accepted'));
let openEnded=0;
const other=createAquaM0TypedRunner({
 generate:async(messages)=>{
  openEnded++;
  if(messages[0].content.includes('提问语义识别模块')){
   return JSON.stringify({mode:'not_an_evidence_question',observationQuote:null,conclusionQuote:null});
  }
  if(messages[0].content.includes('只负责 Aqua RAG 的自然语言事实解释'))
   return JSON.stringify({directAnswer:'这个现象可能有不同原因，当前描述不能确认具体病因。',explanation:'',followUp:null});
  if(messages[0].content.includes('只审核用户可见文字'))return '{"unsupported":[],"actionLeaks":[]}';
  return JSON.stringify({
   directAnswer:'目前还不能从夜间躲藏这一观察直接确认具体病因或排除健康风险。',
   explanation:'暂时没有直接来源能说明这一只鱼为什么这样。',
   evidenceClaims:[],proposedActions:[],followUp:null,
  });
 },
});
const otherEvents:any[]=[];
for await(const e of other({question:'鱼最近经常夜间躲起来，原因可能有哪些？',history:[]}))otherEvents.push(e);
assert.ok(otherEvents.some(e=>e.type==='result'),'ordinary open-ended questions retain model-first RAG');
assert.ok(openEnded>=1,'an ordinary open question still uses a real model, but no discarded draft');
console.log('AQUA_M0_SOURCE_GAP_SCOPE_PASS',{userQuoteAnchored:true,unknownDiseaseMechanismNotInjected:true,
 promptSpecificTemplates:0,semanticModelCalls:1,ordinaryOpenEndedStillUsesRag:true});
