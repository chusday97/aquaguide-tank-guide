import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {buildAquaPublisherCaptureCorpus} from './aqua-rag-m0-publisher-html-capture';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 auditAquaDocumentDecisions} from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const verified=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const water=verified.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const signs=verified.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(water&&signs,'must use real checked publisher originals');
assert.equal(corpus.documents.filter(x=>x.id.startsWith('publisher-capture:')).length,16,
 '13 earlier verified publisher excerpts plus 3 independently captured differentiator originals');
const raw=readFileSync(new URL('../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_BOUNDED_CAPTURE_20261115.json',import.meta.url),'utf8');
const tampered=JSON.parse(raw);
tampered.entries[0].excerpt+=' This is fake.';
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(tampered)).documents.length,0,
 'one fake byte must invalidate the publisher excerpt snapshot');
tampered.entries[0].excerpt=tampered.entries[0].excerpt.slice(0,-14);
tampered.entries[0].rawHtmlSha256='0'.repeat(64);
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(tampered)).documents.length,5,
 'page SHA attestation is historical evidence, not re-verification at runtime');

const probableFailure=verified.find(p=>p.documentId==='publisher-capture:tetra-pump');
assert.ok(probableFailure,'probabilistic manufacturer cause must be dynamically indexed');
const conditionalSymptom='气泵声音变大，可能与橡胶隔膜出问题有关。';
const manufacturerReview={
 id:'conditional',passageId:probableFailure.id,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:probableFailure.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,
 reason:'independent short-quote review of a conditional probability, not a diagnosis',
};
const probabilistic=auditAquaDocumentDecisions([
 {id:'conditional',passageId:probableFailure.id,
  kind:'cause',text:conditionalSymptom}
],[manufacturerReview],[probableFailure],true,{
 question:'鱼缸气泵声音大了，是哪些可能原因？',historyUser:[]
});
assert.equal(probabilistic.accepted.length,1,
 'generic may-have-a-bad condition must survive reviewer-approved causal proof');
const unrelated=auditAquaDocumentDecisions([
 {id:'conditional',passageId:probableFailure.id,kind:'cause',text:conditionalSymptom}
],[{...manufacturerReview,questionRelevance:false}],[probableFailure],true,{
 question:'水草烂叶是什么原因？',historyUser:[]
});
assert.equal(unrelated.accepted.length,0,
 'publisher cause must NOT gain unrelated-topic authority');
const wrongSource=auditAquaDocumentDecisions([
 {id:'conditional',passageId:signs.id,kind:'cause',text:conditionalSymptom}
],[{...manufacturerReview,passageId:signs.id,
  originalSpan:signs.text}],[signs],true,{
 question:'鱼缸气泵声音大了，是哪些可能原因？',historyUser:[]
});
assert.equal(wrongSource.accepted.length,0,
 'observation-only publisher text must NOT promote causal advice');
const q='我鱼缸里有一条鱼反复侧翻，过一会儿能自己游正，为什么会这样？';
const causalText='鱼缸水质不稳定时，鱼可能受到应激，并干扰鱼鳔正常工作。';
const signText='鱼可能出现上浮、下沉、侧翻或头朝下等不同姿态。';
const direct=auditAquaDocumentDecisions([{id:'cause',passageId:water.id,kind:'cause',text:causalText}],[
 {id:'cause',passageId:water.id,status:'supported',verifiedRelation:'cause',
  originalSpan:water.text,supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'Publisher directly describes instability -> stress -> bladder interference'}
],[water],true,{question:q,historyUser:[]});
assert.equal(direct.accepted.length,1,
 'English disrupts/interfere and Chinese 干扰 must support a GENERAL conditional cause');

let ranked=0,generated=0;
const out=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async args=>{
  ranked++;return ranked===1?[signs.id]:[water.id];
 },
 write:async args=>{
  generated++;
  if(generated===1)return {claims:[{id:'sign',passageId:signs.id,
   kind:'observation',text:signText}],nextCheck:'观察鱼侧翻后是否仍能恢复正常游动'};
  assert.ok(args.previouslyApproved.some(c=>c.id==='sign'));
  return{claims:[{id:'cause',passageId:water.id,kind:'cause',text:causalText}],
   nextCheck:'观察同缸其他鱼是否也出现侧翻'};
 },
 review:async ({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:c.kind==='cause'?'cause':'observation',
  originalSpan:c.passageId===water.id?water.text:signs.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'verified English original supports only the exact general claim'
 }))
});
const result=projectAquaG3DocumentResponse(out);
assert.equal(ranked,2,'missing cause must trigger a second REAL retrieval of unseen sources');
assert.equal(generated,2);
assert.equal(out.retrievalAttempts,2);
assert.equal(out.completeForQuestion,true);
assert.equal(out.status,'complete');
assert.ok(result?.text.includes('水质不稳定')&&result.text.includes('上浮'));
assert.ok(result?.sources.some(s=>s.url.includes('petmd.com'))
 &&result.sources.some(s=>s.url.includes('vetofish.com')));
console.log('AQUA_G3_PUBLISHER_LIVE_CORPUS_RERANK_CAUSE_SIGN_COMPLETE',JSON.stringify({
 ranked,generated,sourceUrls:result?.sources.map(s=>s.url),text:result?.text
}));
let attempts=0;
const observationOnly=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>{attempts++;return attempts===1?[signs.id]:[]},
 write:async()=>({claims:[{id:'sign',passageId:signs.id,kind:'observation',
  text:signText}],nextCheck:'观察鱼是否还能翻正'}),
 review:async ({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:'observation',originalSpan:signs.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'publisher shows visible signs but no cause'
 }))
});
assert.equal(attempts,2);
assert.equal(observationOnly.completeForQuestion,false,
 'read-only observation is NOT a complete answer to WHY');
