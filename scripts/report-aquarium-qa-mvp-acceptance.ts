import fs from 'node:fs';
const src='evaluation/product/aquarium-qa-mvp-user-origin-live-history.v1.jsonl';
const target='evaluation/product/aquarium-qa-mvp-acceptance-audit.v1.json';
type Sample={schemaVersion:number;fixtureId:string;questionOrigin?:string;userQuestion?:string;wallMs:number;
 risk?:string;answerMode?:string;answer?:string;sourceUrls?:string[];
 externalEvidenceCount?:number;canonicalEvidenceCount?:number};
const rows=fs.readFileSync(src,'utf8').trim().split('\n').map(row=>JSON.parse(row) as Sample);
const last=new Map<string,Sample>();
for(const row of rows)if(row.fixtureId)last.set(row.fixtureId,row);
const selected=[...last.values()];
const raw=JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-user-questions-v1.json','utf8')) as {
 cases:Array<{id:string;origin:string;question:string}>};
const problems:Array<{id:string;kind:string;reason:string}>=[];
for(const test of raw.cases) {
 if(!last.has(test.id))problems.push({id:test.id,kind:'not_run',reason:'Not evaluated on real answer service'});
}
const data=selected.map(s=>({
 id:s.fixtureId,origin:s.questionOrigin,risk:s.risk??null,mode:s.answerMode??null,wallMs:s.wallMs,
 externalCitationCount:s.sourceUrls?.filter(Boolean).length??0,
 hasDecision:/^(?:结论：|Conclusion:)/u.test(s.answer??''),
 hasNextStep:/(?:下一步：|Next step:)/u.test(s.answer??''),
 appearsGenericFirstSentence:/^结论：(这说明鱼目前可能有异常|这属于需要尽快排查的异常状态)/u.test(s.answer??''),
 independentlyClinicallyReviewed:false,
 claimSourceEntailmentReviewed:false,
}));
const totals={
 evaluatedUnique:data.length,fixtureCount:raw.cases.length,
 sourceBackedExternal:data.filter(x=>x.externalCitationCount>0).length,
 currentGuideOrKb:data.filter(x=>x.mode==='kb_answer').length,
 preliminaryWithoutExternalCitation:data.filter(x=>x.externalCitationCount===0).length,
 hasDecision:data.filter(x=>x.hasDecision).length,
 hasNextStep:data.filter(x=>x.hasNextStep).length,
 genericOpening:data.filter(x=>x.appearsGenericFirstSentence).length,
 clinicallyReviewed:0,
 modeCounts:Object.fromEntries([...new Set(data.map(x=>x.mode))].map(x=>[x,data.filter(r=>r.mode===x).length])),
};
const report={
 schemaVersion:1,date:'2026-11-01',execution:'local real answerAquariumQuestion service; direct provider when route requires',
 provenance:'2 user screenshots + forum-derived genuine user questions; faithful Chinese rewrites, not new professional labels',
 notes:['Each fixture uses latest completed attempt; repeated attempts remain in the append-only JSONL',
  'Source-quote eligibility on other cases cannot be inferred from this symptom-heavy sample',
  'Automated flags measure output structure and provenance, NOT medical truth or individual causal support',
  'A low-latency safe_guidance route may not call the language model or any external source',
  'Independent professional intervention/source review remains 0; user-facing mobile and 365-entry release gate not passed'],
 totals,problems,samples:data,releaseReady:false,
 explicitReleaseBlockers:['No independent professionally reviewed answer-to-source entailment labels for high-risk cases',
  'No user/mobile real-network acceptance or full backend release gate',
  'Some responses use a generic opening and source-unverified preliminary guidance'],
};
fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n');
console.log('AQUA_MVP_ACCEPTANCE_AUDIT',JSON.stringify({totals,unrun:problems.length,releaseReady:report.releaseReady}));
