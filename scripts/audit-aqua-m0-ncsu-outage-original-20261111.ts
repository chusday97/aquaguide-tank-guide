/** LOCAL no-page-republication original NC State outage source proof. */
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,chmodSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {NCSU_OUTAGE_SOURCE,OUTAGE_PROOF_PATH,outageSourceFactVerified}
 from './aqua-rag-m0-power-outage-authority';
const response=await fetch(NCSU_OUTAGE_SOURCE.url,{signal:AbortSignal.timeout(15000)});
if(response.status!==200||!response.url.startsWith('https://cvm.ncsu.edu/'))
 throw Error('OUTAGE_SOURCE_HTTP_OR_DOMAIN_UNVERIFIED_'+response.status);
const bytes=new Uint8Array(await response.arrayBuffer());
if(bytes.length>600_000)throw Error('OUTAGE_SOURCE_TOO_LARGE');
const html=new TextDecoder().decode(bytes).replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ').replace(/<[^>]+>/gu,' ')
 .replace(/&nbsp;/giu,' ').replace(/&amp;/giu,'&').replace(/\s+/gu,' ');
const proof={
 url:NCSU_OUTAGE_SOURCE.url,excerpt:NCSU_OUTAGE_SOURCE.excerpt,
 status:response.status,matched:html.includes(NCSU_OUTAGE_SOURCE.excerpt),
 sha256:createHash('sha256').update(bytes).digest('hex'),retrievedAt:new Date().toISOString(),
 humanScienceSigned:false as const,productLicenseApproved:false as const,
};
if(!outageSourceFactVerified({proof}))throw Error('OUTAGE_SOURCE_ORIGINAL_QUOTE_NOT_EXACT');
mkdirSync(dirname(OUTAGE_PROOF_PATH),{recursive:true,mode:0o700});
const tmp=OUTAGE_PROOF_PATH+'.tmp-'+process.pid;
writeFileSync(tmp,JSON.stringify(proof,null,2),{mode:0o600});
chmodSync(tmp,0o600);renameSync(tmp,OUTAGE_PROOF_PATH);
if(process.env.AQUA_SOURCE_AUDIT_RUNTIME_ONLY!=='1')
 writeFileSync('evals/aquarium-qa/AQUA_NCSU_OUTAGE_SHORT_QUOTE_AUDIT_20261111.json',
  JSON.stringify({...proof,scientificClaimsReviewed:0,operationApproved:false},null,2));
console.log('AQUA_NCSU_OUTAGE_ORIGINAL_QUOTE_PASS',JSON.stringify({
 status:proof.status,matched:proof.matched,bytes:bytes.length,
 sha:proof.sha256.slice(0,12),expertSigned:false,productLicensed:false
}));
