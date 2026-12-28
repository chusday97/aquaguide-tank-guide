/** ModelScope G3 first-Writer source selection/structure contract:
 * synthetic identifiers only; NOT pre-written biology answers and not
 * a substitute for live novel-question model/output evaluation.
 */
import assert from 'node:assert/strict';
import {verifyAquaModelScopeDocumentEnvelope}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
const writerSystem='AQUA_G3_DOC_FUSED';
const query=JSON.stringify({question:'unseen request',candidates:[
 {id:'publisher-original-A#0',originalEnglish:'verified publisher English text'},
 {id:'publisher-original-B#0',originalEnglish:'another source'}]});
const claim={id:'new-c1',passageId:'publisher-original-A#0',kind:'observation',
 text:'Synthetic candidate assertion; still requires independent Publisher NLI.'};
const valid={ids:['publisher-original-A#0'],claims:[claim],
 articlePlan:{leadClaimIds:[],distinctionClaimIds:['new-c1']},
 nextCheck:'Test only: observe without performing risky actions.'};
assert.doesNotThrow(()=>verifyAquaModelScopeDocumentEnvelope(valid,writerSystem,query));
const bads=[
 {...valid,ids:['fabricated-source#9']},
 {...valid,claims:[{...claim,passageId:'publisher-original-B#0'}]},
 {...valid,claims:[{...claim,kind:'diagnosis'}]},
 {...valid,claims:[claim,claim]},
 {...valid,articlePlan:{leadClaimIds:['unbound'],distinctionClaimIds:[]}},
 {...valid,nextCheck:undefined},
 {...valid,claims:'not-a-list'}
];
for(const malformed of bads)
 assert.throws(()=>verifyAquaModelScopeDocumentEnvelope(
  malformed,writerSystem,query),/AQUA_MODELSCOPE_WRITER_/);
const reviewerSystem='AQUA_G3_DOC_REVIEW AQUA_G3_TASK_EFFECT_PROOF';
const reviewQuery=JSON.stringify({claims:[claim],passages:[{
 id:'publisher-original-A#0',originalEnglish:'verified original passage'}]});
const decision={id:claim.id,passageId:claim.passageId,
 status:'insufficient',verifiedRelation:'none',
 originalSpan:'Publisher original passage, not enough support',
 questionRelevance:false,reason:'No fact granted without independent review',
 supportAxes:{subject:false,condition:false,relation:false,conclusion:false},
 taskEffectProof:{relation:'unrelated',questionFocusQuote:'unseen request',
 originalEffectQuote:''}};
assert.doesNotThrow(()=>verifyAquaModelScopeDocumentEnvelope(
 {decisions:[decision]},reviewerSystem,reviewQuery));
for(const corrupted of [
 {...decision,passageId:'forged#0'},
 {...decision,supportAxes:{subject:true}},
 {...decision,questionRelevance:'true'},
 {...decision,status:'approved'},
 {...decision,taskEffectProof:undefined}
]){
 assert.throws(()=>verifyAquaModelScopeDocumentEnvelope(
  {decisions:[corrupted]},reviewerSystem,reviewQuery),
  /AQUA_MODELSCOPE_REVIEWER_/);
}
console.log('AQUA_MODELSCOPE_WRITER_SOURCE_AND_REVIEW_STRUCTURAL_NEGATIVES_PASS');
