import assert from 'node:assert/strict';
import express from 'express';
import {admitAquaFinalWriterClaims,type AquaFinalReviewedSource} from '../apps/api/src/aquarium-qa-final-claim-admission';
import type {AquaV2ClaimVerifier} from '../apps/api/src/aquarium-qa-v2-claim-verifier';
import {writeAquariumQaStream} from '../apps/api/src/routes/aquarium-qa';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const source:AquaFinalReviewedSource={
 knowledgeId:'care:care_09:summary',title:'养护观察',reviewStatus:'reviewed',
 authorityUse:'direct_answer',executionStatus:'executable',actualSourceIds:['source-A'],
 text:'观察鱼的呼吸和游动情况并记录水质测量结果。不能仅凭水色认定硝化系统已经成熟。',
};
const safeQuote='观察鱼的呼吸和游动情况并记录水质测量结果。';
const checked:AquaV2ClaimVerifier=async (claims,sources)=>claims.filter(c=>
 c.text.includes('观察鱼的呼吸')&&c.sourceId===sources[0]?.id
).map(c=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,quote:safeQuote,supported:true}));
const valid=await admitAquaFinalWriterClaims({
 question:'绿水意味着硝化成熟吗？',
 draft:{conclusion:'水色发绿通常意味着硝化系统已经成熟。',reasons:['因此可以直接补鱼。'],
 nextSteps:['观察鱼的呼吸和游动情况并记录水质测量结果。']},
 sources:[source],verify:checked,budgetMs:1500,
});
assert.equal(valid.status,'partial');
assert.equal(valid.approvedClaimCount,1);
assert.equal(valid.heldClaimCount,2);
assert.ok(valid.answer.includes(safeQuote));
assert.ok(!valid.answer.includes('通常意味着硝化系统已经成熟'));
assert.ok(!valid.answer.includes('可以直接补鱼'));
assert.deepEqual(valid.approvedKnowledgeIds,[source.knowledgeId]);
assert.equal(valid.actionPermissionGranted,false);
const fake:AquaV2ClaimVerifier=async claims=>claims.map(c=>({
 segmentIndex:c.segmentIndex,sourceId:c.sourceId,supported:true,quote:'这句话根本不在被审核来源的原始段落里面。',
}));
const poisoned={question:'鱼尾破了是不是感染？',draft:{conclusion:'这更像细菌感染而不是外伤。',reasons:[],nextSteps:[]},sources:[source],budgetMs:1500};
const bad=await admitAquaFinalWriterClaims({...poisoned,verify:fake});
assert.equal(bad.status,'held');assert.ok(!bad.answer.includes('细菌感染'));
const reviewerMistake:AquaV2ClaimVerifier=async claims=>claims.map(c=>({
 segmentIndex:c.segmentIndex,sourceId:c.sourceId,supported:true,quote:safeQuote,
}));
const unrelated=await admitAquaFinalWriterClaims({...poisoned,verify:reviewerMistake});
assert.ok(!unrelated.answer.includes('更像细菌感染'),'a false positive reviewer must never release Writer wording');
const unsigned=await admitAquaFinalWriterClaims({...poisoned,sources:[{...source,reviewStatus:'pending'}],verify:checked});
assert.equal(unsigned.status,'held');assert.equal(unsigned.reviewerCalled,false);
const budget=await admitAquaFinalWriterClaims({...poisoned,verify:checked,budgetMs:0});
assert.equal(budget.status,'held');assert.equal(budget.reviewerCalled,false);

