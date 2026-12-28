import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,discoverAquariumQaExternalUrls,FISH_SLEEP_SOURCE_NAVIGATION_URLS,isOrdinaryFishSleepSourceNavigation} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const question='鱼晚上会睡觉吗，关灯后不动正常吗？';
const request={query:question,risk:'low' as const,requiredTier:'trusted' as const,maxResults:2};
const local=buildAquariumQaNetworkProviderConfig({
  AQUARIUM_QA_RESEARCH_AI_API_KEY:'local-ollama-only',
  AQUARIUM_QA_RESEARCH_AI_BASE_URL:'http://127.0.0.1:11434/v1',
  AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.5:9b',
});
assert.equal(isOrdinaryFishSleepSourceNavigation(question),true);
let discoveryNetworkCalls=0;
const noDiscoveryFetch:typeof fetch=async()=>{discoveryNetworkCalls++;throw Error('Exact safe source navigation must not invoke model/search/third-party HTTP');};
const found=await discoverAquariumQaExternalUrls(request,local,noDiscoveryFetch);
assert.equal(discoveryNetworkCalls,0,'Known verified source navigation must be model-provider independent');
assert.equal(found.model,'verified-fish-sleep-source-navigation');
assert.deepEqual(found.urls,[FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,FISH_SLEEP_SOURCE_NAVIGATION_URLS.review]);
// The route is navigation only; it does not imply citation approval.
// Preserved exclusions must keep the medical and species-specific paths separate.
for(const bad of [
  '鱼晚上一直不动而且急促喘气怎么办',
  '鱼关灯后不动还侧翻，是在睡觉吗？',
  '鼠鱼关灯后不动是不是睡觉',
  '鱼关灯后不动好几天了',
  '鱼关灯后不动可以直接加药吗',
  '鱼没有关灯却躺着不动',
])assert.equal(isOrdinaryFishSleepSourceNavigation(bad),false,bad);
console.log('M0_12_PROVIDER_INDEPENDENT_EXACT_SOURCE_NAVIGATION=PASS local qwen config direct verified NOAA navigation; 0 model discovery calls, 6 scope negatives');
