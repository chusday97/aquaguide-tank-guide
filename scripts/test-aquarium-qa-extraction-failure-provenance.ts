import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES as sources}
 from '../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';

const question='停电好几个小时后，森森304B桶滤里硝化菌会不会死？来电能不能直接开启？';
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'unit-test',AI_BASE_URL:'https://model.example/v1',
 AI_MODEL:'test-primary',AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS:'test-secondary',
});
const excerpt='The issue with hang-on-back (HOB) and canister filters is that the filter media compartment does not hold a lot of water or oxygen.';
const html='<html><head><title>Power outage and canister filters</title></head><body><article>'+
 '<p>'+excerpt+'</p><p>Check the filter before restoring normal operation after a prolonged outage.</p>'+
 '</article></body></html>';
let originalGets=0,modelCalls=0;
const fake:typeof fetch=async(input)=>{
 const url=String(input);
 if(url===sources.outage){
  originalGets++;
  return new Response(html,{status:200,headers:{'content-type':'text/html'}});
 }
 if(url==='https://model.example/v1/chat/completions'){
  modelCalls++;
  const failure=new TypeError('fetch failed') as TypeError & {cause?:Error};
  failure.cause=Object.assign(new Error('socket reset'),{code:'ECONNRESET'});
  throw failure;
 }
 throw new Error('unexpected URL: '+url);
};
const result=await runAquariumQaExternalEvidenceWithBailian(
 question,{config,fetchImpl:fake,maxExternalResults:2});
assert.equal(originalGets,1,'the original article was actually fetched');
assert.equal(modelCalls,4,'two attempts per explicitly configured model');
assert.equal(result.providerDiagnostics.status,'failed','model extraction is genuinely unavailable');
assert.equal(result.providerDiagnostics.discoveredCount,1,'preserve original discovery on later extraction failure');
assert.equal(result.providerDiagnostics.trustedCandidateCount,1,'preserve source trust before model failure');
assert.equal(result.providerDiagnostics.fetchedSourceCount,1,'do not pretend verified original fetch failed');
assert.equal(result.providerDiagnostics.sourceFetches.length,1);
assert.equal(result.providerDiagnostics.sourceFetches[0].status,'verified');
assert.equal(result.providerDiagnostics.sourceFetches[0].httpStatus,200);
assert.equal(result.runtime.resolved.answerMode,null,'fetched URL is not sufficient for evidence mode');
assert.deepEqual(result.runtime.evidence,[],'never cite the original without a verified quote');
console.log('QA_EXTRACTION_FAILURE_SOURCE_PROVENANCE_PASS original 200 retained, model transport failed, 0 fabricated citations');