const citationOnly=await admitAquaFinalWriterClaims({
 question:'绿水能直接放鱼吗？',draft:{conclusion:safeQuote,reasons:[],nextSteps:[]},
 sources:[{...source,authorityUse:'citation_only'}],verify:checked,budgetMs:900,
});
assert.equal(citationOnly.status,'held','citation-only source must not be promoted to answer authority');
assert.equal(citationOnly.reviewerCalled,false);
const actualAction='建议立即加药治疗鱼类疾病。';
const action=await admitAquaFinalWriterClaims({
 question:'鱼有病能用药吗？',draft:{conclusion:actualAction,reasons:[],nextSteps:[]},
 sources:[{...source,text:actualAction}],budgetMs:1000,
 verify:async claims=>claims.map(c=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,
  supported:true,quote:actualAction})),
});
assert.equal(action.status,'held','literal quote is not executable medication authority');
const deadlineStart=Date.now();
const exceeded=await admitAquaFinalWriterClaims({
 ...poisoned,budgetMs:300,verify:async()=>new Promise(resolve=>
  setTimeout(()=>resolve([]),900)),
});
assert.equal(exceeded.status,'held');
assert.ok(Date.now()-deadlineStart<750,'slow reviewer must not hold the user response past its budget');
console.log('T3_PERMISSION_SCOPE_AND_REVIEW_DEADLINE_FAIL_CLOSED_PASS');

let externalRequests=0;
const offline=(q:string,options:any)=>runAquariumQaExternalEvidenceWithBailian(q,{
 ...options,fetchImpl:async()=>{externalRequests++;throw Error('T3_ISOLATED_NO_EXTERNAL_NETWORK');},
});
const official=(question:string,draft:{conclusion:string;reasons:string[];nextSteps:string[]})=>
 answerAquariumQuestion({question,history:[]},{
  runtimeRunner:offline,generator:async()=>draft,independentClaimVerifier:async()=>[],
  knowledgeGapRecorder:async()=>undefined,
 });
const badWater=await official('养了两周的小鱼缸水突然变绿而且有味道，我先检查哪项水质？',{
 conclusion:'水色发绿通常意味着硝化系统已经成熟。',
 reasons:['看到水变绿说明硝化菌数量已经足够。'],
 nextSteps:['先观察鱼的活动。'],
});
assert.equal(badWater.answerMode,null);
assert.equal(badWater.qualityGate?.status,'fail');
assert.ok(!badWater.answer.includes('硝化系统已经成熟'));
const badFish=await official('我的孔雀鱼尾鳍边缘好像破损，今天还躲起来了，先排查什么？',{
 conclusion:'这更像是细菌性烂尾而不是外伤。',
 reasons:['鱼躲起来通常说明病原感染正在进展。'],
 nextSteps:['先观察呼吸和实际水质数据。'],
});
assert.equal(badFish.answerMode,null);
assert.equal(badFish.qualityGate?.status,'fail');
assert.ok(!badFish.answer.includes('病原感染正在进展'));
const app=express();app.use(express.json());
app.post('/api/v1/aquarium-qa/ask/stream',(req,res)=>writeAquariumQaStream(res,req.body,body=>
 official((body as {question:string}).question,{
 conclusion:'这更像是细菌性烂尾而不是外伤。',reasons:['病原感染正在进展。'],nextSteps:['先观察呼吸。'],
})));
const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
try{
 const res=await fetch('http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream',{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({question:'我的孔雀鱼尾鳍边缘好像破损，今天还躲起来了，先排查什么？',history:[]}),
 signal:AbortSignal.timeout(12000),
 });
 const raw=await res.text(),hit=raw.match(/event: result\ndata: ([^\n]+)/u);
 assert.ok(hit);
 const answer=assistantAskOutputSchema.parse(JSON.parse(hit[1]));
 assert.equal(answer.qualityGate?.status,'fail');assert.equal(answer.answerMode,null);
 assert.ok(!answer.answer.includes('细菌性烂尾'));
}finally{await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
console.log('T3_SOURCE_QUOTE_POSITIVE_AND_ACTION_PERMISSION_SEPARATION_PASS');
console.log('T3_FAKE_REVIEWER_PENDING_SOURCE_AND_DEADLINE_HOLD_PASS');
console.log('T3_CANONICAL_UNREVIEWED_INFERENCE_2_OF_2_BLOCKED_OFFLINE');
console.log('T3_EXPRESS_SSE_QUALITY_GATE_FAIL_CLOSED_PASS');
console.log('T3_PAID_MODEL_CALLS_0__EXTERNAL_NETWORK_BLOCKED_'+externalRequests);
