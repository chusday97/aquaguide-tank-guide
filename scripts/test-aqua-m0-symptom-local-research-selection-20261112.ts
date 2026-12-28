import assert from 'node:assert/strict';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
// No implicit paid or local research merely because a key/model exists.
assert.equal(selectAquaSymptomResearch({}),null);
assert.equal(selectAquaSymptomResearch({
 AQUARIUM_QA_RESEARCH_AI_API_KEY:'REMOTE_SECRET',
 AQUARIUM_QA_RESEARCH_AI_BASE_URL:'https://maas.aliyuncs.com/v1',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'remote-model',
}),null);
const local=selectAquaSymptomResearch({
 AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT:'1',
 AQUA_M0_SYMPTOM_WEB_PILOT:'1',
 AQUARIUM_QA_RESEARCH_AI_API_KEY:'REMOTE_SECRET',
 AQUARIUM_QA_RESEARCH_AI_BASE_URL:'https://maas.aliyuncs.com/v1',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'remote-model',
 COMPATIBILITY_AI_FALLBACK_MODELS:'remote-fallback',
});
assert.equal(local?.mode,'local_free_pilot');
assert.equal(local?.config.baseUrl,'http://127.0.0.1:11434/v1');
assert.equal(local?.config.model,'qwen3.5:9b');
assert.deepEqual(local?.config.fallbackModels,[]);
assert.notEqual(local?.config.apiKey,'REMOTE_SECRET');
assert.ok(local!.budgetMs<=26000);
const remote=selectAquaSymptomResearch({
 AQUA_M0_SYMPTOM_WEB_PILOT:'1',
 AQUARIUM_QA_RESEARCH_AI_API_KEY:'EXPLICIT_SECRET',
 AQUARIUM_QA_RESEARCH_AI_BASE_URL:'https://maas.aliyuncs.com/v1',
 AQUARIUM_QA_RESEARCH_AI_MODEL:'explicit-model',
});
assert.equal(remote?.mode,'explicit_remote_pilot');
assert.equal(remote?.config.model,'explicit-model');
assert.equal(remote?.config.apiKey,'EXPLICIT_SECRET');
assert.equal(selectAquaSymptomResearch({AQUA_M0_SYMPTOM_WEB_PILOT:'1'}),null);
console.log('AQUA_SYMPTOM_LOCAL_FREE_RESEARCH_SELECTION_PASS');
