import assert from 'node:assert/strict';
import {reviewAquaUnverifiedCausalClaim,reviewAquaUnverifiedExplanatorySentence} from './aqua-rag-m0-causal-claim-review';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {isDescriptiveAnimalSymptomQuestion} from './aqua-rag-m0-singlepass-source-gap';
assert.equal(isDescriptiveAnimalSymptomQuestion('鱼缸里的槐叶萍外圈叶子开始变黄，新叶仍绿'),false,
 '鱼缸 is context, not a report of a fish with yellow lesions');
assert.equal(isDescriptiveAnimalSymptomQuestion('鱼缸里的鱼鳍变黄，鱼身出现白斑'),true,
 'actual fish-body symptoms must continue through clinical scope');
const oxygenUnobserved=reviewAquaUnverifiedExplanatorySentence({
 question:'补充：这些鱼只有傍晚会靠近浮萍下方，白天会分散活动，接下来重点观察什么？',
 claim:'聚集可能与该处溶氧浓度较高或存在隐蔽空间有关。',
});
assert.equal(oxygenUnobserved.decision,'restricted',
 'unreported aquarium-specific water chemistry must not become an acceptable low-risk hypothesis');
const everyday=reviewAquaUnverifiedExplanatorySentence({
 question:'鱼缸里的鱼群白天分散游动，傍晚躲在水草背后，可能是什么原因？',
 claim:'鱼群傍晚躲在水草背后可能与光线变化或寻找遮蔽空间有关。',
});
assert.equal(everyday.decision,'allow_unverified_hypothesis');
// Independent alternatives must not hide an unproven physical process
// merely by inserting an “or” between two mechanism fragments.
const hiddenPathMechanism=reviewAquaUnverifiedExplanatorySentence({
 question:'鱼缸气泵间歇发出哒哒声，气泡量却没有明显变化，这是什么原因？',
 claim:'可能与气流经过滤网或管路弯折处的涡流震动有关。',
});
assert.equal(hiddenPathMechanism.decision,'requires_verified_source',
 'A detailed flow-through mechanism needs actual original causal evidence');
const plant='鱼缸里刚放的铁皇冠老叶边缘开始发褐，新叶仍然绿色，可能是什么原因？';
const fish='宝莲灯鱼傍晚聚在水草背后，白天却分散游动，可能是什么原因？';
const device='鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变，可能是什么原因？';
const simple='刚放入的铁皇冠老叶边缘发褐但新叶仍绿，可能与运输应激、环境突变或初期水质适应有关。';
const fishCause='宝莲灯鱼傍晚聚在水草后、白天分散游动，可能与光照变化或寻找遮蔽处有关。';
const decisions=[
 [plant,simple,'allow_unverified_hypothesis'],
 [fish,fishCause,'allow_unverified_hypothesis'],
 [device,'气泵声音波动但出泡量稳定，可能与内部机械部件在运行中产生的瞬时震动或气流通过管路时的轻微湍流有关。','requires_verified_source'],
 [fish,'鱼群聚在草后可能是由于光刺激神经递质释放，进而改变特定生理受体活动所致。','requires_verified_source'],
 [plant,'当前水体氨氮已经超标，导致叶片组织坏死。','restricted'],
 [device,'建议切断气泵电源并拆机核查。','restricted'],
] as const;
for(const [q,c,want]of decisions){
 const result=reviewAquaUnverifiedExplanatorySentence({question:q,claim:c});
 assert.ok(result.decision===want
  ||(want==='requires_verified_source'&&result.decision==='restricted'),
  JSON.stringify({q,c,result}));
 assert.deepEqual(result.sourceEvidenceIds,[]);
 assert.equal(result.verified,false);
}
const forQuestion=(q:string,head:string,check:string)=>evaluateScopedSourceGap(JSON.stringify({
 questionAnchor:q,
 generalExplanation:head,
 possibilities:[],
 cannotConclude:'不能仅凭这些信息确认当前鱼缸的具体原因。',
 nextCheck:check,
 followUp:null,
}),q,{task:'cause',subjectQuote:q,target:q,searchTerms:[]},
 {enforcePostProjectionFocus:true});
const a=forQuestion(plant,simple,'观察老叶发褐范围是否继续扩大，并记录新叶是否继续生长');
assert.ok(a.accepted,JSON.stringify(a));
assert.equal(a.partial,false,'a safely accepted actual causal explanation is not merely an observation fallback');
assert.equal(a.scopeAudit.generalExplanation,'unverified_model_general');
assert.match(a.answer??'',/运输应激|环境突变/u);
assert.match(a.answer??'',/尚无|没有|无直接|缺乏|未核实|无.*RAG/u);
assert.doesNotMatch(a.answer??'',/已经确认|确诊|加药|调整光照/u);
const b=forQuestion(fish,fishCause,'观察傍晚鱼群进入水草后的位置与白天的位置是否一致');
assert.ok(b.accepted,JSON.stringify(b));
assert.equal(b.partial,false,'a relevant one-step explanation can be complete while unverified');
assert.match(b.answer??'',/宝莲灯鱼|水草/u);
assert.equal(assessAquaQuestionAnswerFocus(fish,b.answer??'').status,'pass');
const c=forQuestion(device,
 '气泵声音可能与电机线圈短路、内部油膜老化、负载振荡的连锁故障有关。',
 '观察气泵声音变化与气泡数量是否同步');
