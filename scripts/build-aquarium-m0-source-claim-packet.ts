/**
 * Source-linked internal claim-review packet for four existing Care guides.
 * Candidate bibliography is NOT source passage proof. No approval side effects.
 */
import fs from 'node:fs';
import {careTopicsData} from '../src/data/careTopicsData';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {getCareActionEvidence} from '../src/data/careEvidence';
import {careObservationFacets} from '../apps/api/src/aquarium-qa-v2-care-field-relevance';

const ids=['care_04','care_06','care_08','care_19'] as const;
const guides=ids.map(id=>{
 const topic=careTopicsData.find(t=>t.id===id);
 if(!topic)throw new Error('missing Care '+id);
 const version=careGuideVersionManifest[id];
 if(!version?.textSha256)throw new Error('missing current version hash '+id);
 const actionRows=getCareActionEvidence(topic);
 const candidates=[...new Map(actionRows.flatMap(row=>row.citations).map(ref=>[ref.id,ref])).values()]
  .map(ref=>({id:ref.id,publisher:ref.publisher,title:ref.title,url:ref.url,
    passageLocator:null,sourceSupportsClaim:'not_checked' as const}));
 const sentences=topic.summary.split(/[。；]/u).map(s=>s.trim()).filter(s=>s.length>=5);
 const claims=sentences.map((sentence,index)=>({
  id:id+':summary-claim-'+(index+1),
  exactCurrentText:sentence,
  suggestedFacetIds:careObservationFacets.filter(f=>f.occurs(sentence)).map(f=>f.id),
  reviewStatus:'pending' as const,
  supports:[] as string[],
  contradicts:[] as string[],
  verifiedSourcePassageLocator:null,
  reviewer:null,
  reviewerDate:null,
  evidenceClassification:'needs_independent_source_check' as const,
 }));
 return {id,guideTitle:topic.title,guideTextSha256:version.textSha256,
  summary:topic.summary,actionCount:actionRows.length,
  actionReviewPassed:actionRows.filter(row=>row.reviewStatus==='reviewed').length,
  candidateSources:candidates,claims,
  note:'Candidate source bibliographies are not verified claim-level evidence; never approve or cite automatically.'};
});
const file='evals/aquarium-qa/M0_CARE_4_GUIDE_CLAIM_REVIEW_PACKET_2026-11-03.json';
const packet={status:'REVIEW_PENDING_NOT_FOR_PUBLIC_CITATION',
 generatedFromCurrentSource:true,sourceGuideCount:guides.length,
 totalClaims:guides.reduce((a,g)=>a+g.claims.length,0),approvedClaims:0,
 sourceLocatorCount:0,doNotElevateAuthority:true,guides};
fs.writeFileSync(file,JSON.stringify(packet,null,2)+'\n');
console.log('M0_SOURCE_CLAIM_REVIEW_PACKET '+JSON.stringify({file,guides:packet.sourceGuideCount,
 claims:packet.totalClaims,approved:packet.approvedClaims,locators:packet.sourceLocatorCount,
 sources:guides.map(g=>({id:g.id,claims:g.claims.length,sourceCandidates:g.candidateSources.length,approvedActions:g.actionReviewPassed}))}));
