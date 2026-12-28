import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {verifyAquaSpecificEffectProof,indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const filter=passages.find(p=>p.documentId===
 'original-atom:public:aquariumcoop:filter-efficiency-debris');
const jbl=passages.find(p=>p.documentId===
 'original-atom:public:jbl:airpump-external-vibration-cause');
assert.ok(filter&&jbl);
const outletQuestion='鱼缸过滤器似乎积了不少碎屑，最近出水效果明显变弱，可能是什么原因？';
const approvedGeneralWriter='鱼缸过滤器像吸尘器一样收集碎屑，如果最终不清空，可能无法以同样效率工作。';
const reviewMisclassifiedDirect={
 id:'c1',passageId:filter.id,status:'supported' as const,
 verifiedRelation:'cause' as const,questionRelevance:true,
 originalSpan:filter.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 reason:'general efficiency claim is valid, but outlet flow is not directly proven',
 taskEffectProof:{relation:'direct' as const,questionFocusQuote:outletQuestion,
 originalEffectQuote:'they no longer work as efficiently'}
};
assert.equal(verifyAquaSpecificEffectProof(
 reviewMisclassifiedDirect,filter,outletQuestion,[],approvedGeneralWriter),
 false,'Reviewer DIRECT self-label plus matching filter/fragment must not turn efficiency into outlet-flow proof');
const efficiencyQ='过滤器里杂质累积，过滤效率明显下降，是什么原因？';
const matchingWriter='过滤器中的杂质累积时，过滤效率可能下降。';
assert.equal(verifyAquaSpecificEffectProof({
 ...reviewMisclassifiedDirect,
 taskEffectProof:{...reviewMisclassifiedDirect.taskEffectProof,
  questionFocusQuote:efficiencyQ}
},filter,efficiencyQ,[],matchingWriter),true,
 'same Publisher original may directly explain efficiency decline');
const jblQ='鱼缸气泵放在柜内时会轻微晃动，偶尔碰到柜壁发出敲击声，有什么可能解释？';
assert.equal(verifyAquaSpecificEffectProof({
 ...reviewMisclassifiedDirect,passageId:jbl.id,originalSpan:jbl.text,
 taskEffectProof:{relation:'direct' as const,questionFocusQuote:jblQ,
 originalEffectQuote:'bang against the cabinet or other objects'}
},jbl,jblQ,[],'气泵产生的振动可能导致其移动并撞击柜壁或其他物体。'),true,
 'same source condition/result paraphrase still valid (碰到 vs 撞击)');
console.log('AQUA_G3_REVIEWER_DIRECT_EFFECT_GENERAL_VS_OUTLET_PROOF_3_CASES_PASS');
