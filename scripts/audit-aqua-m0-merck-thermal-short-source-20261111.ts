/** LOCAL source probe; no original Merck page text is stored or republished. */
import {createHash} from 'node:crypto';
import {mkdirSync,renameSync,writeFileSync,chmodSync} from 'node:fs';
import {dirname} from 'node:path';
import {THERMAL_MERCK_SOURCE,THERMAL_PROOF_PATH,thermalMerckFactPermitted}
 from './aqua-rag-m0-thermal-incident-authority';
const url=THERMAL_MERCK_SOURCE.url;
if(!url.startsWith('https://www.merckvetmanual.com/'))
 throw Error('UNEXPECTED_ORIGINAL_SOURCE_HOST');
const response=await fetch(url,{signal:AbortSignal.timeout(18000),redirect:'follow'});
if(response.status!==200||!response.url.startsWith('https://www.merckvetmanual.com/'))
 throw Error('ORIGINAL_SOURCE_FETCH_INVALID_'+response.status);
const limit=1_200_000;const reported=Number(response.headers.get('content-length')??0);
if(reported>limit)throw Error('ORIGINAL_SOURCE_TOO_LARGE');
const content=new Uint8Array(await response.arrayBuffer());
if(content.byteLength>limit)throw Error('ORIGINAL_SOURCE_TOO_LARGE');
const html=new TextDecoder().decode(content).replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
 .replace(/<[^>]+>/gu,' ').replace(/&nbsp;/giu,' ').replace(/&amp;/giu,'&')
 .replace(/\s+/gu,' ');
const proof={
 url,excerpt:THERMAL_MERCK_SOURCE.excerpt,
 sha256:createHash('sha256').update(content).digest('hex'),
 matched:html.includes(THERMAL_MERCK_SOURCE.excerpt),status:response.status,
 retrievedAt:new Date().toISOString(),expertSignoff:false as const,licenseApproved:false as const,
};
if(!proof.matched)throw Error('ORIGINAL_MERCK_EXCERPT_NOT_FOUND');
if(!thermalMerckFactPermitted({proof}))throw Error('LOCAL_PROOF_NOT_ADMISSIBLE');
mkdirSync(dirname(THERMAL_PROOF_PATH),{recursive:true,mode:0o700});
const tmp=THERMAL_PROOF_PATH+'.tmp-'+process.pid;
writeFileSync(tmp,JSON.stringify(proof,null,2)+'\n',{mode:0o600});
chmodSync(tmp,0o600);renameSync(tmp,THERMAL_PROOF_PATH);
if(process.env.AQUA_SOURCE_AUDIT_RUNTIME_ONLY!=='1')
 writeFileSync('evals/aquarium-qa/AQUA_MERCK_THERMAL_QUOTE_EXACT_AUDIT_20261111.json',
 JSON.stringify({...proof,scientificAuthorityGranted:false,physicalInterventionApproved:false},null,2));
console.log('AQUA_MERCK_THERMAL_QUOTE_ORIGINAL_PASS',JSON.stringify({
 status:response.status,bytes:content.byteLength,match:proof.matched,
 sha:proof.sha256.slice(0,12),scientificSignoff:false,
 productLicense:false,runtimeSourceFile:THERMAL_PROOF_PATH
}));
