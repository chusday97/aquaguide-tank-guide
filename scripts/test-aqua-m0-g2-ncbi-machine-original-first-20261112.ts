import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {retrieveBailianAquariumQaExternalEvidence} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
const selected=selectAquaSymptomResearch({AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT:'1'});
assert.ok(selected);
const quote='Fish are often subjected to a variety of physical, chemical, and biological stresses that could damage the surface of the fish.';
const xml='<pmc-articleset><article><front><article-meta><article-id pub-id-type="pmcid">PMC9656208</article-id><permissions><license><license-p>Creative Commons Attribution 4.0</license-p></license></permissions></article-meta></front><body><sec><title>Surface damage</title><p>'+quote+'</p><p>'+'The body surface has many visible structures. '.repeat(8)+'</p></sec></body></article></pmc-articleset>';
const calls:string[]=[];const fake:typeof fetch=async(input,init)=>{
 const url=String(input);calls.push(url);
 if(url.includes('/efetch.fcgi')&&url.includes('PMC9656208'))return new Response(xml,{status:200,headers:{'content-type':'text/xml; charset=UTF-8'}});
 if(url.includes('/efetch.fcgi'))return new Response('not found',{status:404,headers:{'content-type':'text/plain'}});
 if(url.includes('pmc.ncbi.nlm.nih.gov/articles/'))throw new Error('UNNECESSARY_PMC_HTML_FIRST');
 if(url.endsWith('/chat/completions'))return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
  sourceUrl:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9656208/',
  claim:'Fish surface symptoms may involve physical, chemical or biological stress; this cannot determine a specific diagnosis.',
  evidenceText:quote,queryRelevance:'direct',claimSupport:'supports'
 }]})}}]}),{status:200,headers:{'content-type':'application/json'}});
 throw Error('UNEXPECTED_NETWORK_TARGET:'+url);
};
const result=await retrieveBailianAquariumQaExternalEvidence({
 query:'观赏鱼体表出现异常斑块可能涉及哪些环境压力？',risk:'low',requiredTier:'trusted',maxResults:2,
},selected!.config,fake);
assert.ok(result.items.length>=1,JSON.stringify(result.diagnostics));
assert.ok(result.diagnostics.sourceFetches.some(x=>x.usedNcbiHydration&&x.status==='verified'));
assert.equal(result.diagnostics.sourceFetches.find(x=>x.status==='verified')?.sourceContentSha256,createHash('sha256').update(xml).digest('hex'));
assert.equal(result.diagnostics.sourceFetches.find(x=>x.status==='verified')?.sourceDocumentFormat,'ncbi_pmc_fulltext_xml');
assert.equal(result.items[0]?.evidenceText,quote);
assert.equal(result.items[0]?.sourceContext?.licenseId,'CC-BY-4.0');
assert.equal(result.items[0]?.sourceContext?.sourceContentSha256,
 createHash('sha256').update(xml).digest('hex'));
assert.ok(result.items[0]?.sourceContext?.windows.some(w=>w.text.includes(quote)),
 'verified PMC full-text context window must accompany the exact short quote');
assert.ok(calls.find(x=>x.includes('/efetch.fcgi')));
assert.ok(!calls.find(x=>x.includes('pmc.ncbi.nlm.nih.gov/articles/PMC9656208/'))); // second fallback candidate may still try HTML
// Fail closed with distinct diagnostics: network timeout is not
// confused with wrong PMCID or absent CC BY rights.
const sourceRequest={
 query:'观赏鱼体表出现异常斑块可能涉及哪些环境压力？',
 risk:'low' as const,requiredTier:'trusted' as const,maxResults:2,
};
for(const [corrupt,reason] of [
 [xml.replace('>PMC9656208</article-id>','>PMC0000000</article-id>'),
  'pmc_machine_readable_article_id_mismatch'],
 [xml.replace('Creative Commons Attribution 4.0','All rights reserved'),
  'pmc_machine_readable_ccby_license_not_verified'],
] as const){
 const badFetch:typeof fetch=async(input)=>{
  const url=String(input);
  if(url.includes('/efetch.fcgi')&&url.includes('PMC9656208'))
   return new Response(corrupt,{status:200,headers:{'content-type':'text/xml'}});
  if(url.includes('/efetch.fcgi'))
   return new Response('not found',{status:404,headers:{'content-type':'text/plain'}});
  throw Error('NO_MODEL_OR_HTML_FOR_BAD_SOURCE');
 };
 const bad=await retrieveBailianAquariumQaExternalEvidence(sourceRequest,selected!.config,badFetch);
 assert.equal(bad.items.length,0);
 assert.equal(bad.diagnostics.fetchedSourceCount,0);
 assert.ok(bad.diagnostics.sourceFetches.some(x=>x.reason===reason));
 assert.ok(bad.diagnostics.sourceFetches.every(x=>!x.sourceContentSha256));
}
const timedFetch:typeof fetch=async(input)=>{
 if(String(input).includes('/efetch.fcgi'))
  throw new DOMException('local source fetch deadline','TimeoutError');
 throw Error('NO_MODEL_OR_HTML_ON_TIMEOUT');
};
const timeout=await retrieveBailianAquariumQaExternalEvidence(sourceRequest,selected!.config,timedFetch);
assert.equal(timeout.items.length,0);
assert.equal(timeout.diagnostics.fetchedSourceCount,0);
assert.ok(timeout.diagnostics.sourceFetches.every(x=>
 x.status==='network_error'&&x.reason==='pmc_machine_readable_source_timeout'
 &&typeof x.elapsedMs==='number'));
console.log('AQUA_PMC_MACHINE_READABLE_ORIGINAL_SHA_EXCERPT_PASS',JSON.stringify({
 fetched:result.diagnostics.fetchedSourceCount,sha:result.diagnostics.sourceFetches[0]?.sourceContentSha256?.slice(0,16),
 classifiedNegativeCauses:['article_id_mismatch','license_not_verified','network_source_timeout'],
}));