assert.equal(observationOnly.status,'partial');
console.log('AQUA_G3_OBSERVATION_ONLY_PARTIAL_NOT_FALSE_COMPLETE_PASS');

const weakExcerpt=verified.find(p=>p.documentId==='audited-excerpt:f1603966dc7f0e821a');
assert.ok(weakExcerpt,'known source with omitted subject is present');
const misleading=auditAquaDocumentDecisions([{
 id:'misleading',passageId:weakExcerpt.id,kind:'observation',
 text:'侧翻不意味着某一种特定疾病。'
}], [{
 id:'misleading',passageId:weakExcerpt.id,status:'supported',
 verifiedRelation:'observation',originalSpan:'Not indicative of one specific disease.',
 questionRelevance:true,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 reason:'Reviewer wrongly inferred an omitted symptom subject from user question'
}],[weakExcerpt],true,{question:q,historyUser:[]});
assert.ok(misleading.rejected.some(x=>x.reason==='publisher_excerpt_missing_explicit_subject'),
 'a source fragment without its own subject must never borrow the USER symptom as scientific evidence');

const frequencyQuestion='我鱼缸里有一条小鱼经常侧翻，过一会儿又能游正，怎么回事？';
const checkedReadOnly=await runAquaDocumentFirstShadow({
 question:frequencyQuestion,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,rank:async()=>[water.id,signs.id],
 write:async()=>({claims:[
  {id:'cause',passageId:water.id,kind:'cause',text:causalText},
  {id:'sign',passageId:signs.id,kind:'observation',text:signText}
 ],nextCheck:'观察电源插头是否发烫'}),
 review:async ({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:c.kind,questionRelevance:true,
  originalSpan:c.passageId===water.id?water.text:signs.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'exact independent source'
 }))
});
assert.equal(checkedReadOnly.completeForQuestion,true);
assert.equal(checkedReadOnly.readOnlyCheck,null,
 'unrelated/unsafe suggested steps must NOT be replaced by observe-the-same-symptom filler');
console.log('AQUA_G3_UNRELATED_STEP_REJECTED_WITHOUT_OBSERVATION_FILLER_PASS');

let reusedRank=0,reusedWrite=0;
const reuse=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>{reusedRank++;return [water.id,signs.id]},
 write:async args=>{
  reusedWrite++;
  if(reusedWrite===1)return{claims:[{id:'cause',passageId:water.id,
    kind:'cause',text:causalText}],nextCheck:'观察电源插座温度'};
  assert.ok(args.previouslyApproved.some(c=>c.kind==='cause'),
   'previous independently approved reason must be retained');
  assert.ok(args.passages.some(p=>p.id===signs.id),
   'previously retrieved but unused signs source must still be provided');
  return{claims:[{id:'new-sign',passageId:signs.id,
   kind:'observation',text:signText}],nextCheck:'观察鱼侧翻是否反复出现'};
 },
 review:async ({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:c.kind,questionRelevance:true,
  originalSpan:c.passageId===water.id?water.text:signs.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'independent quote and relevance approved'
 }))
});
assert.equal(reusedRank,1,
 'do not spend a second retrieval when a relevant verified signs passage is already in the first batch');
assert.equal(reusedWrite,2);
assert.equal(reuse.retrievalAttempts,1);
assert.equal(reuse.completeForQuestion,true);
assert.equal(reuse.readOnlyCheck?.includes('反复')||reuse.readOnlyCheck?.includes('侧翻'),true);
console.log('AQUA_G3_REUSE_UNCLAIMED_REAL_SOURCE_WITHOUT_NEW_RANK_PASS');
let sawCutoffInRank=false;
await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async ({candidates})=>{
  sawCutoffInRank=candidates.some(p=>p.id===weakExcerpt.id);
  return[];
 },
 write:async()=>{throw Error('no verified passage selected => no writer call')},
 review:async()=>{throw Error('no verified passage selected => no reviewer call')},
});
assert.equal(sawCutoffInRank,false,
 'incomplete original with missing subject must never appear in ranker candidates');

const nearDuplicate=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>[water.id,signs.id],
 write:async()=>({claims:[
  {id:'cause1',passageId:water.id,kind:'cause',text:causalText},
  {id:'cause2',passageId:water.id,kind:'cause',
   text:'水质不稳定可能让鱼应激，从而影响鱼鳔正常工作。'},
  {id:'sign1',passageId:signs.id,kind:'observation',text:signText}
 ],nextCheck:'观察鱼有没有反复侧翻'}),
 review:async ({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:c.kind,questionRelevance:true,
  originalSpan:c.passageId===water.id?water.text:signs.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'two paraphrases from same bounded causal original'
 }))
});
assert.equal(nearDuplicate.claims.filter(c=>c.kind==='cause').length,1,
 'one identical causal original must not fill two displayed cause slots');
assert.equal(nearDuplicate.completeForQuestion,true);
console.log('AQUA_G3_NO_UNSUBJECTED_RANK_AND_CAUSE_PARAPHRASE_DEDUPE_PASS');



