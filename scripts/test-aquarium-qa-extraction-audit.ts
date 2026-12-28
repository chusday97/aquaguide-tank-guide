import assert from 'node:assert/strict';
import {runAquariumQaExternalEvidenceWithBailian,buildAquariumQaNetworkProviderConfig,recoverAquaTypographyOriginal}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {EXTERNAL_CANISTER_NOISE_REFERENCE_URLS as refs}from '../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';
const question='新买的桶滤出水正常但马达一直嗡嗡响，偶尔吐气泡，排过气还是响，应该检查哪里？';
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'offline',AI_BASE_URL:'https://provider.example/v1',AI_MODEL:'mock',
});
const passage='Air bubbles trapped in a canister filter may produce a humming noise during operation.';
const html='<html><head><title>External filter noise</title></head><body><main><h1>Filter noise troubleshooting</h1><p>'+passage+'</p>'+('For an external aquarium filter a general troubleshooting source. '.repeat(18))+'</main></body></html>';
for(const scenario of ['empty','fabricated_quote','different_url','verified_quote']){
 const fetchImpl:typeof fetch=async(input,init)=>{
  const url=String(input);
  if(Object.values(refs).some(reference=>reference===url))return new Response(html,{status:200,headers:{'content-type':'text/html'}});
  if(url==='https://provider.example/v1/chat/completions'){
    const data=scenario==='empty'?{items:[]}:
    {items:[{sourceUrl:scenario==='different_url'?'https://forum.invalid/fake':refs.allPond,
      claim:'Air inside a filter may produce humming noises.',
      evidenceText:scenario==='fabricated_quote'?'This fabricated citation never occurs in the original document.':passage,
      queryRelevance:'direct',claimSupport:'supports'}]};
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(data)}}]}),{status:200});
  }
  throw Error('Unexpected network '+url);
 };
 const out=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl,maxExternalResults:3});
 const audit=out.providerDiagnostics.extractionAudit;
 assert.ok(audit,'bounded extraction category counts are mandatory for successful fetches');
 assert.equal(audit.proposedCount,scenario==='empty'?0:1);
 assert.equal(audit.unknownSourceCount,scenario==='different_url'?1:0);
 assert.equal(audit.quoteMismatchCount,scenario==='fabricated_quote'?1:0);
 assert.equal(audit.acceptedCount,scenario==='verified_quote'?1:0);
 assert.equal(out.runtime.evidence.length,scenario==='verified_quote'?1:0);
 console.log('QA_EXTERNAL_EXTRACTION_FAILURE_CLASSIFIED',scenario,JSON.stringify(audit));
}

// Typography navigation must return an exact, unique original, never model prose.
const literal='Air bubbles in the filter can cause noise — do not open it while running.';
const variant=literal.replace('—','-');
assert.equal(recoverAquaTypographyOriginal(literal,variant),literal);
assert.equal(recoverAquaTypographyOriginal(literal,variant.replace('do not','do')),null);
assert.equal(recoverAquaTypographyOriginal(literal,variant.replace('noise','overheating')),null);
assert.equal(recoverAquaTypographyOriginal(literal+' '+literal,variant),literal);
assert.equal(recoverAquaTypographyOriginal(literal+' '+variant,variant),null);
assert.equal(recoverAquaTypographyOriginal('Do not run for 5 hours — check the power.', 'Do not run for 6 hours - check the power.'),null);
console.log('QA_TYPOGRAPHY_LITERAL_RECOVERY_PASS');

