import assert from 'node:assert/strict';
import {auditAquaAtomicStatementSupport} from './aqua-rag-m0-atomic-source-support';
import {auditAquaSourceFirstNaturalDraft} from './aqua-rag-m0-source-first-natural-writer';
import {auditGroundedObligationDraft} from './aqua-rag-m0-grounded-obligation-writer';

const question='为什么鱼缸过滤器出水变弱？';
const facts=[{
 id:'checked-filter-observation',sourceId:'checked-aquarium-source',
 quote:'Aquarium filters collect debris, and they no longer work as efficiently.',
 statement:'过滤器长期累积杂质会降低过滤效率；仅凭出水变弱，不能断定具体的设备故障部件。',
}];
const correct='过滤器长期累积杂质会降低过滤效率。';
const forged='过滤器长期累积杂质会降低过滤效率，因此内部线圈已经氧化损坏。';
assert.equal(auditAquaAtomicStatementSupport(correct,facts).supported,true);
assert.equal(auditAquaAtomicStatementSupport(forged,facts).supported,false,
 'an added causal claim may not inherit a quoted common fragment');
assert.equal(auditAquaAtomicStatementSupport('过滤器长期累积杂质会降低过滤效率。内置电路漏电导致水流减弱。',facts).supported,false);
const baseline=('结论：'+facts[0].statement+' 来源已核短引；').repeat(7);
const writer=(answer:string)=>JSON.stringify({answers:[{index:0,answer,factIds:[facts[0].id]}],readOnlyNext:''});
assert.ok(auditAquaSourceFirstNaturalDraft(writer(correct),question,facts,
 [facts[0].sourceId],baseline),'valid original supported atom should pass');
assert.equal(auditAquaSourceFirstNaturalDraft(writer(forged),question,facts,
 [facts[0].sourceId],baseline),null,'bad causal tail must be rejected by source-natural writer');
const obligations='过滤器长期累积杂质会降低过滤效率。';
const grounded=(answer:string)=>JSON.stringify({answers:[{index:0,answer,factIds:[facts[0].id]}],readOnlyNext:''});
assert.ok(auditGroundedObligationDraft(grounded(obligations),question,facts));
assert.equal(auditGroundedObligationDraft(grounded(forged),question,facts),null,
 'bad causal tail must be rejected by grounded obligation writer');
const extra={id:'similar-other-fact',sourceId:'other-unrelated-source',
 quote:'Common excerpt is shared; the rest addresses a different mechanism.',
 statement:'过滤器长期累积杂质会降低过滤效率；但不能证明内部线圈存在故障。'};
const bothFacts=[...facts,extra];
const bothIds=bothFacts.map(f=>f.id);
const declaredBoth=JSON.stringify({answers:[{index:0,answer:correct,
 factIds:bothIds}],readOnlyNext:''});
const extraClaim=auditGroundedObligationDraft(declaredBoth,question,bothFacts);
assert.ok(extraClaim,'one genuinely supported atom should remain usable');
assert.doesNotMatch(extraClaim!.text,/\[S2\]/u,
 'an unrelated source may not be cited merely because the LLM declared its ID');
assert.deepEqual(extraClaim!.sourceIds,[facts[0].sourceId]);
const extraNatural=auditAquaSourceFirstNaturalDraft(declaredBoth,question,bothFacts,
 [facts[0].sourceId,extra.sourceId],baseline);
assert.ok(extraNatural);
assert.deepEqual(extraNatural!.usedSourceIds,[facts[0].sourceId],
 'a matching 8-char fragment in a second fact may not add a second citation');
console.log('AQUA_G3_ATOMIC_SOURCE_SUPPORT_AND_CAUSAL_LAUNDERING_REGRESSION_PASS');
