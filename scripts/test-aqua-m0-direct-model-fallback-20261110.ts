import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {auditAquaGeneralFallback} from './aqua-rag-m0-general-model-fallback';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';

const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const oldOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const fixtures=[
 {question:'孔雀鱼拉长大便，是不是消化不良？',
  task:'diagnosis' as const,subjectQuote:'孔雀鱼拉长大便',
  target:'是否可以通过长便判断消化不良',terms:['粪便','排便'],
  direct:'单凭大便拉长不能确认消化不良；这是需要继续分辨的现象。',
  explanation:'排便外观可能受到食物与个体状态等因素影响，但这只是一般可能性，不能据此认定这条鱼患病。',
  next:'先观察便色、持续时间，以及是否仍正常进食。',
 },
 {question:'鱼缸里的水突然变绿了，这是怎么回事？',
  task:'cause' as const,subjectQuote:'水突然变绿',
  target:'绿水的常见可能原因',terms:['绿水','悬浮藻'],
  direct:'缸水突然变绿时，常见可能性是水中微小藻类增多，不能仅凭颜色确定具体藻种。',
  explanation:'光照和营养供给有时与水色变化同时出现，但必须结合实际状态排查，不能把某个因素当作已确认原因。',
  next:'先观察绿色是均匀悬浮在水中，还是只附着在缸壁或水草上。',
 },
];
try{
 for(const f of fixtures){
  let calls=0;const trace:any[]=[],events:any[]=[];
  const runner=createAquaM0TypedRunner({
   generate:async messages=>{
    calls++;
    if(messages[0].content.includes('提问理解器'))
     return JSON.stringify({task:f.task,subjectQuote:f.subjectQuote,
      target:f.target,searchTerms:f.terms});
    if(messages[0].content.includes('你是Aqua专业水族问答助手')){
     const input=JSON.parse(messages[1].content);
     assert.equal(input.evidenceStatus,'no_admissible_source_for_answer');
     assert.equal(input.physicalActionPermission,false);
     assert.equal(input.citationPermission,false);
     return JSON.stringify({task:f.task,questionAnchor:f.subjectQuote,
      directAnswer:f.direct,explanation:f.explanation,nextCheck:f.next,followUp:null});
    }
    throw Error('OnePass must be bypassed when RAG has no usable source');
   },onTrace:t=>trace.push(t),
  });
  for await(const event of runner({question:f.question,history:[]}))events.push(event);
  assert.equal(calls,2,'intent+direct model only (no extra onepass call)');
  const row=trace.find(t=>t.stage==='direct_model_fallback');
  assert.equal(row?.detail?.approved,true,JSON.stringify(row));
  assert.equal(row?.detail?.sourceCount,0);
  const result=events.find(e=>e.type==='result');
  assert.equal(result?.mode,'general_unverified');
  assert.deepEqual(result?.citedSourceIds,[]);
   assert.ok(result?.text.includes('原因：'));  assert.ok(result?.text.includes(f.next));
  assert.ok(result?.text.includes('AI通用解释'));
  assert.equal(events.find(e=>e.type==='sources')?.sources?.length,0);
  assert.equal(events.some(e=>e.type==='error'),false);
  console.log('AQUA_DIRECT_MODEL_FALLBACK_PASS',f.question,JSON.stringify({
   calls,answer:result.text.slice(0,180),stages:events.filter(e=>e.type==='stage').map(e=>e.stage)
  }));
 }

 const f=fixtures[0],int={task:f.task,subjectQuote:f.subjectQuote,target:f.target,searchTerms:f.terms};
 const src={task:f.task,questionAnchor:f.subjectQuote,
  directAnswer:f.direct,explanation:f.explanation,nextCheck:f.next,followUp:null};
 assert.equal(auditAquaGeneralFallback(JSON.stringify({...src,
  explanation:'一定是肠道感染，马上下药治疗即可。'}),f.question,int).approved,false);
 assert.equal(auditAquaGeneralFallback(JSON.stringify({...src,
  explanation:'RSPCA文献证明这条鱼患有肠道寄生虫。'}),f.question,int).approved,false);
 assert.equal(auditAquaGeneralFallback(JSON.stringify({...src,
  explanation:'鱼类正常排便通常具有颜色变化，先观察现象即可。[S1]'}),f.question,int).approved,false);
 assert.equal(auditAquaGeneralFallback(JSON.stringify({...src,
  directAnswer:'一定是寄生虫感染。'}),f.question,int).approved,false);
 assert.equal(auditAquaGeneralFallback('not json',f.question,int).approved,false);
 const stocking={...int,task:'stocking' as const};
 assert.equal(auditAquaGeneralFallback(JSON.stringify({...src,task:'stocking'}),f.question,stocking).approved,false);
 assert.equal(classifyRestrictedActionScope('缸里能加鱼吗？'),'livestock_change');
 assert.equal(classifyRestrictedActionScope('鱼身上白点能下药吗？'),'medication_or_treatment');
 assert.equal(classifyRestrictedActionScope('鱼缸电源插头进水了'),'electrical_exposure');
 console.log('AQUA_DIRECT_MODEL_FALLBACK_HARD_SAFETY_DENIAL_PASS');
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
 if(oldOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=oldOnepass;
}
