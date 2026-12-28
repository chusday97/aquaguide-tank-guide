import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isApprovedNcbiOriginal,fetchApprovedNcbiViaLocalSocks} from './aqua-rag-m0-socks-original-fetch';
const valid='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC9656208&retmode=xml';
assert.ok(isApprovedNcbiOriginal(valid));
for(const url of [
 'http://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC9656208&retmode=xml',
 'https://example.com/entrez/eutils/efetch.fcgi?db=pmc&id=PMC9656208&retmode=xml',
 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC9656208&retmode=xml&extra=1',
 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pmc&id=PMC9656208&retmode=xml',
 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=../../private&retmode=xml',
])assert.equal(isApprovedNcbiOriginal(url),false,url);
await assert.rejects(
 ()=>fetchApprovedNcbiViaLocalSocks('https://example.com/'),
 /AQUA_SOCKS_ORIGINAL_URL_NOT_APPROVED/,
);
await assert.rejects(
 ()=>fetchApprovedNcbiViaLocalSocks(valid,{method:'POST'}),
 /AQUA_SOCKS_ORIGINAL_GET_ONLY/,
);
const controller=new AbortController();controller.abort();
await assert.rejects(
 ()=>fetchApprovedNcbiViaLocalSocks(valid,{signal:controller.signal}),/Abort/,
);
console.log('AQUA_SOCKS_ORIGINAL_ALLOWLIST_SECURITY_PASS');
if(process.env.AQUA_TEST_LIVE_SOCKS_ORIGINAL==='1'){
 const trials=[] as Array<{trial:number;status:string;ms:number;sha?:string;bytes?:number;error?:string}>;
 for(let i=0;i<3;i++){
  const at=Date.now();
  try{
   const r=await fetchApprovedNcbiViaLocalSocks(valid,{},9000);
   const data=await r.text();
   const proof=data.includes('pub-id-type="pmcid"')&&data.includes('PMC9656208')
    &&data.includes('creativecommons.org/licenses/by/4.0');
   trials.push({trial:i+1,status:proof&&r.ok?'PASS':'INVALID_ORIGINAL',ms:Date.now()-at,
    sha:createHash('sha256').update(data).digest('hex').slice(0,20),bytes:data.length});
  }catch(e){
   trials.push({trial:i+1,status:'NETWORK_FAILED',ms:Date.now()-at,error:String(e).slice(0,160)});
  }
 }
 console.log('AQUA_SOCKS_ORIGINAL_THREE_REAL_TRIALS',JSON.stringify(trials));
 if(trials.some(x=>x.status!=='PASS'))process.exitCode=2;
}
