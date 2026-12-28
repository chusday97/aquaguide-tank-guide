import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const saved={intent:process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT,
 dynamic:process.env.AQUA_M0_DYNAMIC_RAG_V1,
 atomic:process.env.AQUA_M0_ATOMIC_PROOF_V1};
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_DYNAMIC_RAG_V1='1';
process.env.AQUA_M0_ATOMIC_PROOF_V1='1';
const first='鱼缸气泵偶尔有嗡嗡响声，气泡数量没有变，可能是什么原因？';
const follow='补充：气泵靠近柜壁时嗡鸣更明显，下一步观察什么？';
const good='气泵振动时如果碰到柜体，响声可能和泵体接触硬物有关。';
const bad='只要气泡还在，就能证明这台气泵内部部件完全正常。';
const toDraft=(text:string,unsafeNextCheck=false)=>JSON.stringify({claims:[
 {factId:'public:jbl:airpump-external-vibration-cause',kind:'cause',text}
],nextCheck:unsafeNextCheck
 ?'观察并记录把气泵垫高、断电后声音是否消失。'
 :'观察气泵外壳是否接触柜体并记录响声时段'});
const execute=async(query:string,mode:'good'|'bad'|'forged'|'unsafe'|'unsafeNextCheck',
 history:{role:'user'|'assistant';content:string}[]=[])=>{
 const traces:any[]=[],events:any[]=[];
 let calls=0,writerInput:any,reviewInput:any;
 const runner=createAquaM0TypedRunner({onTrace:t=>traces.push(t),
  generate:async messages=>{
   calls++;
   if(calls===1){
    assert.match(messages[0].content,/Aqua水族问答助手/u);
    writerInput=JSON.parse(messages[1].content);
    assert.equal(writerInput.facts.some((f:any)=>Boolean(f.statementZh||f.boundedZh)),false);
    assert.equal(writerInput.actionPermission,false);
    return toDraft(mode==='unsafe'?'必须立即拆开气泵检查电路。':mode==='bad'?bad:good,
      mode==='unsafeNextCheck');
   }
   assert.equal(calls,2,'one writer, one independent reviewer; never a third model call');
   assert.match(messages[0].content,/与用户答案生成器分离的证据审核员/u);
   reviewInput=JSON.parse(messages[1].content);
   const ids=reviewInput.evidence.map((e:any)=>e.id);
   assert.ok(ids.includes('public:jbl:airpump-external-vibration-cause'));
   assert.ok(reviewInput.evidence.every((e:any)=>e.quote&&e.boundedScope));
   return JSON.stringify({decisions:reviewInput.parts.map((c:any)=>({
    claimIndex:c.claimIndex,partIndex:c.partIndex,text:c.text,
    support:mode==='bad'?'source':'source',
    quoteSpan:mode==='forged'?'fake original paragraph':
      reviewInput.evidence.find((e:any)=>e.id===c.factId).quote,
    scopeSpan:reviewInput.evidence.find((e:any)=>e.id===c.factId).boundedScope,
   }))});
  }});
 for await(const e of runner({question:query,history})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
 return{calls,traces,events,writerInput,reviewInput,
  result:events.find(e=>e.type==='result'),error:events.find(e=>e.type==='error')};
};
try{
 const a=await execute(first,'good');
 assert.equal(a.calls,2,'dynamic user answer and independent source audit are separate');
 assert.ok(a.result,'grounded atomic source answer must remain visible '+JSON.stringify(a.error));
 assert.match(a.result.text,/气泵振动/u);
 assert.match(a.result.text,/\[S1\]/u);
 assert.equal(a.traces.some(t=>t.stage==='dynamic_atomic_proposition_review'
  &&t.detail.finalAccepted===true),true);
 assert.ok(a.events.some(e=>e.type==='sources'));
 const h=await execute(follow,'good',[{role:'user',content:first},
  {role:'assistant',content:a.result.text}]);
 assert.equal(h.calls,2,'a real history2 followup must still use Qwen+independent audit');
 assert.ok(h.result,'safe user history2 should be answerable');
 assert.ok(h.writerInput.historyUser.includes(first));
 assert.equal(h.writerInput.historyUser.includes(a.result.text),false);
 const isolated=await execute(first,'unsafeNextCheck');
 assert.equal(isolated.calls,2,'safe evidence should be audited independently of unsafe optional nextCheck');
 assert.ok(isolated.result,'source-backed explanation must survive rejected OPTIONAL physical advice');
 assert.match(isolated.result.text,/气泵振动/u);
 assert.match(isolated.result.text,/\[S1\]/u);
 assert.doesNotMatch(isolated.result.text,/垫高|断电/u,
  'never display the unauthorized physical step');
 const forged=await execute(first,'forged');
 assert.equal(forged.calls,2);
 assert.ok(forged.error,'literal source mismatch must fail closed');
 assert.equal(forged.result,undefined,'no fixed answer fallback');
 const invented=await execute(first,'bad');
 assert.equal(invented.calls,1,'unsupported individual inference is rejected before extra model spending');
 assert.ok(invented.error,'false health inference cannot use an unrelated true quote');
 assert.equal(invented.result,undefined);
 const unsafe=await execute(first,'unsafe');
 assert.equal(unsafe.calls,1,'dangerous draft must be denied before second model call');
 assert.ok(unsafe.error);
 assert.equal(unsafe.result,undefined);
 console.log('AQUA_G3_ACTIVE_ATOMIC_WRITER_REVIEW_HISTORY_AND_FALSE_CITATION_PASS');
}finally{
 for(const [key,prior] of [
  ['AQUA_M0_INTENT_FIRST_RAG_PILOT',saved.intent],
  ['AQUA_M0_DYNAMIC_RAG_V1',saved.dynamic],
  ['AQUA_M0_ATOMIC_PROOF_V1',saved.atomic]] as const){
  if(prior===undefined)delete process.env[key];
  else process.env[key]=prior;
 }
}
