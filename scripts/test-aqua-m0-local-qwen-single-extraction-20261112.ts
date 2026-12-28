import assert from 'node:assert/strict';
import {retrieveBailianAquariumQaExternalEvidence} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
const config=selectAquaSymptomResearch({AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT:'1'})?.config;
assert.ok(config);
assert.equal(config.timeoutMs,14000,'one bounded local Qwen window rather than 8s*2 retries');
const quote='Fish are often subjected to a variety of physical, chemical, and biological stresses that could damage the surface of the fish.';
const xml='<pmc-articleset><article><front><article-meta><article-id pub-id-type="pmcid">PMC9656208</article-id><permissions><license><license-p>Creative Commons Attribution 4.0</license-p></license></permissions></article-meta></front><body><p>'+quote+' '+('This research contains observations of fish skin. '.repeat(9))+'</p></body></article></pmc-articleset>';
let sourceCount=0,modelCount=0;
const fake:typeof fetch=async(input)=>{
 const url=String(input);
 if(url.includes('/efetch.fcgi')){
  sourceCount++;
  return new Response(xml,{status:200,headers:{'content-type':'text/xml'}});
 }
 if(url.endsWith('/chat/completions')){
  modelCount++;
  throw new DOMException('Qwen completion over budget','TimeoutError');
 }
 throw Error('unexpected external request '+url);
};
const result=await retrieveBailianAquariumQaExternalEvidence({
 query:'鱼体表有问题为什么需要考虑环境因素？',risk:'low',
 requiredTier:'trusted',maxResults:2,
},config,fake);
assert.equal(sourceCount,1,'one verified original sufficient for local pilot');
assert.equal(modelCount,1,'do not repeat same long local model call after timeout');
assert.equal(result.diagnostics.fetchedSourceCount,1,'original retained when Qwen fails');
assert.equal(result.items.length,0,'never cite unvalidated model output');
console.log('AQUA_LOCAL_QWEN_SINGLE_EXTRACTION_ATTEMPT_FAIL_CLOSED_PASS');
