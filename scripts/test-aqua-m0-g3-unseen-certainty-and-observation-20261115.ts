import assert from 'node:assert/strict';
import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
import {runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const plantQuestion='新放进缸里的水草有些叶片变得透明，但还在长新叶，这是否就能确定是氮肥不足？';
const fishQuestion='我注意到鱼到了晚上会停在水草和沉木附近，白天却来回游动，这能证明它们全都在睡觉吗？';
assert.equal(extractQuestionObligations(plantQuestion)[0].kind,'decision',
 'asking whether a conclusion is proven is a decision, not a two-source differential');
assert.equal(extractQuestionObligations('怎么区分融叶与营养不足？')[0].kind,'distinguish',
 'real differential questions still require independent alternative evidence');
const corpus=buildAquaG3DocumentCorpus();
const fishSource=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.text.includes('diurnal, meaning they move about'));
assert.ok(fishSource);
const r=await runAquaDocumentFirstShadow({
 question:fishQuestion,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[fishSource.id],
 write:async()=>({claims:[{id:'day-night',passageId:fishSource.id,
  kind:'observation',text:'多数水族鱼白天活动、晚上休息，不能据此判定每只鱼都在睡觉。'}],
  nextCheck:'观察电源插座是否发热'}),
 review:async args=>args.claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:'observation',
  originalSpan:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'temporal behavior only'
 }))
});
assert.equal(r.readOnlyCheck,null,
 'a source-backed explanation must not fabricate a next step from a user symptom when the proposed step is unsafe');
assert.ok(r.epistemicBoundary?.includes('证明它们全都在睡觉'),
 'answer must address this exact unproved proposition from the user');
assert.ok(!r.epistemicBoundary.includes('具体故障'),
 'unrelated device-diagnosis boilerplate must not replace user question');
console.log('AQUA_G3_GENERIC_CERTAINTY_INTENT_AND_USER_OBSERVATION_PASS');
