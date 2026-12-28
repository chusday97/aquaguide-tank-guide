import assert from 'node:assert/strict';
import {isDescriptiveAnimalSymptomQuestion,evaluateSinglepassSourceGap,findAquaUnreportedCompanionSymptoms,renderAquaSymptomFailureFallback,hasAquaConfirmedPersistentPosture} from './aqua-rag-m0-singlepass-source-gap';

const questions=[
 '鱼翻肚皮','鱼一直侧翻游不稳','我的孔雀鱼突然肚皮朝上','有条鱼倒着游还活着',
 '鱼眼球突出且身体失衡',
];
for(const q of questions)assert.equal(isDescriptiveAnimalSymptomQuestion(q),true,
 'Observable fish posture change must route into independent symptom observation triage: '+q);
for(const q of ['鱼缸里水草叶子翻卷','鱼缸里的玻璃水位变化','翻看鱼缸布置教程'])
 assert.equal(isDescriptiveAnimalSymptomQuestion(q),false,'No invented animal symptom: '+q);

const intent={task:'diagnosis' as const,subjectQuote:'鱼翻肚皮',target:'外观、是否持续和危急信号',searchTerms:['异常游姿']};
const raw={
 questionAnchor:'鱼翻肚皮',
 directAnswer:'鱼翻肚皮且伴有白点、游姿异常，仅凭这些现象无法确诊具体病因或判断是否缺氧。',
 possibilities:[
  {situation:'如果鱼持续肚皮朝上且无法自行翻正',
   possibility:'具体原因待核实',
   whatToCheck:'观察是否能自行恢复正常朝向以及是否持续失衡'},
  {situation:'如果只是短暂侧翻随后恢复正常游动',
   possibility:'具体原因待核实',
   whatToCheck:'记录翻转持续的时间并观察是否能重新正常游动'},
 ],
 nextCheck:'观察鱼能否自行翻正、是否持续侧翻',followUp:null,
};
const output=evaluateSinglepassSourceGap(JSON.stringify(raw),'鱼翻肚皮',intent,{symptomTriage:true});
assert.equal(output.accepted,true,JSON.stringify(output));
assert.doesNotMatch(output.answer??'',/伴有白点|且伴有白点/u,
 'A model cannot add an unreported symptom to a user-specific conclusion');
assert.match(output.answer??'',/自行翻正|恢复正常朝向/u);
assert.match(output.answer??'',/及时求助|尽快求助|尽快联系/u);
assert.match(output.answer??'',/翻肚|翻正|侧翻/u);
assert.deepEqual(output.claimTiers?.verifiedFacts,0);
const safe={...raw,directAnswer:'鱼翻肚皮需要先确认能否自己翻正；若持续不能恢复正常姿态，应优先排查危险信号。'};
const clearer=evaluateSinglepassSourceGap(JSON.stringify(safe),'鱼翻肚皮',intent,{symptomTriage:true});
assert.equal(clearer.accepted,true,JSON.stringify(clearer));
assert.match(clearer.answer??'',/持续不能恢复|无法自行翻正|自行翻正/u);
assert.doesNotMatch(clearer.answer??'',/白点|确诊鱼鳔病|已经缺氧/u);

assert.deepEqual(findAquaUnreportedCompanionSymptoms(
 '鱼翻肚皮且伴有白点、游姿异常', '鱼翻肚皮', []),['white_mark']);
assert.deepEqual(findAquaUnreportedCompanionSymptoms(
 '鱼翻肚皮且伴有白点、游姿异常', '鱼翻肚皮',['鱼之前没有看到白点']),['white_mark']);
assert.deepEqual(findAquaUnreportedCompanionSymptoms(
 '鱼翻肚皮且伴有白点、游姿异常', '鱼翻肚皮',['用户确认鱼身出现白点']),[],
 'An earlier positive USER report, unlike assistant speculation, may support that observation');
const timeoutFallback=renderAquaSymptomFailureFallback('鱼翻肚皮');
assert.match(timeoutFallback,/翻肚皮/u);
assert.match(timeoutFallback,/自行翻正|持续失去正常姿态/u);
assert.match(timeoutFallback,/呼吸/u);
assert.match(timeoutFallback,/尽快联系/u);
assert.doesNotMatch(timeoutFallback,/白点|形态、分布和是否增多/u);
assert.equal(timeoutFallback.split('\n').length,4,'Readability must survive model timeout');
assert.match(renderAquaSymptomFailureFallback('鱼缸里有条鱼持续侧翻，总是游不稳'),/^结论：侧翻/u,
 'Different posture descriptions must preserve the user-reported phenomenon, not reuse a flip-belly phrase');
