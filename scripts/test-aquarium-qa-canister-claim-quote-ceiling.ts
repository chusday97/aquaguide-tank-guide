import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {EXTERNAL_CANISTER_NOISE_REFERENCE_URLS as urls}
 from '../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';

const question='新买的桶滤出水正常但马达一直嗡嗡响，偶尔吐气泡，排过气还是响，应该检查哪里？';
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'offline',AI_BASE_URL:'https://mock.example/v1',AI_MODEL:'mock',
});
const allPondQuote='A damaged or unbalanced impeller is one of the most common causes of loud noises. It may rattle, vibrate, or make a grinding sound when the filter is running.';
const proShrimpQuote='Noisy or inconsistent pumping is usually caused by air lock-ins or incorrect priming of the filter.';
const allPondMaintenance='Inspect the impeller for cracks and debris after turning off the equipment.';
const page=(quote:string)=>'<html><head><title>External filter troubleshooting</title></head><body><article><h1>External aquarium filter</h1><p>'+quote+'</p><p>Water and filtration are important in the aquarium.</p></article></body></html>';
for(const scenario of ['inflated','real_shakes','quoted_intervention','safe_cause'] as const){
 let fetches=0,extractionCalls=0;
 const mock:typeof fetch=async(input,init)=>{
  const url=String(input);
  if(url===urls.allPond||url===urls.proShrimp){
   fetches++;
   return new Response(page(url===urls.allPond
      ? allPondQuote+(scenario==='quoted_intervention'?' '+allPondMaintenance:'')
      : proShrimpQuote),{status:200,headers:{'content-type':'text/html'}});
  }
  if(url==='https://mock.example/v1/chat/completions'){
   extractionCalls++;
   const claims=scenario==='inflated'?
   [
    'A damaged impeller may cause rattling, so users should inspect cracks, debris and worn grommets.',
    'Air locks or incorrect priming can cause noise; users should try shaking and re-priming the filter and replacing the impeller.',
   ]:scenario==='real_shakes'?
   [allPondQuote,
    'Noisy or inconsistent pumping is usually caused by air lock-ins or incorrect priming, and air lock-ins can be resolved with a few presses of the primer button and a few shakes of the canister.']
   :scenario==='quoted_intervention'?
   [
    'Inspect the impeller for cracks and debris after turning off the equipment.',
    'Noisy or inconsistent pumping may be caused by air lock-ins or incorrect priming.',
   ]:[
    'A damaged or unbalanced impeller may cause rattling, vibrating and grinding noises.',
    'Noisy pumping may be caused by air lock-ins or incorrect priming.',
   ];
   const data={items:[{sourceUrl:urls.allPond,claim:claims[0],
       evidenceText:scenario==='quoted_intervention'?allPondMaintenance:allPondQuote,
       queryRelevance:'direct',claimSupport:'supports'},
      {sourceUrl:urls.proShrimp,claim:claims[1],evidenceText:proShrimpQuote,
       queryRelevance:'direct',claimSupport:'supports'}]};
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(data)}}]}),{status:200});
  }
  throw Error('Unexpected URL '+url);
 };
 const out=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:mock,maxExternalResults:2});
 assert.equal(fetches,2);
 assert.equal(extractionCalls,1);
 assert.equal(out.runtime.evidence.length,2,'verified observations must remain eligible');
 const [first,second]=out.runtime.evidence;
 assert.deepEqual(out.runtime.evidence.map(e=>e.source.url),[urls.allPond,urls.proShrimp]);
 if(scenario==='inflated'){
  assert.equal(first!.claim,allPondQuote,'unquoted inspection/check instructions must not enter claim context');
  assert.equal(second!.claim,proShrimpQuote,'unquoted re-priming/impeller replacement must not enter claim context');
 } else if(scenario==='real_shakes'){
  assert.equal(first!.claim,allPondQuote);
  assert.equal(second!.claim,proShrimpQuote,'a primer button and a few shakes are not mentioned in the quote');
 } else if(scenario==='quoted_intervention'){
  assert.equal(first!.claim,allPondMaintenance,'a genuinely quoted maintenance line may remain cited as third-party context');
  assert.equal(second!.claim,proShrimpQuote,'even a faithful paraphrase must not replace the proven original quotation as authority');
 } else {
  assert.equal(first!.claim,allPondQuote,'faithful paraphrase may inform writing but cannot be primary evidence');
  assert.equal(second!.claim,proShrimpQuote,'quote stays authoritative even for a benign paraphrase');
 }
 assert.equal(out.runtime.resolved.answerMode,'evidence_answer');
 console.log('CANISTER_QUOTE_TO_CLAIM_PASS',scenario);
}
