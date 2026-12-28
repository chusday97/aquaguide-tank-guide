/**
 * Post-edit source proof ledger. A revised guide/action hash invalidates any
 * prior AI claim-to-excerpt score. No stale evidence may be promoted to RAG.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const dir='evals/aquarium-qa/';
const before=JSON.parse(readFileSync(dir+'AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json','utf8'));
const prior=JSON.parse(readFileSync(dir+'AQUA_CARE_07_19_24_SECOND_PASS_SHORTQUOTE_EVIDENCE_20261111.json','utf8'));
const old=new Map(before.rows.map((r:any)=>[r.actionId,r]));
const current=buildCareClaimReviewQueue();
const changes=current.filter(r=>{
 const v=old.get(r.actionId) as any;
 assert.ok(v,'action identity changed '+r.actionId);
 return v.actionTextSha256!==r.actionTextSha256;
}).map(r=>({
 actionId:r.actionId,guideId:r.topicId,
 oldTextSha256:(old.get(r.actionId) as any).actionTextSha256,
 newTextSha256:r.actionTextSha256,
 originalActionText:(old.get(r.actionId) as any).actionText,
 currentActionText:r.actionText,
 stage:'REVISED_NEEDS_REVIEW',
 scientificAuthorityGranted:false,licenseGranted:false,
}));
const changedIds=new Set(changes.map(v=>v.actionId));
const stale=prior.rows.filter((r:any)=>{
 const base=r.claimId.split(':').slice(0,3).join(':');
 return changedIds.has(base);
}).map((r:any)=>({claimId:r.claimId,
 previousScore:r.editorialEvidenceVerdict,
 reason:'CURRENT_SOURCE_ACTION_TEXT_SHA_CHANGED_REAUDIT_REQUIRED',
 allowedAsReviewedEvidence:false}));
const affectedTopics=[...new Set(changes.map(r=>r.guideId))].sort();
const care=canonicalAquariumRetrievalIndex.filter(x=>['care_guide_summary','care_action'].includes(x.metadata.corpus));
const guides=latestCareGuides.filter(g=>['care_07','care_19','care_24'].includes(g.id));
assert.equal(current.length,203);
assert.equal(care.length,237);
assert.ok(care.every(x=>x.metadata.reviewStatus==='pending'));
assert.equal(affectedTopics.length,3);
assert.equal(guides.length,3);
assert.ok(changes.length>=3);
const snapshot=JSON.parse(readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8'));
const master=(snapshot.guides??snapshot.care_guides) as any[];
assert.ok(Array.isArray(master));
for(const guide of guides){
 const m=master.find(x=>x.id===guide.id);
 assert.ok(m);
 assert.equal(m.avoid,guide.avoid,'Chinese recovered source text out of sync');
 assert.equal(m.steps.length,guide.steps.length);
 for(let j=0;j<m.steps.length;j++){
  assert.equal(m.steps[j].title,guide.steps[j].title);
  assert.equal(m.steps[j].how,guide.steps[j].how);
  assert.equal(m.steps[j].why,guide.steps[j].why);
 }
}
const get=(id:string)=>guides.find(g=>g.id===id)!;
const uv=get('care_07'),filter=get('care_19'),white=get('care_24');
assert.match(uv.avoid,/不可裸露照射或直视 UV-C 灯管/u);
assert.match(uv.avoid,/具体型号的防水和安装说明/u);
assert.match(uv.steps[2].how,/有的整机明确标注可浸没/u);
assert.match(uv.steps[2].how,/严禁裸露灯管照射或带电拆装/u);
assert.doesNotMatch(uv.steps[2].how,/(?:所有UV都不能浸没|所有UV均可浸没)/u);
assert.match(filter.avoid,/未经除氯/u);
assert.match(filter.avoid,/纯机械预滤棉/u);
assert.doesNotMatch(filter.avoid,/绝对禁止用自来水/u);
assert.doesNotMatch(filter.steps[2].title,/两下/u);
assert.match(filter.steps[2].how,/不要以固定晃荡次数作为标准/u);
assert.match(white.steps[2].how,/应由专业人员根据临床表现决定/u);
assert.match(white.steps[2].how,/不要自行取组织/u);
assert.match(white.steps[2].how,/不能|不要/u);
const summary={
 totalCareTopics:34,totalCareActions:203,sourceChangedActionCount:changes.length,
 affectedCareTopics:affectedTopics,
 oldSeventyNineClaimScoresStale:stale.length,
 newScopedScientificReviews:0,
 pendingCareUnitCount:care.length,approvedCareUnitCount:0,
};
const path=dir+'AQUA_CARE_THREE_SAFETY_WORDING_POSTCHANGE_REAUDIT_20261111.json';
writeFileSync(path,JSON.stringify({schema:1,summary,changes,
 historicScoresNowInvalid:stale,unitPolicy:'pending_only_no_promotion',
 sourceContextFile:dir+'AQUA_CARE_THREE_RISK_CONTEXT_FULLPAGE_SHA_20261111.json',
 reviewedExpertSigned:false,productionApproved:false},null,2));
console.log('AQUA_CARE_THREE_SAFETY_EDIT_VERSION_INVALIDATION_PASS',JSON.stringify(summary));
