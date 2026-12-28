import assert from 'node:assert/strict';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const url='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
const ask=async (question:string,history:Array<{role:'user'|'assistant';content:string}>)=>{
 const started=Date.now(),abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),64000);
 try{
  const r=await fetch(url,{method:'POST',headers:{origin:'http://127.0.0.1:3000',
   'content-type':'application/json'},body:JSON.stringify({question,history}),signal:abort.signal});
  const raw=await r.text();
  const events=raw.split(/\r?\n\r?\n/gu).flatMap(block=>{
   const kind=block.match(/^event:\s*(\w+)/mu)?.[1],data=block.match(/^data:\s*(.+)$/mu)?.[1];
   if(!kind||!data)return[];
   try{return[{kind,data:JSON.parse(data)}]}catch{return[];}
  });
  const parsed=assistantAskOutputSchema.safeParse(events.find(x=>x.kind==='result')?.data);
  const answer=parsed.success?parsed.data:null;
  console.log('AQUA_REAL_CONDITION',JSON.stringify({
   ms:Date.now()-started,status:r.status,question,
   complete:Boolean(answer),answer:answer?.answer.slice(0,1000),
   branches:answer?.conditionalGuidance?.branches.map(b=>({id:b.id,observation:b.observation,steps:b.steps.map(s=>s.kind)})),
   selected:answer?.conditionalGuidance?.selected,
   error:events.filter(x=>x.kind==='error').map(x=>x.data),
  }));
  assert.equal(r.status,200);
  assert.ok(answer,'model must return a valid assistant answer');
  return answer;
 }finally{clearTimeout(timeout)}
};
const original='鱼缸变绿';
const first=await ask(original,[]);
const candidates=first.conditionalGuidance;
assert.ok(candidates&&candidates.branches.length===2,'original answer should offer two verified distinctions');
const choice=candidates!.branches.find(b=>b.observation.includes('清澈'));
assert.ok(choice,'model-selected reference facts should include attached rather than floating algae');
assert.ok(choice!.steps.every(s=>s.kind!=='approved_action'));
const follow='关于「'+original+'」，我实际观察到的情况：'+choice!.observation+
 '。请按这项已确认的观察重新检索，解释适用原因、只读核对步骤、复查和仍待独立批准的处理。';
const second=await ask(follow,[{role:'user',content:original},{role:'assistant',content:first.answer.slice(0,1200)}]);
assert.equal(second.conditionalGuidance?.selected,true);
assert.equal(second.conditionalGuidance?.branches.length,1);
assert.equal(second.conditionalGuidance?.branches[0].id,choice!.id);
assert.ok(second.conditionalGuidance?.branches[0].steps.some(s=>s.kind==='hold'));
assert.ok(second.conditionalGuidance?.branches[0].steps.some(s=>s.kind==='read_only'));
assert.match(second.conditionalGuidance!.branches[0].recheck,/复查|再次|核对/u);
assert.ok(second.sources.length>=1);
console.log('AQUA_REAL_CONDITIONAL_TWO_TURN_SOURCE_BOUND_PASS');
