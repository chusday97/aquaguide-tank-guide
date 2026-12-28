import assert from 'node:assert/strict';
import {retrieveQuestionFirstKnowledge} from './aqua-rag-m0-intent-retrieval';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const cases=[
 {q:'孔雀鱼拉长大便，是不是消化不良？',task:'diagnosis' as const,target:'排便形态是否异常',terms:['排便','粪便','消化不良'],eligible:null,gap:'care:care_24:'},
 {q:'我的孔雀鱼适合什么温度？',task:'fact' as const,target:'适合温度',terms:['温度','适温范围'],eligible:'species:sp_0436:environment',gap:null},
 {q:'迷你鹦鹉鱼一直不产卵怎么判断？',task:'cause' as const,target:'不产卵原因',terms:['繁殖','产卵'],eligible:null,gap:null},
 {q:'鱼缸水怎么突然变绿了？',task:'cause' as const,target:'鱼缸变绿原因',terms:['绿水','悬浮绿藻'],eligible:null,gap:'care:care_07:'},
 {q:'过滤桶出水越来越小怎么办？',task:'equipment' as const,target:'过滤桶水流减弱',terms:['过滤器','水流','滤材'],eligible:null,gap:'care:care_19:'},
 {q:'我的新缸开了五天能放鱼吗？',task:'timing' as const,target:'新缸养水成熟时机',terms:['开缸','养水','氮循环'],eligible:null,gap:'care:care_03:'},
 {q:'孔雀鱼如何辨别公母？',task:'fact' as const,target:'辨别公母',terms:['公母','雌雄','性别'],eligible:'species:sp_0436:sexIdentification',gap:null},
 {q:'孔雀鱼可以和虎皮鱼混养吗？',task:'stocking' as const,target:'混养安全',terms:['混养','性情','攻击'],eligible:null,gap:null},
];
for(const c of cases){
 const r=retrieveQuestionFirstKnowledge(c.q,{task:c.task,subjectQuote:c.q,
  target:c.target,searchTerms:c.terms});
 const ids=r.eligible.map(x=>x.unit.id);
 if(c.eligible){
  assert.equal(ids[0],c.eligible,'expected relevant reviewed species fact first: '+c.q);
 }else{
  assert.equal(ids.length,0,'unrelated named species must not become evidence: '+c.q+' '+ids.join(','));
 }
 if(c.gap)assert.ok(r.pendingGaps.some(x=>x.unit.id.startsWith(c.gap!)),
  'the existing pending Guide must be visible as a GAP only: '+c.q);
 assert.ok(r.eligible.every(x=>x.unit.metadata.reviewStatus==='reviewed'
  &&x.unit.metadata.authorityUse==='direct_answer'));
 assert.ok(r.pendingGaps.every(x=>x.unit.metadata.reviewStatus!=='reviewed'));
 console.log('AQUA_INTENT_RETRIEVAL',c.q,JSON.stringify({
  direct:ids,gap:r.pendingGaps.slice(0,2).map(x=>x.unit.id),
  reasons:r.reasons,
 }));
}
const oldFlag=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const oldOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
let calls=0;const traced:any[]=[];const events:any[]=[];
try{
 const c=cases[0];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   if(calls===1)return JSON.stringify({task:c.task,subjectQuote:'孔雀鱼拉长大便',
    target:c.target,searchTerms:c.terms});
   if(calls===2){
     const input=JSON.parse(messages[1].content);
     assert.equal(input.evidenceStatus,'no_admissible_source_for_answer',
      'no approved RAG fact should switch directly to the model');
     return JSON.stringify({task:'diagnosis',questionAnchor:'孔雀鱼拉长大便',
      directAnswer:'仅凭孔雀鱼拉长大便无法确认消化不良，需要区分其他表现。',
       explanation:'记录近期便色变化和食欲状态，可以为判断提供更多观察线索。',       nextCheck:'观察颜色、持续时间和进食是否正常。',followUp:null});
    }   throw Error('unexpected extra model call');
  },
  onTrace:row=>traced.push(row),
 });
 for await(const e of runner({question:c.q,history:[]}))events.push(e);
 const t=traced.find(x=>x.stage==='intent_first_retrieval')?.detail;
 assert.ok(t);
 assert.deepEqual(t.admittedCandidates,[]);
 assert.ok(t.pendingNotEligible.some((x:any)=>x.id.startsWith('care:care_24:')));
 assert.equal(t.actionPermission,false);
 assert.equal(calls,2);
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.citedSourceIds.length===0);
 console.log('AQUA_INTENT_RETRIEVAL_INTEGRATED_GAP_PASS',JSON.stringify({
  calls,pendingCount:t.pendingNotEligible.length,answer:result.text,
 }));
}finally{
 if(oldFlag===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=oldFlag;
 if(oldOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=oldOnepass;
}
console.log('AQUA_INTENT_RETRIEVAL_8_CASES_PASS');
