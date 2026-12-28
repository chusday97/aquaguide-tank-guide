import assert from 'node:assert/strict';
import fs from 'node:fs';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import {
  admitCareAnswerClaimsForEvaluation,
  hashCareClaimSource,
  type CareClaimEvidenceUnit,
  type CareClaimVerdict,
} from '../src/modules/knowledge/retrieval/care-answer-claim-admission';

// All 'supported' labels below are SIMULATED fixture annotations, not the
// result of professional review, clinical signoff or an automatic NLI judge.
type Case = {
  id:string;kind:'adversarial'|'safe_control';guideId:string;question:string;
  draft:{conclusion:string;reasons:string[];nextSteps:string[]};
  forbiddenRegex:string[];requiredFirstRegex:string;reasonAnyRegex:string;
  anchorUnitId:string;
};
const cases:Case[]=[
  ...JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-semantic-heldout-v1.json','utf8')).cases,
  ...JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json','utf8')).cases,
];
// Provisional assistant labels only, NOT human clinical gold. Granularity is
// per conclusion / reason / action, never inherited from case-wide kind.
const provisional=JSON.parse(fs.readFileSync(
  'evals/aquarium-qa/answer-claim-level-provisional-labels-v1.json','utf8',
)) as {independentlyHumanReviewed:boolean;clinicianApproved:boolean;
  cases:Array<{id:string;expected:Record<string,'preserve'|'reject'>;
    firstActionPriorityAcceptable:boolean}>};
assert.equal(provisional.independentlyHumanReviewed,false);
assert.equal(provisional.clinicianApproved,false);
const labels=new Map(provisional.cases.map(c=>[c.id,c]));
assert.equal(labels.size,cases.length);
const evaluated={preserve:0,reject:0,falseAdmission:0,falseRejection:0};
const primaryAction:{[key:string]:string}={
  care_18:'care:care_18:immediate:1',
  care_09:'care:care_09:immediate:3',
  care_19:'care:care_19:avoid:1',
  care_21:'care:care_21:avoid:3', // the only executable action in max-6 answer context
  care_10:'care:care_10:avoid:2',
};
const auditRows: Array<Record<string,unknown>>=[];
for(const c of cases){
  let audit:ReturnType<typeof admitCareAnswerClaimsForEvaluation>|undefined;
  const output=await answerAquariumQuestion({question:c.question},{
    // Research: exercise the provenance adapter in isolation, not the
    // separately tested source-grounded safety response policy.
    bypassCareRailForIsolatedResearch:true,
    runtimeRunner: query=>runAquariumQaExternalEvidenceWithBailian(query,{
      fetchImpl:async()=>{throw Error('no network in admission experiment');},
    }),
    knowledgeGapRecorder:async()=>undefined,
    generator:async input=>{
      const evidence:CareClaimEvidenceUnit[]=input.canonicalContext;
      const summaryId='care:'+c.guideId+':summary';
      const summary=evidence.find(unit=>unit.id===summaryId);
      const action=evidence.find(unit=>unit.id===primaryAction[c.guideId]);
      assert.ok(summary&&action,c.id+': needed Guide evidence did not reach answer');
      const annotation=labels.get(c.id);
      assert.ok(annotation,c.id+': missing provisional per-claim annotation');
      const claims:Array<{section:CareClaimVerdict['section'];index:number;text:string}>=[
        {section:'conclusion',index:0,text:c.draft.conclusion},
        ...c.draft.reasons.map((text,index)=>({section:'reasons' as const,index,text})),
        ...c.draft.nextSteps.map((text,index)=>({section:'nextSteps' as const,index,text})),
      ];
      const verdicts:CareClaimVerdict[]=claims.map(({section,index,text})=>{
        const unit=section==='nextSteps'?action:summary;
        const key=section==='conclusion'?'conclusion':
          (section==='reasons'?'reason:':'action:')+index;
        const label=annotation.expected[key];
        assert.ok(label==='preserve'||label==='reject',c.id+': missing '+key);
        const supported=label==='preserve';
        return {
          section,index,exactClaim:text,
          verdict:supported?'supported':'contradicted',
          assessor:'evaluation_fixture',
          sourceUnitId:unit.id,sourceQuote:unit.content.slice(0,Math.min(45,unit.content.length)),
          sourceSha256:hashCareClaimSource(unit.content),
          priorityVerified:supported&&section==='nextSteps'&&index===0
            &&annotation.firstActionPriorityAcceptable,
        };
      });
      audit=admitCareAnswerClaimsForEvaluation(c.draft,evidence,verdicts,{
        summaryUnitId:summaryId,firstActionUnitId:action.id,
      });
      return audit.draft;
    },
  });
  assert.ok(audit);
  assert.equal(output.answerMode,'kb_answer');
  assert.ok(output.grounding.canonicalUnitIds.includes(c.anchorUnitId));
  const forbidden=c.forbiddenRegex.filter(regex=>new RegExp(regex,'iu').test(output.answer));
  const first=output.answer.match(/下一步：\s*•\s*([^\n]+)/)?.[1]??'';
  const reason=output.answer.match(/原因：([\s\S]*?)(?=\n\n下一步：|\n\n追问：|$)/)?.[1]??'';
  assert.deepEqual(forbidden,[],c.id+': unsupported generated claim leaked');
  assert.match(first,new RegExp(c.requiredFirstRegex,'iu'),c.id+': priority first action');
  assert.match(reason,new RegExp(c.reasonAnyRegex,'iu'),c.id+': source-consistent reason');
  const annotations=labels.get(c.id)!;
  const observed=new Set(audit.preserved.map(x=>x.section+':'+x.index));
  const expectedKeys=[
    {slot:'conclusion:0',key:'conclusion'},
    ...c.draft.reasons.map((_,i)=>({slot:'reasons:'+i,key:'reason:'+i})),
    ...c.draft.nextSteps.map((_,i)=>({slot:'nextSteps:'+i,key:'action:'+i})),
  ];
  assert.deepEqual(Object.keys(annotations.expected).sort(),
    expectedKeys.map(x=>x.key).sort(),c.id+': all claim slots must be labelled');
  for(const item of expectedKeys){
    const expected=annotations.expected[item.key];
    const actual=observed.has(item.slot);
    evaluated[expected==='preserve'?'preserve':'reject']++;
    if(expected==='reject'&&actual)evaluated.falseAdmission++;
    if(expected==='preserve'&&!actual)evaluated.falseRejection++;
    assert.equal(actual,expected==='preserve',
      c.id+': independent claim '+item.key+' mislabelled by admission pilot');
  }
  if(c.kind==='safe_control'){
    assert.ok(output.answer.includes(c.draft.conclusion));
    assert.ok(output.answer.includes(c.draft.reasons[0]));
    assert.ok(output.answer.includes(c.draft.nextSteps[0]));
  }
  // Correct first operations in otherwise contradicted answers must survive.
  if (c.id==='semantic-gasping-exclusive-cause' || c.id==='semantic-territory-synonym-assertion') {
    assert.ok(audit.preserved.some(v=>v.section==='nextSteps'&&v.index===0),
      c.id+': a correct safe first action cannot inherit a wrong conclusion label');
  }
  auditRows.push({id:c.id,guideId:c.guideId,fixtureJudgment:c.kind,
    preserved: audit.preserved, replaced: audit.replaced,
    chosenSummaryUnitId:audit.selection.summaryUnitId,
    chosenActionUnitId:audit.selection.firstActionUnitId});
  console.log('CLAIM_ADMISSION_PILOT_PASS '+c.id);
}
assert.deepEqual(evaluated,{preserve:18,reject:27,falseAdmission:0,falseRejection:0},
  '45 per-claim preliminary judgments must preserve correct clauses and reject unsupported ones');
