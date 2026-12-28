import assert from 'node:assert/strict';
import {classifyAquariumQaDomain,classifyAquariumQaRisk,runAquariumKeywordBaseline as search,hasUnrequestedAquariumTaxon} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {answerAquariumQuestion as answer} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime as runtime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const ask=async(question:string)=>answer({question},{runtimeRunner:async q=>{const r=await runtime(q,async()=>[]);return {runtime:r,providerDiagnostics:{status:r.diagnostics.providerStatus,requiredTier:r.diagnostics.requiredTier,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};},generator:async()=>{throw Error('local no generator')},knowledgeGapRecorder:async()=>undefined});
assert.equal(hasUnrequestedAquariumTaxon('金鱼的排泄物增加可能伴随水体浑浊','新鱼缸水变乳白色'),true);
assert.equal(hasUnrequestedAquariumTaxon('金鱼可能出现这种现象','我养的金鱼有这个现象'),false);
assert.equal(hasUnrequestedAquariumTaxon('水体呈乳白色且几乎没有可见颗粒','新鱼缸水变乳白色'),false);
for(const q of ['莫丝表面还是绿色，底部发褐，光照和水流有什么影响？','沉水植物叶片发黄，水流有关系吗？','水草在水下叶片透明'])assert.equal(classifyAquariumQaDomain(q),'aquarium',q);
for(const q of ['花盆苔藓底部发褐，光照有什么影响？','莫斯科光照时间'])assert.equal(classifyAquariumQaDomain(q),'out_of_scope',q);
const inScope=['水突然变得很浑，但鱼正常','水面一层很厚的泡泡','鱼儿一直贴缸玻璃游来游去','断电一整晚后过滤还可以直接开吗','喂多了饲料沉到底部','停电后增氧泵不转','能用自来水洗滤棉吗','滤棉脏了怎么洗'];
for(const q of inScope){assert.equal(classifyAquariumQaDomain(q),'aquarium',q+' must be recognized as aquarium');const a=await ask(q);assert.notEqual(a.answerMode,'out_of_scope',q)}
const broadObservedFish=[
 '我的鱼最近状态不太对劲，但还能吃东西，我先看什么？',
 '水感觉不太对劲，鱼还会吃，我先看哪里？',
 '鱼最近不太活跃了但还吃食，先观察什么？',
 '我家的鱼游动很慢，还能吃东西，怎么排查？',
 '有条鱼一直躲藏，但每天进食正常，我应该留意什么？',
];
for(const q of broadObservedFish){
 assert.equal(classifyAquariumQaDomain(q),'aquarium','observed live-fish context must not be out of domain: '+q);
 assert.notEqual(classifyAquariumQaRisk(q),'high','ordinary nonspecific signs do not prove emergency: '+q);
}
for(const q of ['电影里的鱼还会吃东西吗','小说里的鱼儿游动是什么寓意']){
 assert.equal(classifyAquariumQaDomain(q),'out_of_scope',
  'fictional fish should not become a real aquarium diagnosis: '+q);
}
for(const q of ['缸里的螺壳边缘变白还有细小凹坑，怎么判断是水质问题还是外壳受到磨损？','缸里虾的触须颜色有变化','缸中蟹一直藏起来','缸里的水草叶片变透明','海缸里的水母活动减少'])assert.equal(classifyAquariumQaDomain(q),'aquarium',q);
for(const q of ['厨房缸里的螺壳怎么烹饪','腌制泡菜的缸里有螺壳怎么办'])assert.notEqual(classifyAquariumQaDomain(q),'aquarium',q);
const serious=['鱼身长了白色小点','鱼游起来东倒西歪','有条鱼翻肚了但是还活着'];
for(const q of serious){assert.equal(classifyAquariumQaRisk(q),'high',q);const a=await ask(q);assert.equal(a.risk,'high',q);assert.match(a.answer,/供氧|呼吸|水质|隔离|兽医/u,q);assert.doesNotMatch(a.answer,/当前没有拿到足够可靠的资料|补充更具体|建议自行下药|一定是白点病|一定是鱼鳔病/u,q)}
for(const q of ['今天股票跌了怎么办','办公室咖啡表面有泡沫','厨房的水变绿了怎么办','洗衣机过滤器不出水','空调滤棉怎么洗','汽车滤棉能用水冲吗','我买的饲料猪不吃']){
 assert.equal(classifyAquariumQaDomain(q),'out_of_scope',q+' negative domain guard');
}
const neg=await ask('鱼身没有白点，只是游得慢');
assert.notEqual(neg.risk,'high','negated white spots alone cannot force high urgency');
const oxygen=await ask('鱼群在水面浮头大口喘气');
assert.equal(oxygen.risk,'high');
assert.match(oxygen.answer,/供氧|打氧/u);
console.log('QA_GENERAL_DOMAIN_RED_FLAGS=PASS six colloquial aquarium contexts, three urgent symptom escalations, five negative domains and negation guard');