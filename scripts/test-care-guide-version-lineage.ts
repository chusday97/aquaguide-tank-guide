import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog';
import { getHouseholdCareGuide } from '../src/data/householdCareGuideCopy';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence } from '../src/data/careEvidence';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';

const expectedIds = Array.from({length:34},(_,i)=>'care_'+String(i+1).padStart(2,'0'));
assert.deepEqual(latestCareGuides.map(g=>g.id),expectedIds);
assert.deepEqual(careTopicsData.map(g=>g.id),expectedIds);
assert.deepEqual(Object.keys(careGuideVersionManifest),expectedIds);

const check = spawnSync(process.execPath, ['--import','tsx','scripts/build-care-guide-version-manifest.ts','--check'],{
  encoding:'utf8', timeout:20_000,
});
assert.equal(check.status,0,'current guide text and source candidate bindings must equal frozen manifest: '+check.stderr);

const sha = (value:unknown)=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const summaries = canonicalAquariumRetrievalIndex.filter(u=>u.metadata.corpus==='care_guide_summary');
// Independent reviewed professional facts are not versioned Guide actions.
const actions = canonicalAquariumRetrievalIndex.filter(u=>u.metadata.corpus==='care_action' && u.metadata.careGuideTextSha256!==undefined);
assert.equal(summaries.length,34);
assert.equal(actions.length,186,'frozen household projection: 3 steps, split cautions and one observation per Guide');

let observedActionCount=0;
for(const guide of latestCareGuides){
  const topic=careTopicsData.find(t=>t.id===guide.id);
  assert.ok(topic,guide.id);
  const copy=getHouseholdCareGuide(guide.id);
  assert.ok(copy,guide.id);
  assert.equal(topic.title,copy.title);
  assert.equal(topic.titleEn,copy.titleEn);
  assert.equal(topic.summary,copy.summary);
  assert.equal(topic.summaryEn,copy.summaryEn);
  assert.deepEqual(topic.firstSteps,copy.steps.map(s=>s.title+'：'+s.how));
  assert.deepEqual(topic.firstStepsEn,copy.steps.map(s=>s.titleEn+': '+s.howEn));
  assert.deepEqual(topic.avoid,copy.avoid.split(/[；;。.!！]+/).map(s=>s.trim()).filter(Boolean));
  assert.deepEqual(topic.avoidEn,copy.avoidEn.split(/[；;。.!！]+/).map(s=>s.trim()).filter(Boolean));
  assert.deepEqual(topic.observe,[copy.observation]);
  assert.deepEqual(topic.observeEn,[copy.observationEn]);
  assert.equal(topic.nextStep,copy.observation);
  assert.equal(topic.nextStepEn,copy.observationEn);
  assert.equal(topic.sourceTitle,guide.title);
  assert.equal(topic.category,guide.category);
  const version=careGuideVersionManifest[guide.id as keyof typeof careGuideVersionManifest];
  assert.match(version.textSha256,/^[a-f0-9]{64}$/);
  assert.match(version.actionEvidenceSha256,/^[a-f0-9]{64}$/);
  assert.equal(version.stepCount,guide.steps.length);
  assert.equal(version.sourceCatalog,'householdCareGuideCopy');
  assert.equal(version.textSha256,sha({
    id:guide.id,category:guide.category,categoryEn:guide.categoryEn,
    title:copy.title,titleEn:copy.titleEn,cardExcerpt:copy.cardExcerpt,cardExcerptEn:copy.cardExcerptEn,
    summary:copy.summary,summaryEn:copy.summaryEn,avoid:copy.avoid,avoidEn:copy.avoidEn,
    observation:copy.observation,observationEn:copy.observationEn,
    steps:copy.steps.map(s=>({step:s.step,title:s.title,titleEn:s.titleEn,how:s.how,howEn:s.howEn,why:s.why,whyEn:s.whyEn})),
  }),'manifest must cover the actual bilingual household text');
  assert.equal(version.reviewStatus,'unverified','content identity is not clinical review');
  assert.equal(version.sourcePublishedAt,null,'unknown publisher date stays unknown');
  assert.equal(version.sourceReviewedAt,null,'unknown guide-level review stays unknown');
  assert.equal(version.predecessorGuideId,null,'old 41 topics cannot be linked by invented IDs');
  const summary = summaries.find(u=>u.id===`care:${guide.id}:summary`);
  assert.ok(summary,guide.id);
  assert.equal(summary.content,copy.summary,'summary must reflect the same household text as the page');
  assert.equal(summary.metadata.careGuideTextSha256,version.textSha256);
  assert.equal(summary.metadata.reviewStatus,'pending');
  const guideActions=getCareActionEvidence(topic);
  assert.equal(guideActions.length,copy.steps.length+topic.avoid.length+1);
  assert.equal(guideActions.filter(a=>a.kind==='next'&&a.text===copy.observation).length,1);
  assert.ok(guideActions.every(a=>a.bindingStatus==='explicit_candidate'||a.reviewStatus==='draft'),'stale/heuristic candidates cannot inherit approval');
  observedActionCount += guideActions.length;
  const expectedRefs=[...new Set(guideActions.flatMap(a=>a.citations.map(c=>c.id)))].sort();
  assert.deepEqual(version.candidateSourceIds,expectedRefs,guide.id+': candidate evidence changed');
  assert.equal(version.actionCount,guideActions.length);
  assert.equal(version.actionEvidenceSha256,sha(guideActions.map(a=>({
    id:a.id,text:a.text,candidateSourceIds:a.citations.map(c=>c.id),
    reviewStatus:a.reviewStatus,executionStatus:a.executionStatus,
  }))),guide.id+': action bindings/status changed');
  for(const action of guideActions){
    const unit=actions.find(u=>u.id==='care:'+action.id);
    assert.ok(unit,action.id+': missing action or legacy mismatch');
    assert.equal(unit.content,action.text);
    assert.equal(unit.metadata.careGuideTextSha256,version.textSha256);
    assert.deepEqual(unit.metadata.evidenceSourceIds,action.citations.map(c=>c.id));
    assert.equal(unit.metadata.executionStatus,action.executionStatus);
    assert.equal(unit.metadata.reviewStatus,action.reviewStatus==='reviewed'?'reviewed':'pending');
    assert.equal(unit.metadata.authorityUse,
      action.executionStatus==='review_required'?'supporting_only':'direct_answer');
  }
}
assert.equal(observedActionCount,186);
assert.ok(canonicalAquariumRetrievalIndex.every(u=>!u.id.startsWith('care:qa_gen_')&&!u.id.startsWith('care:guide_')),
  'retired catalog units must never enter current RAG');
assert.ok(canonicalAquariumRetrievalIndex.filter(u=>!['care_guide_summary','care_action'].includes(u.metadata.corpus))
  .every(u=>u.metadata.careGuideTextSha256===undefined),'do not relabel non-care facts with Care versions');
console.log('CARE_GUIDE_VERSION_LINEAGE=PASS: current 34 household guides, 186 unique Guide actions, exact bilingual text/source bindings, no invented dates or approval');
