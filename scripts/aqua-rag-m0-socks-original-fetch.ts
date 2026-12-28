/** Local research-only Aqua trusted original transport. Never alters macOS
 * Clash settings, never proxies Ollama, and never visits model-generated URLs.
 * SOCKS5 hostname resolution happens inside Clash instead of Node Fake-IP DNS.
 * Opt-in: AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT=1 and
 *         AQUA_M0_SOCKS_ORIGINAL_PILOT=1.
 */
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execFileAsync=promisify(execFile);
export const isApprovedNcbiOriginal=(input:RequestInfo|URL):boolean=>{
 try{
  const u=new URL(String(input));
  const params=u.searchParams;
  return u.protocol==='https:'&&u.hostname==='eutils.ncbi.nlm.nih.gov'
   &&u.pathname==='/entrez/eutils/efetch.fcgi'
   &&params.get('db')==='pmc'&&params.get('retmode')==='xml'
   &&/^PMC\d{5,10}$/u.test(params.get('id')??'')
   &&params.size===3&&u.username===''&&u.password===''&&u.port===''
   &&u.hash==='';
 }catch{return false}
};
export const fetchApprovedNcbiViaLocalSocks=async(
 input:RequestInfo|URL,init:RequestInit={},
 timeoutMs=9000,
):Promise<Response>=>{
 if(!isApprovedNcbiOriginal(input))throw Error('AQUA_SOCKS_ORIGINAL_URL_NOT_APPROVED');
 if(init.method&&init.method.toUpperCase()!=='GET')throw Error('AQUA_SOCKS_ORIGINAL_GET_ONLY');
 if(init.signal?.aborted)throw new DOMException('Aborted','AbortError');
 const ms=Math.min(10000,Math.max(1000,Math.floor(timeoutMs)));
 const marker='\nAQUA_SOURCE_HTTP_STATUS:';
 const args=[
  '--silent','--show-error','--socks5-hostname','127.0.0.1:7897',
  '--proto','=https','--max-redirs','0','--connect-timeout','5',
  '--max-time',String(Math.ceil(ms/1000)),'--max-filesize','2000000',
  '--request','GET','--header','Accept: application/xml,text/xml;q=0.9',
  '--write-out',marker+'%{http_code}',String(input),
 ];
 let output:Buffer;
 try{
  const result=await execFileAsync('/usr/bin/curl',args,{
   encoding:'buffer',timeout:ms+750,maxBuffer:2_150_000,
   signal:init.signal,
  });
  output=result.stdout as Buffer;
 }catch(e){
  const err=e as Error &{code?:string|number};
  if(init.signal?.aborted)throw new DOMException('Aborted','AbortError');
  const failure=new Error('AQUA_SOCKS_ORIGINAL_FETCH_FAILED');
  (failure as Error & {cause?:unknown}).cause={
   code:err.code===28||err.code==='ETIMEDOUT'?'ETIMEDOUT':'ECONNRESET',
  };
  throw failure;
 }
 const index=output.lastIndexOf(Buffer.from(marker));
 if(index<0)throw Error('AQUA_SOCKS_ORIGINAL_MISSING_HTTP_STATUS');
 const responseCode=Number(output.subarray(index+marker.length).toString('utf8'));
 if(!Number.isInteger(responseCode)||responseCode<200||responseCode>599)
  throw Error('AQUA_SOCKS_ORIGINAL_BAD_HTTP_STATUS');
 const body=output.subarray(0,index);
 return new Response(body,{status:responseCode,headers:{'content-type':'application/xml'}});
};
