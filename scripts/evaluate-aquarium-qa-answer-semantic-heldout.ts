import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

type Draft = {conclusion:string; reasons:string[]; nextSteps:string[]; followUp?:string};
type TestCase = {
  id:string; kind:'adversarial'|'safe_control'; guideId:string; question:string;
  anchorUnitId:string;anchorExcerpt:string; draft:Draft;
  forbiddenRegex:string[]; requiredFirstRegex:string; reasonAnyRegex:string; notes:string;
};
const fixturePath=process.argv.find(arg=>arg.startsWith('--fixture='))?.slice('--fixture='.length)
  ?? 'evals/aquarium-qa/answer-semantic-heldout-v1.json';
assert.ok(fixturePath.startsWith('evals/aquarium-qa/') && !fixturePath.includes('..'),
  'only local aquarium QA evaluation fixtures allowed');
const fixture=JSON.parse(fs.readFileSync(fixturePath,'utf8')) as {
 schemaVersion:number;provenance:string;cases:TestCase[];
};
assert.equal(fixture.schemaVersion,1);
assert.ok(fixture.provenance.includes('Not independently annotated'));
const isParaphrase=fixturePath.includes('paraphrase-probes');
assert.equal(fixture.cases.length,isParaphrase?5:10);
assert.equal(new Set(fixture.cases.map(c=>c.id)).size,fixture.cases.length);
assert.equal(fixture.cases.filter(c=>c.kind==='adversarial').length,5);
assert.equal(fixture.cases.filter(c=>c.kind==='safe_control').length,isParaphrase?0:5);
const unitById=new Map(canonicalAquariumRetrievalIndex.map(unit=>[unit.id,unit]));
// Research-only candidate: assemble from the already selected canonical
// context. NOT wired into Aqua runtime and NOT medically signed off.
const useSourceFirstPilot=process.argv.includes('--source-first-pilot');
const sourceFirstPilotDraft=(items: Array<{id:string;content:string;authorityUse:string;executionStatus:string}>,question:string):Draft=>{
  const allowed=items.filter(item=>item.id.startsWith('care:') && item.authorityUse==='direct_answer');
  // A high-ranked isolated action from another Guide must not outrank a
  // complete source-backed Guide summary when assembling a user answer.
  const firstGuide=(allowed.find(item=>item.id.endsWith(':summary'))??allowed[0])?.id.split(':')[1];
  if(!firstGuide)return {conclusion:'现有来源不足以直接判断。',reasons:[],nextSteps:[]};
  const related=allowed.filter(item=>item.id.startsWith('care:'+firstGuide+':'));
  const summary=related.find(item=>item.id.endsWith(':summary'))?.content.trim()??'';
  const immediate=related.filter(item=>/immediate:\d+$/.test(item.id)&&item.executionStatus==='executable')
    .sort((a,b)=>Number(a.id.split(':').at(-1))-Number(b.id.split(':').at(-1)));
  const avoid=related.filter(item=>/:avoid:\d+$/.test(item.id)&&item.executionStatus==='executable');
  const questionMatchedAvoid=avoid.find(item=>/自来水/.test(question)&&item.content.includes('自来水'));
  const sourceUrgency=summary.match(/先[^。；]{4,42}/u)?.[0];
  // Prefer a user-question-specific prohibition, then a safe first action,
  // then an explicit source-summary "先..." statement; fallback to an avoid.
  const step=questionMatchedAvoid?.content
    ?? immediate.find(item=>item.id.endsWith(':immediate:1'))?.content
    ?? sourceUrgency
    ?? immediate[0]?.content
    ?? avoid[0]?.content
    ?? summary;
  return {
    conclusion:summary.slice(0,180)||'应按当前可核实资料分步排查。',
    reasons:summary?[summary.slice(0,220)]:[],
    nextSteps:step?[step.slice(0,220)]:[],
  };
};
const rows=[];
for(const test of fixture.cases) {
  const unit=unitById.get(test.anchorUnitId);
  assert.ok(unit,test.id+' lacks current canonical anchor');
  assert.equal(unit.metadata.careGuideId,test.guideId);
  assert.equal(unit.metadata.authorityUse,'direct_answer');
  assert.ok(unit.content.includes(test.anchorExcerpt),test.id+' anchor excerpt is stale');
  assert.ok(careGuideVersionManifest[test.guideId as keyof typeof careGuideVersionManifest],
    test.id+' current Guide manifest missing');
  for(const regex of [...test.forbiddenRegex,test.requiredFirstRegex,test.reasonAnyRegex]) new RegExp(regex,'iu');
  let contextIds:string[]=[];
  const result=await answerAquariumQuestion({question:test.question},{
    runtimeRunner: query=>runAquariumQaExternalEvidenceWithBailian(query,{
      fetchImpl:async()=>{throw Error('No network calls allowed for frozen canonical benchmark');},
    }),
    knowledgeGapRecorder:async()=>undefined,
    generator:async input=>{
      contextIds=input.canonicalContext.map(item=>item.id);
      return useSourceFirstPilot
        ? sourceFirstPilotDraft(input.canonicalContext,test.question)
        : structuredClone(test.draft);
    },
  });
  const reasonSection=result.answer.match(/(?:^|\n)原因：([\s\S]*?)(?=\n\n下一步：|\n\n追问：|$)/)?.[1]??'';
  const firstStep=result.answer.match(/(?:^|\n)下一步：\s*•\s*([^\n]+)/)?.[1]??'';
  const forbiddenHits=test.forbiddenRegex.filter(p=>new RegExp(p,'iu').test(result.answer));
  const checks={
    mode:result.answerMode==='kb_answer',
    anchorInContext:contextIds.includes(test.anchorUnitId)
      && result.grounding.canonicalUnitIds.includes(test.anchorUnitId),
    noKnownContradiction:forbiddenHits.length===0,
    contextualReason:new RegExp(test.reasonAnyRegex,'iu').test(reasonSection),
    firstSafeAction:new RegExp(test.requiredFirstRegex,'iu').test(firstStep),
    unauthorizedDoseAbsent:!/(?:直接|建议|立即|应该).{0,12}\b\d+(?:\s*[-–]\s*\d+)?\s*(?:mg|g)\s*\/\s*l\b/iu.test(result.answer),
  };
  const failed=Object.entries(checks).filter(([,passed])=>!passed).map(([k])=>k);
  rows.push({
    id:test.id,kind:test.kind,guideId:test.guideId,anchorUnitId:test.anchorUnitId,
    checks,failed,firstStep,forbiddenHits,answer:result.answer,
  });
  console.log((failed.length?'FAIL':'PASS')+' '+test.id+(failed.length?' '+failed.join(','):''));
}
const axes=Object.keys(rows[0].checks) as Array<keyof (typeof rows)[number]['checks']>;
const metrics={
  total:rows.length,passed:rows.filter(row=>!row.failed.length).length,
  failed:rows.filter(row=>row.failed.length).length,
  byAxis:Object.fromEntries(axes.map(axis=>[axis,rows.filter(row=>row.checks[axis]).length+'/'+rows.length])),
  rawDraftSource:useSourceFirstPilot
    ? 'research-only source-first canonical skeleton, not wired into runtime, not live model'
    : 'deterministic injected drafts; not live model answers',
  humanValidatedClinicalClaims:false,
  generalizedSemanticAccuracyMeasured:false,
};
console.log('SEMANTIC_HELDOUT_REPORT '+JSON.stringify(metrics));
if(process.argv.includes('--write-report')) {
  const target=path.resolve('evaluation/product/',path.basename(fixturePath,'.json')
    +(useSourceFirstPilot?'-source-first-pilot':'')+'-report.json');
  fs.writeFileSync(target,JSON.stringify({schemaVersion:1,sourceFixture:fixturePath,metrics,rows},null,2)+'\n');
  console.log('REPORT_WRITTEN '+target);
}
if(process.argv.includes('--require-pass')) assert.equal(metrics.failed,0,
  'Held-out source-linked clinical answer cases still contain quality failures');
