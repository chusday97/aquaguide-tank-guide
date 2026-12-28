import assert from 'node:assert/strict';
import {
 parseAquaV2StructuredAnswer,
 renderAquaV2StructuredAnswer,
} from '../apps/api/src/aquarium-qa-v2-structured-answer';
import {projectAquaV2EvidenceForModel,runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const good={
 directAnswer:'仅凭两条鱼共同守罐，还不能确认它们已经形成可繁殖的配对。',
 sourceFacts:[],
 possibilities:[
  {explanation:'它们可能尚未形成稳定配对。',condition:'如果共同守罐时仍频繁互相驱赶或各自躲避。',discriminator:'观察是否持续追逐、互相驱赶，还是能和平共处。'},
  {explanation:'也可能尚未达到繁殖成熟阶段。',condition:'如果两条鱼仍在生长，体型差异还比较明显。',discriminator:'记录一段时间内的体型和行为变化，不要只凭体色判断。'},
 ],
 nextSteps:[
  {kind:'observe',text:'从缸外记录两条鱼的互动，不要翻动陶罐。'},
  {kind:'maintain',text:'先维持现有过滤、供氧和水温稳定。'},
 ],
 followUp:'两条鱼是什么时候一起养的？',
};
const question='两条已经一起守罐了，但一直没有见到卵。';
const context='迷你鹦鹉鱼为什么不产卵？ '+question;
const goodRaw=JSON.stringify(good);
const safeEvidence=projectAquaV2EvidenceForModel([{
 id:'S1',knowledgeId:'external-evidence-internal-044',topic:'AQPet filter FAQ',
 text:'The filter must remain on 24 hours a day.',actualSourceIds:['external-source-private-044'],
 reviewStatus:'external_verified',
}]);
assert.deepEqual(safeEvidence,[{
 id:'S1',topic:'AQPet filter FAQ',text:'The filter must remain on 24 hours a day.',reviewStatus:'external_verified',
}],'model evidence projection must expose only the short citation namespace and evidence content');
assert.deepEqual(Object.keys(safeEvidence[0]).sort(),['id','reviewStatus','text','topic']);
assert.doesNotMatch(JSON.stringify(safeEvidence),/external-evidence-internal|external-source-private/);

const citationDraft={
 directAnswer:'不建议夜间关闭过滤器。',
 sourceFacts:[{text:'过滤器应持续保持开启。',sourceIds:['S1']}],
 possibilities:[],nextSteps:[],followUp:null,
};
const validCitation=parseAquaV2StructuredAnswer(JSON.stringify(citationDraft),['S1'],'外挂过滤器最近有噪声，晚上能关吗？');
assert.equal(validCitation.ok,true,'short S1 citation must be accepted');
if(validCitation.ok)assert.ok(renderAquaV2StructuredAnswer(validCitation.answer).includes('[S1]'));const inlineCitation=parseAquaV2StructuredAnswer(JSON.stringify({
 ...citationDraft,directAnswer:'不建议夜间关闭过滤器。[S1]',
}),['S1'],'外挂过滤器最近有噪声，晚上能关吗？');
assert.equal(inlineCitation.ok,false,'inline citations in directAnswer must remain rejected');
if(!inlineCitation.ok)assert.ok(inlineCitation.issues.some(x=>x.field==='directAnswer'&&x.code==='unverified_source'));
const rawCitation=parseAquaV2StructuredAnswer(JSON.stringify({
 ...citationDraft,sourceFacts:[{text:'过滤器应持续保持开启。',sourceIds:['external-source-private-044']}],
}),['S1'],'外挂过滤器最近有噪声，晚上能关吗？');
assert.equal(rawCitation.ok,false,'raw external provenance IDs must not be accepted as citations');
if(!rawCitation.ok)assert.ok(rawCitation.issues.some(x=>x.field==='sourceFacts[0]'&&x.code==='unverified_source'));
console.log('EXTERNAL_CITATION_NAMESPACE_CONTRACT_PASS');

const accepted=parseAquaV2StructuredAnswer(goodRaw,[],context,true);
if(accepted.ok===false)throw new Error('GOOD_CONTRACT_REJECTED '+JSON.stringify(accepted.issues));
const qualifiedUncertainty=parseAquaV2StructuredAnswer(JSON.stringify({...good,directAnswer:'是否能够产卵仍无法确认。'}),[],context,true);assert.equal(qualifiedUncertainty.ok,true,'uncertainty must be accepted when it directly qualifies the claim');const unanswerableObservation=parseAquaV2StructuredAnswer(JSON.stringify({
 directAnswer:'我无法确认昨晚凌晨2点那粒饲料是否被红绿灯鱼吃掉。',
 sourceFacts:[],possibilities:[],nextSteps:[],followUp:null,
}),[],'昨晚凌晨2点，我家红绿灯鱼有没有吃掉沉底的那一粒饲料？');
assert.equal(unanswerableObservation.ok,true,'epistemic inability to observe a private past event must be accepted');
const causalUnable=parseAquaV2StructuredAnswer(JSON.stringify({
 directAnswer:'滤材堵塞无法建立稳定水流。',
 sourceFacts:[],possibilities:[],nextSteps:[],followUp:null,
}),[],'过滤器最近流量变小。');
assert.equal(causalUnable.ok,false,'causal impossibility using 无法 must remain rejected');
if(!causalUnable.ok)assert.ok(causalUnable.issues.some(x=>x.field==='directAnswer'&&x.code==='unqualified_causality'));

const rendered=renderAquaV2StructuredAnswer(accepted.answer);assert.match(rendered,/仅凭两条鱼共同守罐/);
assert.match(rendered,/可能性/);
assert.match(rendered,/区分线索/);
assert.match(rendered,/现在可以先做/);
assert.match(rendered,/两条鱼是什么时候一起养的/);
console.log('STRUCTURED_ANSWER_GOOD_CONTRACT_PASS');

const rejected=(patch:Record<string,unknown>,code:string,base=good)=>{
 const value={...base,...patch};
 const result=parseAquaV2StructuredAnswer(JSON.stringify(value),[],context,true);
 assert.equal(result.ok,false,'bad contract unexpectedly passed '+code);
 if(!result.ok)assert.ok(result.issues.some(x=>x.code===code),'expected '+code+', got '+JSON.stringify(result.issues));
};
rejected({possibilities:[{...good.possibilities[0],explanation:'迷你鹦鹉鱼有吞食未受精卵的习性，可能因此看不到鱼卵。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],explanation:'如果鱼龄不足，可能尚未达到性成熟阶段，此时不会产卵。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],explanation:'若缸内个体同性别，也许不会出现产卵行为，但无法据此确认繁殖状态。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],explanation:'这是最常见的原因。'}]},'unsupported_ranking');
rejected({possibilities:[{...good.possibilities[0],condition:'它们经常待在罐子附近。'}]},'missing_condition');
rejected({possibilities:[{...good.possibilities[0],discriminator:'可能是配对问题。'}]},'missing_discriminator');
rejected({directAnswer:'共同守罐说明它们已经成功配对。'},'unqualified_causality');
rejected({directAnswer:'Aqua现有资料确认它们已经成功配对。'},'unverified_source');
rejected({directAnswer:'把水温提高到28℃可能会促进产卵。'},'unsupported_parameter');
rejected({possibilities:[{...good.possibilities[0],explanation:'它们可能会在一两周内再次产卵。'}]},'unsupported_parameter');
rejected({nextSteps:[{kind:'maintain',text:'把滤棉拆下来冲洗。'}]},'unsafe_action');
rejected({sourceFacts:[{text:'它们已经成功配对。',sourceIds:['S99']}]},'unverified_source');
rejected({possibilities:[{...good.possibilities[0],explanation:'未配对的个体不会触发产卵行为。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],explanation:'缺少隐蔽物使鱼只无法产卵。'}]},'unqualified_causality');
const concessivePossibility=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'即使已经形成稳定护域，也可能尚未观察到产卵。',
 condition:'如果鱼只仍未出现明确的繁殖行为。',
 discriminator:'观察是否出现持续共同护域或产卵迹象。',
}]}),[],context,true);
assert.equal(concessivePossibility.ok,true,'即使 is a concessive condition, not an unqualified causal assertion');
rejected({possibilities:[{...good.possibilities[0],explanation:'生殖系统未发育完全，从而暂不具备产卵条件。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],explanation:'缺少隐蔽物会导致它们推迟产卵。'}]},'unqualified_causality');
rejected({possibilities:[{...good.possibilities[0],discriminator:'提供一个陶罐后观察是否开始清理表面。'}]},'unsafe_action');
const accumulatedIssues=parseAquaV2StructuredAnswer(JSON.stringify({...good,
 followUp:'什么时候买的？现在多大？',
 possibilities:[{...good.possibilities[0],explanation:'未配对的个体不会触发产卵行为。'}],
}),[],context,true);
assert.equal(accumulatedIssues.ok,false);
if(!accumulatedIssues.ok){
 assert.ok(accumulatedIssues.issues.some(x=>x.code==='multiple_questions'),'root-level issue must be reported');
 assert.ok(accumulatedIssues.issues.some(x=>x.code==='unqualified_causality'),'nested issue must not be hidden by root-level issue');
}
const descriptiveState=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'环境干扰可能与鱼只持续躲藏有关。',
 condition:'如果鱼缸内没有提供陶罐等遮蔽物，或周围人流频繁。',
 discriminator:'观察鱼只在人靠近时是否频繁躲藏。',
}]}),[],context,true);
assert.equal(descriptiveState.ok,true,'a condition describing an existing absence must not be mistaken for an instruction');
const unprovidedState=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'环境干扰可能与鱼只持续躲藏有关。',
 condition:'如果鱼缸内未提供陶罐等遮蔽物。',
 discriminator:'观察鱼只是否频繁躲藏。',
}]}),[],context,true);
assert.equal(unprovidedState.ok,true,'a condition using 未提供 must remain descriptive');
const naturalFishBehavior=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'个体之间可能尚未形成稳定的协同护域行为。',
 condition:'如果鱼只仍各自活动。',
 discriminator:'记录是否有协同清理某块平面并轮流驱赶其他鱼的守巢行为。',
}]}),[],context,true);
assert.equal(naturalFishBehavior.ok,true,'describing fish behavior must not be classified as user action advice');
rejected({possibilities:[{...good.possibilities[0],discriminator:'建议提供一个陶罐后观察是否开始清理表面。'}]},'unsafe_action');
rejected({possibilities:[]},'missing');
const knownSchemaTypo=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'如果鱼只尚未成熟，可能与暂未产卵有关。',
 condition:'如果体型仍在明显增长。',
 discinator:'观察体型变化和持续行为。',
}]}),[],context,true);
assert.equal(knownSchemaTypo.ok,true,'one exact, known discriminator-key typo may be normalized without allowing extra keys');
const pastActionDescription=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'环境变化可能与鱼只紧迫有关。',
 condition:'如果近期有过换水或移动造景等变化。',
 discriminator:'观察鱼只是否在变化后持续躲藏或减少活动。',
}]}),[],context,true);
assert.equal(pastActionDescription.ok,true,'describing a past maintenance event must not be treated as advice to perform it');
const spatialFourWeeks=parseAquaV2StructuredAnswer(JSON.stringify({...good,directAnswer:'表层水流向四周时，水面波纹可能更明显。',nextSteps:[{kind:'observe',text:'观察水流是否能将表层水推向四周。'}],followUp:null}),[],context,true);
assert.equal(spatialFourWeeks.ok,true,'四周 in a spatial direction must not be parsed as four weeks');
const temporalFourWeeks=parseAquaV2StructuredAnswer(JSON.stringify({...good,nextSteps:[{kind:'observe',text:'记录油膜是否持续四周。'}]}),[],context,true);
assert.equal(temporalFourWeeks.ok,false,'a four-week duration remains an unsupported time parameter');
const descriptiveMaintenance=parseAquaV2StructuredAnswer(JSON.stringify({
 ...good,nextSteps:[{kind:'observe',text:'记录油膜是否在喂食后加重，或换水频率较低时更明显。'}],
}),[],context,true);
assert.equal(descriptiveMaintenance.ok,true,'descriptive mention of low water-change frequency is not an intervention');
const safeWarning=parseAquaV2StructuredAnswer(JSON.stringify({
 ...good,nextSteps:[{kind:'observe',text:'不要拆开过滤器或触碰鱼体，从缸外观察即可。'}],
}),[],context,true);
assert.equal(safeWarning.ok,true,'negative safety warning should be preserved');
const oneQuestion=parseAquaV2StructuredAnswer(JSON.stringify({...good,followUp:'什么时候买的？现在多大？'}),[],context,true);
assert.equal(oneQuestion.ok,false,'multiple follow-up questions must be rejected');
const contextualFollowUp=parseAquaV2StructuredAnswer(JSON.stringify({...good,followUp:'昨天看到卵之后到今天发现消失前，缸里有没有发生过突然开灯或其他鱼靠近？'}),[],context,true);
assert.equal(contextualFollowUp.ok,true,'a context clause followed by one actual question is not two questions');
const elapsedDayAnswer=parseAquaV2StructuredAnswer(JSON.stringify({...good,directAnswer:'鱼卵一天内消失，可能与亲鱼自行处理鱼卵有关。'}),[],context+' 昨天看到了鱼卵，今天不见了。',true);
assert.equal(elapsedDayAnswer.ok,true,'yesterday-to-today explicitly anchors a one-day interval');
const inventedDayAnswer=parseAquaV2StructuredAnswer(JSON.stringify({...good,directAnswer:'鱼卵一天内消失，可能与亲鱼自行处理鱼卵有关。'}),[],context,true);
assert.equal(inventedDayAnswer.ok,false,'one day must not be invented without a matching user observation');
const ordinaryObjectCount=parseAquaV2StructuredAnswer(JSON.stringify({...good,directAnswer:'仅凭当前描述还不能确定具体原因。',nextSteps:[],followUp:null,possibilities:[{
 explanation:'环境中可能缺少适合躲藏的空间。',
 condition:'如果缸内只有一个可供躲藏的陶罐。',
 discriminator:'观察鱼只是否频繁进出该隐蔽处。',
}]}),[], '迷你鹦鹉鱼为什么不产卵？',true);
assert.equal(ordinaryObjectCount.ok,true,'an indefinite object phrase such as 一个陶罐 is not a precise husbandry parameter');
const oneOfKnownPair=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'如果其中一条鱼性别与另一条相同，可能无法形成繁殖配对。',
 condition:'如果这两条鱼尚未确认雌雄差异。',
 discriminator:'观察其中一条与另一条的体型和腹部轮廓是否有差异。',
}]}),[], '两条鱼已经一起守罐了。',true);
assert.equal(oneOfKnownPair.ok,true,'其中一条/另一条 may refer to a user-confirmed pair');
const inventedFishCount=parseAquaV2StructuredAnswer(JSON.stringify({...good,possibilities:[{
 explanation:'缸内两条鱼可能尚未形成稳定配对。',
 condition:'如果两条鱼长期各自活动。',
 discriminator:'观察它们是否持续互相驱赶。',
}]}),[], '迷你鹦鹉鱼为什么不产卵？',true);
assert.equal(inventedFishCount.ok,false,'an unprovided fish count remains unsupported');
if(!inventedFishCount.ok)assert.ok(inventedFishCount.issues.some(x=>x.code==='unsupported_parameter'));
const twoVariables=parseAquaV2StructuredAnswer(JSON.stringify({...good,followUp:'这些鱼目前体型大约多大，同缸相处多久了？'}),[],context,true);
assert.equal(twoVariables.ok,false,'one question mark must not hide two independent follow-up variables');
console.log('STRUCTURED_ANSWER_NEGATIVE_AND_SAFETY_BOUNDARIES_PASS');

