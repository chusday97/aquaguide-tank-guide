import assert from 'node:assert/strict';
import {retrieveAquaG3ReviewedCareMultiFacts as retrieve}
 from './aqua-g3-reviewed-care-multi-retrieval';
import {parseAquaG3IndependentNovelReview as parseReview,
 projectAquaG3ReviewedMultiExplanation as project,
 type AquaG3NovelClaim} from './aqua-g3-reviewed-multi-inference';

const q='鱼缸中两条鱼刚才短暂追逐后停止，可以从现有专业知识区分什么条件？';
const evidence=retrieve(q);assert.ok(evidence&&evidence.facts.length===2);
const ids=evidence.facts.map(x=>x.id);
const merck=evidence.facts.find(f=>f.statement.includes('隔板'));assert.ok(merck);
const validContrast={factId:merck.id,
 firstQuote:'若鱼之间的攻击持续',
 secondQuote:'一次短暂追逐并不足以直接触发该处理'};
const claims:readonly AquaG3NovelClaim[]=[{
 text:'短暂追逐已经停止，不能据此确认触发持续攻击处理条件；是否拥挤也不能从一次追逐直接反推。',
 factIds:ids,role:'explanation'
}];
const decide=(proof:unknown,status:'supported'|'unsupported'='supported')=>
 parseReview(JSON.stringify({decisions:[{
  index:0,status,reasonCode:'entailed_relation',factIds:ids,
  ...(proof===undefined?{}:{conditionContrast:proof})
 }]}),claims,evidence);
const approved=decide(validContrast);assert.ok(approved);
const first=project(evidence,claims,approved,q);
assert.equal(first.meaningful,true);
assert.equal(first.sourceConditionContrastAdmitted,true);
assert.equal(first.safeDiscriminatorAdmitted,true);
assert.ok(first.text.includes('已核对的区分依据'));
assert.ok(first.text.includes('一次短暂追逐并不足以直接触发该处理'));
const asksNext=q+' 但接下来还要观察什么？';
const approvedNext=project(evidence,claims,approved,asksNext);
assert.equal(approvedNext.safeDiscriminatorAdmitted,true);
assert.equal(approvedNext.sourceBackedPassiveCheckAdmitted,true,
 'An existing reviewed source pair can drive a safe, bounded read-only observation');
assert.ok(approvedNext.text.includes('下一步（只读核对）'));
assert.ok(!approvedNext.text.includes('下一步（只读核对）：加药')); 
assert.equal(project(evidence,claims,approved,asksNext).newObservationRequired,true);
// The already reviewed atom itself states BOTH outcomes; once the new
// relationship receives independent approval, source-literal projection
// must not depend on the Reviewer copying the same statement twice.
assert.equal(project(evidence,claims,decide(undefined),q).safeDiscriminatorAdmitted,true);
assert.equal(project(evidence,claims,null,q).safeDiscriminatorAdmitted,false);
assert.equal(project(evidence,claims,decide(undefined),asksNext).safeDiscriminatorAdmitted,true);
assert.equal(project(evidence,claims,null,asksNext).meaningful,false,
 'A source-backed passive check does not alone prove Qwen dynamic explanation complete');
assert.equal(project(evidence,claims,decide(validContrast,'unsupported'),q).safeDiscriminatorAdmitted,false);
for(const spoof of [
 {...validContrast,factId:'not-registered'},
 {...validContrast,firstQuote:'如果天天打架就100%是拥挤'},
 {...validContrast,secondQuote:'不能直接投药'},
 {...validContrast,secondQuote:'专业资料支持考虑使用适合鱼缸的透明隔板将双方隔开'},
 {...validContrast,secondQuote:'若鱼之间的攻击持续'},
 {...validContrast,secondQuote:validContrast.firstQuote},
 {factId:ids.find(x=>x!==merck.id),firstQuote:validContrast.firstQuote,
  secondQuote:validContrast.secondQuote}
]){
 const result=decide(spoof);assert.ok(result);
 assert.equal(result[0].status,'supported','Malformed optional proof does not falsely erase independently valid explanation');
 assert.equal(result[0].conditionContrast,undefined,
  'Unproven or same-clause MODEL quote must not be used as approved proof');
 assert.equal(result[0].conditionContrastInvalid,true);
 const presentation=project(evidence,claims,result,q);
 assert.equal(presentation.safeDiscriminatorAdmitted,true,
  'Only original reviewed source text can supply a safe literal contrast');
 assert.ok(presentation.text.includes('一次短暂追逐并不足以直接触发该处理'));
 assert.ok(!presentation.text.includes('100%是拥挤'),
  'Spoofed new quote must never appear in the answer');
}
// USER already asked the exact two conditions that the registered,
// REVIEWED source states verbatim. This original fact needs no additional
// model re-signoff; only a NEW Qwen interpretation still needs Reviewer.
const onlyRiskClaim:readonly AquaG3NovelClaim[]=[{
 text:'拥挤可能增加争斗风险，但一次冲突不能证明当前水族箱必然空间不足。',
 factIds:ids.filter(x=>x!==merck.id),role:'explanation'
}];
const riskReview=parseReview(JSON.stringify({decisions:[{
 index:0,status:'supported',factIds:onlyRiskClaim[0].factIds
}]}),onlyRiskClaim,evidence);
assert.ok(riskReview);
const pairedQ='鱼缸里两鱼已停的短暂追逐与真正持续攻击，在已审核资料里怎样区分？';
const hybrid=project(evidence,onlyRiskClaim,riskReview,pairedQ);
assert.equal(hybrid.meaningful,true,
 'Source-verified existing condition and newly independently reviewed risk are jointly enough');
assert.equal(hybrid.safeDiscriminatorAdmitted,true);
assert.ok(hybrid.text.includes('已核对的区分依据'));
const hybridNext=project(evidence,onlyRiskClaim,riskReview,
 pairedQ+' 接下来我还要观察什么？');
assert.equal(hybridNext.sourceBackedPassiveCheckAdmitted,true);
assert.ok(hybridNext.text.includes('下一步（只读核对）'));
assert.ok(hybridNext.text.includes('不批准分隔鱼只')); 
assert.equal(project(evidence,onlyRiskClaim,riskReview,
 '鱼缸设备的震动噪音与增氧有什么不同？').safeDiscriminatorAdmitted,false,
 'Unrelated questions cannot inherit source contrast from fish behavior');
assert.equal(project(evidence,[],null,q).meaningful,false,
 'No model-approved novel claim does not magically complete dynamic G3');
// Reviewer content alone cannot grant physical actions: this proof only
// selects existing reviewed source clauses in read-only output.
assert.ok(first.text.includes('不批准分隔鱼只、投药或其他实体操作'));
console.log('AQUA_G3_SOURCE_CONDITION_VS_FRESH_OBSERVATION_HOLDS_PASS',{
 groundedConditionContrast:true,sourceConditionPassiveNextSafetyGate:true,
 malformedProofsHeld:7,reviewerMustIndependentlySupport:true,
 physicalActionPermission:false
});
