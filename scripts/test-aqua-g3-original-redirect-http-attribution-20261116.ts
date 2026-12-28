/** Real failure attribution regression, no invented PDF/article text. 
 * Replays generic HTTP responses behind the existing trusted source gate.
 * These outputs are *fetch diagnostics*, not G3 reviewed facts.
 */
import assert from 'node:assert/strict';
import {fetchExternalDocument,buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
const url='https://ask.ifas.ufl.edu/en/publication/FA224';
const conf={...buildAquariumQaNetworkProviderConfig(),
 exactOriginalAnchorRecoveryForG3:true};
let n=0;
const loop:typeof fetch=async()=>{n++;return new Response(null,{
 status:307,headers:{location:url}})};
const cycle=await fetchExternalDocument(url,'trusted',['oxygen'],conf,loop);
assert.equal(cycle.document,null);
assert.equal(cycle.diagnostic.reason,'redirect_cycle_detected');
assert.equal(cycle.diagnostic.httpStatus,307);
assert.equal(n,1,'self-redirect must fail without three additional network calls');
const unsafe=await fetchExternalDocument(url,'trusted',['oxygen'],conf,
 async()=>new Response(null,{status:307,headers:{location:'https://bad.example/fake'}}));
assert.equal(unsafe.document,null);
assert.equal(unsafe.diagnostic.status,'unsafe_redirect');
const bad203=await fetchExternalDocument(url,'trusted',['oxygen'],conf,
 async()=>new Response('<html><body>'+('oxygen content '.repeat(40))+'</body></html>',{
  status:203,headers:{'content-type':'text/html'}}));
assert.equal(bad203.document,null,'203 proxy page can never be original publication');
assert.equal(bad203.diagnostic.status,'http_error');
assert.equal(bad203.diagnostic.reason,'http_203');
const correct=await fetchExternalDocument(url,'trusted',['oxygen'],conf,
 async()=>new Response('<html><head><title>Example Original</title></head><body>'
  +('Some conditions affect fish oxygen availability. '.repeat(12))
  +'</body></html>',{status:200,headers:{'content-type':'text/html'}}));
assert.equal(correct.diagnostic.status,'verified');
assert.ok(correct.document?.text.includes('fish oxygen availability'));
assert.equal(correct.document?.url,url);
console.log('AQUA_G3_REAL_307_LOOP_AND_203_HTTP_ORIGINAL_FAIL_CLOSED_PASS');