const neon=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(neon);
const hit={unit:neon,score:50,matchedTerms:['红绿灯鱼']};
const sourceAnswer={
 directAnswer:'红绿灯鱼属于温和的群游鱼。',
 sourceFacts:[{text:'现有审核资料将红绿灯鱼描述为温和群游鱼。',sourceIds:['S1']}],
 possibilities:[],nextSteps:[],followUp:null,
};
let completeCalled=false,streamCalled=false;
const sourceEvents=[];
for await(const event of runAquaV2Shadow({question:'红绿灯鱼是什么性情？'},{
 retrieve:()=>[hit],
 assessEvidence:async()=>['S1'],
 enableStructuredAnswerContract:true,
 complete:async messages=>{
  completeCalled=true;
  assert.ok(messages[0].content.includes('严格JSON对象'));
  return JSON.stringify(sourceAnswer);
 },
 stream:async function*(){streamCalled=true;yield 'this must not be used';},
 verifyClaims:async claims=>claims.map(claim=>({
  segmentIndex:claim.segmentIndex,sourceId:claim.sourceId,quote:'温和群游鱼，建议至少 8–10 条成群饲养',supported:true,
 })),
}))sourceEvents.push(event);
const sourceResult=sourceEvents.find(event=>event.type==='result');
assert.equal(completeCalled,true);
assert.equal(streamCalled,false);
assert.ok(sourceResult&&sourceResult.type==='result');
if(sourceResult?.type==='result'){
 assert.equal(sourceResult.mode,'retrieved_context_plus_general');
 assert.deepEqual(sourceResult.citedSourceIds,['S1']);
 assert.match(sourceResult.text,/温和群游鱼，建议至少 8–10 条成群饲养 \[S1\]/u,
  'structured citation must show the exact admitted source excerpt, not the model paraphrase');
 assert.doesNotMatch(sourceResult.text,/减少压力|立刻恢复/u,
  'a valid schooling citation never grants an unrelated tank-specific benefit');
}
console.log('STRUCTURED_ANSWER_SOURCE_CITATION_GATE_PASS');