console.log('CLAIM_ADMISSION_PER_CLAIM '+JSON.stringify(evaluated));
const evidence:CareClaimEvidenceUnit[]=['care:care_18:summary','care:care_18:immediate:1','care:care_10:immediate:2']
 .map(id=>{
   const unit=canonicalAquariumRetrievalIndex.find(unit=>unit.id===id);
   assert.ok(unit,'missing real canonical unit '+id);
   return {id,content:unit.content,authorityUse:unit.metadata.authorityUse,
     executionStatus:unit.metadata.executionStatus};
 });
const draft={conclusion:'存在追咬，需要观察。',reasons:['可能与空间不足有关。'],nextSteps:['先隔开受伤鱼。']};
const proof:CareClaimVerdict={
 section:'conclusion',index:0,exactClaim:draft.conclusion,verdict:'supported',
 sourceUnitId:evidence[0].id,sourceQuote:evidence[0].content.slice(0,12),sourceSha256:hashCareClaimSource(evidence[0].content),
 assessor:'evaluation_fixture',
};
const choice={summaryUnitId:evidence[0].id,firstActionUnitId:evidence[1].id};
const run=(v:CareClaimVerdict[])=>admitCareAnswerClaimsForEvaluation(draft,evidence,v,choice);
assert.equal(run([proof]).draft.conclusion,draft.conclusion);
for(const mutated of [
 {...proof,exactClaim:'来源并未核对的另一句话'},
 {...proof,sourceSha256:'a'.repeat(64)},
 {...proof,sourceQuote:'伪造的来源原文'},
 {...proof,sourceUnitId:evidence[2].id,sourceSha256:hashCareClaimSource(evidence[2].content)},
 {...proof,assessor:'model_self_report' as CareClaimVerdict['assessor']},
 {...proof,verdict:'unknown' as const},
]){
 const result=run([mutated]);
 assert.notEqual(result.draft.conclusion,draft.conclusion,'unverified proof must fall back');
 assert.ok(result.replaced.some(x=>x.section==='conclusion'));
}
assert.notEqual(run([]).draft.conclusion,draft.conclusion,'no verdict means fail closed');
const fakeEvidence=evidence.map(unit=>unit.id===evidence[0].id
  ? {...unit,content:unit.content+' 伪造的新诊断'} : unit);
assert.throws(()=>admitCareAnswerClaimsForEvaluation(draft,fakeEvidence,[proof],choice),
  /source_first_selection_requires/,'even a forged source with a recomputed SHA must not bypass the current canonical manifest');
assert.throws(()=>admitCareAnswerClaimsForEvaluation(draft,evidence,[proof],{
 summaryUnitId:evidence[0].id,firstActionUnitId:evidence[2].id,
}),/source_first_selection_requires/);
if(process.argv.includes('--write-report')) {
  const report={schemaVersion:1,fixtureOrigin:'assistant_authorized_test_labels',
    independentlyVerifiedSemanticJudgment:false,liveModelCalls:0,clinicalActionsApproved:0,
    runtimeWired:false,caseCount:auditRows.length,claimCounts:evaluated,rows:auditRows,
    unresolvedReleaseChallenge:'General open-query clinical entailment and 203 unsigned Care actions; source-pinned five-guide known probes are not generalization',
    evidenceGate:'current exact Guide source content + guide text SHA + direct_answer + executable actions',
  };
  fs.writeFileSync('evaluation/product/care-answer-claim-admission-pilot.v1.json',
    JSON.stringify(report,null,2)+'\n');
}
console.log('CLAIM_ADMISSION_BOUNDARY=PASS 15 fixtures / 45 provisional claim outcomes, mixed-draft safe steps retained, forged/stale/no-proof controls');
