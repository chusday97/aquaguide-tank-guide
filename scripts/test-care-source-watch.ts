import assert from 'node:assert/strict';
import { buildCareSourceWatchlist, compareCareSourceChecks, inspectCareSourceFetch } from '../src/modules/knowledge/retrieval/care-source-watch';
import { careActionReviewRegistry } from '../src/data/careEvidence';

const watchlist=buildCareSourceWatchlist();
assert.equal(watchlist.length,26,'current 203 Care action candidates share 26 distinct sources');
assert.equal(new Set(watchlist.map(x=>x.id)).size,26);
const primary=watchlist.find(x=>x.id==='merck-aquarium-management')!;
assert.ok(primary.actionIds.length>=190);
assert.equal(primary.guideIds.length,34);
assert.equal(primary.tier,'authoritative');
assert.ok(primary.actionIds.includes('care_19:immediate:1'));
assert.ok(primary.guideVersions.every(v=>/^care_\d\d:[a-f0-9]{64}$/.test(v)));
const before=JSON.stringify(careActionReviewRegistry);
const old={sourceId:primary.id,url:primary.url,status:'ok' as const,contentSha256:'a'.repeat(64)};
const same={...old};
const changed={...old,contentSha256:'b'.repeat(64)};
const compare=(prev:readonly any[],now:readonly any[])=>compareCareSourceChecks(prev,now,watchlist);
assert.equal(compare([old],[same]).changes.find(x=>x.sourceId===primary.id)?.status,'unchanged');
const delta=compare([old],[changed]);
const hit=delta.changes.find(x=>x.sourceId===primary.id)!;
assert.equal(hit.status,'possible_content_change');
assert.deepEqual(hit.impactedActionIds,primary.actionIds);
assert.deepEqual(hit.impactedGuideIds,primary.guideIds);
assert.equal(hit.autoDeclaredContradiction,false);
assert.equal(hit.autoChangedCanonical,false);
assert.equal(hit.eligibleForCareConflictReview,false,
  'changed source HTML cannot be promoted into exact-action semantic conflict');
assert.equal(delta.summary.possibleContentChanges,1);
assert.equal(delta.summary.affectedActions,primary.actionIds.length);
assert.equal(delta.summary.affectedGuides,34);
assert.equal(compare([], [changed]).changes.find(x=>x.sourceId===primary.id)?.status,'baseline_only');
assert.equal(compare([old],[{...old,status:'unavailable',contentSha256:undefined}]).changes.find(x=>x.sourceId===primary.id)?.status,'fetch_failed');
assert.equal(compare([old],[{...old,status:'not_modified',contentSha256:undefined}]).changes.find(x=>x.sourceId===primary.id)?.status,'unchanged');
assert.equal(compare([old],[{...old,status:'unsupported',contentSha256:undefined}]).changes.find(x=>x.sourceId===primary.id)?.status,'unsupported');
assert.equal(compare([old],[{...changed,url:'https://other.example/article'}]).changes.find(x=>x.sourceId===primary.id)?.status,'source_url_mismatch');
assert.equal(compare([old],[]).summary.possibleContentChanges,0,'an unobserved source is never evidence of change');

// Source fetch normalizer: ignore chrome/script churn and protect against network
// failures, deceptive domains, redirects and missing substantive article text.
let seen=0;
const mockFetch=async (_url:RequestInfo | URL, opts?:RequestInit):Promise<Response>=>{
  seen++;
  assert.equal(opts?.redirect,'manual');
  assert.ok(opts?.signal);
  return new Response('<html><body><nav>different menu</nav><main><h1>Aquarium care</h1><p>'+ 'Water care includes testing ammonia and nitrite. '.repeat(8) +'</p></main><script>volatile ad ID</script></body></html>',
    {status:200,headers:{'content-type':'text/html; charset=utf-8','etag':'"abc"'}});
};
const result=await inspectCareSourceFetch(primary,{fetchImpl:mockFetch,maxBytes:64000});
assert.equal(seen,1);
assert.equal(result.status,'ok');
assert.match(result.contentSha256||'',/^[a-f0-9]{64}$/);
assert.equal(result.etag,'"abc"');
assert.equal(result.url,primary.url);
const sameArticle=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response(
  '<html><body><nav>NEW menu now</nav><main><h1>Aquarium care</h1><p>'+ 'Water care includes testing ammonia and nitrite. '.repeat(8) +'</p></main><script>other volatile</script></body></html>',
  {status:200,headers:{'content-type':'text/html'}})});
