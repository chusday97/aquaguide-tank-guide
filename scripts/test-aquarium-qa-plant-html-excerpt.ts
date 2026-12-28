import assert from 'node:assert/strict';
import {
 buildAquariumQaNetworkProviderConfig,runAquariumQaExternalEvidenceWithBailian,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {AQUARIUM_PLANT_REFERENCE_URLS as urls} from '../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';
const question='皇冠草整体在生长，但总有几片叶子发黄、长破洞，缸里有异形鱼，是啃的还是缺肥？';
const nutritionQuote='Potassium deficiency causes older plant leaves to develop distinctive pinholes with yellow margins.';
const grazingQuote='Unfortunately, some aquarium inhabitants, including some fish, will eat plants.';
const html=(quote:string)=>'<html><head><title>Aquarium Plant Guide</title></head><body>'+
 '<div data-hydration="fake">'+('x'.repeat(265000))+'</div><main><article><h1>Planted tank</h1><p>'+quote+
 '</p><p>Other aquarium guidance describing aquatic leaves and nutrient changes.</p></article></main></body></html>';
const env={AI_API_KEY:'offline-mock',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'mock',
 AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES:'2'};
const config=buildAquariumQaNetworkProviderConfig(env);
let extracted=0, docFetch=0, injectUnsupportedFertilizerClaim=false;
const mock:typeof fetch=async(input,init)=>{
 const u=String(input);
 if(u==='https://api.tavily.com/search')return new Response(JSON.stringify({results:[]}),{status:200});
 if(u.includes('/europepmc/webservices/rest/search'))return new Response(JSON.stringify({resultList:{result:[]}}),{status:200});
 if(u===urls.leafNutrients||u===urls.grazerContext){
  docFetch++;
  return new Response(html(u===urls.leafNutrients?nutritionQuote:grazingQuote),
   {status:200,headers:{'content-type':'text/html'}});
 }
 if(u==='https://model.example/v1/chat/completions'){
  const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number,messages:Array<{content:string}>};
  if(body.max_tokens===160)return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({
   query:'皇冠草 叶子发黄 破洞 异形鱼 啃食 缺肥',
  })}}]}),{status:200});
  if(body.max_tokens===1800){
   extracted++;
   const prompt=body.messages.map(m=>m.content).join('\n');
   assert.ok(prompt.includes(nutritionQuote),'must include actual nutrient paragraph beyond original 250k HTML');
   assert.ok(prompt.includes(grazingQuote),'must include actual grazer paragraph beyond original 250k HTML');
   const items=[
    {sourceUrl:urls.leafNutrients,claim:injectUnsupportedFertilizerClaim
      ? 'Pinholes mean potassium deficiency, so the article recommends immediately increasing the dosage of an all-in-one fertilizer.'
      : 'Small pinholes on older leaves can be a sign of nutrient deficiency.',
      evidenceText:nutritionQuote,queryRelevance:'direct',claimSupport:'supports'},
    {sourceUrl:urls.grazerContext,claim:'Some fish species consume aquatic plants.',
      evidenceText:grazingQuote,queryRelevance:'direct',claimSupport:'supports'},
   ];
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items})}}]}),{status:200});
  }
 }
 throw new Error('unexpected fetch '+u);
};
const r=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:mock,maxExternalResults:2});
assert.equal(docFetch,2);
assert.equal(extracted,1);
assert.equal(r.providerDiagnostics.fetchedSourceCount,2);
assert.equal(r.runtime.evidence.length,2);
assert.equal(r.runtime.resolved.answerMode,'evidence_answer');
assert.deepEqual(r.runtime.evidence.map(e=>e.source.url),[urls.leafNutrients,urls.grazerContext]);
for(const item of r.runtime.evidence){
 assert.equal(item.sourceTier,'trusted');
 assert.equal(item.authorityUse,'citation_only');
 assert.equal(item.reviewStatus,'unknown');
 assert.equal(item.queryRelevance,'direct');
 assert.equal(item.claimSupport,'supports');
}
injectUnsupportedFertilizerClaim=true;
const inflated=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:mock,maxExternalResults:2});
assert.equal(inflated.runtime.evidence.length,2,'one inflated claim must not block an otherwise valid quoted observation');
assert.equal(inflated.runtime.evidence[0].source.url,urls.leafNutrients);
assert.equal(inflated.runtime.evidence[0].evidenceText,nutritionQuote);
assert.doesNotMatch(inflated.runtime.evidence[0].claim,/recommend|increas|dosage|all-in-one fertilizer/i,
  'unquoted fertilizer intervention must not be promoted as an evidence-backed claim');
console.log('AQ_PLANT_CLAIM_EXCERPT_ACTION_CEILING_PASS source stays available; unsupported dose claim absent');
console.log('AQ_PLANT_LATE_HTML_SOURCE_QUOTE_PASS: 2 original source HTML pages, 2 matched verbatim extracts, 0 authority promotion');
