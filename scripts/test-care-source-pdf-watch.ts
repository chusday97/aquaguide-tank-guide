import assert from 'node:assert/strict';
import { buildCareSourceWatchlist, compareCareSourceChecks } from '../src/modules/knowledge/retrieval/care-source-watch';
import { inspectCarePdfSource } from '../src/modules/knowledge/retrieval/care-source-pdf-watch';
import { careActionReviewRegistry } from '../src/data/careEvidence';

const watch = buildCareSourceWatchlist();
const pdfs = watch.filter(x => x.url.endsWith('/pdf'));
assert.equal(pdfs.length, 5, 'exactly five current IFAS PDF citations');
const primary = pdfs.find(x => x.id === 'uf-ifas-ammonia-aquatic-systems')!;
const before = JSON.stringify(careActionReviewRegistry);
const migrated = 'https://ask.ifas.ufl.edu/publication/FA031/pdf';
const bytes = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(800, 48)]);
const sampleText = 'Ammonia in Aquatic Systems. Ammonia is a water quality parameter. '.repeat(10);
let requests = 0;
const mock = async (url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  requests++;
  assert.equal(init?.redirect, 'manual');
  assert.equal(init?.method, 'GET');
  assert.ok(init?.signal);
  if (String(url) === primary.url) {
    return new Response('', {status:301, headers:{location:migrated}});
  }
  assert.equal(String(url), migrated, 'only the exact verified institution PDF migration is used');
  return new Response(bytes, {status:200, headers:{'content-type':'application/pdf',etag:'"v1"'}});
};
const extract = async () => ({text:sampleText,firstPageText:'FA16 Ammonia in Aquatic Systems',pageCount:6});
const check = await inspectCarePdfSource(primary, {fetchImpl:mock,extractTextImpl:extract});
assert.equal(requests,2);
assert.equal(check.status,'ok');
assert.equal(check.url,primary.url,'canonical original citation URL is preserved');
assert.equal(check.resolvedUrl,migrated);
assert.match(check.contentSha256 || '',/^[0-9a-f]{64}$/);
assert.equal(check.etag,'"v1"');
const first = compareCareSourceChecks([], [check], [primary]);
assert.equal(first.changes[0].status,'baseline_only');
const repeat = compareCareSourceChecks([check], [check], [primary]);
assert.equal(repeat.changes[0].status,'unchanged');
assert.equal(repeat.changes[0].autoDeclaredContradiction,false);
assert.equal(repeat.changes[0].autoChangedCanonical,false);

const changed = {...check,contentSha256:'a'.repeat(64)};
const diff = compareCareSourceChecks([check], [changed], [primary]);
assert.equal(diff.changes[0].status,'possible_content_change');
assert.equal(diff.changes[0].eligibleForCareConflictReview,false);
assert.deepEqual(diff.changes[0].impactedActionIds,primary.actionIds);

const rechecked = await inspectCarePdfSource(primary, {
  previousEtag:'"v1"',
  fetchImpl:async (url, init) => {
    if (String(url) === primary.url) return new Response('',{status:301,headers:{location:migrated}});
    assert.equal(init?.headers && (init.headers as Record<string,string>)['if-none-match'],'"v1"');
    return new Response(null,{status:304});
  },
});
assert.equal(rechecked.status,'not_modified');
assert.equal(compareCareSourceChecks([check],[rechecked],[primary]).changes[0].status,'unchanged');

const badRedirect=await inspectCarePdfSource(primary,{fetchImpl:async()=>new Response('',{
  status:301,headers:{location:'https://ask.ifas.ufl.edu.evil.example/publication/FA031/pdf'},
})});
assert.equal(badRedirect.status,'unavailable');
assert.equal(badRedirect.failureReason,'unsafe_redirect');
const otherWork=await inspectCarePdfSource(primary,{fetchImpl:async()=>new Response('',{
  status:301,headers:{location:'https://ask.ifas.ufl.edu/publication/FA084/pdf'},
})});
assert.equal(otherWork.failureReason,'unsafe_redirect','do not bind another IFAS document to the original');

const wrongTitle=await inspectCarePdfSource(primary,{
  fetchImpl:mock,
  extractTextImpl:async()=>({text:sampleText,firstPageText:'Choosing the Best Pet Fish',pageCount:3}),
});
assert.equal(wrongTitle.status,'identity_mismatch');
assert.equal(compareCareSourceChecks([check],[wrongTitle],[primary]).changes[0].status,'source_identity_mismatch');
const fakePdf=await inspectCarePdfSource(primary,{
  fetchImpl:async (url)=>String(url)===primary.url
    ? new Response('',{status:301,headers:{location:migrated}})
    : new Response(Buffer.alloc(500,0),{status:200,headers:{'content-type':'application/pdf'}}),
});
assert.equal(fakePdf.failureReason,'invalid_pdf');
const oversized=await inspectCarePdfSource(primary,{
  fetchImpl:async (url)=>String(url)===primary.url
    ? new Response('',{status:301,headers:{location:migrated}})
    : new Response(bytes,{status:200,headers:{'content-type':'application/pdf','content-length':'9000000'}}),
});
assert.equal(oversized.failureReason,'body_too_large');
const blocked=await inspectCarePdfSource(primary,{fetchImpl:async()=>new Response('',{status:403})});
assert.equal(blocked.httpStatus,403);
const unknown={...primary,url:'https://bad.example/FA031/pdf'};
const unsupported=await inspectCarePdfSource(unknown,{fetchImpl:async()=>{throw Error('should not fetch unknown PDF');}});
assert.equal(unsupported.status,'unsupported');
assert.equal(JSON.stringify(careActionReviewRegistry),before,'PDF monitoring does not sign off actions');
console.log('CARE_SOURCE_PDF_WATCH=PASS 5 candidate PDFs, restricted institutional migration, document identity, diff boundary and holds');
