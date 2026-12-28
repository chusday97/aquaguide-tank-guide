import assert from 'node:assert/strict';
import {probeProductionRoute} from './check-aquarium-m0-live-route-readiness.mjs';

const productionSha='5f573a7d1ce7540fbef56b6c3d53e51916171b85';
const baseUrl='https://aqua-tank-guide.vercel.app';
const seen=[];
const mockedFetch=async (url,init)=>{
 seen.push({path:new URL(url).pathname,method:init.method});
 if(init.method==='GET')return new Response(JSON.stringify({ok:true,aiProvider:'deepseek',
  model:'deepseek-v4.1-flash',configured:true,AI_API_KEY:'must-never-be-copied'}),{
  status:200,headers:{'content-type':'application/json'}});
 return new Response('',{status:200,headers:{allow:'POST,OPTIONS'}});
};
const simulated=await probeProductionRoute({commitSha:productionSha,baseUrl,request:mockedFetch});
assert.equal(simulated.status,'BLOCKED','even successful HTTP cannot excuse missing deployed source');
assert.equal(seen.length,3);
assert.ok(seen.every(x=>x.method==='OPTIONS'||x.method==='GET'),'no POST/secret or inference calls');
assert.equal(simulated.probes.filter(x=>x.status===200).length,3);
assert.ok(simulated.failureReasons.some(x=>x.startsWith('DEPLOYED_COMMIT_MISSING_SOURCE:')));
assert.ok(!JSON.stringify(simulated).includes('must-never-be-copied'),'secrets must not be forwarded from health');
const offline=await probeProductionRoute({commitSha:productionSha,baseUrl,offlineOnly:true,
 request:()=>{throw Error('offline probe must not fetch');}});
assert.ok(offline.failureReasons.includes('LIVE_HTTP_NOT_TESTED'));
assert.equal(offline.probes.length,0);
await assert.rejects(()=>probeProductionRoute({commitSha:productionSha,baseUrl:'https://evil.example/',
 request:mockedFetch}),/Only the explicit public Aqua Production domain/);
await assert.rejects(()=>probeProductionRoute({commitSha:'not-a-sha',baseUrl,
 request:mockedFetch}),/verified 40-hex/);
console.log(JSON.stringify({test:'M0_LIVE_RELEASE_ROUTE_FAIL_CLOSED',result:'PASS',
 mockRequests:seen.length,onlySafeReadMethods:true,secretsRedacted:true,
 historicalReleaseMissingSourceBlocked:true,offlineNeverFetches:true,noProductionWrite:true}));
