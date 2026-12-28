/**
 * Internal source provenance inventory: validate original URLs and hash their
 * current fetched bytes. Does not cache or republish source articles.
 * Availability and hash NEVER imply paragraph support, license, or expert signoff.
 */
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
type Source={sourceId:string;url:string;title:string};
type Row={
 sourceId:string;requestedUrl:string;resolvedUrl:string|null;
 httpStatus:number|null;contentType:string|null;byteLength:number;
 originalPageSha256:string|null;retrievedAt:string;outcome:string;
 licensedForProduct:false;expertSigned:false;paragraphEntailmentApproved:false;
 stagedExactTextMatch:boolean|null;
};
const sourceQueue=JSON.parse(readFileSync(
 'evals/aquarium-qa/AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json','utf8')) as {
 rows:Array<{bindingRefs:Source[]}>;
};
const sources=[...new Map(sourceQueue.rows.flatMap(r=>r.bindingRefs)
 .map(ref=>[ref.sourceId,ref])).values()] as Source[];
const out='evals/aquarium-qa/AQUA_CARE_ORIGINAL_SOURCE_AVAILABILITY_20261111.json';
const results:Row[]=[];
const stageQuote=new Map([
 ['rspca-au-fish-water-quality','When nitrates are being produced and ammonia and nitrite levels are zero, your tank is fully cycled'],
]);
const allowedUrl=(raw:string)=>{
 try{
  const parsed=new URL(raw);
  return parsed.protocol==='https:'&&!/(?:^localhost$|\.localhost$|^127\.|^10\.|^192\.168\.|^169\.254\.|^0\.)/u.test(parsed.hostname);
 }catch{return false;}
};
const readBounded=async(response:Response,maxBytes=3_500_000)=>{
 if(!response.body)return new Uint8Array();
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];
 let total=0;
 while(true){
  const item=await reader.read();
  if(item.done)break;
  total+=(item.value?.byteLength??0);
  if(total>maxBytes){await reader.cancel();throw new Error('SOURCE_BODY_EXCEEDS_LIMIT');}
  if(item.value)chunks.push(item.value);
 }
 const bytes=new Uint8Array(total),pointer={at:0};
 for(const chunk of chunks){bytes.set(chunk,pointer.at);pointer.at+=chunk.byteLength;}
 return bytes;
};
const fetchOne=async(source:Source):Promise<Row>=>{
 const row:Row={
  sourceId:source.sourceId,requestedUrl:source.url,resolvedUrl:null,
  httpStatus:null,contentType:null,byteLength:0,originalPageSha256:null,
  retrievedAt:new Date().toISOString(),outcome:'not_attempted',
  licensedForProduct:false,expertSigned:false,
  paragraphEntailmentApproved:false,stagedExactTextMatch:null,
 };
 if(!allowedUrl(source.url)){row.outcome='invalid_source_url';return row;}
 try{
  const response=await fetch(source.url,{signal:AbortSignal.timeout(16000),
   headers:{accept:'text/html,application/pdf;q=0.9,*/*;q=0.5'}});
  row.httpStatus=response.status;
  row.contentType=response.headers.get('content-type');
  row.resolvedUrl=response.url;
  if(!allowedUrl(response.url)){row.outcome='redirect_not_allowed';return row;}
  if(!response.ok){row.outcome='http_not_success';return row;}
  const body=await readBounded(response);
  row.byteLength=body.byteLength;
  row.originalPageSha256=createHash('sha256').update(body).digest('hex');
  row.outcome='reachable_snapshot_hashed_not_claim_verified';
  const text=new TextDecoder().decode(body)
   .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
   .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
   .replace(/<[^>]+>/gu,' ')
   .replace(/&nbsp;/giu,' ').replace(/&amp;/giu,'&')
   .replace(/\s+/gu,' ');
  const quote=stageQuote.get(source.sourceId);
  if(quote)row.stagedExactTextMatch=text.includes(quote);
 }catch(error){row.outcome='fetch_error:'+String(error).slice(0,120);}
 return row;
};
const workers=Array.from({length:3},async(_,worker)=>{
 for(let i=worker;i<sources.length;i+=3){
  const source=sources[i];
  const result=await fetchOne(source);
  results.push(result);
  console.log('SOURCE_AVAILABILITY',source.sourceId,result.httpStatus,result.outcome,
   'quoteMatched',result.stagedExactTextMatch);
  writeFileSync(out,JSON.stringify({schema:1,scientificallyApproved:false,
   licensedForProduction:false,sourceCount:sources.length,completed:results.length,
   rows:results.sort((a,b)=>a.sourceId.localeCompare(b.sourceId))},null,2));
 }
});
await Promise.all(workers);
const summary={
 total:sources.length,
 reachable:results.filter(x=>x.outcome==='reachable_snapshot_hashed_not_claim_verified').length,
 notReachable:results.filter(x=>x.outcome!=='reachable_snapshot_hashed_not_claim_verified').length,
 exactStagedQuoteMatched:results.filter(x=>x.stagedExactTextMatch===true).length,
 expertClaimApproved:0,
 licenseApproved:0,
};
writeFileSync('evals/aquarium-qa/AQUA_CARE_ORIGINAL_SOURCE_AVAILABILITY_20261111.md',[
 '# Aqua Care original-source URL and snapshot availability (2026-11-11)',
 '',
 'This is a current **fetch/digest audit**, NOT scientific or copyright release approval.',
 '',
 '| Metric | Count |','|---|---:|',
 ...Object.entries(summary).map(([key,val])=>'| '+key+' | '+val+' |'),
 '',
 'No fetched source bytes are republished or made available as consumer-facing knowledge.',
 'A successful URL response establishes availability, not that any individual Chinese Care claim is entailed.',
 'Passage-level scientific review, site license review and action authority remain separate HOLD gates.',
 'Full metadata: AQUA_CARE_ORIGINAL_SOURCE_AVAILABILITY_20261111.json',
].join('\n')+'\n');
console.log('AQUA_CARE_OFFICIAL_SOURCE_FETCH_SUMMARY',JSON.stringify(summary));
