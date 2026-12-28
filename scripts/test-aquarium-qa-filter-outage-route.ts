import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {getFilterOutageObservationChoices} from '../src/components/care/care-observation-choices';

const ask=async(question:string)=>{
 const answer=await answerAquariumQuestion({question},{
  runtimeRunner:async query=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
  },generator:async()=>{throw Error('offline-generator')},knowledgeGapRecorder:async()=>undefined,
 });
 return answer;
};
const positives=[
 ['停电一整晚后过滤器还能直接开吗','一整晚'],
 ['鱼缸停电八小时后怎么恢复过滤','八小时'],
 ['桶滤停电好几个小时现在恢复了能直接开吗','桶滤'],
 ['森森304B桶滤停电6小时怎么办','6小时'],
 ['停电2小时，外挂过滤器恢复供电前要检查什么','2小时'],
 ['过滤器停了10分钟后能恢复吗','10分钟'],
 ['内置过滤器停电3小时重启前要检查什么','内置'],
 ['海绵过滤停电5小时后恢复怎么做','海绵'],
 ['停电一夜后瀑布过滤器怎么重新运行','瀑布'],
];
for(const [q,expected] of positives){
 const r=await ask(q);
 assert.equal(r.answerMode,null,'not authoritative KB '+q);
 assert.equal(r.grounding.canonicalUnitIds.length,0,'no unrelated washing evidence '+q);
 assert.match(r.answer,/^结论：/u,q);
 assert.match(r.answer,/下一步：/u,q);
 assert.ok(r.answer.includes(expected),q+' must honor already known time/type');
 assert.match(r.answer,/供氧|增氧/u,q);
 assert.match(r.answer,/重启|恢复(?:运行|过滤|后)/u,q);
 assert.doesNotMatch(r.answer,/停了一整晚/u,q==='停电一整晚后过滤器还能直接开吗'?'':q);
 assert.doesNotMatch(r.answer,/细菌全部死亡|立即全换滤材|直接加药|必须.*升温/u,q);
 assert.ok(!r.answer.includes('当前没有拿到足够可靠的资料形成答案'),q);
}
for(const q of [
 '鱼缸停电后水面鱼都在喘气','鱼缸过滤器漏电并停电',
 '停电后内置过滤器没出水怎么办','过滤器停了但一直出水正常',
 '停电时过滤器没有停止运行怎么办','洗衣机过滤器断电8小时后怎么办',
]){
 const r=await ask(q);
 if(/喘气/u.test(q))assert.equal(r.risk,'high',q);
 if(/漏电/u.test(q))assert.equal(r.risk,'high',q);
 if(/没出水/u.test(q))assert.match(r.answer,/先断开.*电源/u,q);
 assert.ok(!r.answer.includes('停运时间还不明确；需要先了解类型'),q);
}
const short=await ask('过滤器停了10分钟后能恢复吗');
const long=await ask('鱼缸停电八小时后怎么恢复过滤');
assert.notEqual(short.answer,long.answer,'time should be retained');
assert.ok(!short.answer.includes('已经停运一整晚'));

const initial='鱼缸停电八小时后怎么恢复过滤';
const choices=getFilterOutageObservationChoices(initial);
assert.deepEqual(choices.map(item=>item.id),['outage-canister','outage-hob','outage-internal','outage-sponge','outage-unknown']);
for(const choice of choices){
 assert.ok(choice.question.includes('八小时'),choice.id+' must retain user-supplied outage duration');
 const actual=await ask(choice.question);
 assert.equal(actual.answerMode,null,choice.id);
 assert.match(actual.answer,/八小时/u,choice.id);
 assert.match(actual.answer,/供氧|增氧/u,choice.id);
 assert.equal(actual.grounding.canonicalUnitIds.length,0,choice.id);
 if(choice.id==='outage-canister') assert.match(actual.answer,/桶滤/u);
 if(choice.id==='outage-hob') assert.match(actual.answer,/外挂/u);
 if(choice.id==='outage-sponge') assert.match(actual.answer,/海绵/u);
}
for(const q of ['桶滤停电好几个小时怎么办','过滤器漏电停电一晚','鱼缸停电后过滤器没出水','孔雀鱼喘气且过滤器停电','外挂过滤器停电2小时']){
 assert.equal(getFilterOutageObservationChoices(q).length,0,'do not repeat known type / high risk / no flow '+q);
}
console.log('FILTER_OUTAGE_REAL_ROUTE=PASS nine cases, duration/type respected, risk/no-flow exclusions');
