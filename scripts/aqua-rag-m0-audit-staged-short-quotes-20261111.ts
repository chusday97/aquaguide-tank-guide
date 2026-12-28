/** LOCAL experiment: audit exact short original quotations from staged Care sources.
 * This is a fetch/excerpt proof, NOT expert review, copyright permission,
 * automated claim entailment, or endorsement of any physical action.
 */
import {createHash} from 'node:crypto';
import {writeFileSync,mkdirSync,renameSync,chmodSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname,join} from 'node:path';
import {STAGED_CARE_SOURCE_CANDIDATES} from './aqua-rag-m0-staged-care-sources';
const result=[];
for(const s of STAGED_CARE_SOURCE_CANDIDATES){
 let status=0,passageMatched=false,rawSha:null|string=null,bytes=0,reason='not_retrieved';
 try{
  const response=await fetch(s.url,{signal:AbortSignal.timeout(12000)});
  status=response.status;
  if(!response.ok)throw new Error('http_'+response.status);
  const buffer=Buffer.from(await response.arrayBuffer());
  bytes=buffer.length;
  if(bytes>250_000)throw new Error('source_too_large_for_short_quote_audit');
  rawSha=createHash('sha256').update(buffer).digest('hex');
  const html=buffer.toString('utf8')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
    .replace(/<[^>]+>/gu,' ').replace(/&nbsp;/giu,' ')
    .replace(/&amp;/giu,'&').replace(/\s+/gu,' ');
  passageMatched=html.includes(s.excerpt);
  reason=passageMatched?'exact_original_excerpt_matched_not_expert_reviewed':'exact_excerpt_not_found';
 }catch(error){reason='fetch_error_'+String(error).slice(0,150);}
 const entry={
  stagedSourceId:s.id,sourceUrl:s.url,publisher:s.publisher,
  excerpt:s.excerpt,rawSourceSha256:rawSha,responseStatus:status,
  byteLength:bytes,exactQuoteMatched:passageMatched,
  retrievalStatus:reason,retrievedAt:new Date().toISOString(),
  humanScientificSignoff:false,licenseForProduct:false,actionPermission:false,
 };
 result.push(entry);
 console.log('AQUA_STAGED_SOURCE_SHORT_QUOTE_AUDIT',
  s.id,status,passageMatched,bytes,reason);
}
const output='evals/aquarium-qa/AQUA_STAGED_CARE_SHORT_QUOTE_AUDIT_20261111.json';
const runtimeSnapshot=join(homedir(),'Library','Application Support','AquaGuide','rag-care-short-quotes.json');
const payload=JSON.stringify({schema:1,scope:'local_experimental_source_fact_only',
 expertVerified:false,licensedForProduct:false,records:result},null,2)+'\n';
// Update the durable local source audit outside the Vite workspace. A
// background recheck must not reload an active user chat tab mid-conversation.
mkdirSync(dirname(runtimeSnapshot),{recursive:true,mode:0o700});
const tmp=runtimeSnapshot+'.tmp-'+process.pid;
writeFileSync(tmp,payload,{mode:0o600});
chmodSync(tmp,0o600);
renameSync(tmp,runtimeSnapshot);
if(process.env.AQUA_SOURCE_AUDIT_RUNTIME_ONLY!=='1')writeFileSync(output,payload);
console.log('AUDIT_TOTAL',result.length,'EXACT_MATCH',result.filter(x=>x.exactQuoteMatched).length,
 'SCIENTIFIC_SIGNOFF',0,'RUNTIME_SNAPSHOT',runtimeSnapshot,
 'REPO_REPORT_WRITTEN',process.env.AQUA_SOURCE_AUDIT_RUNTIME_ONLY!=='1');