assert.equal(result.contentSha256,sameArticle.contentSha256,'ignore navigation and script noise');
const changedArticle=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response(
  '<html><body><main><h1>Aquarium care</h1><p>'+ 'New advice requires looking at nitrite first. '.repeat(8) +'</p></main></body></html>',
  {status:200,headers:{'content-type':'text/html'}})});
assert.notEqual(result.contentSha256,changedArticle.contentSha256);
const redirect=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response('',{status:302,headers:{location:'https://evil.example'}})});
assert.equal(redirect.status,'unavailable');
assert.equal(redirect.failureReason,'http_non_200');
assert.equal(redirect.httpStatus,302);
const accessDenied=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response('',{status:403,headers:{'content-type':'text/html'}})});
assert.equal(accessDenied.status,'unavailable');
assert.equal(accessDenied.httpStatus,403);
assert.equal(accessDenied.failureReason,'http_non_200');
const networkDown=await inspectCareSourceFetch(primary,{fetchImpl:async()=>{throw new TypeError('fetch failed');}});
assert.equal(networkDown.status,'unavailable');
assert.equal(networkDown.failureReason,'network_failure');
const pdf=watchlist.find(x=>/(?:\.pdf|\/pdf)$/i.test(x.url))!;
const unsupported=await inspectCareSourceFetch(pdf,{fetchImpl:async()=>{throw Error('should not fetch pdf');}});
assert.equal(unsupported.status,'unsupported');
const short=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response('<html><body>hi</body></html>',{status:200,headers:{'content-type':'text/html'}})});
assert.equal(short.status,'unavailable');
const huge=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response('x'.repeat(3000),{status:200,headers:{'content-type':'text/html'}}),maxBytes:1000});
assert.equal(huge.status,'unavailable');
assert.equal(huge.failureReason,'body_too_large');
const rspca = watchlist.find(x=>x.id==='rspca-fish-environment')!;
const movedTitle = await inspectCareSourceFetch(rspca,{fetchImpl:async()=>new Response(
  '<html><head><title>Choosing an Aquarium for Pet Fish - RSPCA</title></head><body><main><h1>Choosing an Aquarium for Pet Fish</h1><p>'+
  'Guidance on buying and selecting an aquarium. '.repeat(12)+'</p></main></body></html>',
  {status:200,headers:{'content-type':'text/html'}})});
assert.equal(movedTitle.status,'identity_mismatch','trusted domain + 200 cannot establish an unrelated source identity');
assert.equal(compare([old],[{sourceId:primary.id,url:primary.url,status:'identity_mismatch'}]).changes.find(x=>x.sourceId===primary.id)?.status,'source_identity_mismatch');
const chromeOnly = await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response(
  '<html><head><title>Management of Aquarium Fish</title></head><body><nav>'+
  'Navigation unrelated to the article. '.repeat(40)+'</nav><p>More menu text</p></body></html>',
  {status:200,headers:{'content-type':'text/html'}})});
assert.equal(chromeOnly.status,'unavailable','do not fingerprint document chrome without main or article');
assert.equal(chromeOnly.failureReason,'missing_main_article');
const largeValidHtml='<html><head><title>Management of Aquarium Fish</title></head><body><main><h1>Management of Aquarium Fish</h1><p>'+
  'Water care and biological filtration. '.repeat(18000)+'</p></main></body></html>';
assert.ok(Buffer.byteLength(largeValidHtml)>524288 && Buffer.byteLength(largeValidHtml)<1048576);
const largeResult=await inspectCareSourceFetch(primary,{fetchImpl:async()=>new Response(largeValidHtml,{status:200,headers:{'content-type':'text/html'}})});
assert.equal(largeResult.status,'ok','real >512KiB veterinary pages need a bounded full-document read');
assert.equal(JSON.stringify(careActionReviewRegistry),before);
console.log('CARE_SOURCE_WATCH=PASS 26 source bindings, impact maps, diff-vs-baseline, bounded fetch and no action promotion');