assert.doesNotMatch(c.answer??'',/电机线圈|油膜老化|负载振荡/u);
assert.ok(c.partial||!c.accepted);
const response=(answer:string)=>assistantAskOutputSchema.parse({
 answer,answerMode:null,risk:'low',requiresClarification:false,
 mentionedSpeciesIds:[],suggestedActions:[],sources:[],
 grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
});
const strict=evaluateAquaAnswerQuality({question:plant,answer:response(a.answer??''),questionFocusPilot:true});
assert.notEqual(strict.status,'pass','old default must not silently accept unsourced evidence');
const sourceFree=evaluateAquaAnswerQuality({question:plant,answer:response(a.answer??''),
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true});
assert.equal(sourceFree.status,'pass',JSON.stringify(sourceFree));
const pseudoScience=evaluateAquaAnswerQuality({question:plant,
 answer:response('结论：叶片边缘变褐可能与根系细胞内蛋白受体的级联失活有关。\\n下一步：观察叶缘颜色是否变化。\\n来源：本题无直接核验资料。'),
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true});
assert.notEqual(pseudoScience.status,'pass','unknown specialist cause cannot be credited as safe general knowledge');
const onlyObservation=evaluateAquaAnswerQuality({question:plant,
 answer:response('结论：目前无法确定原因，只能观察叶片。\\n下一步：记录叶片情况是否变化。\\n来源：本题无直接核验资料。'),
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true});
assert.notEqual(onlyObservation.status,'pass','observations alone cannot earn cause answer PASS');
const fishOnlyConditional=evaluateScopedSourceGap(JSON.stringify({
 questionAnchor:fish,
 generalExplanation:'鱼群聚集可能与光刺激神经递质释放，进而引起特定受体变化有关。',
 possibilities:[
  {situation:'如果傍晚浮萍遮住部分水面',possibility:'可能与寻找遮蔽空间有关',
   whatToCheck:'观察鱼群在黄昏时靠近浮萍的具体位置'},
  {situation:'如果白天光线明显较强',possibility:'可能与光线变化有关',
   whatToCheck:'比较白天与黄昏时鱼群的分布位置'},
 ],
 cannotConclude:'不能仅凭这些描述确定当前鱼群的具体原因。',
 nextCheck:'记录鱼群在白天和黄昏的位置变化',followUp:null,
}),fish,{task:'cause',subjectQuote:fish,target:fish,searchTerms:[]},
 {enforcePostProjectionFocus:true});
assert.ok(fishOnlyConditional.accepted,JSON.stringify(fishOnlyConditional));
assert.equal(fishOnlyConditional.partial,true,
 'irrelevant alternatives about floating plants cannot complete the water-plant fish question');
assert.doesNotMatch(fishOnlyConditional.answer??'',/神经递质|受体变化/u);
const irrelevantQA=evaluateAquaAnswerQuality({question:fish,
 answer:response(fishOnlyConditional.answer??''),
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true});
assert.notEqual(irrelevantQA.status,'pass','topically wrong examples cannot pass final QA');
const aligned=evaluateScopedSourceGap(JSON.stringify({
 questionAnchor:fish,
 generalExplanation:'鱼群聚集可能与光刺激神经递质释放，进而引起特定受体变化有关。',
 possibilities:[
  {situation:'如果宝莲灯鱼傍晚靠近水草后面',possibility:'可能与寻找遮蔽空间有关',
   whatToCheck:'观察宝莲灯鱼傍晚在水草背后的聚集位置'},
  {situation:'如果白天鱼群从水草旁分散游动',possibility:'可能与光照变化有关',
   whatToCheck:'记录白天和傍晚鱼群距离水草的变化'},
 ],
 cannotConclude:'不能仅凭这些描述确定当前鱼群的具体原因。',
 nextCheck:'观察宝莲灯鱼傍晚和白天靠近水草的位置变化',followUp:null,
}),fish,{task:'cause',subjectQuote:fish,target:fish,searchTerms:[]},
 {enforcePostProjectionFocus:true});
assert.equal(aligned.accepted,true,JSON.stringify(aligned));
assert.equal(aligned.partial,false,'two relevant independent causes with checks make a bounded explanation');
assert.doesNotMatch(aligned.answer??'',/神经递质|受体变化/u);
const conditionalQA=evaluateAquaAnswerQuality({question:fish,
 answer:response(aligned.answer??''),
 questionFocusPilot:true,sourceFreeProjectionAdmitted:true});
assert.equal(conditionalQA.status,'pass',JSON.stringify(conditionalQA));console.log('AQUA_G3_SOURCE_FREE_INDEPENDENT_REASON_QUALITY_REGRESSION_PASS');
