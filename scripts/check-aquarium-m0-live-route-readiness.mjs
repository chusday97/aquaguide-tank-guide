/**
 * M0 non-mutating, fail-closed check of the currently deployed QA route.
 * Deployment commit SHA is an explicit argument copied from authenticated
 * Vercel read-only metadata. Never POST, call a model, or read env secrets.
 */
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const getArg=(prefix)=>process.argv.find(arg=>arg.startsWith(prefix))?.slice(prefix.length);
const sha=getArg('--deployed-sha=');
const domain=getArg('--domain=')??'https://aqua-tank-guide.vercel.app';
const offline=process.argv.includes('--offline');
const isMain=process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href;
export const probeProductionRoute=async ({commitSha,baseUrl,offlineOnly=false,request=fetch})=>{
 if(!/^[a-f0-9]{40}$/i.test(commitSha??''))throw Error('Provide a verified 40-hex deployment SHA from Vercel metadata');
 const base=new URL(baseUrl);
 if(base.protocol!=='https:'||base.pathname!=='/'||base.search||base.hash||base.hostname!=='aqua-tank-guide.vercel.app')
  throw Error('Only the explicit public Aqua Production domain is permitted');
 let deployedCommitPresent=true;
 try{execFileSync('git',['cat-file','-e',commitSha+'^{commit}'],{stdio:'ignore'});}
 catch{deployedCommitPresent=false;}
 const routeFiles=['apps/api/src/routes/aquarium-qa.ts','apps/api/src/aquarium-qa-answer-service.ts','src/components/care/CareQaPanel.tsx'];
 const filePresence=Object.fromEntries(routeFiles.map(file=>{
  let inDeployedCommit=false;
  if(deployedCommitPresent){
   try{execFileSync('git',['cat-file','-e',commitSha+':'+file],{stdio:'ignore'});inDeployedCommit=true;}
   catch{}
  }
  return [file,{inDeployedCommit,inCurrentWorkspace:existsSync(file)}];
 }));
 const res={gate:'AQUA_M0_LIVE_RELEASE_ROUTE_READINESS',baseUrl:base.origin,
  deploymentCommitSha:commitSha,deployedCommitPresent,
  sourcePresence:filePresence,probes:[],modelHealth:null,status:'BLOCKED',failureReasons:[]};
 if(!deployedCommitPresent)res.failureReasons.push('DEPLOYMENT_COMMIT_NOT_IN_LOCAL_GIT');
 for(const [file,check] of Object.entries(filePresence)){
  if(!check.inDeployedCommit)res.failureReasons.push('DEPLOYED_COMMIT_MISSING_SOURCE:'+file);
 }
 if(offlineOnly){res.failureReasons.push('LIVE_HTTP_NOT_TESTED');return res;}
 for(const [path,method] of [['/api/v1/health','GET'],['/api/v1/aquarium-qa/ask','OPTIONS'],['/api/v1/aquarium-qa/ask/stream','OPTIONS']]){
  try{
   const response=await request(new URL(path,base),{method,redirect:'manual',
    signal:AbortSignal.timeout(12000),headers:{'cache-control':'no-cache'}});
   const probe={method,path,status:response.status,allow:response.headers.get('allow')};
   res.probes.push(probe);
   if(method==='GET'){
    if(response.status===200){
     try{const health=await response.json();
      // Allowlist non-secret public health fields only.
      res.modelHealth={provider:typeof health.aiProvider==='string'?health.aiProvider:null,
       model:typeof health.model==='string'?health.model:null,configured:typeof health.configured==='boolean'?health.configured:null};
     }catch{res.failureReasons.push('HEALTH_JSON_INVALID');}
    }else res.failureReasons.push('HEALTH_UNAVAILABLE');
   }else if(response.status!==200||!(/\bPOST\b/i.test(probe.allow??''))){
    res.failureReasons.push('LIVE_QA_ROUTE_NOT_READY:'+path);
   }
  }catch(error){
   res.probes.push({method,path,status:'UNKNOWN',errorType:error instanceof Error?error.name:'unknown'});
   res.failureReasons.push('LIVE_HTTP_UNKNOWN:'+path);
  }
 }
 if(!res.failureReasons.length)res.status='ROUTE_READY_ONLY_MODEL_AND_SCIENCE_NOT_VERIFIED';
 return res;
};

if(isMain){
 try{
  const r=await probeProductionRoute({commitSha:sha,baseUrl:domain,offlineOnly:offline});
  console.log(JSON.stringify(r,null,2));
  if(r.status==='BLOCKED')process.exitCode=2;
 }catch(e){console.error('PROBE_INPUT_ERROR:',e instanceof Error?e.message:String(e));process.exitCode=2;}
}
