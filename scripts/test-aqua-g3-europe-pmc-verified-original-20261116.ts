/** General PMC original-identity + licence gate, not an article FAQ.
 * Tests one arbitrary PMCID and the SAME original under adversarial
 * identity/licence/network substitutions, no ModelScope or inference.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fetchAquaG3EuropePmcVerifiedOriginal,fetchExternalDocument,
 buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const article='PMC7777777';
const original='https://pmc.ncbi.nlm.nih.gov/articles/'+article+'/';
const text='This is a public scientific publisher original paragraph with observable conditions and implications for aquatic systems. '.repeat(4);
const make=(pmcid=article,licence='https://creativecommons.org/licenses/by/4.0/')=>
 '<article><front><article-meta>'
 +'<article-id pub-id-type="pmcid">'+pmcid+'</article-id>'
 +'<permissions><license><license-p>'+licence+'</license-p></license></permissions>'
 +'</article-meta></front><body><sec><p>'+text+'</p></sec></body></article>';
const response=(xml:string,status=200,type='application/xml')=>
 new Response(xml,{status,headers:{'content-type':type}});
const record:{urls:string[]}={urls:[]};
const success:typeof fetch=async u=>{record.urls.push(String(u));return response(make())};
const accepted=await fetchAquaG3EuropePmcVerifiedOriginal(original,success,7000);
assert.equal(accepted.ok,true);
if(accepted.ok){
 assert.equal(accepted.sha256,createHash('sha256').update(make()).digest('hex'));
 assert.ok(accepted.text.includes('aquatic systems'));
 assert.equal(accepted.representationUrl,
  'https://www.ebi.ac.uk/europepmc/webservices/rest/'+article+'/fullTextXML');
}
assert.equal(record.urls.length,1);
const failure=async(f:typeof fetch,reason:string)=>{
 const result=await fetchAquaG3EuropePmcVerifiedOriginal(original,f,7000);
 assert.equal(result.ok,false,reason);
 if(result.ok===false)assert.equal(result.reasonCode,reason);
};
await failure(async()=>response(make('PMC7777778')),
 'europe_pmc_original_article_id_mismatch');
await failure(async()=>response(make(article,'https://creativecommons.org/licenses/by-nc/4.0/')),
 'europe_pmc_original_license_not_ccby4');
await failure(async()=>response(make(article,'copyright all rights reserved')),
 'europe_pmc_original_license_not_ccby4');
await failure(async()=>response('<html><body>publisher web page</body></html>',200,'text/html'),
 'europe_pmc_original_not_xml');
await failure(async()=>response('<html>limited</html>',200,'application/xml'),
 'europe_pmc_original_xml_invalid');
await failure(async()=>response(make(),203),
 'europe_pmc_original_http_203');
const unsafe=await fetchAquaG3EuropePmcVerifiedOriginal(
 'https://evil.example/articles/'+article+'/',success);
assert.equal(unsafe.ok,false);
assert.equal(record.urls.length,1,'invalid host never triggers a network request');
const status=await fetchAquaG3EuropePmcVerifiedOriginal(
 original,async()=>{throw new DOMException('deadline','TimeoutError')});
assert.equal(status.ok,false);
if(status.ok===false){
 assert.equal(status.network,true);
 assert.equal(status.reasonCode,'europe_pmc_original_source_timeout');
}
// Verify the *actual G3 original-fetch route* does not stop at a valid
// XML request or silently promote it to a four-axis-approved claim.
const cfg={...buildAquariumQaNetworkProviderConfig(),
 exactOriginalAnchorRecoveryForG3:true};
const actualRoute=await fetchExternalDocument(original,'trusted',['aquatic'],cfg,success);
assert.equal(actualRoute.diagnostic.status,'verified');
assert.equal(actualRoute.diagnostic.sourceDocumentFormat,'europe_pmc_fulltext_xml');
assert.equal(actualRoute.diagnostic.sourceContentSha256,
 createHash('sha256').update(make()).digest('hex'));
assert.ok(actualRoute.document?.text.includes('aquatic systems'));
const excerpt='This is a public scientific publisher original paragraph with observable conditions and implications for aquatic systems.';
const docId='actual-fetched-source-index';
const sha=createHash('sha256').update(excerpt).digest('hex');
const indexed=indexAquaOriginalDocuments([{id:docId,
 publisher:actualRoute.document!.publisher,url:original,rawText:excerpt,
 textSha256:sha}],[{documentId:docId,url:original,textSha256:sha,
 verification:'independent_publisher_fetch'}]);
assert.equal(indexed.length,1);
assert.equal(indexed[0].text,excerpt);
// An XML file with a different embedded PMID cannot downgrade to HTML.
let failedCalls=0;
const mismatch=await fetchExternalDocument(original,'trusted',['aquatic'],cfg,
 async()=>{failedCalls++;return response(make('PMC1111111'))});
assert.equal(failedCalls,1);
assert.equal(mismatch.document,null);
assert.equal(mismatch.diagnostic.reason,'europe_pmc_original_article_id_mismatch');
console.log('AQUA_G3_EUROPE_PMC_ORIGINAL_XML_ID_LICENSE_SHA_FAIL_CLOSED_PASS');
