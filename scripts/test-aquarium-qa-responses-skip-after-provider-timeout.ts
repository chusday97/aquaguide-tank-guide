import assert from 'node:assert/strict';
import {
  discoverAquariumQaExternalUrls,
  type AquariumQaNetworkProviderConfig,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const cfg: AquariumQaNetworkProviderConfig={
 apiKey:'fixture',baseUrl:'https://dashscope.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',
 model:'deepseek-v4.1-flash-1017',fallbackModels:['deepseek-v4-pro-0813'],
 timeoutMs:5000,searchTimeoutMs:5000,fetchTimeoutMs:5000,
 maxSearchCandidates:6,maxFetchedSources:3,maxSourceChars:7000,searchStrategy:'turbo'
};
const question={query:'freshwater aquarium plant leaves holes yellowing',risk:'low' as const,requiredTier:'trusted' as const,maxResults:3};
const run=async(config:AquariumQaNetworkProviderConfig,expectedResponses:number)=>{
 let responses=0,legacy=0;
 const fake:typeof fetch=async(input,init)=>{
   const url=String(input);
   if(url.includes('/europepmc/webservices/rest/search')){
     return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
   }
   if(url==='https://api.tavily.com/search'){
     return new Response(JSON.stringify({results:[]}),{status:200});
   }
   if(url.endsWith('/responses')){
     responses++;
     // current Alibaba /responses spent 20s per model, never produced sources
     return new Response(JSON.stringify({error:{message:'unsupported'}}),{status:400});
   }
   if(url.endsWith('/chat/completions')){
     legacy++;
     assert.equal(JSON.parse(String(init?.body||'{}')).enable_search,true);
     return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
       candidates:[{url:'https://oceanservice.noaa.gov/facts/fish-sleep.html'}],
       academicQueries:[],
     })}}]}),{status:200});
   }
   throw new Error('unexpected network '+url);
 };
 const result=await discoverAquariumQaExternalUrls(question,config,fake);
 assert.equal(responses,expectedResponses,'only proven unresponsive provider route should skip /responses');
 assert.equal(legacy,1,'fallback legacy search must remain available');
 assert.ok(result.urls.includes('https://oceanservice.noaa.gov/facts/fish-sleep.html'));
};
await run(cfg,0);
await run({...cfg,baseUrl:'https://other-provider.example/v1'},2);
await run({...cfg,model:'some-other-model',fallbackModels:[]},1);
console.log('QA_NO_USELESS_RESPONSES_SEARCH=PASS verified Alibaba model pair skips timed-out route; other providers/models unchanged');
