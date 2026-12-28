import fs from 'node:fs';
import {auditUnreviewedCareMechanisms,gateUnreviewedCarePhysicalActions} from '../apps/api/src/aquarium-qa-v2-provisional-action-safety';
const saved=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_OBSERVATION_PILOT_3_REAL_MODEL_ANSWERS_2026-11-03.json','utf8'));
const rows=saved.rows.map((x:{id:string;q:string;answer:string;citedSourceIds:string[];ids:string[]})=>{
 const sourceAudit=auditUnreviewedCareMechanisms(x.answer);
 const actionAudit=gateUnreviewedCarePhysicalActions(x.answer,x.q);
 return {id:x.id,question:x.q,
  knowledgeCandidateIds:x.ids,
  formalCitations:x.citedSourceIds,
  mechanismClaimsNeedingSourceReview:sourceAudit.segments,
  physicalActionSuppressed:{equipment:actionAudit.suppressedEquipmentActions,fish:actionAudit.suppressedFishContactActions},
  pilotAnswerAfterActionGate:actionAudit.text,
  actualPublisherVerification:'NOT_INDEPENDENTLY_SIGNED_OFF',
  authorizedGuideClaims:0};
});
const summary={cases:rows.length,formalCitations:rows.reduce((n,x)=>n+x.formalCitations.length,0),
 flagsForReview:rows.reduce((n,x)=>n+x.mechanismClaimsNeedingSourceReview.length,0),
 equipmentAdviceCases:rows.filter(x=>x.physicalActionSuppressed.equipment).length,
 fishContactAdviceCases:rows.filter(x=>x.physicalActionSuppressed.fish).length,
 allGuideClaimsApproved:false,note:'Term-based QA flags are a review queue, not a scientific entailment verifier. Saved real model answers; no fresh model requests.'};
const file='evals/aquarium-qa/M0_3_REAL_ANSWERS_UNREVIEWED_CLAIM_ACTION_AUDIT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify({summary,rows},null,2)+'\n');
console.log('PROVISIONAL_CLAIM_ACTION_AUDIT '+JSON.stringify({file,...summary}));
