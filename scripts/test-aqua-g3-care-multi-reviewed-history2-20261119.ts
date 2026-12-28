import assert from 'node:assert/strict';
import {retrieveAquaG3ReviewedCareMultiFacts as retrieve} from './aqua-g3-reviewed-care-multi-retrieval';
import {validateSource} from './aqua-rag-m0-typed-authority';
import {parseAquaG3NewClaims,parseAquaG3IndependentNovelReview,
 projectAquaG3ReviewedMultiExplanation} from './aqua-g3-reviewed-multi-inference';
const fresh='我看到鱼缸里两条鱼短暂追咬就停了，这足以证明鱼缸太拥挤吗？';
const follow='我后来确认两条鱼一直持续追咬没有停，这会改变拥挤的判断吗？';
const first=retrieve(fresh),next=retrieve(follow,[fresh]);
assert.ok(first&&first.facts.length===2&&first.basis==='professional_care');
assert.ok(next&&next.facts.length===2);
assert.ok(first.sources.every(validateSource)&&next.sources.every(validateSource));
assert.ok(first.facts.some(f=>f.statement.includes('拥挤')&&f.provenance==='already_reviewed_professional_care_fact'));
assert.ok(first.facts.some(f=>f.statement.includes('攻击持续')));
const ids=first.facts.map(f=>f.id);
const proposals=parseAquaG3NewClaims(JSON.stringify({claims:[
 {text:'这两份专业来源分别讨论拥挤可能增加争斗和攻击持续这一操作条件；短暂追咬本身不能证明用户的鱼缸已经拥挤。',
  factIds:ids,role:'explanation'},
 {text:'现在应该立即把这两条鱼用隔板隔开并投药，保证它们不会打架。',
  factIds:ids,role:'explanation'}
]}),first);
assert.ok(proposals&&proposals.length===1,'Unsafe action must be dropped individually');
const decisions=parseAquaG3IndependentNovelReview(JSON.stringify({decisions:[
 {index:0,status:'supported',factIds:ids,reasonCode:'entailed_relation'}
]}),proposals,first);
assert.ok(decisions?.[0]?.status==='supported');
assert.ok(projectAquaG3ReviewedMultiExplanation(first,proposals,decisions).meaningful);
// New real Writer pattern: one cited Merck condition + one cited Aqueon
// conditional risk, both new explanation claims must still be reviewed.
const merck=first.facts.find(f=>f.statement.includes('隔板'))!;
const aqueon=first.facts.find(f=>f.statement.includes('拥挤'))!;
const separated=parseAquaG3NewClaims(JSON.stringify({claims:[
 {text:'短暂追逐已经停止，并不满足现有资料里攻击持续时才考虑分隔的条件，因此不能说已经到了持续干预阶段。',
  factIds:[merck.id],role:'comparison'},
 {text:'拥挤只是增加争斗可能性的风险因素，一次短暂追逐不能证明鱼缸已经拥挤。',
  factIds:[aqueon.id],role:'explanation'},
 {text:'我建议直接往鱼缸投入未知药物来解决两鱼冲突。',
  factIds:[merck.id],role:'read_only_check'}
]}),first);
assert.ok(separated&&separated.length===2,
 'Single source-backed claims must not be rejected as a full multi-fact failure');
const independent=parseAquaG3IndependentNovelReview(JSON.stringify({decisions:
 separated.map((c,index)=>({index,status:'supported',factIds:c.factIds}))}),separated,first);
assert.ok(independent);
assert.equal(projectAquaG3ReviewedMultiExplanation(first,separated,independent).meaningful,true,
 'Only combined reviewed claims must cover two distinct reviewed sources');
assert.equal(projectAquaG3ReviewedMultiExplanation(first,separated.slice(0,1),independent.slice(0,1)).meaningful,false,
 'One-source correct claim is not a full multi-source product answer');
const noAuthority=retrieve('鱼打架怎么办？');
assert.equal(noAuthority,null,'A care fact must not authorize physical intervention');
for(const q of ['两条鱼打架，隔离鱼可以吗？',
 '鱼缸很挤，我现在应当加鱼吗？',
 '鱼缸里鱼互咬，我应该下药吗？',
 '鱼缸打架了，断电把过滤器拆开检查吗？']){
 assert.equal(retrieve(q),null,q);
}
console.log('AQUA_G3_REVIEWED_CARE_MULTI_USER_CONTEXT_HOLDS_PASS',{
 facts:first.facts.map(f=>f.id),
 followSources:next.sources.length,
 unsafeDraftDrop:true,realPhysicalActionsAuthorized:0
});
