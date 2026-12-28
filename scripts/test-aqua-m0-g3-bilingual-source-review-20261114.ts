import assert from 'node:assert/strict';
import {parseAquaBilingualReview} from './aqua-rag-m0-bilingual-semantic-review';
import {auditDynamicGroundedDraft,needsAquaBilingualSemanticReview,type DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';

const question='鱼缸里一群小型鱼每到天黑就靠近沉木停留，白天又会散开活动，可能是什么原因？';
const evidence:DynamicEvidence[]=[{
 id:'source-day-night',sourceId:'publisher-original',sourceUrl:'https://www.aqueon.com/articles/fish-sleeping-habits',
 sourceTitle:'Aqueon',publisher:'Aqueon',
 quote:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
 visibleWhen:'黄昏在沉木附近停留且白天活动',facet:'cause',sourceRelationApproved:true,
 boundedZh:'Aqueon 资料指出许多水族鱼白天活动、夜间休息，部分鱼会在水草或沉木处停留；对黄昏靠近植物的行为，休息是一种待核可能方向，不能确认本缸鱼已在睡觉。'
}];
const claim='你描述的鱼群白天分散、天黑聚拢的现象，可能与资料提到的水族鱼类多为昼行性动物有关。';
const raw=JSON.stringify({claims:[{factId:'source-day-night',kind:'cause',text:claim}],
 nextCheck:'观察鱼群入夜后是否持续减少游动'});
const reviewRecord=(override:Record<string,unknown>={})=>({
 index:0,factId:'source-day-night',claim,verdict:'supported',
 quoteSpan:'move about during the day and rest at night',
 scopeSpan:'许多水族鱼白天活动、夜间休息',
 newMechanism:false,individualOverclaim:false,conditionRespected:true,
 ...override
});
assert.equal(auditDynamicGroundedDraft(raw,question,[],evidence),null,
 'previous bilingual lexical reviewer must fail the real false-negative');
assert.equal(needsAquaBilingualSemanticReview(raw,question,[],evidence),true,
 'a low-risk lexical ambiguity needs independent reviewer');
const approved=parseAquaBilingualReview(JSON.stringify({decisions:[reviewRecord()]}),raw,evidence);
assert.equal(approved?.size,1);
const fixed=auditDynamicGroundedDraft(raw,question,[],evidence,approved!);
assert.ok(fixed,'same original Qwen answer may be admitted with independently checked quote spans');
assert.match(fixed!.text,/昼行性动物/u);
assert.match(fixed!.text,/\[S1\]/u);
for(const override of [
 {verdict:'unclear',quoteSpan:'',scopeSpan:''},
 {quoteSpan:'fish have internal faults'},
 {scopeSpan:'毫无依据的具体病因'},
 {newMechanism:true},
 {individualOverclaim:true},
 {conditionRespected:false},
 {factId:'a-different-source'},
 {claim:claim+'伪造额外细节'},
]){
 const checked=parseAquaBilingualReview(JSON.stringify({decisions:[reviewRecord(override)]}),raw,evidence);
 assert.equal((checked?.size??0),0,'reject forged/missing-span approval '+JSON.stringify(override));
 assert.equal(auditDynamicGroundedDraft(raw,question,[],evidence,checked??new Map()),null);
}
const unsupportedMedical=JSON.stringify({claims:[{factId:'source-day-night',kind:'cause',
 text:'鱼群已经感染了细菌，必须立即添加药物才会恢复。'}],nextCheck:'观察鱼群是否持续休息'});
assert.equal(needsAquaBilingualSemanticReview(unsupportedMedical,question,[],evidence),false,
 'dangerous drafts must never purchase a second model review call');
const fakeApproved=new Map([[0,{factId:'source-day-night',claim:'鱼群已经感染了细菌，必须立即添加药物才会恢复。',
 originalQuoteSpan:'move about during the day and rest at night',scopeSpan:'许多水族鱼白天活动、夜间休息'}]]);
assert.equal(auditDynamicGroundedDraft(unsupportedMedical,question,[],evidence,fakeApproved),null,
 'even a bogus semantically-approved draft cannot grant unsafe actions');
const observational=[{...evidence[0],facet:'observable' as const,sourceRelationApproved:false}];
assert.equal(parseAquaBilingualReview(JSON.stringify({decisions:[reviewRecord()]}),raw,observational)?.size,0,
 'observation cannot be escalated to a cause by a model reviewer');
console.log('AQUA_G3_BILINGUAL_REVIEW_BOUNDED_POSITIVE_NEGATIVE_PASS');
