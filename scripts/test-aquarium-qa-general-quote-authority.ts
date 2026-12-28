import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES as sources}
 from '../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';

const question='外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？';
const sourceUrl=sources.nightly; // different topic + source from previous canister / planted-tank fixes
const quote='The filter must remain on 24 hours a day. Turning it off will kill beneficial bacteria and upset the aquarium balance.';
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'offline',AI_BASE_URL:'https://mock.example/v1',AI_MODEL:'mock',
});
for(const scenario of ['inflated','faithful','quoted_actual_action'] as const){
 const actualQuote=scenario==='quoted_actual_action'?'The filter should be kept running at night; turn the unit off before inspecting its electrical power cable.':quote;
 const modelClaim=scenario==='inflated'
   ?'The filter must remain on, so double the bacteria supplement dose, add a second filter and immediately replace any noisy impeller.'
   :scenario==='faithful'
   ?'Keeping a filter running all day preserves water circulation and useful bacteria.'
   :'Turn the electrical unit off before checking the cable.';
 let httpFetches=0;
 const mock:typeof fetch=async(input)=>{
  const url=String(input);
  if(url===sourceUrl){
   httpFetches++;
   return new Response('<html><title>Aquarium filter instructions</title><article><p>'+actualQuote+
    '</p><p>Keeping the filter active maintains water flow for aquatic animals.</p></article></html>',
    {status:200,headers:{'content-type':'text/html'}});
  }
  if(url==='https://mock.example/v1/chat/completions'){
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
    sourceUrl,claim:modelClaim,evidenceText:actualQuote,
    queryRelevance:'direct',claimSupport:'supports',
   }]})}}]}),{status:200});
  }
  throw Error('unexpected URL '+url);
 };
 const r=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:mock,maxExternalResults:1});
 assert.equal(httpFetches,1);
 assert.equal(r.runtime.evidence.length,1);
 assert.deepEqual(r.runtime.evidence.map(x=>x.source.url),[sourceUrl]);
 assert.equal(r.runtime.evidence[0]?.evidenceText,actualQuote);
 assert.equal(r.runtime.evidence[0]?.claim,actualQuote,
  'original verified passage, not any AI interpretation, is the cited claim for every original URL');
 assert.equal(r.runtime.resolved.answerMode,'evidence_answer');
 console.log('GENERAL_ORIGINAL_QUOTE_IS_CLAIM_PASS',scenario);
}
