/** Genuine SHA-checked publisher excerpts; reviewer decisions injected.
 * Tests alignment of independent condition, visible source result and exact
 * USER observation. This is a safety contract, NOT live semantic approval. */
import assert from 'node:assert/strict';
import { buildAquaG3DocumentCorpus } from './aqua-rag-m0-document-first-runtime';
import { indexAquaOriginalDocuments, verifyAquaSpecificEffectProof,
 type AquaDocumentDecision } from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const bacteria=passages.find(p=>p.documentId==='publisher-capture:aqueon-old');
const dust=passages.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(bacteria&&dust);
const question='旧鱼缸水发乳白色，搅动底砂后几小时粉尘沉降。怎么区分这两种原因？';
const cases=[
 {id:'bacterial',p:bacteria,condition:'in an established aquarium',
  outcome:"Water that's turned a milky white or gray",user:'旧鱼缸水发乳白色',
  claim:'旧鱼缸水发乳白色可能与细菌过度繁殖相关'},
 {id:'substrate-dust',p:dust,condition:'Dust from substrate or filter media can cloud water',
  outcome:'will usually settle out of the water given a few hours',
  user:'几小时粉尘沉降',claim:'底砂的粉尘在几小时后粉尘沉降，可作为不同结果来辨别'}
] as const;
for(const c of cases){
 assert.ok(c.p.text.includes(c.condition)&&c.p.text.includes(c.outcome),
  'Both condition and visible result must be traceable inside SAME publisher SHA');
 assert.ok(!c.condition.toLowerCase().includes(c.outcome.toLowerCase()),
  'A condition paraphrase cannot count as a second independent outcome');
 const decision:AquaDocumentDecision={
  id:c.id,passageId:c.p.id,status:'supported',verifiedRelation:'cause',
  originalSpan:c.p.text,reason:'INJECTED 4-axis reviewer fixture',
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  questionRelevance:true,
  taskEffectProof:{relation:'direct',questionFocusQuote:c.user,originalEffectQuote:c.outcome}
 };
 assert.equal(verifyAquaSpecificEffectProof(decision,c.p,question,[],c.claim),true,
  'A source result and exact USER effect may be admitted only after reviewer/NLI checks');
 assert.equal(verifyAquaSpecificEffectProof({
  ...decision,taskEffectProof:{...decision.taskEffectProof!,questionFocusQuote:'水草叶子变透明'}
 },c.p,question,[],c.claim),false,'A model cannot invent USER observation');
 assert.equal(verifyAquaSpecificEffectProof({
  ...decision,taskEffectProof:{...decision.taskEffectProof!,originalEffectQuote:'unsupported invented flow loss'}
 },c.p,question,[],c.claim),false,'Source cannot claim unrelated outcome');
 assert.equal(verifyAquaSpecificEffectProof({
  ...decision,taskEffectProof:{...decision.taskEffectProof!,relation:'generic_background'}
 },c.p,question,[],c.claim),false,'Related background is not visible effect proof');
 assert.equal(verifyAquaSpecificEffectProof({
  ...decision,taskEffectProof:{...decision.taskEffectProof!,questionFocusQuote:'没有明显变差'}
 },c.p,question+'没有明显变差',[],c.claim),false,
 'Negative USER observation cannot prove a positive source effect');
}
console.log('AQUA_G3_SOURCE_CONDITION_OUTCOME_USER_ANCHOR_TWO_SIDES_PASS',
 JSON.stringify({sides:cases.map(c=>({cause:c.id,source:c.p.documentId,
 condition:c.condition,sourceVisibleOutcome:c.outcome,userObservation:c.user,
 direction:'supports_not_diagnostic'})),liveReviewer:false,individualDiagnosis:false}));
