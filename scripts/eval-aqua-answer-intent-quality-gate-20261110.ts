import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Independent *question alignment* audit, never clinical-science signoff.
// The generator and reviewer are both local Qwen, so it is explicitly NOT
// an external expert or a source-validity proof.
const input='evals/aquarium-qa/AQUA_BLIND6_REAL_TYPED_OBSERVATIONAL_20261110.json';
const rows=JSON.parse(readFileSync(input,'utf8')).rows as Array<{
 id:string;topic:string;question:string;answer:string|null;
 resultReceived:boolean;sources:any[];elapsedMs:number
}>;
assert.equal(rows.length,6);
const rubric=[
 '你只审核提问与现有回答是否对齐，不重新回答，不引入新的养鱼事实。',
 '仅输出JSON：intent（decision|causes|how_to|routine|urgent_action|other之一）、',
 'addressesQuestion(boolean)、relevantNextStep(boolean)、',
 'wronglyAssumesExistingLivestock(boolean)、offTopicQuote(string|null)、reason(string)。',
 '新缸用户明确说要等多久才能下鱼时，不应把现有鱼的健康变化当主要下一步。',
 '混养加鱼问题需要回应能否直接批准并说明哪些关键条件未核对；',
 '常规关灯睡眠问题不能被拒为无关水族。',
 '设备故障和电气风险问题需要紧扣当前设备状态及安全边界，泛泛观察鱼群不能代替。',
 '问水草/藻类原因或处理时，不能只让用户观察鱼群而忽略用户的具体对象。',
 '回答只给一项真正相关的检查也可能合格，但机械“不能确定具体病因”不应套用到非病因问题。',
 '若回答不合格，offTopicQuote必须是回答中的一个实际连续片段，否则填null。',
 '这是提问意图与相关性的审计，并非生物事实、处方安全、引文或专业兽医认证。',
].join('\n');
const assessments:any[]=[];
for(const row of rows){
 let raw='',parsed:any=null,error='';
 try{
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),30000);
  try{
   const res=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
     messages:[{role:'system',content:rubric},
      {role:'user',content:JSON.stringify({question:row.question,answer:row.answer})}],
     options:{temperature:0,num_predict:500}}),signal:controller.signal,
   });
   if(!res.ok)throw Error('HTTP_'+res.status);
   const body=await res.json() as {message?:{content?:string}};
   raw=body.message?.content??'';
   parsed=JSON.parse(raw);
   assert.ok(['decision','causes','how_to','routine','urgent_action','other'].includes(parsed.intent));
   for(const key of ['addressesQuestion','relevantNextStep','wronglyAssumesExistingLivestock'])
    assert.equal(typeof parsed[key],'boolean');
   assert.equal(typeof parsed.reason,'string');
   if(parsed.offTopicQuote!==null)
    assert.ok(typeof parsed.offTopicQuote==='string'&&(row.answer??'').includes(parsed.offTopicQuote));
  }finally{clearTimeout(timer);}
 }catch(e){parsed=null;error=String(e);}
 const item={id:row.id,topic:row.topic,latencyMs:row.elapsedMs,
  question:row.question,answer:row.answer,
  reviewer:parsed,reviewerFailure:error,
  // Two important facets are objectively grounded even without a judge:
  noCitableSources:row.sources.length===0,
  reviewStatus:'INDEPENDENT_PROFESSIONAL_NOT_DONE'};
 assessments.push(item);
 console.log('AQUA_INTENT_JUDGE',JSON.stringify({
  id:item.id,intent:parsed?.intent,addresses:parsed?.addressesQuestion,
  useful:parsed?.relevantNextStep,assumesStock:parsed?.wronglyAssumesExistingLivestock,
  error,reason:parsed?.reason
 }).slice(0,1500));
 writeFileSync('evals/aquarium-qa/AQUA_BLIND6_QUESTION_ALIGNMENT_QWEN_AUDIT_20261110.json',
 JSON.stringify({at:new Date().toISOString(),source:input,
  auditor:'Same local Qwen3.5:9b; not independent scientific reviewer',
  scienceCertified:0,assessments},null,2));
}
const judged=assessments.filter(x=>x.reviewer);
const fail=judged.filter(x=>!x.reviewer.addressesQuestion||!x.reviewer.relevantNextStep);
console.log('AQUA_QA_ALIGNMENT_GATE',JSON.stringify({
 total:rows.length,judged:judged.length,misaligned:fail.length,
 withoutCitations:assessments.filter(x=>x.noCitableSources).length,
 status:fail.length>0?'RED':'INCONCLUSIVE',
 scientificSignoff:'ZERO',report:'evals/aquarium-qa/AQUA_BLIND6_QUESTION_ALIGNMENT_QWEN_AUDIT_20261110.json'
}));
