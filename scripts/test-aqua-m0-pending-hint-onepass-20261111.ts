import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const q='鱼缸变绿';
 let calls=0;const traces:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   if(calls===1)return JSON.stringify({task:'cause',subjectQuote:q,
    target:'变绿的可见类型与可能原因',searchTerms:['绿水','附着藻','水体颜色']});
   if(calls===2){
    const payload=JSON.parse(messages[1]!.content);
    assert.ok(payload.facts.length>=2,'public exact-quote facts should enter selector');
    assert.ok(payload.facts.every((x:any)=>x.expertSigned===false&&x.actionPermission===false));
    assert.equal(payload.physicalActionPermission,false);
    return JSON.stringify({questionAnchor:q,
     selectedFactIds:payload.facts.map((x:any)=>x.id),
     readOnlyCheck:'观察水体是否均匀发绿浑浊，还是绿色薄膜只附着在玻璃表面。'});
   }
   throw Error('unexpected extra model call');
  },
  onTrace:row=>traces.push(row),
 });
 for await(const event of runner({question:q,history:[]}))events.push(event);
 const result=events.find(x=>x.type==='result');
 assert.ok(result,'source-checked contrast should produce a real response');
 assert.equal(calls,2,'intent + evidence selection, no repair calls');
 assert.match(result.text,/水体.*绿|绿水/u);
 assert.match(result.text,/玻璃.*附着|附着.*玻璃/u);
 assert.doesNotMatch(result.text,/仅凭「鱼缸变绿」还不能确定具体原因或批准处理方式/u);
 const pending=traces.find(t=>t.stage==='intent_first_topic_hints_only');
 assert.ok(pending?.detail?.pending?.some((x:string)=>x.startsWith('care:care_07:')));
 assert.equal(pending.detail.reviewedPermission,false);
 assert.equal(pending.detail.actionPermission,false);
 const sources=events.find(e=>e.type==='sources');
 assert.ok(sources&&sources.sources.every((s:any)=>s.reviewStatus!=='reviewed'));
 assert.equal(events.some(x=>x.type==='error'),false);
 console.log('AQUA_PENDING_TOPIC_ONLY_NOT_SOURCE_PERMITTED_PASS',result.text);
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
}
