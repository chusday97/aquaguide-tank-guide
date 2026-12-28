/** A real device UX failure: dust-cloudiness was shown as a sourced answer
 * to weaker OUTLET FLOW. Independent four-axis approval is not enough:
 * observable dimension relevance must remain fail-closed. No fabricated facts. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(p);
const text='底砂或滤材的灰尘会让水变浑浊，通常会在几个小时内沉降。';
const fact:AquaDocumentClaim={id:'one',passageId:p.id,kind:'condition',text};
const question='鱼缸过滤器一直运行，出水口比上周明显变弱，滤盒有不少碎屑。是什么原因？';
const d:AquaDocumentDecision={
 id:'one',passageId:p.id,status:'supported',verifiedRelation:'condition',
 originalSpan:p.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,
 reason:'injected optimistic reviewer for negative metric compatibility test'
};
const check=(q:string)=>auditAquaDocumentDecisions([fact],[d],[p],true,
 {question:q,historyUser:[]});
const wrong=check(question);
assert.deepEqual(wrong.accepted,[]);
assert.ok(wrong.rejected.some(x=>
 x.reason==='source_observable_not_user_reported_outcome'),
 JSON.stringify(wrong));
const right=check('鱼缸水变得浑浊，能看到粉尘，但不知道是否很快沉降。');
assert.equal(right.accepted.length,1,'real source fact about water should survive');
const mixed=check('鱼缸出水口变弱，而且水看起来浑浊。可能是什么原因？');
assert.equal(mixed.accepted.length,1,'USER truly reported BOTH metrics');
console.log('AQUA_G3_OUTCOME_DIMENSION_RELEVANCE_NEGATIVE_AND_TWO_POSITIVE_PASS');
