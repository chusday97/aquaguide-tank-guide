import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const base={
 AI_API_KEY:'fixture-not-a-key',
 AI_BASE_URL:'https://some-workspace.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',
 AI_MODEL:'deepseek-v4.1-flash',
 COMPATIBILITY_AI_MODEL:'qwen3.7-flash-2026-07-15',
 COMPATIBILITY_AI_FALLBACK_MODELS:'qwen3.8-27b,deepseek-v4.1-flash',
};
const active=buildAquariumQaNetworkProviderConfig(base as NodeJS.ProcessEnv);
assert.equal(active.model,'deepseek-v4.1-flash-1017');
assert.deepEqual(active.fallbackModels,['deepseek-v4-pro-0813']);
assert.equal(active.baseUrl,base.AI_BASE_URL);
assert.ok(active.apiKey,'never remove the supplied project credential');
const explicit=buildAquariumQaNetworkProviderConfig({...base,
 AQUARIUM_QA_RESEARCH_AI_MODEL:'explicit-qa-model',
 AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS:'safe-fallback'
} as NodeJS.ProcessEnv);
assert.equal(explicit.model,'explicit-qa-model');
assert.deepEqual(explicit.fallbackModels,['safe-fallback']);
const unrelated=buildAquariumQaNetworkProviderConfig({...base,
 AI_BASE_URL:'https://independent-provider.example/v1',
} as NodeJS.ProcessEnv);
assert.equal(unrelated.model,'qwen3.7-flash-2026-07-15');
assert.deepEqual(unrelated.fallbackModels,['qwen3.8-27b','deepseek-v4.1-flash']);
const distinct=buildAquariumQaNetworkProviderConfig({...base,
 COMPATIBILITY_AI_MODEL:'some-other-model',
} as NodeJS.ProcessEnv);
assert.equal(distinct.model,'some-other-model');
console.log('AQUA_QA_FREE_PLAN_MODEL_PROFILE_PASS verified exact screenshot codes, explicit override, unrelated hosts, unrelated model preserved');
