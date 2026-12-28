import assert from 'node:assert/strict';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
import {discoverAquariumQaExternalUrls} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const selected=selectAquaSymptomResearch({AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT:'1'});
assert.equal(selected?.mode,'local_free_pilot');
assert.equal(selected?.config.searchStrategy,'clinical_index');

// Candidate links are not verified evidence or diagnosis. These two
// open-licensed originals are only navigation hints; actual facts must
// pass a fresh original-page, verbatim-quote, support and safety gate.
for(const question of ['鱼嘴红肿是什么情况？','鱼鳞竖起来了是不是有问题？','鱼腹侧出现紫色斑块']){
 const result=await discoverAquariumQaExternalUrls({
  query:question,risk:'low',requiredTier:'trusted',maxResults:2,
 },selected!.config,async()=>{throw Error('NO_NETWORK_OR_MODEL_IN_SOURCE_CANDIDATE_SELECTION')});
 assert.ok(result.candidates.some(x=>x.url==='https://pmc.ncbi.nlm.nih.gov/articles/PMC9656208/'));
 assert.ok(result.candidates.some(x=>x.url==='https://pmc.ncbi.nlm.nih.gov/articles/PMC12029747/'));
 assert.ok(result.candidates.every(x=>!x.url.includes('merckvetmanual.com')&&!x.url.includes('PMC7110871')));
 assert.equal(result.candidates.length,2,'two open-licensed originals, no case-specific answer');
 assert.match(result.model,/clinical-index/u);
}
console.log('AQUA_GENERAL_CLINICAL_AUTHORITY_NAVIGATION_PASS');
