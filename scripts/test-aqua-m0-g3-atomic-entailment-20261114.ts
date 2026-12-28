import assert from 'node:assert/strict';
import {splitAquaClaimClauses,parseAquaAtomicReview,aquaG3AtomicReviewSchema} from './aqua-rag-m0-atomic-entailment';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
const fish:DynamicEvidence={id:'source:fish',sourceId:'publisher:fish',sourceUrl:'https://example.com/fish',
 publisher:'Publisher',sourceTitle:'Aquarium fish',
 quote:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
 boundedZh:'许多水族鱼白天活动、夜间休息；不能确定当前用户养的鱼已经睡着。',
 visibleWhen:'鱼在白天游动夜间靠近水草',facet:'cause',sourceRelationApproved:true};
const fishQuestion='我的鱼群白天游动，晚上靠水草停留，为什么？';
const fishSentence='你描述的鱼群白天游动，晚上靠水草停留，可能与水族鱼白天活动夜间休息的习性有关。';
const writer=(factId:string,text:string,kind:'cause'|'observation')=>
 JSON.stringify({claims:[{factId,kind,text}],nextCheck:'观察夜晚是否持续减少游动'});
const fishWriter=writer(fish.id,fishSentence,'cause');
const clauses=splitAquaClaimClauses(fishWriter);
assert.equal(clauses?.length,3);
const decisions=clauses!.map((atom,index)=>({
 claimIndex:atom.claimIndex,partIndex:atom.partIndex,text:atom.text,
 support:index<2?'user_only':'source',
 quoteSpan:index<2?'':'move about during the day and rest at night',
 scopeSpan:index<2?'':'许多水族鱼白天活动、夜间休息',
}));
assert.equal(aquaG3AtomicReviewSchema(3).properties.decisions.minItems,3);
const accepted=parseAquaAtomicReview(JSON.stringify({decisions}),fishWriter,fishQuestion,[],[fish]);
assert.equal(accepted?.rejectedParts,0,JSON.stringify(accepted));
assert.equal(accepted?.approvals.size,1);
for(const mutant of [
 [{...decisions[0],text:'模型自己改写这个子句'},...decisions.slice(1)],
 [{...decisions[0],support:'source',quoteSpan:'fake original',scopeSpan:'许多水族鱼白天活动'},...decisions.slice(1)],
 decisions.slice(0,2),
 [decisions[1],decisions[0],decisions[2]],
]){
 const out=parseAquaAtomicReview(JSON.stringify({decisions:mutant}),fishWriter,fishQuestion,[],[fish]);
 assert.equal(out?.approvals.size??0,0,'wrong source/omitted clause/changed order cannot be certified');
}
const shrimp:DynamicEvidence={id:'source:shrimp',sourceId:'publisher:shrimp',sourceUrl:'https://example.com/shrimp',
 publisher:'Publisher',sourceTitle:'Shrimp',
 quote:'the soft shrimp will usually hide for a short while after',
 boundedZh:'淡水虾脱壳后身体短时较柔软，有时会躲避一段时间；躲藏本身不能证明得病，也不能证明整个缸一定安全。',
 visibleWhen:'刚脱壳后短时间躲藏',facet:'observable',sourceRelationApproved:false};
const shrimpQuestion='我的淡水虾蜕壳以后躲进沉木，怎么看？';
const badShrimp=writer(shrimp.id,
 '资料提到淡水虾蜕壳后会短暂躲藏，只要看见旧壳和正常觅食，就能判断它状态无碍。','observation');
const shrimpClauses=splitAquaClaimClauses(badShrimp)!;
assert.equal(shrimpClauses.length,3);
const lyingReviewer=shrimpClauses.map(c=>({
 claimIndex:c.claimIndex,partIndex:c.partIndex,text:c.text,support:'source',
 quoteSpan:shrimp.quote,scopeSpan:shrimp.boundedZh,
}));
const denied=parseAquaAtomicReview(JSON.stringify({decisions:lyingReviewer}),badShrimp,shrimpQuestion,[],[shrimp]);
assert.equal(denied?.approvals.size,0,
 'even reviewer approving every fragment cannot cite one hiding passage for invented wellbeing');
