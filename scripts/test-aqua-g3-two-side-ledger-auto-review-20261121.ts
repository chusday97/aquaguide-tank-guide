/** P0: compare two USER-named possibilities across two turns.
 * Preserve only displayed, independently approved SHA-current source atoms,
 * including a conditional observation. No science/action approval is issued.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,type AquaDocumentLoopResult} from './aqua-rag-m0-document-first-shadow';
import {createAquaG3EvidenceLedger} from './aqua-rag-m0-cross-turn-evidence';
const original=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(original.documents,original.verifiedSnapshots);
const ids=['publisher-capture:aqueon-old','publisher-capture:coop-cloudy-particles','publisher-capture:seachem-dust-settle'];
const sources=ids.map(id=>{const p=passages.find(p=>p.documentId===id);assert.ok(p);return p});
const q='水乳白并有细屑；细屑和细菌性浑浊分别要看哪些依据？';
const claims=[
 {id:'c1',passageId:sources[0].id,kind:'cause' as const,text:'乳白灰白水通常可能由异养细菌过度繁殖导致。'},
 {id:'c2',passageId:sources[1].id,kind:'cause' as const,text:'水里有颗粒时，浑浊可能由残饵、鱼便或底砂粉尘造成。'},
 {id:'c3',passageId:sources[2].id,kind:'observation' as const,text:'底砂或滤材粉尘可导致浑浊，静置数小时通常会沉降。'}
];
const result={status:'partial' as const,answer:'',
 citationPermission:'publisher_excerpt_model_NLI_pilot_not_expert_authority' as const,
 claims,sourcePassages:sources,
 rejected:[],readOnlyCheck:null,readOnlyOutcomeContrast:null,
 epistemicBoundary:null,completeForQuestion:false,userQuestion:q,
 specificCauseIds:[],relatedGeneralCauseIds:['c1','c2'],
 articlePlan:{leadClaimIds:['c1','c2'],distinctionClaimIds:['c3']},
 retrievalAttempts:1,generationAttempts:1
} as AquaDocumentLoopResult;
const rendered=projectAquaG3DocumentResponse(result);
assert.ok(rendered,'at least one visible supported fact');
assert.ok(claims.every(c=>rendered.text.includes(c.text.replace(/[。；;]+$/u,''))));
const originalFlag=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
const oldMulti=process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY;
try{
 delete process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY;
 process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY='1';
 const ledger=createAquaG3EvidenceLedger();
 assert.equal(ledger.put(q,rendered.text,result),true);
 const carried=ledger.find(q,rendered.text);
 assert.deepEqual(carried?.map(c=>c.documentId),ids);
 assert.equal(ledger.find(q,rendered.text+' altered'),null);
 // A source atom that was NOT actually visible never enters the ledger.
 const hidden=result as AquaDocumentLoopResult;
 const ledger2=createAquaG3EvidenceLedger();
 const withoutThird=rendered.text.replace(claims[2].text.replace(/[。；;]+$/u,''),'[unshown]');
 assert.equal(ledger2.put(q,withoutThird,hidden),true);
 assert.equal(ledger2.find(q,withoutThird)?.length,2);
 process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY='0';
 const ordinary=createAquaG3EvidenceLedger();
 assert.equal(ordinary.put(q,rendered.text,result),true);
 assert.equal(ordinary.find(q,rendered.text)?.length,2,
  'without canary previous single-cause selection remains unchanged');
 console.log('AQUA_G3_TWO_SIDED_SOURCE_LEDGER_AUTO_CONDITION_PASS',JSON.stringify({approvedDisplayed:3,shaCurrent:true,hiddenNotCarried:true,singleSourceDefaultUnchanged:true,grantsScientificVerdict:false,grantsPhysicalAction:false}));
}finally{
 if(originalFlag===undefined)delete process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
 else process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY=originalFlag;
 if(oldMulti===undefined)delete process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY;
 else process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY=oldMulti;
}
