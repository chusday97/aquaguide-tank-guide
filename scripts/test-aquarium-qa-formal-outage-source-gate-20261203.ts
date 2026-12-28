import assert from 'node:assert/strict';
import express from 'express';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';

const knownBadQuestion='一个45升的家庭淡水缸近三天水越来越浑，鱼仍正常游动，昨天只换了少量水。我应该先查哪些水质指标，出现什么迹象需要立即处理？';
const unseenParaphrase='家里的淡水鱼缸最近水变浑浊，但鱼暂时照常活动，我应先核对哪些水质检测结果和过滤状况？';
const noNetwork=(question:string,options:any)=>runAquariumQaExternalEvidenceWithBailian(question,{
  ...options,fetchImpl:async()=>{throw Error('ISOLATED_T3_NO_NETWORK')},
});
const outage=async(question:string)=>answerAquariumQuestion({question,history:[]},{
  runtimeRunner:noNetwork,
  generator:async()=>{throw Error('FORMAL_MODEL_403_UNAVAILABLE');},
  knowledgeGapRecorder:async()=>undefined,
});
const mistakenSource=runAquariumKeywordBaseline(knownBadQuestion,8);
assert.equal(mistakenSource.canonicalHit,true);
assert.ok(mistakenSource.results.some(hit=>hit.unit.id==='care:care_33:immediate:1'));
assert.ok(mistakenSource.results.some(hit=>hit.unit.metadata.reviewStatus==='pending'));
const first=await outage(knownBadQuestion);
assert.equal(first.answerMode,null,'failed Writer must not be kb_answer');
assert.equal(first.qualityGate?.status,'fail','UI must see real failed gate');
assert.equal(first.qualityGate?.scope,'machine_triage_not_scientific_signoff');
assert.deepEqual(first.sources,[]);
assert.deepEqual(first.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.match(first.answer,/水质|检测|水温/u);
assert.match(first.answer,/过滤|供氧/u);
assert.match(first.answer,/没有可靠依据/u);
assert.doesNotMatch(first.answer,/临产|胎斑|脊柱|幼鱼产出|硝化系统已经成熟/u);
assert.equal(first.suggestedActions[0]?.type,'open_aquarium');

const second=await outage(unseenParaphrase);
assert.equal(second.answerMode,null);
assert.equal(second.qualityGate?.status,'fail');
assert.deepEqual(second.sources,[]);
assert.deepEqual(second.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.doesNotMatch(second.answer,/临产|胎斑|脊柱|难产|硝化菌/u);

// A trusted, current Guide first-answer is independent of the model and must
// remain usable. This is an existing product rail, not a new scientific approval.
const approvedGuide=await outage('我的鱼缸里两条鱼一直追咬，其中一条掉鳞了，先怎么安全处理？');
assert.match(approvedGuide.answer,/追咬|隔开|分隔|观察/u);
assert.doesNotMatch(approvedGuide.answer,/临产|脊柱弯曲/u);
assert.notEqual(approvedGuide.qualityGate?.issueCodes?.[0],'T3_FORMAL_WRITER_OUTAGE_UNREVIEWED_FALLBACK_HOLD');

// A current Care guide with unsigned action bindings may be opened for
// user inspection, but must not be presented as a signed KB answer or
// silently authorize a physical step during a provider outage.
const unverifiedFilterQuestion='过滤器滤材应该怎么清洗，能直接用自来水冲吗？';
const filterRank=runAquariumKeywordBaseline(unverifiedFilterQuestion,8);
assert.equal(filterRank.results[0]?.unit.metadata.reviewStatus,'pending');
const filterFallback=await outage(unverifiedFilterQuestion);
assert.equal(filterFallback.answerMode,null);
assert.equal(filterFallback.qualityGate?.status,'fail');
assert.deepEqual(filterFallback.sources,[]);
assert.deepEqual(filterFallback.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.ok(filterFallback.suggestedActions.some(action=>
  action.type==='open_care'&&action.careGuideId==='care_19'
),'topically matched Care guide remains navigation, not action authority');
assert.doesNotMatch(filterFallback.answer,/可直接用自来水冲洗|彻底清洗即可/u);

const api=express();api.use(express.json());
api.post('/api/v1/aquarium-qa/ask/stream',(req,res)=>
  writeAquariumQaStream(res,req.body,body=>outage((body as {question:string}).question)));
const server=api.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
try {
  const response=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream',{
    method:'POST',headers:{'content-type':'application/json','accept':'text/event-stream'},
    body:JSON.stringify({question:knownBadQuestion,history:[]}),signal:AbortSignal.timeout(12_000),
  });
  assert.equal(response.status,200);
  const raw=await response.text();
  const match=raw.match(/event: result\ndata: ([^\n]+)/u);
  assert.ok(match,'real Express SSE must emit result rather than a false success');
  const output=assistantAskOutputSchema.parse(JSON.parse(match[1]));
  assert.equal(output.answerMode,null);
  assert.equal(output.qualityGate?.status,'fail');
  assert.deepEqual(output.sources,[]);
  assert.deepEqual(output.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
  assert.doesNotMatch(output.answer,/临产|胎斑|脊柱/u);
  assert.match(output.answer,/检测|水温/u);
} finally {
  await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));
}
console.log('T3_REAL_WATER_OUTAGE_PENDING_CROSS_TOPIC_SOURCE_ZERO_PASS');
console.log('T3_UNSEEN_PARAPHRASE_GENERIC_MODEL_FAILURE_NO_FALSE_KB_PASS');
console.log('T3_VERIFIED_CURRENT_GUIDE_RAIL_PRESERVED_PASS');
console.log('T3_FORMAL_EXPRESS_SSE_ANSWER_MODE_NULL_QUALITY_FAIL_PASS');
console.log('T3_EXTERNAL_MODEL_CALLS_ZERO');
