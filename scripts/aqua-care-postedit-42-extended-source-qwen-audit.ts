/**
 * Re-evaluate the 42 previously short-excerpt-insufficient claims whose
 * individual actions are unchanged BUT whose parent guide SHA has changed.
 * Compare current original-publisher extended contexts via local Qwen.
 * All results are AI-only evidence triage and unlicensed/unapproved.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
const root='evals/aquarium-qa/';
const prior=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_SECOND_PASS_SHORTQUOTE_EVIDENCE_20261111.json','utf8'));
const oldDraft=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'));
const currentReview=JSON.parse(readFileSync(root+'AQUA_CARE_THREE_SAFETY_WORDING_POSTCHANGE_REAUDIT_20261111.json','utf8'));
const context=JSON.parse(readFileSync(root+'AQUA_CARE_REVISED_6_FULL_CONTEXT_SOURCE_PROBES_20261111.json','utf8'));
const additions=JSON.parse(readFileSync(root+'AQUA_CARE_THREE_RISK_CONTEXT_FULLPAGE_SHA_20261111.json','utf8'));
const staleIds=new Set(currentReview.historicScoresNowInvalid.map((x:any)=>x.claimId));
const claimDetails=new Map(oldDraft.rows.map((x:any)=>[x.id,x]));
const now=new Map(buildCareClaimReviewQueue().map(a=>[a.actionId,a]));
const missing=prior.rows.filter((x:any)=>x.editorialEvidenceVerdict==='insufficient'&&!staleIds.has(x.claimId));
assert.equal(missing.length,42);
const source:any[]=[];
for(const row of context.rows){
 if(!row.rawBodySha256)continue;
 for(let i=0;i<row.shortExcerptProbes.length;i++){
  const v=row.shortExcerptProbes[i];
  if(!v.quoteFound||!v.boundedContextForReview)continue;
  source.push({id:row.id+'/'+(i+1),topic:row.topic,
   url:row.finalUrl,sha256:row.rawBodySha256,
   quote:v.needle,context:v.boundedContextForReview.slice(0,470)});
 }
}
for(const row of additions.rows){
 if(!row.matchedOnLiveOriginal||!row.bodySha256)continue;
 if(source.some(s=>s.quote===row.shortNeedle&&s.sha256===row.bodySha256))continue;
 source.push({id:'PREV-'+row.id,topic:row.topicId,
  url:row.finalUrl,sha256:row.bodySha256,
  quote:row.shortNeedle,context:row.contextForReviewer?.slice(0,470)});
}
const out=root+'AQUA_CARE_POSTEDIT_UNCHANGED_42_EXTENDED_CONTEXT_QWEN_20261111.json';
const output:any[]=[];const failures:any[]=[];
const prompt=[
 'You are auditing the link between Chinese aquarium advice claims and original publisher excerpts.',
 'Answer in Chinese JSON only. You may use ONLY the supplied official-page contextual excerpts, NOT your own training knowledge.',
 'Each excerpt has sourceId, authentic original-publisher page SHA and a bounded before/after context, NOT the full original article.',
 'For each claim give coverage one of partial|insufficient|contradicted; partial means the excerpt supports some but not all words or limits; insufficient means available excerpt does not support; contradicted means explicit conflict in matching scope. Never call absence a contradiction.',
 'sourceIds must only contain real ids from input; avoid citing irrelevant sources. A pond-only source does NOT authorize an aquarium action.',
 'JSON {"results":[{"id":"...", "coverage":"partial|insufficient|contradicted","sourceIds":["..."], "gap":"short Chinese explanation specifying the missing condition or rationale"}]}.',
 'Do not approve drugs, dosing, diagnoses, UV/electrical installation, maintenance, stocking or science signoff. If the source is only generic fish care, do not claim strong support for a precise treatment method.',
].join('\n');
const grouped = missing.reduce((acc: Record<string, any[]>, r: any) => {
  (acc[r.topicId] ||= []).push(r);
  return acc;
}, {});
for(const [topicId,topicRows] of Object.entries(grouped) as [string, any[]][]){
 const refs=source.filter(x=>x.topic===topicId ||x.id.startsWith('RSPCA-FILTER/')||x.id.startsWith('MERCK-ROUTINE/'));
 const byId=new Map(refs.map(x=>[x.id,x]));
 for(let offset=0;offset<topicRows.length;offset+=6){
  const batch=topicRows.slice(offset,offset+6);
  const input=batch.map((x:any)=>{
   const old=claimDetails.get(x.claimId) as any;
   assert.ok(old,'old candidate absent');
   const action=now.get(old.actionId);
   assert.ok(action,'no current action id');
   assert.equal(old.currentActionSha256,action.actionTextSha256,
    'action changed; must not reuse prior atom '+x.claimId);
   assert.ok(action.actionText.includes(old.anchor),'current literal anchor removed '+x.claimId);
   assert.notEqual(old.currentGuideSha256,action.guideSha256,
    'guide SHA unexpectedly unchanged for claimed invalidation '+x.claimId);
   return {id:x.claimId,statement:old.statement,applicability:old.applicability};
  });
  let candidates:any[]=[],error:string|null=null;
  try{
   const response=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
     keep_alive:'2m',options:{temperature:0,num_ctx:10000,num_predict:2000},
     messages:[{role:'system',content:prompt},
      {role:'user',content:JSON.stringify({topicId,
       availableEvidence:refs.map(x=>({id:x.id,text:x.context,scope:x.topic})),
       claims:input})}]}),
    signal:AbortSignal.timeout(125000),
   });
   if(!response.ok)throw Error('HTTP_'+response.status);
   const raw=await response.json() as{message?:{content?:string}};
   const parsed=JSON.parse(raw.message?.content||'{}');
   if(!Array.isArray(parsed.results))throw Error('JSON_RESULTS_MISSING');
   candidates=parsed.results;
  }catch(e){error=String(e).slice(0,140);failures.push({topicId,offset,error})}
  const byClaim=new Map(candidates.map(x=>[x.id,x]));
  for(const claim of input){
   const old=claimDetails.get(claim.id) as any;
   const current=now.get(old.actionId)!;
   const v=byClaim.get(claim.id) as any;
   const valid=v&&['partial','insufficient','contradicted'].includes(v.coverage);
   const sourceIds=(valid&&Array.isArray(v.sourceIds)?v.sourceIds:[])
    .filter((k:string)=>byId.has(k));
   const supporting=sourceIds.map((id:string)=>byId.get(id)!);
   let score=valid?v.coverage:'not_evaluated';
   if(score==='partial'&&!supporting.length)score='insufficient';
   output.push({id:claim.id,topicId,originalText:claim.statement,actionId:old.actionId,
    currentGuideSha256:current.guideSha256,currentActionSha256:current.actionTextSha256,
    originalGuideSha256:old.currentGuideSha256,priorExcerptVerdict:'insufficient',
    currentExtendedExcerptMachineVerdict:score,
    sourceEvidence:supporting.map((x:any)=>({id:x.id,url:x.url,sha256:x.sha256,
      excerpt:x.quote,context:x.context})),
    gap:valid?String(v.gap||'').slice(0,230):error||'missing_model_result',
    expertApproved:false,licenseApproved:false,
    authorityGranted:false,releaseStatus:'HOLD'});
  }
  console.log('CARE_42_EXTENDED_EVIDENCE',topicId,'batch',offset,'rows',output.length,
   error||'ok');
  writeFileSync(out,JSON.stringify({schema:1,completed:output.length,
   expected:42,results:output,failures,stage:'AI_CONTEXT_TRIAGE_NO_APPROVAL'},null,2));
 }
}
const summary={
 processed:output.length,
 partial:output.filter(x=>x.currentExtendedExcerptMachineVerdict==='partial').length,
 insufficient:output.filter(x=>x.currentExtendedExcerptMachineVerdict==='insufficient').length,
 contradicted:output.filter(x=>x.currentExtendedExcerptMachineVerdict==='contradicted').length,
 notEvaluated:output.filter(x=>x.currentExtendedExcerptMachineVerdict==='not_evaluated').length,
 sourcePages:source.length,modelErrorBatches:failures.length,
 scienceApproved:0,operationsApproved:0};
assert.equal(output.length,42);
writeFileSync(out,JSON.stringify({schema:1,summary,stage:'CURRENT_GUIDE_SHA_MACHINE_CONTEXT_TRIAGE_ONLY',
 results:output,failures},null,2));
console.log('AQUA_42_UNCHANGED_ACTION_FULL_CONTEXT_RETRIAGE',JSON.stringify(summary));
