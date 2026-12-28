/** Real Publisher filter paragraph + fabricated 'flow loss' effect.
 * Even an overconfident independent four-axis Reviewer cannot upgrade
 * generic filtration efficiency to measured outlet flow or water clarity.
 * The original general relation itself must survive. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.text.includes('Aquarium filters collect debris much like a vacuum'));
assert.ok(p,'original publisher source must be retained');
const question='鱼缸过滤器出水变弱，电机运行，滤盒有很多碎屑。为什么？';
const draft=(id:string,text:string):AquaDocumentClaim=>({
 id,passageId:p.id,kind:'cause',text
});
const review=(c:AquaDocumentClaim):AquaDocumentDecision=>({
 id:c.id,passageId:p.id,status:'supported',verifiedRelation:'cause',
 originalSpan:p.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,
 taskEffectProof:{relation:'direct',questionFocusQuote:question,
  originalEffectQuote:'no longer work as efficiently'},
 reason:'injected four-axis reviewer approval only (negative test)'
});
const hallucinated=draft('flow',
 '过滤器像吸尘器一样收集碎屑，如果太久不清理，水流效率就会变低（出水变弱）。');
const denied=auditAquaDocumentDecisions([hallucinated],[review(hallucinated)],
 [p],true,{question,historyUser:[]});
assert.equal(denied.accepted.length,0);
assert.ok(denied.rejected.some(x=>
 x.reason==='measured_effect_dimension_not_in_original'),JSON.stringify(denied));
const cloudy=draft('cloudy',
 '如果过滤器积累碎屑而不清空，过滤效率会下降，导致鱼缸的水越来越浑浊。');
const deniedCloud=auditAquaDocumentDecisions([cloudy],[review(cloudy)],
 [p],true,{question,historyUser:[]});
assert.equal(deniedCloud.accepted.length,0);
assert.ok(deniedCloud.rejected.some(x=>
 x.reason==='measured_effect_dimension_not_in_original'),JSON.stringify(deniedCloud));
const limited=draft('efficiency',
 '过滤器收集碎屑，如果长期不清空，可能不能像之前一样高效工作。');
const preserved=auditAquaDocumentDecisions([limited],[review(limited)],
 [p],true,{question,historyUser:[]});
assert.equal(preserved.accepted.length,1,'direct source fact must not be lost');
// Newly added Aqueon original supports reduced TANK circulation but does
// not specifically report or measure the outlet nozzle's jet strength.
const recent=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.documentId==='publisher-capture:aqueon-food-clog-reduced-circulation');
assert.ok(recent);
const inTank:AquaDocumentClaim={id:'circulation',passageId:recent.id,kind:'cause',
 text:'残饵可能堵塞过滤器，导致鱼缸水循环减弱。'};
const newReview=(c:AquaDocumentClaim):AquaDocumentDecision=>({
 ...review(c),passageId:recent.id,originalSpan:recent.text,
 taskEffectProof:{relation:'generic_background',questionFocusQuote:question,
  originalEffectQuote:'reducing circulation in the aquarium'}});
const supported=auditAquaDocumentDecisions([inTank],[newReview(inTank)],
 [recent],true,{question,historyUser:[]});
assert.equal(supported.accepted.length,1,'directly sourced circulation effect retained: '+JSON.stringify(supported));
const outputClaim={...inTank,id:'jet',text:'残饵可能堵塞过滤器，导致出水口水流变弱。'};
const outputDenied=auditAquaDocumentDecisions([outputClaim],[newReview(outputClaim)],
 [recent],true,{question,historyUser:[]});
assert.equal(outputDenied.accepted.length,0,
 'tank circulation must NOT authorize a nozzle-outlet-flow claim');
assert.ok(outputDenied.rejected.some(x=>x.reason==='measured_effect_dimension_not_in_original'));
console.log('AQUA_G3_PHYSICAL_EFFECT_MEASUREMENT_PROVENANCE_FAIL_CLOSED_PASS');
