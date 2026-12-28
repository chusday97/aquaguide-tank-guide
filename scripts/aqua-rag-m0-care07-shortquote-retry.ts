/** Retry only the 8 unscored Qwen source entailment candidates in 4-claim chunks.
 * Original failure report is preserved; a retry never grants science authority.
 */
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='evals/aquarium-qa/';
const out=dir+'AQUA_CARE_07_19_24_SHORTQUOTE_MACHINE_TRIAGE_20261111.json';
const input=JSON.parse(readFileSync(out,'utf8'));
const pending=input.results.filter((x:any)=>x.machineOnlyVerdict==='not_evaluated');
assert.ok(pending.length<=14);
if(pending.length)copyFileSync(out,dir+'AQUA_CARE_07_19_24_SHORTQUOTE_TRIAGE_BEFORE_RETRY_20261111.json');
const proof=JSON.parse(readFileSync(dir+'AQUA_CARE_07_19_24_ORIGINAL_PUBLISHER_SHORTQUOTE_PROOF_20261111.json','utf8'));
const refs=proof.results.filter((v:any)=>v.matchedInCurrentPublisherPage&&v.topicId==='care_07');
const byId=new Map(refs.map((v:any)=>[v.id,v]));
let repairs=0,failures=0;
for(let i=0;i<pending.length;i+=4){
 const claims=pending.slice(i,i+4);
 const payload={context:'CARE07 green water, no treatment approval',
  sources:refs.map((x:any)=>({id:x.id,quote:x.literalShortQuote,
   applicability:x.applicability,scopeWarning:x.scopeWarning})),
  claims:claims.map((x:any)=>({id:x.claimId,statement:x.rowStatement}))};
 try{
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
    keep_alive:'1m',options:{temperature:0,num_ctx:7000,num_predict:1400},
    messages:[
     {role:'system',content:[
       'You are doing only source evidence coverage checking (not vet guidance).',
       'Using ONLY the supplied short original website quotes, return',
       'JSON {"results":[{"id":"...","verdict":"direct|partial|insufficient|contradicted","quoteIds":["G7-S1"],"reason":"very concise Chinese"}]}.',
       'If no quote directly establishes the full claim, use partial or insufficient.',
       'A pond quote cannot authorize aquarium UV, algae chemical treatments, blackouts, specific water-change percentages or electrical maintenance.',
       'Answer every claim. Do not invent any quoteId or professional signoff.'
     ].join(' ')},
     {role:'user',content:JSON.stringify(payload)}]}),
   signal:AbortSignal.timeout(125000),
  });
  if(!response.ok)throw Error('OLLAMA_HTTP_'+response.status);
  const raw=await response.json() as{message?:{content?:string}};
  const parsed=JSON.parse(raw.message?.content??'{}') as{
   results:Array<{id:string;verdict:string;quoteIds:string[];reason:string}>};
  if(!Array.isArray(parsed.results))throw Error('MODEL_NO_RESULTS');
  const map=new Map(parsed.results.map(r=>[r.id,r]));
  for(const row of claims){
   const v=map.get(row.claimId);
   if(!v||!['direct','partial','insufficient','contradicted'].includes(v.verdict))
    continue;
   const ids=(Array.isArray(v.quoteIds)?v.quoteIds:[]).filter(id=>byId.has(id));
   const passages=ids.map(id=>byId.get(id)! as any);
   let verdict=v.verdict;
   if(['direct','partial'].includes(verdict)&&!passages.length)verdict='insufficient';
   if(verdict==='direct'&&passages.every(p=>p.role==='scope_caution'))verdict='partial';
   const inPlace=input.results.find((r:any)=>r.claimId===row.claimId);
   if(!inPlace)continue;
   inPlace.machineOnlyVerdict=verdict;
   inPlace.sourceQuoteIds=ids;
   inPlace.pages=passages.map(p=>({id:p.id,url:p.sourceUrl,sha256:p.sourceSha256,
    originalQuote:p.literalShortQuote,scopeWarning:p.scopeWarning}));
   inPlace.machineReason=String(v.reason??'').slice(0,210);
   inPlace.evidenceWarning='RETRY_MACHINE_ONLY_NEVER_SOURCE_APPROVAL';
   repairs++;
  }
  console.log('CARE07_PENDING_TRIAGE_RETRY',i,claims.length,'resolved',repairs);
 }catch(e){
  failures++;console.log('CARE07_TRIAGE_RETRY_NOT_EVALUATED',i,String(e).slice(0,90));
 }
}
const summary={...input.summary};
for(const key of ['direct','partial','insufficient','contradicted','not_evaluated'])
 summary[key]=input.results.filter((r:any)=>r.machineOnlyVerdict===key).length;
summary.reviewedByModel=input.results.length-summary.not_evaluated;
summary.warningCount=input.results.filter((r:any)=>r.evidenceWarning).length;
summary.independentScienceApproved=0;summary.productionApproved=0;
summary.retryResolved=repairs;summary.retryStillFailed=failures;
writeFileSync(out,JSON.stringify({schema:1,stage:'RETRIED_AI_ONLY_EVIDENCE_TRIAGE',
 summary,results:input.results},null,2));
console.log('AQUA_CARE_79_TRIAGE_RETRY_SUMMARY',JSON.stringify(summary));
