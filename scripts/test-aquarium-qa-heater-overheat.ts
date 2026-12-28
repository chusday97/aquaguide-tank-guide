import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {getHeaterTemperatureObservationChoices} from '../src/components/care/care-observation-choices';

const ask=async(question:string)=>{
 const response=await answerAquariumQuestion({question},{
   runtimeRunner:async query=>{
     const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
     return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
   },generator:async()=>{throw Error('offline')},knowledgeGapRecorder:async()=>undefined,
 });
 return response;
};
const overheat=[
 '加热棒温度突然升高怎么办',
 '鱼缸水温突然升到32度，设定26度',
 '加热棒设定26度，温度计显示32度',
 '鱼缸加热棒一直亮，水温越来越高',
 '我加热棒设定26度，但鱼缸实际水温30度',
 '加热棒显示31度，但我没温度计',
 '鱼缸温度设定28度，未实测水温',
];
for(const question of overheat){
 const result=await ask(question);
 assert.match(result.answer,/^结论：/u,question);
 assert.match(result.answer,/下一步：/u,question);
 assert.doesNotMatch(result.answer,/停电后分阶段恢复加热|恢复加热后分阶段|先量水温并确认停电影响|针尾病/u,question);
 assert.doesNotMatch(result.answer,/立即加入冰块|倒入冰水|直接用冷水急降温|快速降至26度/u,question);
 assert.equal(result.grounding.canonicalUnitIds.length,0,'no unrelated Care05/28 citation '+question);
 assert.equal(result.answerMode,null,'unreviewed action cannot be KB-certified '+question);
 assert.match(result.answer,/独立温度计|实际水温|实测水温/u,question);
}
for(const question of ['鱼缸加热棒裂了漏电，水温升高','鱼缸加热棒冒烟，加热过头','加热棒玻璃破裂，插头进水']){
 const result=await ask(question);
 assert.equal(result.risk,'high',question);
 assert.match(result.answer,/断路器|上游电源/u,question);
 assert.match(result.answer,/不要触碰|勿接触/u,question);
 assert.doesNotMatch(result.answer,/直接拔掉潮湿插头|用手捞出加热棒|立刻拔出热棒/u,question);
 assert.equal(result.grounding.canonicalUnitIds.length,0);
}
for(const question of [
 '家用热水器突然升温怎么办',
 '室温升到了32度，没有加热棒怎么办',
 '我加热棒设定26度，实测26度，灯亮正常吗',
 '鱼缸加热棒没有漏电，但实测水温偏高',
 '水温突然上升，鱼都浮头喘气',
]){
 const result=await ask(question);
 if(question.includes('热水器'))assert.equal(result.answerMode,'out_of_scope');
 if(question.includes('没有加热棒'))assert.doesNotMatch(result.answer,/怀疑加热棒故障|停用异常加热棒/u);
 if(question.includes('实测26'))assert.doesNotMatch(result.answer,/已经高于设定|水温明显过高/u);
 if(question.includes('没有漏电'))assert.doesNotMatch(result.answer,/出现漏电|电气危险/u);
 if(question.includes('浮头喘气'))assert.match(result.answer,/供氧|打氧/u);
}

const initial='加热棒温度突然升高怎么办';
const selections=getHeaterTemperatureObservationChoices(initial);
assert.deepEqual(selections.map(x=>x.id),['heater-measured','heater-display','heater-unknown']);
for(const choice of selections){
 const answer=await ask(choice.question);
 assert.match(answer.answer,/^结论：/u);
 assert.match(answer.answer,/下一步：/u);
 assert.equal(answer.grounding.canonicalUnitIds.length,0);
 assert.ok(answer.risk==='medium'||answer.risk==='high');
 if(choice.id==='heater-measured')assert.match(answer.answer,/你报告鱼缸实际水温偏高/u);
 else assert.match(answer.answer,/不能把加热棒的显示或设定温度当成鱼缸实际水温/u);
}
for(const question of ['加热棒设定26度，温度计显示32度','加热棒冒烟温度偏高','加热棒显示31度，但我没温度计']){
 assert.equal(getHeaterTemperatureObservationChoices(question).length,0,'avoid known/danger repeat '+question);
}
console.log('HEATER_OVERHEAT_REAL_ROUTE=PASS 7 anomalies, 3 electrical hazards, 5 negatives, 3 observation reruns');
