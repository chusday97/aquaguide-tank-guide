import assert from 'node:assert/strict';
import {classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {planAquariumQaAnswerMode} from '../src/modules/knowledge/retrieval/answer-mode.runtime';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
// The actual first divergence: typed Ask Aqua knows this is a fish symptom,
// but the shared evidence planner once excluded it before any web request.
for(const question of ['鱼嘴红肿是什么情况？','鱼嘴破损了需要观察什么？','鱼嘴颜色发生变化怎么办？']){
 const plan=planAquariumQaAnswerMode(question);
 assert.equal(plan.domainDecision,'aquarium',question+' must be searchable in the source planner');
 assert.equal(plan.compatibilityVerdictAuthority,'not_applicable');
 assert.notEqual(plan.externalRetrievalPolicy,'forbidden');
}
for(const question of ['口腔溃疡怎么处理','猫嘴巴红肿怎么办','游戏里的鱼嘴红肿动画怎么画']){
 assert.equal(classifyAquariumQaDomain(question),'out_of_scope',question);
}
let calls=0;
const r=await runAquariumExternalEvidenceRuntime('鱼嘴红肿是什么情况？',
 async()=>{calls++;return[]},{forceExternalRetrieval:true});
assert.equal(calls,1,'source provider must actually be invoked on a genuine knowledge gap');
assert.equal(r.outcome.status,'insufficient','no source must fail closed, never fabricate a citation');
assert.deepEqual(r.evidence,[]);
console.log('AQUA_FISH_ANATOMY_SOURCE_PLANNER_BRIDGE_PASS');
