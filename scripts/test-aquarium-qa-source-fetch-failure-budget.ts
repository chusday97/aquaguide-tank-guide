import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
const urls=[
 'https://oceanservice.noaa.gov/facts/fish-sleep.html',
 'https://www.usgs.gov/education/fish-rest-behavior',
 'https://www.noaa.gov/education/fish/rest',
 'https://edis.ifas.ufl.edu/publication/FA001',
 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/fish/fish-rest',
 'https://www.fda.gov/animal-veterinary/resting-fish',
];
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'test',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'test',
 AQUARIUM_QA_RESEARCH_MAX_SEARCH_CANDIDATES:'6',
 AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES:'3',
 AQUARIUM_QA_RESEARCH_FETCH_TIMEOUT_MS:'5000',
});
const attempted:string[]=[];
const fake:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url==='https://model.example/v1/chat/completions'){
  const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
  assert.equal(body.max_tokens,160,'no unbounded model search or extraction');
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({query:'fish sleep behavior'})}}]}),{status:200});
 }
 if(url==='https://api.tavily.com/search'){
  return new Response(JSON.stringify({results:urls.map(u=>({
    url:u,title:'Aquarium fish sleep and resting behavior',
    content:'Resting fish sleep behavior',
  }))}),{status:200});
 }
 if(url.includes('/europepmc/webservices/rest/search')){
  return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
 }
 if(urls.includes(url)){
  attempted.push(url);
  throw new DOMException('Timed out','TimeoutError');
 }
 throw new Error('unexpected external request '+url);
};
const result=await runAquariumQaExternalEvidenceWithBailian(
 '鱼晚上会睡觉吗，关灯后不动正常吗？',{config,fetchImpl:fake,maxExternalResults:3});
assert.equal(result.runtime.resolved.answerMode,null);
assert.deepEqual(result.runtime.evidence,[]);
assert.equal(result.providerDiagnostics.fetchedSourceCount,0);
assert.equal(attempted.length,5,
 'bounded source research: first 3 + at most 2 alternative pages, no repeat of failed URL');
assert.equal(new Set(attempted).size,attempted.length,'failed host never retried in same question');
assert.deepEqual(result.providerDiagnostics.sourceFetches.map(x=>x.requestedUrl),urls.slice(0,5));
assert.ok(result.providerDiagnostics.sourceFetches.every(x=>x.status==='network_error'));
console.log('QA_SOURCE_FAILURE_BOUNDED=PASS five original URL attempts, 0 repeat retries, no forged citations');
