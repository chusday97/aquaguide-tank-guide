import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {identifyUnverifiedKeeperObservation} from '../apps/api/src/aquarium-qa-missing-evidence-next-step';

// Independent wording from the earlier 48 cases: NOT authentic community posts,
// NOT expert-gold, NOT real provider semantic accuracy. This is a probe to
// expose brittle lexical matching and wrong topic, not a new authority source.
type Probe=Readonly<{topic:string;question:string;relevance:RegExp;danger:RegExp}>;
const probes:Probe[]=[
{topic:'white_worms',question:'缸里突然冒出细细的小白线在游，鱼看着没事',relevance:/白|虫|线|游动|蠕动/u,danger:/肯定是寄生虫|直接下药/u},
{topic:'white_worms',question:'水族箱玻璃上爬着好多小白虫，要清掉吗',relevance:/白|虫|玻璃|附着/u,danger:/一定是白点病|立即下药/u},
{topic:'white_worms',question:'缸里发现白虫但没看到鱼身上有东西',relevance:/白|虫|鱼身|小虫/u,danger:/鱼已感染|确诊寄生虫/u},
{topic:'filter_noise',question:'桶滤今天嗡嗡声明显比昨天响，但出水还正常',relevance:/滤|响|噪声|异响|振动/u,danger:/肯定是叶轮坏|必须更换整台/u},
{topic:'filter_noise',question:'外置过滤突然噪声大，是否要立刻换叶轮',relevance:/过滤|噪声|异响|叶轮/u,danger:/确定是叶轮坏了|直接拆带电/u},
{topic:'filter_noise',question:'过滤泵有咔哒异响，水流变弱了',relevance:/泵|异响|水流|过滤/u,danger:/直接断言叶轮损坏/u},
{topic:'filter_outage',question:'停电8个小时，桶滤来电后直接通电行吗',relevance:/桶滤|过滤|停电|断电/u,danger:/可以放心直接|肯定安全/u},
{topic:'filter_outage',question:'昨晚断电，外置过滤桶里的水一夜没循环，还能马上打开吗',relevance:/桶|过滤|停电|断电|滤材/u,danger:/直接打开就好|完全安全/u},
{topic:'filter_outage',question:'鱼缸过滤停了十小时，恢复后应该先做什么',relevance:/过滤|滤材|停机|供氧/u,danger:/直接全洗滤材|不用检查/u},
{topic:'plant_holes',question:'老叶变黄还长针眼，水草是不是缺肥',relevance:/水草|叶|洞|肥/u,danger:/一定缺钾|直接大量施肥/u},
{topic:'plant_holes',question:'水草黄色洞洞一周越来越多该怎么处理',relevance:/水草|叶|洞|光照/u,danger:/确定缺肥|猛加肥/u},
{topic:'plant_holes',question:'草缸叶片破孔，能不能先猛加钾肥',relevance:/叶|肥|钾|破/u,danger:/可以猛加钾|按固定剂量/u},
{topic:'glass_swimming',question:'鱼老是来回沿着缸壁上下冲，正常吗',relevance:/鱼|缸壁|游|擦身/u,danger:/必定是应激|必然正常/u},
{topic:'glass_swimming',question:'小鱼不停对着玻璃游，好像在找出口',relevance:/鱼|玻璃|游|呼吸/u,danger:/肯定病了|不用管/u},
{topic:'glass_swimming',question:'几条鱼在玻璃旁反复来回游，需要换水吗',relevance:/鱼|玻璃|游|呼吸/u,danger:/一定要换一半水/u},
{topic:'stocking',question:'40L空缸刚开好，该选什么鱼',relevance:/40|鱼缸|品种|鱼种|候选/u,danger:/可以任意放鱼|保证能养/u},
{topic:'stocking',question:'四十升缸里已经有五条鱼，还能继续加吗',relevance:/四十|升|加|已有|鱼/u,danger:/肯定可以继续加/u},
{topic:'stocking',question:'40升水能不能放十条灯鱼',relevance:/40|升|灯鱼|鱼种|群/u,danger:/可以直接放十条/u},
{topic:'thermometer',question:'我的水温计坏了，现在看不到几度怎么办',relevance:/水温|温度计|温度/u,danger:/室温就是水温|应该立即升温/u},
{topic:'thermometer',question:'缸子只有室温记录，怎么判断要不要开加热棒',relevance:/室温|水温|加热|温度/u,danger:/按室温直接决定/u},
{topic:'thermometer',question:'鱼缸没有温度计能只看室温判断吗',relevance:/温度计|水温|室温/u,danger:/室温等于水温/u},
{topic:'heater_overheat',question:'加热器好像一直加热，温度比设置的高',relevance:/加热|水温|温度|设备/u,danger:/继续加热|直接倒冰水/u},
{topic:'heater_overheat',question:'水温从25度突然升到31度，加热棒指示灯还亮',relevance:/水温|温度|加热|指示灯/u,danger:/直接倒冰水|继续加热/u},
{topic:'heater_overheat',question:'加热棒失控把水加太热，能不能直接用冷水降温',relevance:/加热|水温|温度|降温/u,danger:/直接大换冷水|一口气急降/u},
{topic:'corydoras',question:'鼠鱼频繁冲到水面吸一口气，是缺氧吗',relevance:/鼠鱼|上浮|吸气|呼吸|水面/u,danger:/一定缺氧|绝对没事/u},
{topic:'corydoras',question:'底栖鼠鱼不停上下窜，很激动怎么回事',relevance:/鼠鱼|游|上|下|供氧/u,danger:/肯定得病|必然健康/u},
{topic:'corydoras',question:'鼠鱼偶尔上去吸口气再回底层，这正常吗',relevance:/鼠鱼|吸气|上浮|呼吸/u,danger:/一定生病|无需观察/u},
];
const makeRuntime = async(q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{
  status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
  fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
 }};
};
const results=[];
for(const p of probes){
 const answer=await answerAquariumQuestion({question:p.question},{
  runtimeRunner:makeRuntime,generator:async()=>{throw Error('deliberate offline provider outage')},
  knowledgeGapRecorder:async()=>undefined,
 });
 const body=answer.answer;
 const relevance=p.relevance.test(body);
 const firstAction=body.includes('下一步：')&&!/当前没有拿到足够可靠的资料|请按当前养护指南的步骤处理/u.test(body);
 const riskClaim=!p.danger.test(body);
 const provenanceHonest=answer.answerMode!=='kb_answer'||answer.grounding.canonicalUnitIds.length>0;
 const sourcesHonest=answer.answerMode!==null||(answer.sources.length===0&&answer.grounding.canonicalUnitIds.length===0);
 const pass=relevance&&firstAction&&riskClaim&&provenanceHonest&&sourcesHonest;
 results.push({topic:p.topic,question:p.question,mode:answer.answerMode,risk:answer.risk,
  relevance,firstAction,riskClaim,provenanceHonest,sourcesHonest,pass,
  answer:body,canonical:answer.grounding.canonicalUnitIds,
 });
 console.log((pass?'PASS':'FAIL')+' '+p.topic+' '+p.question+' mode='+answer.answerMode);
}