assert.ok((denied?.rejectedParts??0)>=1);
const goodShrimp=writer(shrimp.id,'资料提到淡水虾刚脱壳时身体较为柔软，有时会短暂躲藏。','observation');
const goodReview=splitAquaClaimClauses(goodShrimp)!.map(c=>({
 claimIndex:c.claimIndex,partIndex:c.partIndex,text:c.text,support:'source',
 quoteSpan:shrimp.quote,scopeSpan:'淡水虾脱壳后身体短时较柔软，有时会躲避一段时间'
}));
const confirmed=parseAquaAtomicReview(JSON.stringify({decisions:goodReview}),goodShrimp,shrimpQuestion,[],[shrimp]);
assert.equal(confirmed?.approvals.size,1,'a genuinely supported temporal observation must remain available');
const verbatim=writer(shrimp.id,
 '资料提到淡水虾脱壳后身体短时较柔软，有时会躲避一段时间。','observation');
const bogusUnsupported=(raw:string)=>splitAquaClaimClauses(raw)!.map(c=>({
 claimIndex:c.claimIndex,partIndex:c.partIndex,text:c.text,
 support:'unsupported',quoteSpan:'',scopeSpan:''}));
assert.equal(parseAquaAtomicReview(JSON.stringify({decisions:bogusUnsupported(verbatim)}),
 verbatim,shrimpQuestion,[],[shrimp])?.approvals.size,1,
 'literal independently vetted fact atoms should survive false negative AI review');
const fakeConsequent=writer(shrimp.id,
 '资料提到淡水虾脱壳后身体短时较柔软，有时会躲避一段时间，这说明虾已经健康。','observation');
assert.equal(parseAquaAtomicReview(JSON.stringify({decisions:bogusUnsupported(fakeConsequent)}),
 fakeConsequent,shrimpQuestion,[],[shrimp])?.approvals.size,0,
 'the same literal source fact cannot prove a newly attached individual conclusion');
const pump:DynamicEvidence={
 id:'source:pump',sourceId:'publisher:pump',sourceUrl:'https://www.jbl.de/example',
 publisher:'JBL',sourceTitle:'Air pump',
 quote:'their vibrations cause them to move around a bit and then bang against the cabinet or other objects.',
 boundedZh:'JBL 原文指出隔膜式气泵振动可能使泵体移动并碰到柜体或其他物体而产生噪声；前提是设备类型适用且确有接触，本缸尚未确认。',
 visibleWhen:'泵体靠近柜体发声',facet:'cause',sourceRelationApproved:true
};
const pumpQuestion='鱼缸气泵靠近柜板时发出嗡鸣，会是什么原因？';
const pumpCases=[
 ['可能是因为气泵振动导致泵体移动并撞击到了柜壁或其他物体',1],
 ['气泵振动不会使泵体移动也不会碰到柜体',0],
 ['气泵振动导致泵体移动并碰到柜体证明内部完全正常',0],
] as const;
for(const [text,expected] of pumpCases){
 const c=writer(pump.id,text,'cause');
 const decision=splitAquaClaimClauses(c)!.map(a=>({
  claimIndex:a.claimIndex,partIndex:a.partIndex,text:a.text,
  support:'unsupported',quoteSpan:'',scopeSpan:''
 }));
 const proof=parseAquaAtomicReview(JSON.stringify({decisions:decision}),c,pumpQuestion,[],[pump]);
 assert.equal(proof?.approvals.size,expected,
  'only an already-checked whole causal predicate can bypass a false-negative reviewer: '+text);
}
console.log('AQUA_G3_CLAUSE_COMPLETE_ATOMIC_SOURCE_PROOF_PASS');