const social=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0021:socialBehavior');
assert.ok(social);
const socialHit={unit:social,score:50,matchedTerms:['迷你鹦鹉鱼']};
let boundaryPayload:any=null;
let historySeen=false;
const breedingEvents=[];
for await(const event of runAquaV2Shadow({
 question,
 history:[
  {role:'user',content:'迷你鹦鹉鱼为什么不产卵？'},
  {role:'assistant',content:'上一轮回答里关于配对的推测尚未被证实。'},
 ],
},{
 retrieve:()=>[socialHit],
 enableLlmWithSourceBoundBreeding:true,
 enableStructuredAnswerContract:true,
 complete:async messages=>{
  historySeen=messages.some(x=>x.role==='user'&&x.content.includes('迷你鹦鹉鱼为什么不产卵？'))
   &&messages.some(x=>x.role==='assistant'&&x.content.includes('尚未被证实'));
  boundaryPayload=JSON.parse(messages.at(-1)!.content);
  return goodRaw;
 },
}))breedingEvents.push(event);
const breedingResult=breedingEvents.find(event=>event.type==='result');
assert.equal(historySeen,true,'the structured generation must retain prior user/assistant turns');
assert.ok(boundaryPayload?.sourceBoundKnowledgeBoundary?.notEstablished.includes('配对成功'));
assert.ok(breedingResult&&breedingResult.type==='result');
if(breedingResult?.type==='result'){
 assert.equal(breedingResult.mode,'general_unverified');
 assert.deepEqual(breedingResult.citedSourceIds,[]);
 assert.match(breedingResult.text,/可能性/);
 assert.match(breedingResult.text,/资料边界/);
 assert.doesNotMatch(breedingResult.text,/\[S\d+\]|\[B\d+\]/);
}
console.log('STRUCTURED_ANSWER_SHADOW_AND_HISTORY_PASS');