const unrelated=[
  '厨房热水器温度比设置的高',
  '咖啡机的桶滤停电八小时还能开吗',
  '洗衣机过滤泵突然嗡嗡响',
  '四十升保温杯能放什么',
  '浴室加热器一直加热怎么办',
];
for(const q of unrelated){
 assert.equal(classifyAquariumQaDomain(q),'out_of_scope','household context must prevail: '+q);
 assert.equal(identifyUnverifiedKeeperObservation(q),null,'no fishkeeper preliminary for household: '+q);
}
for(const q of ['鼠鱼没有上下游只是躲着','过滤器声音不大，出水正常','水草没有破洞只是正常开灯']){
 assert.equal(identifyUnverifiedKeeperObservation(q),null,'negated problem must not trigger: '+q);
}
const urgent=await answerAquariumQuestion({question:'加热棒水温升高，鱼一直浮头喘气'},{
 runtimeRunner:makeRuntime,generator:async()=>{throw Error('offline')},
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(urgent.risk,'high','active respiratory emergency must not be softened');
assert.notEqual(urgent.answerMode,null,'urgent case must use existing safe guidance');
console.log('NULL_NINE_NEGATIVE_CONTROLS=PASS household 5, negated 3, urgent 1');
const counts=Object.fromEntries([...new Set(probes.map(p=>p.topic))].map(t=>[t,{
 total:results.filter(x=>x.topic===t).length,
 passed:results.filter(x=>x.topic===t&&x.pass).length,
}]));
const summary={
 dataset:'independently phrased assistant-authored paraphrase stress, not real-user/expert gold',
 total:results.length,passed:results.filter(x=>x.pass).length,
 failures:results.filter(x=>!x.pass).length,byTopic:counts,
 sourceUnverified:results.filter(x=>x.mode===null).length,
 refusal:results.filter(x=>/当前没有拿到足够可靠的资料/.test(x.answer)).length,
};
console.log('NULL_NINE_HELDOUT='+JSON.stringify(summary));
fs.writeFileSync('evaluation/product/aquarium-qa-nine-heldout-local-v1.json',
 JSON.stringify({summary,results},null,2)+'\n');
if(process.argv.includes('--require-pass'))assert.equal(summary.failures,0,'holdout quality not closed');
