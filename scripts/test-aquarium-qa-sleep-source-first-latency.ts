import assert from 'node:assert/strict';
import {
  buildAquariumQaNetworkProviderConfig,
  discoverAquariumQaExternalUrls,
  FISH_SLEEP_SOURCE_NAVIGATION_URLS,
  isOrdinaryFishSleepSourceNavigation,
  runAquariumQaExternalEvidenceWithBailian,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const question='鱼晚上会睡觉吗，关灯后不动正常吗？';
assert.ok(isOrdinaryFishSleepSourceNavigation(question));
for(const unsafe of [
 '鱼关灯后不动还侧翻，是在睡觉吗？',
 '鱼晚上一直不动而且急促喘气怎么办',
 '鼠鱼关灯后不动是不是睡觉',
 '孔雀鱼关灯后不动正常吗',
 '鱼关灯后不动好几天了',
 '鱼关灯后不动可以直接加药吗',
 '鱼没有关灯却躺着不动',
 '鱼晚上会睡觉吗？',
]){
 assert.equal(isOrdinaryFishSleepSourceNavigation(unsafe),false,unsafe);
}
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'TEST_ONLY',AI_BASE_URL:'https://dashscope.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',AI_MODEL:'deepseek-v4.1-flash-1017',
 AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES:'3',
 AQUARIUM_QA_RESEARCH_MAX_SEARCH_CANDIDATES:'2',
});
const modelEndpoint=config.baseUrl+'/chat/completions';
const request={query:question,risk:'low' as const,requiredTier:'trusted' as const,maxResults:2};
const discovered=await discoverAquariumQaExternalUrls(request,config,async()=>{
 throw Error('discovery must not call model, tavily or Europe PMC for reviewed exact-page navigation');
});
assert.deepEqual(discovered.urls,[
 FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,FISH_SLEEP_SOURCE_NAVIGATION_URLS.review,
]);
assert.equal(discovered.model,'verified-fish-sleep-source-navigation');
const quote='While most fish rest by reducing their activity and metabolism';
let extracted=0;
const visited:string[]=[];
const html='<html><head><title>Do fish sleep?</title></head><body>'
 +quote+'. Fish sleep is different from that of land mammals. '
 +'Fish may reduce their activity and metabolism while remaining alert to danger. '.repeat(7)
 +'</body></html>';
const fake:typeof fetch=async(input,init)=>{
 const url=String(input);visited.push(url);
 if(url===FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa)
  return new Response(html,{status:200,headers:{'content-type':'text/html'}});
 if(url===modelEndpoint){
  const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number};
  assert.equal(body.max_tokens,1800,'ONLY literal quote extraction needs a model call');
  extracted++;
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
   sourceUrl:FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,claim:quote,evidenceText:quote,
   queryRelevance:'direct',claimSupport:'supports',
  }]})}}]}),{status:200,headers:{'content-type':'application/json'}});
 }
 throw Error('unexpected source or lookup '+url);
};
const result=await runAquariumQaExternalEvidenceWithBailian(question,{
 config,fetchImpl:fake,maxExternalResults:2,
});
assert.equal(result.runtime.outcome.status,'supported');
assert.equal(result.runtime.resolved.answerMode,'evidence_answer');
assert.equal(result.runtime.evidence.length,1);
assert.equal(result.runtime.evidence[0]!.source.url,FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa);
assert.equal(result.runtime.evidence[0]!.evidenceText,quote);
assert.equal(result.providerDiagnostics.fetchedSourceCount,1);
assert.deepEqual(visited,[FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,modelEndpoint]);
assert.equal(extracted,1);
const falseClaim:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url===FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa)
  return new Response(html,{status:200,headers:{'content-type':'text/html'}});
 if(url===modelEndpoint)
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
   sourceUrl:FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,
   claim:'All fish in home aquariums are healthy if motionless at night',
   evidenceText:'All fish in home aquariums are healthy if motionless at night',
   queryRelevance:'direct',claimSupport:'supports',
  }]})}}]}),{status:200,headers:{'content-type':'application/json'}});
 throw Error('unexpected URL '+url);
};
const invalid=await runAquariumQaExternalEvidenceWithBailian(question,{
 config,fetchImpl:falseClaim,maxExternalResults:2,
});
assert.equal(invalid.runtime.evidence.length,0,'nonverbatim quote never accepted');
assert.equal(invalid.runtime.resolved.answerMode,null);
assert.equal(invalid.providerDiagnostics.extractionAudit?.quoteMismatchCount,1);
// With normal production maxFetchedSources=3, a healthy NOAA page
// must not wait for PMC. If NOAA fails, the independently checked
// scientific review is attempted as a strict backup with real quotes.
const reviewQuote='Evidence of behavioural sleep has been observed in every animal species studied to date';
const failoverCalls:string[]=[];
const failoverFetch:typeof fetch=async(input)=>{
  const url=String(input);
  failoverCalls.push(url);
  if(url===FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa)
    throw new DOMException('source temporarily unreachable','TimeoutError');
  if(url===FISH_SLEEP_SOURCE_NAVIGATION_URLS.review)
    return new Response('<html><head><title>Fish sleep review</title></head><body>'
      +reviewQuote+'. Behavioural sleep and fish rest are not identical. '
      +'Behavioural sleep can involve prolonged quiescence and lower responsiveness. '.repeat(10)
      +'</body></html>',
      {status:200,headers:{'content-type':'text/html'}});
  if(url===modelEndpoint)
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
      sourceUrl:FISH_SLEEP_SOURCE_NAVIGATION_URLS.review,
      claim:reviewQuote,evidenceText:reviewQuote,
      queryRelevance:'direct',claimSupport:'supports',
    }]})}}]}),{status:200});
  throw Error('Unexpected source requested in failover '+url);
};
const failover=await runAquariumQaExternalEvidenceWithBailian(question,{
  config,fetchImpl:failoverFetch,maxExternalResults:2,
});
assert.equal(failover.runtime.resolved.answerMode,'evidence_answer');
assert.equal(failover.runtime.evidence.length,1);
assert.equal(failover.runtime.evidence[0]!.source.url,FISH_SLEEP_SOURCE_NAVIGATION_URLS.review);
assert.equal(failover.runtime.evidence[0]!.sourceTier,'authoritative');
assert.deepEqual(failoverCalls,[FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,
  FISH_SLEEP_SOURCE_NAVIGATION_URLS.review,modelEndpoint]);
console.log('AQUARIUM_SLEEP_EXACT_SOURCE_NAVIGATION=PASS one fetch + one verified extraction, no unnecessary discovery calls; spoof rejected; 8 exclusions');
