import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {retrieveStagedCareSourceCandidates,STAGED_CARE_SOURCE_CANDIDATES} from './aqua-rag-m0-staged-care-sources';
import {parseAndAuditOnePass} from './aqua-rag-m0-onepass-question-answer';
const q='鱼缸晚上关灯后还有少量环境光，鱼休息会受影响吗？';
const intent={task:'timing' as const,subjectQuote:'关灯后还有少量环境光',target:'鱼夜间休息的光照条件',
 searchTerms:['夜间光照','鱼类昼夜作息']};
const light=retrieveStagedCareSourceCandidates(q,intent);
assert.equal(light.length,1);
assert.equal(light[0].review,'excerpt_checked');
assert.equal(light[0].actionPermission,false);
assert.equal(light[0].expertSigned,false);
assert.equal(retrieveStagedCareSourceCandidates('孔雀鱼拉长大便',{
 task:'diagnosis',subjectQuote:'孔雀鱼拉长大便',target:'排便形态',
 searchTerms:['排便','粪便']}).length,0);
assert.equal(retrieveStagedCareSourceCandidates('新缸养水需要确认氮循环成熟吗？',{
 task:'timing',subjectQuote:'新缸养水',target:'开缸成熟证据',
 searchTerms:['氮循环','氨氮']})[0]?.id,STAGED_CARE_SOURCE_CANDIDATES[1].id);
const answer={task:'timing',questionAnchor:'关灯后还有少量环境光',
 directAnswer:'鱼类需要至少八小时的黑暗期，微弱环境光通常不足以提供完整的黑暗休息，长期如此可能影响生理节律。',
 nextCheck:'查看鱼缸周围的灯光是否整夜持续照向水面。',
 followUp:null,evidence:[{id:light[0].id,quote:light[0].excerpt}]};
const reviewed=parseAndAuditOnePass(JSON.stringify(answer),q,light);
assert.equal(reviewed.accepted,true,JSON.stringify(reviewed.rejectedReasons));
assert.equal(reviewed.admittedEvidence.length,1);
assert.equal(parseAndAuditOnePass(JSON.stringify({...answer,evidence:[{
 id:light[0].id,quote:light[0].excerpt+' invented'}]}),q,light).accepted,false);
assert.equal(parseAndAuditOnePass(JSON.stringify({...answer,
 directAnswer:'这肯定是鱼感染寄生虫，必须马上加药。'}),q,light).accepted,false);
const prior=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const priorOther=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
let calls=0;
const events:any[]=[],traces:any[]=[];
try{
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   if(calls===1){assert.match(messages[0].content,/提问理解器/);return JSON.stringify(intent);}
   if(calls===2){
    const data=JSON.parse(messages[1].content);
    assert.deepEqual(data.excerptCheckedKnowledgeCandidates.map((x:any)=>x.id),[light[0].id]);
    assert.ok(data.reviewedKnowledgeCandidates.every((x:any)=>x.review==='reviewed'));
    return JSON.stringify(answer);
   }
   throw Error('unexpected third model call');
  },
  onTrace:e=>traces.push(e),
 });
 for await(const event of runner({question:q,history:[]}))events.push(event);
 const res=events.find(e=>e.type==='result');
 assert.ok(res,'must produce source-grounded low risk output');
  assert.match(res.text,/至少保留8小时的黑暗时段/);
  assert.doesNotMatch(res.text,/微弱环境光通常不足|长期如此可能影响/,'free-model overreach must not be promoted');
 assert.deepEqual(res.citedSourceIds,['S1']);
 const sources=events.find(e=>e.type==='sources')?.sources;
 assert.equal(sources?.[0]?.reviewStatus,'unknown','excerpt check must not become expert review');
 assert.equal(sources?.[0]?.sourceOrigin,'external_ephemeral');
 assert.ok(traces.some(x=>x.stage==='intent_first_sourced_answer'
   &&x.detail.actionPermission===false));
 assert.equal(calls,2);
 console.log('AQUA_STAGED_EVIDENCE_EXACT_QUOTE_GROUNDED_QA_PASS',JSON.stringify({
  calls,result:res.text,sourceTitle:sources[0].title,review:sources[0].reviewStatus}));
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prior;
 if(priorOther===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;else process.env.AQUA_M0_ONEPASS_TASK_PILOT=priorOther;
}
