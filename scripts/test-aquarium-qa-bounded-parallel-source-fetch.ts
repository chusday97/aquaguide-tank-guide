import assert from 'node:assert/strict';
import {
  buildAquariumQaNetworkProviderConfig,
  runAquariumQaExternalEvidenceWithBailian,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const urls=[
 'https://oceanservice.noaa.gov/facts/fish-sleep.html',
 'https://www.usgs.gov/programs/species/habitat',
 'https://edis.ifas.ufl.edu/publication/FA001',
 'https://www.noaa.gov/education/fish',
];
const req='鱼晚上会睡觉吗，关灯后不动正常吗？';
const baseline=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'test-only',AI_BASE_URL:'https://model.example/v1',
 AI_MODEL:'test',AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES:'3',
});
async function run(withOneFailure:boolean){
 let active=0,maxConcurrent=0;
 const requests:string[]=[];
 const fetchMock:typeof fetch=async(input,init)=>{
  const url=String(input);
  if(url==='https://api.tavily.com/search')return new Response(JSON.stringify({
   results:urls.map(x=>({url:x,title:'Fish sleep behavior',content:'Fish rest behavior and inactivity'})),
  }),{status:200});
  if(url.includes('/europepmc/webservices/rest/search'))return new Response(
   JSON.stringify({resultList:{result:[]}}),{status:200});
  if(url==='https://model.example/v1/chat/completions'){
   const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
   const output=body.max_tokens===160?{query:'fish sleep behavior'}:{items:[]};
   assert.ok(body.max_tokens===160||body.max_tokens===1800);
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(output)}}]}),{status:200});
  }
  if(urls.includes(url)){
   requests.push(url);active++;maxConcurrent=Math.max(maxConcurrent,active);
   await new Promise(resolve=>setTimeout(resolve,30));
   active--;
   if(withOneFailure && url===urls[0])return new Response('not found',{status:404});
   return new Response('<html><head><title>Fish sleep</title></head><body>'
     +'Fish sleep and rest behavior in aquarium ecology. '.repeat(90)+'</body></html>',
     {status:200,headers:{'content-type':'text/html'}});
  }
  throw new Error('unexpected fetch '+url);
 };
 const out=await runAquariumQaExternalEvidenceWithBailian(req,{
  config:baseline,fetchImpl:fetchMock,maxExternalResults:3,
 });
 assert.equal(out.providerDiagnostics.status,'completed');
 assert.equal(out.providerDiagnostics.fetchedSourceCount,3);
 assert.equal(out.runtime.evidence.length,0,'never promote uncited content');
 assert.equal(out.runtime.resolved.answerMode,null);
 assert.equal(out.providerDiagnostics.sourceFetches.length,withOneFailure?4:3);
 assert.deepEqual(requests,urls.slice(0,withOneFailure?4:3));
 assert.deepEqual(out.providerDiagnostics.sourceFetches.map(x=>x.requestedUrl),requests);
 assert.ok(maxConcurrent>=2,'three independent verified sources should not be fetched serially');
 assert.ok(maxConcurrent<=3,'max parallel requests remains capped');
 console.log('AQ_CONCURRENT_SOURCE_FETCH_PASS',JSON.stringify({withOneFailure,maxConcurrent,
  fetched:out.providerDiagnostics.fetchedSourceCount,requests:requests.length}));
}
await run(false);
await run(true);
