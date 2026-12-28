import assert from 'node:assert/strict';
import {createAquaG3EvidenceLedger,assessAquaG3EvidenceUpdate,
 renderAquaG3EvidenceUpdate,isAquaG3ReasonUpdateIntent}
 from './aqua-rag-m0-cross-turn-evidence';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const source=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(source);
const user='过滤器积攒了一些杂质，最近过滤效率明显下降，可能是什么原因？';
const answer='直接回答：如果过滤器内的杂质持续积累，过滤效率就可能下降 [S1]。';
const ledger=createAquaG3EvidenceLedger();
assert.equal(ledger.find(user,answer),null);
const result:any={specificCauseIds:['c1'],claims:[{id:'c1',kind:'cause',
 passageId:source.id,text:'如果过滤器内的杂质持续积累，过滤效率就可能下降。'}],
 sourcePassages:[source]};
assert.equal(ledger.put(user,answer,result),true);
assert.equal(ledger.find(user,answer)?.length,1);
assert.equal(ledger.find(user,'伪造上一轮回答'),null);
assert.equal(ledger.find('伪造上一轮提问',answer),null);
// Only the actually projected scientific atom can be carried forward.
// The same first-run Reviewer may have independently accepted a hidden,
// off-task cause, but the next turn MUST NOT choose that unshown source.
const other=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='publisher-capture:aqueon-new-tank-cloudiness');
// Corpus identifiers may change; this audit requires a real distinct
// publisher snapshot instead of a fake passage ID.
const offTask=other??indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.id!==source.id&&/bacteria|new tank|new aquariums/iu.test(p.text));
assert.ok(offTask);
const hiddenResult:any={specificCauseIds:[],relatedGeneralCauseIds:['h','c1'],
 claims:[{id:'h',kind:'cause',passageId:offTask.id,
  text:'新鱼缸里的细菌尚未建立可能让水浑浊。'},...result.claims],
 sourcePassages:[offTask,source]};
const scopeLedger=createAquaG3EvidenceLedger();
assert.equal(scopeLedger.put(user,answer,hiddenResult),true);
assert.deepEqual(scopeLedger.find(user,answer)?.map(c=>c.documentId),
 [source.documentId], 'hidden NLI-approved unrelated source is NOT the presented answer');
assert.equal(scopeLedger.find(user,answer)?.[0].scope,'related_general');
const conditionalObservation='过滤器像吸尘器一样收集碎屑，如果太久没清理，过滤效果可能变差。';
const observedAnswer='目前能确认的是：'+conditionalObservation.replace(/。$/u,'')+' [S1]。';
const conditionalLedger=createAquaG3EvidenceLedger();
assert.equal(conditionalLedger.put(user,observedAnswer,{
 claims:[{id:'observed-condition',kind:'observation',passageId:source.id,
  text:conditionalObservation}],sourcePassages:[source],
 specificCauseIds:[],relatedGeneralCauseIds:[]
} as any),true);
assert.deepEqual(conditionalLedger.find(user,observedAnswer)?.map(c=>c.documentId),
 [source.documentId], 'independently reviewed conditional source survives Writer observation mislabel');
assert.equal(conditionalLedger.find(user,observedAnswer)?.[0].scope,'related_general');
const symptom=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(symptom);
const pureSymptom='有些鱼可能出现头朝下或持续游动的表现。';
const signLedger=createAquaG3EvidenceLedger();
assert.equal(signLedger.put(user,'一个可能的线索：'+pureSymptom.replace(/。$/u,'')+' [S1]。',{
 claims:[{id:'symptom-only',kind:'observation',passageId:symptom.id,
  text:pureSymptom}],sourcePassages:[symptom],specificCauseIds:[],
 relatedGeneralCauseIds:[]
} as any),false, 'a symptom-only publisher does not create causal authority');


assert.equal(isAquaG3ReasonUpdateIntent('补充观察结果，现在是否更支持刚才的解释？'),true);
assert.equal(isAquaG3ReasonUpdateIntent('补充：新观察是否更支持你说的水质关联？'),true,
 'USER naturally refers to the prior sourced explanation without repeating the word reason');

