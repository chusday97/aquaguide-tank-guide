/** A narrowly generic grammar regression, NOT a per-topic answer:
 * English "X can cause Y, as does Z" inherits the SAME causal predicate
 * in a verified original publisher sentence. Every assertion still needs
 * independent four-axis support and a literal English original span.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaOriginalPassage,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.text.includes('as does too much light'));
assert.ok(p,'the verified publisher English original must exist');
const claim={id:'c1',passageId:p.id,kind:'cause' as const,
 text:'光照过多可能导致鱼缸藻类增多。'};
const decision=(span='as does too much light.'):AquaDocumentDecision=>({
 id:claim.id,passageId:claim.passageId,status:'supported',
 verifiedRelation:'cause',originalSpan:span,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'independently reviewed original sentence',
 taskEffectProof:{relation:'direct',questionFocusQuote:'藻类增多',
  originalEffectQuote:span}
});
const test=(source:AquaOriginalPassage,
 d:AquaDocumentDecision,admitted:boolean)=>{
 const res=auditAquaDocumentDecisions([claim],[d],[source],true,{
  question:'为什么最近鱼缸藻类增多？',historyUser:[]});
 assert.equal(res.accepted.length,admitted?1:0,
  JSON.stringify({source:source.text,span:d.originalSpan,denied:res.rejected}));
 return res;
};
assert.equal(test(p,decision(),true).accepted[0].kind,'cause');
test(p,decision('too much light.'),true);
const rec=(text:string):AquaOriginalPassage=>({...p,text,
 textSha256:createHash('sha256').update(text).digest('hex')});
test(rec('The equipment does not cause algae, as does too much light.'),
 decision('as does too much light.'),false);
test(rec('The filter runs quietly, as does the air pump.'),
 decision('as does the air pump.'),false);
test(p,{...decision(),status:'insufficient'},false);
test(p,{...decision(),supportAxes:{subject:true,condition:false,
 relation:true,conclusion:true}},false);
test(p,{...decision(),originalSpan:'as does a different unsourced thing.'},false);
test(p,{...decision(),passageId:'fabricated-source#1'},false);
console.log('AQUA_G3_ENGLISH_CAUSAL_ELLIPSIS_GENERIC_POSITIVE_NEGATIVE_PASS');
