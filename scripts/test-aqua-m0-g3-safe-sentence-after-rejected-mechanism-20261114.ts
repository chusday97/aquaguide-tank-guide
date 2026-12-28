import assert from 'node:assert/strict';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';

const question='鱼缸里的小型鱼在黄昏常聚到水草后，白天会分散，可能是什么原因？';
const intent={task:'cause' as const,subjectQuote:question,target:'鱼群黄昏聚草原因',searchTerms:[]};
const unsafe='黄昏聚到水草后可能与水草微环境的溶氧梯度通过感受器引起群游有关。';
const safe='黄昏聚到水草后可能与利用遮蔽空间或光线变化有关。';
const check='观察这些鱼在自然明暗变化时是否也聚到其他遮蔽物后';
const base={
 questionAnchor:'黄昏常聚到水草后，白天会分散',
 generalExplanation:unsafe+safe,
 possibilities:[],
 cannotConclude:'不能仅凭这些观察确认这一缸鱼的具体原因。',
 nextCheck:check,followUp:null,
};
const review=(generalExplanation:string,extra:Record<string,unknown>={})=>
 evaluateScopedSourceGap(JSON.stringify({...base,generalExplanation,...extra}),
  question,intent,{enforcePostProjectionFocus:true});

// RED: an independent safe, question-specific sentence is lost solely
// because an earlier sentence speculates about an unsupported mechanism.
const recovered=review(unsafe+safe);
assert.equal(recovered.accepted,true,JSON.stringify(recovered));
assert.equal(recovered.partial,false,'a genuine safe explanation is not observation-only');
assert.match(recovered.answer??'',/黄昏聚到水草后可能与利用遮蔽空间或光线变化有关/u);
assert.doesNotMatch(recovered.answer??'',/溶氧梯度|感受器|引起群游/u);
assert.equal(recovered.scopeAudit.verifiedSourcesAdmitted,0);
assert.equal(recovered.scopeAudit.physicalActionPermission,false);
assert.deepEqual(recovered.scopeAudit.sourceReferences,[]);

// A rejected first statement cannot license a referential continuation.
for(const tail of [
 '因此，这种现象可能与利用遮蔽空间或光线变化有关。',
 '设备运转也可能与利用遮蔽空间或光线变化有关。',
]){
 const result=review(unsafe+tail);
 assert.doesNotMatch(result.answer??'',/设备运转|因此，这种现象可能与/u);
 assert.ok(!result.accepted||result.partial,
  'unrelated/ana­phoric tail must not be counted as causal answer');
}
// Unsafe operation must never be restored because it precedes a safe statement.
const forbidden=review('黄昏时应该断电停止增氧排查。'+safe);
assert.equal(forbidden.accepted,false);
assert.doesNotMatch(forbidden.answer??'',/断电|停止增氧/u);
// An independently safe first answer must still survive a later mechanism.
const firstSafe=review(safe+unsafe);
assert.equal(firstSafe.accepted,true);
assert.equal(firstSafe.partial,false);
assert.match(firstSafe.answer??'',/遮蔽空间/u);
assert.doesNotMatch(firstSafe.answer??'',/溶氧梯度|感受器/u);
console.log('AQUA_G3_SELF_CONTAINED_SAFE_SENTENCE_SALVAGE_PASS');