const unhelpful=evaluateSinglepassSourceGap(JSON.stringify({...safe,
 directAnswer:'鱼翻肚皮无法确诊病因，只能继续观察。',
}),'鱼翻肚皮',intent,{symptomTriage:true});
assert.doesNotMatch(unhelpful.answer??'',/^结论：鱼翻肚皮无法确诊病因/u,
 'An unhelpful disclaimer is not a sufficient direct answer');
const confirmed='补充：这条鱼一直肚皮朝上，无法自行翻正，接下来先观察什么？';
assert.equal(hasAquaConfirmedPersistentPosture(confirmed),true);
assert.equal(hasAquaConfirmedPersistentPosture('鱼翻肚皮'),false);
const phrasingVariants=[
 '补充：我观察到鱼持续无法自行翻正且活动能力下降，接下来最需要关注什么？',
 '我的鱼一直无法自己翻回来，现在先观察什么？',
 '这条鱼现在仍然没法自己翻正，我应该注意什么？',
];
for(const q of phrasingVariants){
 assert.equal(isDescriptiveAnimalSymptomQuestion(q),true,'Observable posture loss must route to symptoms: '+q);
 assert.equal(hasAquaConfirmedPersistentPosture(q),true,'Confirmed inability to self-right must survive paraphrase: '+q);
 const fallback=renderAquaSymptomFailureFallback(q);
 assert.match(fallback,/已确认|已报告/u);
 assert.match(fallback,/呼吸|鳃盖/u);
 assert.match(fallback,/尽快联系/u);
 assert.doesNotMatch(fallback,/要区分短暂/u);
}

const follow=renderAquaSymptomFailureFallback(confirmed);
assert.match(follow,/已确认|已报告/u);
assert.match(follow,/呼吸|鳃盖/u);
assert.match(follow,/尽快联系/u);
assert.doesNotMatch(follow,/要区分短暂翻转后恢复|再次确认是否短暂/u);
const followModel=evaluateSinglepassSourceGap(JSON.stringify({...safe,
 questionAnchor:confirmed,directAnswer:'此姿态说明鱼已经出现神经功能异常。',
} ),confirmed,{...intent,subjectQuote:confirmed}, {symptomTriage:true});
assert.equal(followModel.accepted,true,JSON.stringify(followModel));
assert.match(followModel.answer??'',/持续肚皮朝上|已确认/u);
assert.doesNotMatch(followModel.answer??'',/神经功能异常|要区分短暂翻转后恢复/u);
const resolved='补充：我观察到鱼仅在特定时刻侧躺后迅速恢复。接下来最需要关注什么？';
const resolvedDraft=evaluateSinglepassSourceGap(JSON.stringify({
 ...safe,questionAnchor:resolved,
 directAnswer:'侧躺提示姿态可能异常，需要记录出现频率和呼吸状态以区分是否持续。',
 nextCheck:'记录出现频率和能否自行恢复正常游动',
}),resolved,{task:'observation',subjectQuote:resolved,target:resolved,searchTerms:[]},
 {symptomTriage:true,confirmedUserObservations:['鱼翻肚皮']});
assert.equal(resolvedDraft.accepted,true,JSON.stringify(resolvedDraft));
assert.match(resolvedDraft.answer??'',/根据你确认的「我观察到鱼仅在特定时刻侧躺后迅速恢复」/u);
assert.doesNotMatch(resolvedDraft.answer??'',/可能性（仅观察区分，非确诊）/u,
 'Already-confirmed user choice must not be offered as unchosen branch again');
assert.match(resolvedDraft.answer??'',/下一步/u);
const recoveredQuestion='补充：我观察到鱼能迅速恢复直立且活动正常。接下来最需要关注什么？';
const recoveredAnswer=renderAquaSymptomFailureFallback(recoveredQuestion);
assert.match(recoveredAnswer,/能自己游正|恢复直立|恢复正常游动/u,
 'a USER-confirmed recovery must remain visible');
assert.match(recoveredAnswer,/再次出现|反复/u);
assert.match(recoveredAnswer,/呼吸/u);
assert.doesNotMatch(recoveredAnswer,/需要进一步区分的可见异常|已经确诊|已经完全恢复|无需关注|不用再观察/u,
 'acknowledged recovery must not be declared cured or reduced to a disclaimer');
console.log('AQUA_G3_POSTURE_SYMPTOM_FIRST_ANSWER_PROVENANCE_RED_GREEN_PASS');
