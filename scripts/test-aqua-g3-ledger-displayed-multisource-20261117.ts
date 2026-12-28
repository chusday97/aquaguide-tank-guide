/** Keep only actually displayed, individually approved and SHA-current
 * source facts across HTTP turns. Historical one-cause route unchanged. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,type AquaDocumentLoopResult}
 from './aqua-rag-m0-document-first-shadow';
import {createAquaG3EvidenceLedger}
 from './aqua-rag-m0-cross-turn-evidence';
const c=buildAquaG3DocumentCorpus();
const entries=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
const p=(id:string)=>{const x=entries.find(y=>y.documentId===id);assert.ok(x);return x;};
const particle=p('publisher-capture:coop-cloudy-particles');
const dust=p('publisher-capture:seachem-dust-settle');
const priorUser='我的鱼缸水看着发白，还有一些漂浮细颗粒。怎样区分？';
const claims=[
 {id:'a',passageId:particle.id,kind:'cause' as const,
  text:'水中出现可见小颗粒时，水浑可能与鱼粪、剩余饲料或底砂粉尘有关。'},
 {id:'b',passageId:dust.id,kind:'condition' as const,
  text:'底砂或滤材粉尘可以导致浑水，并通常在数小时内沉降。'},
];
const result={
 status:'partial' as const,answer:'',
 citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority' as const,
 claims,sourcePassages:[particle,dust],
 rejected:[],readOnlyCheck:null,readOnlyOutcomeContrast:null,
 epistemicBoundary:null,completeForQuestion:false,userQuestion:priorUser,
 specificCauseIds:['a'],relatedGeneralCauseIds:[],
 articlePlan:{leadClaimIds:['a'],distinctionClaimIds:['b']},
 retrievalAttempts:1,generationAttempts:1
} as AquaDocumentLoopResult;
const display=projectAquaG3DocumentResponse(result);
assert.ok(display&&display.text.includes('底砂或滤材粉尘'));
const previous=process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY;
try{
 process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY='1';
 const ledger=createAquaG3EvidenceLedger();
 assert.equal(ledger.put(priorUser,display.text,result),true);
 const facts=ledger.find(priorUser,display.text);
 assert.equal(facts?.length,2,'both displayed facts, never a hidden article');
 assert.ok(facts?.every(x=>c.verifiedSnapshots.some(s=>s.documentId===x.documentId)));
 assert.equal(ledger.find(priorUser,display.text+' fabricated'),null);
 const user='补充：我现在看到漂浮细颗粒逐渐沉降。哪些可能解释更支持？';
 const updates=facts!.map(cause=>({
  cause,status:'unresolved' as const,
  observedQuote:user.slice(3),explanation:'',limit:'',
  approval:'conservative_no_inference' as const
 }));
 const newDisplay='PARTIAL · 多来源独立核验';
 assert.equal(ledger.carryMulti(priorUser,display.text,user,newDisplay,updates),true);
 assert.equal(ledger.find(user,newDisplay)?.length,2);
 console.log('AQUA_G3_LEDGER_ALL_DISPLAYED_SHA_CURRENT_FACTS_TWO_TURNS_PASS');
}finally{
 if(previous===undefined)delete process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY;
 else process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY=previous;
}