const cases=[
 {name:'chronology_support',q:'我确认先看到杂质逐渐积累，几天以后出水才慢慢变弱，这更支持积污原因吗？',
  quote:'先看到杂质逐渐积累，几天以后出水才慢慢变弱',
  status:'supports',explanation:'先有可见杂质积累，之后才出现出水减弱，与原文描述的条件因果方向相符。'},
 {name:'first_notice_not_cause',q:'我确认出水已经变弱了几天，后来才第一次看到杂质，这能排除积污原因吗？',
  quote:'出水已经变弱了几天，后来才第一次看到杂质',
  status:'unresolved',explanation:'较晚第一次注意到杂质，并不等于杂质是后来才产生的，因此不足以据此排除既有可能原因。'},
] as const;
let positiveUpdate:Awaited<ReturnType<typeof assessAquaG3EvidenceUpdate>>=null;
for(const test of cases){
 let calls=0;
 const generate=async(messages:{role:string;content:string}[])=>{
  calls++;const phase=messages[0]?.content??'';
  if(phase.includes('AQUA_G3_LEDGER_UPDATE_DRAFT'))return JSON.stringify({
    causeIndex:0,observedQuote:test.quote,originalQuote:source.text.slice(0,36),
    status:test.status,explanation:test.explanation,
    limit:'这一信息只能改变解释的证据力度，无法确定这台过滤器的真正原因。'
  });
  assert.match(phase,/AQUA_G3_LEDGER_UPDATE_REVIEW/u);
  const payload=JSON.parse(messages[1].content);
  assert.equal(payload.draft,undefined,'Reviewer must never see Writer self-labeled status');
  assert.equal(payload.sourceOriginalAnchor,source.text.slice(0,36));
  return JSON.stringify({approved:true,status:test.status,
   sourceCauseQuote:'collect debris',sourceEffectQuote:'no longer work as efficiently',
   userConditionQuote:test.name==='chronology_support'?'杂质逐渐积累':'后来才第一次看到杂质',
   userEffectQuote:test.name==='chronology_support'?'出水才慢慢变弱':'出水已经变弱了几天',
   sourceEntailed:true,userExact:true,comparisonEntailed:true,uncertaintyPreserved:true,
   noNewMechanism:true,noUnsafeAction:true,reason:'approved bounded comparison'});
 };
 const update=await assessAquaG3EvidenceUpdate({currentUser:test.q,
  causes:ledger.find(user,answer)!,generate});
 assert.ok(update);
 assert.equal(update.status,test.status);
 assert.equal(calls,2);
 const text=renderAquaG3EvidenceUpdate(update);
 if(test.name==='chronology_support')positiveUpdate=update;
 assert.match(text,/\[S1\]/u);
 assert.match(text,/\[S1\]/u);
 assert.doesNotMatch(text,/这并不等于确定原因|资料讲的是一种可能的情况/u,
  'the sourced possible cause should not trigger repeated generic disclaimers');
 console.log('AQUA_G3_LEDGER_CASE',test.name,test.status,text.length);
}
assert.ok(positiveUpdate);
const secondAssistant=renderAquaG3EvidenceUpdate(positiveUpdate);
assert.equal(ledger.carry(user,answer,cases[0].q,secondAssistant,positiveUpdate),true);
assert.equal(ledger.find(cases[0].q,secondAssistant)?.length,1);
assert.equal(ledger.observations(cases[0].q,secondAssistant).length,2);
assert.equal(ledger.observations(cases[0].q,secondAssistant)[1].decision,'supports');
assert.equal(ledger.find(cases[0].q,secondAssistant+'伪造'),null);
// Adversarial: independent reviewer claims support without TWO source/user
// condition-effect anchors. An optimistic model label alone has no authority.
let anchorCalls=0;
const falsePositive=await assessAquaG3EvidenceUpdate({
 currentUser:cases[0].q,causes:ledger.find(user,answer)!,
 generate:async(messages)=>{
  anchorCalls++;
  if(messages[0].content.includes('DRAFT'))return JSON.stringify({
   causeIndex:0,observedQuote:cases[0].quote,
   originalQuote:source.text.slice(0,36),status:'supports'});
  return JSON.stringify({approved:true,status:'supports',
   sourceCauseQuote:'collect debris',sourceEffectQuote:'not in original',
   userConditionQuote:'杂质逐渐积累',userEffectQuote:'出水才慢慢变弱',
   sourceEntailed:true,userExact:true,comparisonEntailed:true,
   noNewMechanism:true,noUnsafeAction:true,reason:'overconfident'});
 }});
assert.equal(falsePositive,null);
assert.equal(anchorCalls,2);
let rejectCalls=0;
const denied=await assessAquaG3EvidenceUpdate({currentUser:cases[0].q,
 causes:ledger.find(user,answer)!,
 generate:async(messages)=>{
  rejectCalls++;
  if(messages[0].content.includes('DRAFT'))
   return JSON.stringify({causeIndex:0,observedQuote:cases[0].quote,
    originalQuote:source.text.slice(0,36),status:'supports',
    explanation:'先有杂质后出水弱，与原文一般情况一致，但不能直接确诊。',
    limit:'需要考虑其他因素，不能证明因果。'});
  return JSON.stringify({approved:false,status:'supports',sourceEntailed:true,
   userExact:true,comparisonEntailed:false,uncertaintyPreserved:true,
   noNewMechanism:true,noUnsafeAction:true,reason:'not entailed'});
 }});
assert.equal(denied,null);
assert.equal(rejectCalls,2);
const bogus=await assessAquaG3EvidenceUpdate({currentUser:cases[0].q,
 causes:ledger.find(user,answer)!,generate:async()=>
 JSON.stringify({causeIndex:0,observedQuote:'不是当轮USER的内容',
  originalQuote:'fake',status:'supports',explanation:'一段没有来源的不可靠新原因或主张',
  limit:'无法确定'})});
assert.equal(bogus,null);
console.log('AQUA_G3_CROSS_TURN_EPHEMERAL_LEDGER_AND_INDEPENDENT_REVIEW_PASS');
