import assert from 'node:assert/strict';
import {
  buildAquariumQaNetworkProviderConfig,
  normalizeAquariumQaExternalSearchQuery,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const config=buildAquariumQaNetworkProviderConfig({
  AI_API_KEY:'local-test-placeholder',
  AI_BASE_URL:'https://model.example/v1',
  AI_MODEL:'deepseek-v4.1-flash-1017',
});
let calls=0;
const fakeTranslation: typeof fetch=async(input,init)=>{
  assert.equal(String(input),'https://model.example/v1/chat/completions');
  const request=JSON.parse(String(init?.body||'{}'));
  assert.equal(request.max_tokens,160);
  calls++;
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
    query:'Do fish sleep at night, and is it normal for them to be motionless after lights out?',
  })}}]}),{status:200,headers:{'content-type':'application/json'}});
};
const makeReq=(query:string)=>({
  query,risk:'low' as const,requiredTier:'trusted' as const,maxResults:3,
});

const target=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鱼晚上会睡觉吗，关灯后不动正常吗？'),config,fakeTranslation);
assert.equal(target,'fish sleep behavior',
  'Explicit fish sleep and inactivity should target behavior rather than unrelated night-light pollution literature.');
const similar=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鱼睡觉的时候一直不游动吗？'),config,fakeTranslation);
assert.equal(similar,'fish sleep behavior');
const unrelated=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鱼受伤了在缸底不动，怎么处理？'),config,fakeTranslation);
assert.notEqual(unrelated,'fish sleep behavior','injury signs are never rewritten into sleep behavior');
const speciesSpecific=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鼠鱼睡觉时不动，是否说明它没生病？'),config,fakeTranslation);
assert.notEqual(speciesSpecific,'fish sleep behavior','species- and disease-specific query must not be generalized into all fish');
const dangerous=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鱼关灯后不动还侧翻，这是在睡觉吗？'),config,fakeTranslation);
assert.notEqual(dangerous,'fish sleep behavior','distress or injury signs must never be normalized into routine sleep');
const plain=await normalizeAquariumQaExternalSearchQuery(
  makeReq('鱼晚上会睡觉吗？'),config,fakeTranslation);
assert.notEqual(plain,'fish sleep behavior','do not force sleep behavior for unrelated general question');
const ascii=await normalizeAquariumQaExternalSearchQuery(
  makeReq('fish sleep disease treatment'),config,fakeTranslation);
assert.equal(ascii,'fish sleep disease treatment','English direct query must not require a model');
assert.equal(calls,6,'only non-ASCII queries need model translation');
console.log('AQUARIUM_SLEEP_OBSERVATION_SEARCH_INTENT_PASS: 2 positives, 5 exclusions, original query safety retained');
