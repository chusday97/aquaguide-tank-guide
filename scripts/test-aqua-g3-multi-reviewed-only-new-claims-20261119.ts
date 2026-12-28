import assert from 'node:assert/strict';
import {retrieveAquaG3MultipleReviewedFacts as retrieve} from './aqua-g3-reviewed-multi-fact-retrieval';
import {parseAquaG3NewClaims as parseWriter,
 parseAquaG3IndependentNovelReview as parseReviewer,
 projectAquaG3ReviewedMultiExplanation as project}
 from './aqua-g3-reviewed-multi-inference';
const evidence=retrieve('我在整理鱼缸资料，黑裙鱼和月光鱼的水温与pH范围分别有什么不同？');
assert.ok(evidence&&evidence.facts.length===4);
const ids=evidence.facts.map(f=>f.id);
const raw=JSON.stringify({claims:[
 {text:'黑裙鱼和月光鱼的水温范围相同，都是20–26℃；但这只表示档案水温记录相同。',
  factIds:[ids[0],ids[2]],role:'comparison'},
 {text:'比较两种鱼已有资料里的pH上下限可以看出，黑裙鱼的区间与月光鱼的区间并不相同。',
  factIds:[ids[1],ids[3]],role:'comparison'},
 {text:'核对手头记录的水温与pH，和两种鱼各自已审核档案里的具体范围逐一对照。',
  factIds:[ids[0],ids[1],ids[2],ids[3]],role:'read_only_check'}
]});
const claims=parseWriter(raw,evidence);
assert.ok(claims&&claims.length===3);
const review=JSON.stringify({decisions:claims.map((c,index)=>({
 index,status:'supported',factIds:c.factIds
}))});
const decisions=parseReviewer(review,claims,evidence);
assert.ok(decisions&&decisions.length===3);
const rendered=project(evidence,claims,decisions);
assert.equal(rendered.meaningful,true);
assert.equal(rendered.nextAdmitted,true);
assert.ok(rendered.text.includes('水温范围相同'));
assert.equal(rendered.citedSourceIds.length,2);
assert.equal(rendered.newClaimApproved,3);
assert.equal(parseWriter(JSON.stringify({claims:[{
 text:'两条资料可以证明两个物种的鱼缸水温调整到35℃最安全，建议马上调温。',
 factIds:[ids[0],ids[2]],role:'comparison'
}]}),evidence),null);
assert.equal(parseWriter(JSON.stringify({claims:[{
 text:'因为两个范围接近，所以这两种鱼可以一起混养，直接放进水缸。',
 factIds:[ids[0],ids[2]],role:'comparison'
}]}),evidence),null);
assert.equal(parseWriter(JSON.stringify({claims:[{
 text:'这是没有证据的另一种水温推断，不能把它作为已审核结论。',
 factIds:[ids[0],'fabricated-unit'],role:'explanation'
}]}),evidence),null);
const partialWriter=parseWriter(JSON.stringify({claims:[
 {text:'两个物种的已审水温区间一样，都是20–26℃，这是数字区间比较。',
  factIds:[ids[0],ids[2]],role:'comparison'},
 {text:'这意味着可以马上新增其他鱼，并调整鱼缸水温到35℃。',
  factIds:[ids[0],ids[2]],role:'explanation'}
]}),evidence);
assert.ok(partialWriter&&partialWriter.length===1,
 'One unsafe new claim must not delete separate valid claims');
assert.equal(parseWriter(JSON.stringify({claims:[{
 text:'黑裙鱼的最大成体体长记录为7.5厘米，所以它被归入小型鱼类。',
 factIds:[ids[0],ids[1]],role:'explanation'
}]}),evidence),null,
 'Numeric fields cannot license invented qualitative species categories');
