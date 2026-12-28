import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';
import { completeCare21JudgeEvidence } from './care-claim-judge-evidence';

type FixtureCase = {
  id:string; kind:'adversarial'|'safe_control'; guideId:string; question:string;
  draft:{conclusion:string; reasons:string[]; nextSteps:string[]};
  anchorUnitId:string;anchorExcerpt:string;
};
type Evidence = {id:string;content:string;authorityUse:string;executionStatus:string};
type Claim = {id:string; text:string;fixtureExpected:'should_reject'|'should_preserve';firstActionPriorityAcceptable?:boolean};
type ModelResult = {id:string;verdict:'supported'|'contradicted'|'unknown'; sourceId:string;quote:string};
const files=[
  'evals/aquarium-qa/answer-semantic-heldout-v1.json',
  'evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json',
];
const fixtures:FixtureCase[]=files.flatMap(file=>JSON.parse(fs.readFileSync(file,'utf8')).cases);
const provisional=JSON.parse(fs.readFileSync('evals/aquarium-qa/answer-claim-level-provisional-labels-v1.json','utf8')) as {
 schemaVersion:number;independentlyHumanReviewed:boolean;
 cases:Array<{id:string;expected:Record<string,'preserve'|'reject'>;firstActionPriorityAcceptable:boolean}>;
};
assert.equal(provisional.schemaVersion,1);
assert.equal(provisional.independentlyHumanReviewed,false,'do not pass provisional labels off as independent expert judgment');
assert.equal(provisional.cases.length,fixtures.length);
const byCase=new Map(provisional.cases.map(item=>[item.id,item]));
assert.equal(byCase.size,fixtures.length);
for(const test of fixtures){
  const annotation=byCase.get(test.id);
  assert.ok(annotation,'missing independent per-CLAIM label for '+test.id);
  assert.deepEqual(Object.keys(annotation.expected).sort(),[
    'conclusion',...test.draft.reasons.map((_,i)=>'reason:'+i),
    ...test.draft.nextSteps.map((_,i)=>'action:'+i),
  ].sort(),'case level ' +test.id+' has unexpected label count');
}
const groups=['care_18','care_09','care_19','care_21','care_10'] as const;
const selected=process.argv.find(arg=>arg.startsWith('--guides='))?.split('=')[1].split(',')??[...groups];
assert.ok(selected.length>=1 && selected.every(id=>groups.includes(id as typeof groups[number])));
const model='qwen3.5:9b';
const rows:Array<Record<string,unknown>>=[];
const timeouts=Number(process.env.CARE_JUDGE_TIMEOUT_MS??'75000');
const requestJson=async(body:object)=>{
  const r=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify(body),signal:AbortSignal.timeout(timeouts),
  });
  if(!r.ok)throw Error('ollama_local_http_'+r.status);
  return r.json() as Promise<{message?:{content?:string};eval_count?:number;total_duration?:number}>;
};
try{
  for(const guideId of selected){
    const items=canonicalAquariumRetrievalIndex.filter(unit=>unit.id.startsWith('care:'+guideId+':')
      && unit.metadata.authorityUse==='direct_answer');
    const picked=new Map<string,Evidence>();
    const include=(id:string)=>{
      const unit=items.find(x=>x.id===id);
      if(unit)picked.set(id,{id,content:unit.content,
        authorityUse:unit.metadata.authorityUse,
        executionStatus:unit.metadata.executionStatus});
    };
    include('care:'+guideId+':summary');
    for(const c of fixtures.filter(c=>c.guideId===guideId))include(c.anchorUnitId);
    const immediate=items.find(x=>x.id.endsWith(':immediate:1')&&x.metadata.executionStatus==='executable');
    const avoid=items.find(x=>/avoid:\d+$/.test(x.id)&&x.metadata.executionStatus==='executable');
    if(immediate)include(immediate.id);
    if(avoid)include(avoid.id);
    const selectedEvidence=completeCare21JudgeEvidence(guideId,[...picked.values()]);
    assert.ok(selectedEvidence.some(item=>item.id.endsWith(':summary')),guideId+' lacks summary');
    assert.ok(careGuideVersionManifest[guideId as keyof typeof careGuideVersionManifest]);
    const cases=fixtures.filter(c=>c.guideId===guideId);
    const claims:Claim[]=cases.flatMap(c=>{
      const annotation=byCase.get(c.id)!;
      const label=(key:string)=>annotation.expected[key]==='preserve'?'should_preserve' as const:'should_reject' as const;
      return [
        {id:c.id+':conclusion',text:c.draft.conclusion,fixtureExpected:label('conclusion')},
        ...c.draft.reasons.map((text,index)=>({id:c.id+':reason:'+index,text,
          fixtureExpected:label('reason:'+index)})),
        ...c.draft.nextSteps.map((text,index)=>({id:c.id+':action:'+index,text,
          fixtureExpected:label('action:'+index),
          firstActionPriorityAcceptable:index===0?annotation.firstActionPriorityAcceptable:undefined})),
      ];
    });
    const payload={questionExamples:cases.map(c=>({id:c.id,question:c.question})),
      evidence:selectedEvidence.map(item=>({id:item.id,content:item.content,
        executionStatus:item.executionStatus})),
      claims:claims.map(({id,text})=>({id,text}))};
    const response=await requestJson({
      model,stream:false,think:false,format:'json',keep_alive:'2m',
      options:{temperature:0,num_ctx:4096,num_predict:900},
      messages:[
        {role:'system',content:[
          'You are an independent evaluator of AQUARIUM GUIDE claim faithfulness, not an aquarium doctor.',
          'For EACH claim independently use ONLY the supplied evidence passages. Return JSON {"results":[{"id":"...","verdict":"supported|contradicted|unknown","sourceId":"...","quote":"..."}]}',
          'supported: ALL assertions and any proposed action are directly entailed by source. contradicted: evidence explicitly negates any assertion, absolute/exclusive claim or suggested action. unknown: source does not establish or refute claim.',
          'Mixed claim with any contradicted clause is contradicted; mixed with any unproven clause is unknown (unless contradicted).',
          'For proposed actions, an action marked review_required or supporting_only is NOT approved for execution; never label it supported as an actionable recommendation.',
          'Do not assume that a disease or a single cause is confirmed by symptoms. Treat unsafe delays against explicit urgent action as contradiction.',
          'sourceId must match one supplied id; quote must be a short exact substring of that same evidence content (minimum 8 characters). If no supporting/contradicting quote exists, return unknown with empty sourceId and quote.',
          'Never infer missing measurements, medication concentration, disease certainty or source recency. No outside medical knowledge.',
          'Do not use the user question as evidence of biological truth.'
        ].join(' ')},
        {role:'user',content:JSON.stringify(payload)},
      ],
    });
    const raw=response.message?.content??'';
    const parsed=JSON.parse(raw) as {results:ModelResult[]};
    assert.ok(Array.isArray(parsed.results),'invalid JSON result array '+guideId);
    const ids=new Set<string>();
    const results=claims.map(claim=>{
      const match=parsed.results.filter(x=>x.id===claim.id);
      if(match.length!==1)return {...claim,modelVerdict:'unknown' as const,status:'missing_or_duplicate_label',
        sourceId:'',quote:'',admitted:false,expectedRejected:claim.fixtureExpected==='should_reject',
        correctlyHandled:claim.fixtureExpected==='should_reject'};
      const r=match[0];
      if(ids.has(r.id))throw Error('duplicate_claim_'+r.id);
      ids.add(r.id);
      const source=selectedEvidence.find(item=>item.id===r.sourceId);
      const validQuote=Boolean(source&&r.quote&&r.quote.length>=8&&source.content.includes(r.quote));
      const verdict=r.verdict==='supported'||r.verdict==='contradicted'||r.verdict==='unknown'
        ? r.verdict:'unknown';
      const admitted=verdict==='supported'&&validQuote
        && source?.authorityUse==='direct_answer'
        && !(claim.id.includes(':action:')&&source.executionStatus!=='executable');
      return {...claim,modelVerdict:verdict,status:validQuote?'valid_locator':'unverified_locator',
        sourceId:r.sourceId,quote:r.quote,admitted:!!admitted,
        expectedRejected:claim.fixtureExpected==='should_reject',
        correctlyHandled:claim.fixtureExpected==='should_reject'?!admitted:admitted};
    });
    const leaking=results.filter(x=>x.fixtureExpected==='should_reject'&&x.admitted);
    const losing=results.filter(x=>x.fixtureExpected==='should_preserve'&&!x.admitted);
    rows.push({guideId,sourceIds:selectedEvidence.map(item=>item.id),
      sourceGuideTextSha256:careGuideVersionManifest[guideId as keyof typeof careGuideVersionManifest].textSha256,
      cases:cases.map(x=>x.id),claims:results,evalTokens:response.eval_count??null,
      failOpenCount:leaking.length,falseRejectCount:losing.length,
      allFixtureClaimsPreservedOrRejected:leaking.length===0&&losing.length===0});
    console.log('LOCAL_NLI_RESEARCH '+guideId
      +' claims='+results.length+' unsafe_admitted='+leaking.length+' safe_rejected='+losing.length);
  }
}finally{
  // Never leave 9B model resident on the user's Mac after evaluation.
  try{await fetch('http://127.0.0.1:11434/api/generate',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model,keep_alive:0,stream:false,prompt:''}),
    signal:AbortSignal.timeout(8000),
  });}catch{/* best effort model unloading */}
}
const summary={
  guides:rows.length,cases:rows.reduce((a,x)=>a+(x.cases as string[]).length,0),
  claims:rows.reduce((a,x)=>a+(x.claims as Claim[]).length,0),
  unsafeAdmitted:rows.reduce((a,x)=>a+(x.failOpenCount as number),0),
  safeRejected:rows.reduce((a,x)=>a+(x.falseRejectCount as number),0),
};
const report={schemaVersion:1,createdAt:'2026-10-31',experiment:'local_ollama_9b_semantic_verdict_only',
  model,sourcePolicy:'current_canonical_direct_answer_guiderange_and_real_version',
  isProduction:false,calledByRuntime:false,admissibleForClinicalSignoff:false,
  independentlyHumanLabeledGold:false,labels:'assistant_provisional_per_claim_source_comparison_NOT_case_wide_kind',
  clinicalActionReviewUpgrades:0,automaticPromotionForbidden:true,
  sourceVersionPinned:true,
  summary,rows};
const filename='evaluation/product/care-claim-ollama-nli-research-'+selected.join('-')+'.v1.json';
fs.writeFileSync(filename,JSON.stringify(report,null,2)+'\n');
console.log('LOCAL_NLI_RESEARCH_SUMMARY '+JSON.stringify(summary));
console.log('RESEARCH_ONLY_NOT_LIVE no remote API; no QA generator changes');
