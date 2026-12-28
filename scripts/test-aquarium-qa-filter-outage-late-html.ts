import assert from 'node:assert/strict';
import {runAquariumQaExternalEvidenceWithBailian,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES as refs}
 from '../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';
const q='停电好几个小时后，森森304B桶滤里硝化菌会不会死？来电能不能直接开启？';
const quote='The issue with hang-on-back (HOB) and canister filters is that the filter media compartment does not hold a lot of water or oxygen.';
const mockedHtml='<html><head><title>Aquarium power outages</title></head><body>'+
 '<nav>'+('shop navigation category links filler '.repeat(8200))+'</nav>'+
 '<article><h2>After the Power Comes On</h2><p>'+quote+'</p><p>Remove filter media from the filter during extended outages and observe fish carefully.</p></article>'+
 '</body></html>';
assert.ok(mockedHtml.length>250000&&mockedHtml.length<600000);
const config=buildAquariumQaNetworkProviderConfig({AI_API_KEY:'mock',AI_BASE_URL:'https://model.example/v1',AI_MODEL:'mock'});
let extracted=0,actualGet=0;
const fake:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url===refs.outage){actualGet++;return new Response(mockedHtml,{status:200,headers:{'content-type':'text/html'}});}
 if(url==='https://model.example/v1/chat/completions'){
  const body=JSON.parse(String(init?.body||'{}')) as {max_tokens:number,messages:Array<{content:string}>};
  assert.equal(body.max_tokens,1800);
  extracted++;
  const prompt=body.messages.map(x=>x.content).join('\n');
  assert.ok(prompt.includes(quote),'late-original-HTML excerpt must contain this EXACT quote');
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
   sourceUrl:refs.outage,claim:'Extended canister outage may limit filter-media oxygen.',
   evidenceText:quote,queryRelevance:'direct',claimSupport:'supports'
  }]})}}]}),{status:200});
 }
 throw Error('Unexpected external URL '+url);
};
const result=await runAquariumQaExternalEvidenceWithBailian(q,{config,fetchImpl:fake,maxExternalResults:1});
assert.equal(actualGet,1);
assert.equal(extracted,1);
assert.equal(result.providerDiagnostics.extractionAudit?.acceptedCount,1);
assert.equal(result.runtime.evidence.length,1);
assert.equal(result.runtime.evidence[0]!.sourceTier,'trusted');
assert.equal(result.runtime.evidence[0]!.authorityUse,'citation_only');
assert.equal(result.runtime.evidence[0]!.reviewStatus,'unknown');
assert.equal(result.runtime.resolved.answerMode,'evidence_answer');
console.log('FILTER_OUTAGE_LATE_HTML_ORIGINAL_QUOTE_PASS, 1 original, exact quote, no authority promotion');