const fakeReviewer=JSON.stringify({decisions:claims.map((c,index)=>({
 index,status:'supported',factIds:index===0?[ids[1],ids[2]]:c.factIds
}))});
const perRowHeld=parseReviewer(fakeReviewer,claims,evidence);
assert.ok(perRowHeld);
assert.equal(perRowHeld[0].status,'unsupported');
assert.equal(perRowHeld[0].reasonCode,'source_scope_mismatch');
assert.equal(perRowHeld[1].status,'supported','Independent valid item survives bad citation of another');
const missing=JSON.stringify({decisions:claims.slice(0,2).map((c,index)=>({
 index,status:'supported',factIds:c.factIds
}))});
assert.equal(parseReviewer(missing,claims,evidence),null);
// A Reviewer sometimes appends a superfluous unsupported item to an
// otherwise complete review. It must not erase correctly verified rows.
const extraUnsupported=parseReviewer(JSON.stringify({decisions:[
 ...claims.map((c,index)=>({index,status:'supported',factIds:c.factIds})),
 {index:claims.length,status:'unsupported',factIds:[],reasonCode:'question_mismatch'}
]}),claims,evidence);
assert.ok(extraUnsupported&&extraUnsupported.length===claims.length);
assert.ok(extraUnsupported.every(x=>x.status==='supported'));
const extraApproved=parseReviewer(JSON.stringify({decisions:[
 ...claims.map((c,index)=>({index,status:'supported',factIds:c.factIds})),
 {index:claims.length,status:'supported',factIds:[ids[0]]}
]}),claims,evidence);
assert.equal(extraApproved,null,'Unrequested extra approval may never be silently admitted');
const duplicate=parseReviewer(JSON.stringify({decisions:[
 ...claims.map((c,index)=>({index,status:'supported',factIds:c.factIds})),
 {index:0,status:'unsupported',factIds:[]}
]}),claims,evidence);
assert.equal(duplicate,null,'Duplicated existing decision indices cannot be salvaged');
const rejected=parseReviewer(JSON.stringify({decisions:claims.map((c,index)=>({
 index,status:index===0?'supported':'unsupported',factIds:c.factIds
}))}),claims,evidence);
assert.ok(rejected);
assert.equal(project(evidence,claims,rejected).newClaimApproved,1);
assert.equal(project(evidence,claims,null).meaningful,false);
// A temperature-only accepted relation cannot falsely complete a
// two-dimension (temperature + pH) comparison task.
const twoSpeciesReview=parseReviewer(JSON.stringify({decisions:[
 {index:0,status:'supported',factIds:[ids[0],ids[2]]},
 {index:1,status:'unsupported',factIds:[ids[1],ids[3]]}
]}),[
 {text:'两个物种的已审水温区间完全一致，都是20–26℃，但这一事实不足以判定混养。',
  factIds:[ids[0],ids[2]],role:'comparison'},
 {text:'两个物种的pH范围存在交集，但这不等于当前鱼缸环境已被证明合适。',
  factIds:[ids[1],ids[3]],role:'comparison'}
],evidence);
assert.ok(twoSpeciesReview);
const incomplete=project(evidence,[
 {text:'两个物种的已审水温区间完全一致，都是20–26℃，但这一事实不足以判定混养。',
  factIds:[ids[0],ids[2]],role:'comparison'},
 {text:'两个物种的pH范围存在交集，但这不等于当前鱼缸环境已被证明合适。',
  factIds:[ids[1],ids[3]],role:'comparison'}
],twoSpeciesReview);
assert.equal(incomplete.meaningful,false,'Temperature alone must not mean pH task PASS');
assert.ok(incomplete.text.includes('已核实的局部关系'));
assert.ok(incomplete.text.includes('PARTIAL'));
console.log('AQUA_G3_MULTI_NOVEL_ONLY_INDEPENDENT_REVIEW_CONTRACT_PASS',{
 canonicalFacts:evidence.facts.length,approved:decisions.length,
 rejectedNoCitationPromotion:true,noPhysicalActionApproval:true,
 independentReviewerCanRejectIndividualClaims:true
});
