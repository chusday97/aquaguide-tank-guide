import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const question='鱼缸水面出现薄膜，我应该从哪些方向理解？';
const input={
 questionAnchor:'鱼缸水面出现薄膜',
 directAnswer:'水面薄膜需要结合外观差异分析。本缸未见明确病征，但具体原因仍需核对。',
 possibilities:[{
  situation:'如果看到整片连续薄膜而不是局部气泡',
  possibility:'水面漂浮物积聚这一仍需进一步核对的可能性',
  whatToCheck:'观察薄膜是否连续覆盖水面且随水流改变形态',
 }],
 nextCheck:'观察水面是整片薄膜还是局部气泡',followUp:null,
};
const direct=evaluateSinglepassSourceGap(JSON.stringify(input),question,{
 task:'cause',subjectQuote:'鱼缸水面出现薄膜',target:'薄膜成因',searchTerms:['薄膜'],
});
assert.ok(direct.accepted,'keep useful read-only contrasts');
assert.ok(!direct.answer?.includes('本缸未见明确病征'),
 'do not transform missing observation into a negative user fact');
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 let calls=0;const events:any[]=[],traces:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  calls++;
  assert.ok(messages[0]?.content.includes('你是Aqua专业水族问答助手'),
   'clear ordinary keeper question should skip redundant intent LLM');
  return JSON.stringify(input);
 },onTrace:t=>traces.push(t)});
 for await(const e of runner({question,history:[]})){
  events.push(e);if(e.type==='result'||e.type==='error')break;
 }
 assert.equal(calls,1);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'must return a useful first answer');
 assert.deepEqual(result.citedSourceIds,[]);
 assert.ok(!result.text.includes('本缸未见明确病征'));
 assert.ok(result.text.includes('薄膜'));
 assert.equal((result.text.match(/水面漂浮物积聚/gu)||[]).length,1,
  'one unverified hypothesis should not be repeated in conclusion and bullet');
 assert.ok(!events.some(x=>x.type==='error'));
 assert.ok(traces.some(t=>t.stage==='source_gap_evidence_first_no_planner'),
  'skip evidence-free redundant intent model for this question shape');
 console.log('AQUA_G3_SOURCEFREE_ONE_QWEN_NO_UNREPORTED_ABSENCE_PASS');
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
