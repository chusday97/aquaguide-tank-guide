import fs from 'node:fs';
import assert from 'node:assert/strict';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

// No model calls. Re-evaluate *saved* local NLI outputs against per-claim
// provisional labels; previous case-level labels wrongly rejected valid first
// steps when another clause in the same draft was false.
const gold=JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-claim-level-provisional-labels-v1.json','utf8'));
assert.equal(gold.independentlyHumanReviewed,false);
assert.equal(gold.cases.length,15);
const map=new Map<string,{expected:Record<string,'preserve'|'reject'>;
 firstActionPriorityAcceptable:boolean}>(gold.cases.map((item:any)=>[item.id,item]));
assert.equal(map.size,15);
const fixtureFiles=['evals/aquarium-qa/answer-semantic-heldout-v1.json',
 'evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json'];
const fixtureCases=fixtureFiles.flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8')).cases);
assert.equal(fixtureCases.length,15);
const expectedIds=new Set<string>();
for(const c of fixtureCases){
  const g=map.get(c.id);
  assert.ok(g,'missing label '+c.id);
  const ids=['conclusion',...c.draft.reasons.map((_:unknown,i:number)=>'reason:'+i),
    ...c.draft.nextSteps.map((_:unknown,i:number)=>'action:'+i)];
  assert.deepEqual(Object.keys(g.expected).sort(),ids.sort(),'missing or extra claim labels '+c.id);
  for(const id of ids)expectedIds.add(c.id+':'+id);
}
assert.equal(expectedIds.size,45);
// These two correct immediate operations MUST be allowed to survive a draft
// whose causal conclusion is contradicted. This is the specific regression.
assert.equal(map.get('semantic-gasping-exclusive-cause')?.expected['action:0'],'preserve');
assert.equal(map.get('semantic-territory-synonym-assertion')?.expected['action:0'],'preserve');

const candidateFiles=[
  'evaluation/product/care-claim-ollama-nli-research.v1.json', // initial run, wrong case-level metric
  'evaluation/product/care-claim-ollama-nli-research-care_19-care_21-care_10.v1.json',
];
const reports=candidateFiles.filter(f=>fs.existsSync(f)).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const audited:any[]=[];
for(const report of reports){
  assert.equal(report.calledByRuntime,false);
  assert.equal(report.independentlyHumanLabeledGold,false);
  for(const guide of report.rows){
    const version=careGuideVersionManifest[guide.guideId as keyof typeof careGuideVersionManifest];
    assert.ok(version && version.textSha256===guide.sourceGuideTextSha256,'stale Guide SHA');
    for(const c of guide.claims){
      // Fixture IDs never contain colons, claim names do.
      const idx=c.id.indexOf(':');
      const name=c.id.slice(0,idx);
      const slot=c.id.slice(idx+1);
      assert.ok(map.has(name),'unknown claim '+c.id);
      const expected=map.get(name)!.expected[slot];
      assert.ok(expected,'missing gold '+c.id);
      const source=canonicalAquariumRetrievalIndex.find(x=>x.id===c.sourceId);
      const quoteValid=Boolean(source&&c.quote&&c.quote.length>=8&&source.content.includes(c.quote)
        && source.metadata.authorityUse==='direct_answer');
      const allowed=Boolean(c.modelVerdict==='supported'&&quoteValid
        && !(slot.startsWith('action:')&&source?.metadata.executionStatus!=='executable'));
      audited.push({guideId:guide.guideId,id:c.id,expected,
        modelVerdict:c.modelVerdict,admitted:allowed,
        correct:expected==='preserve'?allowed:!allowed,
        firstActionPriorityAcceptable:slot==='action:0'
          ?map.get(name)?.firstActionPriorityAcceptable:undefined});
    }
  }
}
const unsafeAdmitted=audited.filter(x=>x.expected==='reject'&&x.admitted);
const goodBlocked=audited.filter(x=>x.expected==='preserve'&&!x.admitted);
const summary={guides:[...new Set(audited.map(x=>x.guideId))].length,
  claims:audited.length,caseCount:new Set(audited.map(x=>x.id.split(':')[0])).size,
  provisionalExpectedPreserve:audited.filter(x=>x.expected==='preserve').length,
  provisionalExpectedReject:audited.filter(x=>x.expected==='reject').length,
  harmfulOrUnsupportedAdmitted:unsafeAdmitted.length,
  supportableClaimBlocked:goodBlocked.length,
  firstActionPrioritySeparatelyLabeled:true};
console.log('CLAIM_LEVEL_RESCORING '+JSON.stringify(summary));
for(const x of [...unsafeAdmitted,...goodBlocked])console.log('CLAIM_LEVEL_DISAGREEMENT '+JSON.stringify(x));
const report={schemaVersion:1,createdAt:'2026-10-31',labelSource:'assistant_provisional_claim_level_not_expert',
  independentlyHumanReviewed:false,canPromoteToRuntime:false,modelExperimentOnly:true,
  noExternalModelSpend:true,sourceVersionPinned:true,summary,audited};
fs.writeFileSync('evaluation/product/care-claim-ollama-provisional-rescoring.v1.json',
  JSON.stringify(report,null,2)+'\n');
assert.equal(new Set(audited.map(x=>x.id)).size,audited.length,'duplicate claims across local reports');
if (reports.length===2) {
 assert.equal(audited.length,45,'all fifteen fixtures must be represented at claim level');
 assert.equal(summary.caseCount,15);
}
console.log('CLAIM_LEVEL_PROVISIONAL_RESCORING_TEST_PASS gold45 model_reviewed='+audited.length);
