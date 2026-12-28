import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fishData} from '../src/data/fishData';
import {
  buildAquariumQaNetworkProviderConfig,
  normalizeAquariumQaExternalSearchQuery,
  planAquaLocalSearchQueries,
  mergeAquaFacetCandidates,
  scoreAquaSearchCandidate,
  buildAquaLocalAcademicQuery,
  extractAquaLocalHtmlBody,
  selectAquaLocalOriginalPassages,
  discoverAquaPublisherArticleCandidates,

  runAquariumQaExternalEvidenceWithBailian,
  type AquariumQaNetworkProviderConfig,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const config: AquariumQaNetworkProviderConfig = {
  apiKey: 'test-key',
  baseUrl: 'https://model.example/v1',
  model: 'primary-model',
  fallbackModels: ['fallback-model'],
  timeoutMs: 5_000,
  searchTimeoutMs: 5_000,
  fetchTimeoutMs: 5_000,
  maxSearchCandidates: 6,
  maxFetchedSources: 3,
  maxSourceChars: 7_000,
  searchStrategy: 'turbo',
};

const fishSleepQuote = 'Many fishes show daily rest periods and reduced activity in darkness.';
const septicemiaQuote = 'Systemic bacterial disease may present with hemorrhages, skin ulcers, and other signs that require diagnostic evaluation.';

const jsonResponse = (payload: unknown, status = 200) => new Response(
  JSON.stringify(payload),
  { status, headers: { 'content-type': 'application/json' } },
);

const completion = (content: unknown, status = 200) => jsonResponse({
  choices: [{ message: { content: JSON.stringify(content) } }],
}, status);

const calls: string[] = [];
const fetchMock: typeof fetch = async (input, init) => {
  const url = String(input);
  calls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      const messages = body.messages as Array<{ content?: string }>;
      const prompt = messages?.map(message => message.content || '').join('\n') || '';
      if (prompt.includes('鱼晚上会睡觉吗')) {
        return completion({ candidates: [{ url: 'https://www.seriouslyfish.com/fish-sleep' }] });
      }
      if (prompt.includes('细菌性败血症')) {
        return completion({
          candidates: [{
            url: 'https://www.merckvetmanual.com/fish/septicemia',
            findTerms: ['hemorrhages', 'skin ulcers'],
          }],
        });
      }
      if (prompt.includes('HLLE')) {
        return completion({ candidates: [{ url: 'https://www.seriouslyfish.com/hlle' }] });
      }
      return completion({ candidates: [] });
    }

    const messages = body.messages as Array<{ content?: string }>;
    const prompt = messages?.map(message => message.content || '').join('\n') || '';
    if (prompt.includes(fishSleepQuote)) {
      return completion({
        items: [{
          sourceUrl: 'https://www.seriouslyfish.com/fish-sleep',
          claim: 'Fish can have daily rest periods with lower activity in darkness.',
          evidenceText: fishSleepQuote,
          queryRelevance: 'direct',
          claimSupport: 'supports',
        }],
      });
    }
    if (prompt.includes(septicemiaQuote)) {
      return completion({
        items: [{
          sourceUrl: 'https://www.merckvetmanual.com/fish/septicemia',
          claim: 'Hemorrhages and ulcers can be compatible with systemic bacterial disease and need diagnostic evaluation.',
          evidenceText: septicemiaQuote,
          queryRelevance: 'direct',
          claimSupport: 'supports',
        }],
      });
    }
    return completion({ items: [] });
  }

  if (url === 'https://www.seriouslyfish.com/fish-sleep') {
    return new Response('<html><head><title>Fish sleep</title></head><body>' + fishSleepQuote + ' Additional husbandry background text '.repeat(20) + '</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }

  if (url === 'https://www.merckvetmanual.com/fish/septicemia') {
    return new Response(
      '<html><head><title>Bacterial disease</title></head><body>'
      + 'Unrelated introduction text. '.repeat(500)
      + septicemiaQuote
      + ' Diagnostic context '.repeat(25)
      + '</body></html>',
      {
      status: 200,
        headers: { 'content-type': 'text/html' },
      },
    );
  }

  throw new Error('unexpected fetch ' + url);
};

const built = buildAquariumQaNetworkProviderConfig({
  AI_API_KEY: 'key',
  AI_BASE_URL: 'https://base.example/v1/',
  AI_MODEL: 'primary',
  COMPATIBILITY_AI_FALLBACK_MODELS: 'fallback-a,fallback-b',
});
assert.equal(built.baseUrl, 'https://base.example/v1');
assert.deepEqual(built.fallbackModels, ['fallback-a', 'fallback-b']);
assert.ok(built.fetchTimeoutMs >= 20_000);

calls.length = 0;
const low = await runAquariumQaExternalEvidenceWithBailian(
  '鱼晚上会睡觉吗？',  { config, fetchImpl: fetchMock },
);
assert.equal(low.providerDiagnostics.status, 'completed');
assert.equal(low.providerDiagnostics.requiredTier, 'trusted');
assert.equal(low.providerDiagnostics.fetchedSourceCount, 1);
assert.equal(low.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(low.runtime.evidence.length, 1);
assert.equal(low.runtime.evidence[0].sourceTier, 'trusted');
assert.ok(calls.includes('https://www.seriouslyfish.com/fish-sleep'));

calls.length = 0;
const high = await runAquariumQaExternalEvidenceWithBailian(
  '鱼身上出现扩大中的红色溃疡和出血点，怎么判断是否需要按细菌性败血症方向检查？',
  { config, fetchImpl: fetchMock },
);
assert.equal(high.providerDiagnostics.requiredTier, 'authoritative');
assert.equal(high.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(high.runtime.evidence.length, 1);
assert.equal(high.runtime.evidence[0].sourceTier, 'authoritative');
assert.ok(calls.includes('https://www.merckvetmanual.com/fish/septicemia'));

calls.length = 0;
const highTrustedOnly = await runAquariumQaExternalEvidenceWithBailian(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  { config, fetchImpl: fetchMock },
);
assert.equal(highTrustedOnly.providerDiagnostics.requiredTier, 'authoritative');
assert.equal(highTrustedOnly.providerDiagnostics.trustedCandidateCount, 0);
assert.equal(highTrustedOnly.runtime.resolved.answerMode, 'safe_guidance');
assert.equal(highTrustedOnly.runtime.evidence.length, 0);
assert.ok(!calls.includes('https://www.seriouslyfish.com/hlle'));

let unexpectedNetworkCalls = 0;
const noNetworkFetch: typeof fetch = async () => {
  unexpectedNetworkCalls += 1;
  throw new Error('network should not be called');
};
for (const query of [
  '帮我写一封离职邮件。',
  '白点怎么治？',
  '新鱼刚到家，袋子已经漂温了，接下来怎么过水进鱼缸？',
]) {
  const result = await runAquariumQaExternalEvidenceWithBailian(query, { config, fetchImpl: noNetworkFetch });
  assert.equal(result.providerDiagnostics.status, 'not_called');
}
assert.equal(unexpectedNetworkCalls, 0);

const hallucinatedFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      return completion({ candidates: [{ url: 'https://www.seriouslyfish.com/fish-sleep' }] });
    }
    return completion({
      items: [{
        sourceUrl: 'https://www.seriouslyfish.com/fish-sleep',
        claim: 'Invented claim',
        evidenceText: fishSleepQuote.replace('in darkness.', 'after each water change.'),
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url === 'https://www.seriouslyfish.com/fish-sleep') {
    return new Response('<html><body>' + fishSleepQuote + ' Existing source text '.repeat(30) + '</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }
  throw new Error('unexpected');
};
const hallucinated = await runAquariumQaExternalEvidenceWithBailian(
  '鱼晚上会睡觉吗，关灯后不动正常吗？',
  { config, fetchImpl: hallucinatedFetch },
);
assert.equal(hallucinated.providerDiagnostics.extractedItemCount, 0);
assert.equal(hallucinated.runtime.evidence.length, 0);
assert.equal(hallucinated.runtime.resolved.answerMode, null);


const ncbiQuote = 'Anchor worm diagnosis depends on recognizing the attached parasite and associated lesions.';
const ncbiFetchCalls: string[] = [];
const ncbiLegacyFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  ncbiFetchCalls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      return completion({
        candidates: [{
          url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1234567/',
          findTerms: ['Anchor worm', 'associated lesions'],
        }],
      });
    }
    return completion({
      items: [{
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1234567/',
        claim: 'Attached parasites and lesions are relevant to anchor-worm confirmation.',
        evidenceText: ncbiQuote,
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url === 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1234567/') {
    return new Response(
      '<html><body>' + 'Background '.repeat(800) + ncbiQuote + ' More context '.repeat(20) + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  throw new Error('legacy NCBI URL should have been canonicalized before fetch: ' + url);
};
const ncbiLegacy = await runAquariumQaExternalEvidenceWithBailian(
  '锦鲤皮肤上伸出像线一样的虫体，怀疑锚头鳋，怎么确认并先处理环境？',
  { config, fetchImpl: ncbiLegacyFetch },
);
assert.equal(ncbiLegacy.runtime.resolved.answerMode, 'evidence_answer');
assert.ok(ncbiFetchCalls.includes('https://pmc.ncbi.nlm.nih.gov/articles/PMC1234567/'));
assert.ok(!ncbiFetchCalls.includes('https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1234567/'));


const academicSleepQuote = 'Sleep in fish is characterized by periods of behavioral quiescence and reduced responsiveness.';
const academicFetchCalls: string[] = [];
const academicFallbackFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  academicFetchCalls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      return completion({
        candidates: [],
        academicQueries: ['fish sleep behavior diel cycle'],
      });
    }
    const messages = body.messages as Array<{ content?: string }>;
    const prompt = messages?.map(message => message.content || '').join('\\n') || '';
    if (prompt.includes('Translate the aquarium question')) {
      return completion({ query: 'fish sleep behavior' });
    }
    return completion({
      items: [{
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11213526/',
        claim: 'Fish exhibit sleep-like behavioral quiescence and reduced responsiveness.',
        evidenceText: academicSleepQuote,
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url.startsWith('https://www.ebi.ac.uk/europepmc/webservices/rest/search?')) {
    const decoded = decodeURIComponent(url);
    assert.ok(decoded.includes('TITLE_ABS:"fish"'));
    assert.ok(decoded.includes('TITLE_ABS:"sleep"'));
    assert.ok(decoded.includes('TITLE_ABS:"behavior"'));
    assert.ok(!decoded.includes('diel'));
    return jsonResponse({
      resultList: {
        result: [{ pmid: '38860399', pmcid: 'PMC11213526' }],
      },
    });
  }
  if (url === 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11213526/') {
    return new Response(
      '<html><head><title>Fish sleep review</title></head><body>'
      + 'Intro '.repeat(500)
      + academicSleepQuote
      + ' Further context '.repeat(20)
      + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  if (url === 'https://pubmed.ncbi.nlm.nih.gov/38860399/') {
    return new Response('<html><body>Short metadata page</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }
  throw new Error('unexpected academic fallback fetch: ' + url);
};
const academicFallback = await runAquariumQaExternalEvidenceWithBailian(
  '鱼晚上会睡觉吗？',  { config, fetchImpl: academicFallbackFetch },
);
assert.equal(academicFallback.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(academicFallback.runtime.evidence.length, 1);
assert.equal(academicFallback.runtime.evidence[0].sourceTier, 'authoritative');
assert.ok(academicFetchCalls.some(url => url.includes('europepmc/webservices/rest/search')));

const priorityQuote = 'HLLE evaluation should first consider husbandry and environmental contributors while ruling out other causes.';
const priorityFetchCalls: string[] = [];
const priorityConfig: AquariumQaNetworkProviderConfig = {
  ...config,
  maxFetchedSources: 1,
};
const priorityFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  priorityFetchCalls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      return completion({
        candidates: [{
          url: 'https://www.merckvetmanual.com/fish-and-reptiles/diseases-of-fish/head-erosion-in-fish',
          findTerms: ['head erosion', 'lateral line'],
        }],
        academicQueries: ['fish lesion disease'],
      });
    }
    return completion({
      items: [{
        sourceUrl: 'https://www.merckvetmanual.com/fish-and-reptiles/diseases-of-fish/head-erosion-in-fish',
        claim: 'HLLE evaluation should consider husbandry and environmental contributors.',
        evidenceText: priorityQuote,
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url.startsWith('https://www.ebi.ac.uk/europepmc/webservices/rest/search?')) {
    return jsonResponse({
      resultList: {
        result: [{ pmid: '11111111' }, { pmid: '22222222' }, { pmid: '33333333' }],
      },
    });
  }
  if (url === 'https://www.merckvetmanual.com/fish-and-reptiles/diseases-of-fish/head-erosion-in-fish') {
    return new Response(
      '<html><body>' + 'Background '.repeat(30) + priorityQuote + ' More '.repeat(30) + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  if (url.startsWith('https://pubmed.ncbi.nlm.nih.gov/')) {
    return new Response('<html><body>Irrelevant academic fallback text '.repeat(30) + '</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }
  throw new Error('unexpected priority fetch: ' + url);
};
const priorityResult = await runAquariumQaExternalEvidenceWithBailian(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  { config: priorityConfig, fetchImpl: priorityFetch },
);
assert.equal(priorityResult.runtime.resolved.answerMode, 'evidence_answer');
assert.ok(
  priorityFetchCalls.includes(
    'https://www.merckvetmanual.com/fish-and-reptiles/diseases-of-fish/head-erosion-in-fish',
  ),
);
assert.ok(!priorityFetchCalls.includes('https://pubmed.ncbi.nlm.nih.gov/11111111/'));




// A response body can fail after HTTP 200 headers. Preserve the verified
// sibling original and diagnose the failed page instead of losing the batch.
const bodyTimeoutCandidate='https://pubmed.ncbi.nlm.nih.gov/11111111/';
const bodyTimeoutResult=await runAquariumQaExternalEvidenceWithBailian(
 '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
 {config:{...priorityConfig,maxFetchedSources:3},fetchImpl:async(input,init)=>{
  if(String(input)===bodyTimeoutCandidate)return new Response(
   new ReadableStream({start(controller){controller.error(new DOMException('body timeout','TimeoutError'));}}),
   {status:200,headers:{'content-type':'text/html'}});
  return priorityFetch(input,init);
 }},
);
assert.ok(bodyTimeoutResult.providerDiagnostics.sourceFetches.some(s=>s.requestedUrl===bodyTimeoutCandidate
 &&s.status==='network_error'&&s.reason==='source_timeout'&&s.httpStatus===200));
assert.ok(bodyTimeoutResult.providerDiagnostics.sourceFetches.some(s=>s.status==='verified'
 &&s.requestedUrl.includes('merckvetmanual.com')));
assert.equal(bodyTimeoutResult.runtime.resolved.answerMode,'evidence_answer');
assert.ok(bodyTimeoutResult.runtime.evidence.every(e=>e.source.url!==bodyTimeoutCandidate));
console.log('SOURCE_BODY_TIMEOUT_ISOLATION_PASS');
// A slow sibling must not monopolize the selection reserve. Preserve
// candidate order and abort only unfinished work; failed pages don't count.
const {collectAquaLocalSourceBatch}=await import('../apps/api/src/aquarium-qa-external-evidence-provider');
let slowAborted=false;
const fastBatch=await collectAquaLocalSourceBatch([
 async()=>({verified:true,id:'first'}),
 async signal=>new Promise<{verified:boolean;id:string}>((_resolve,reject)=>{
  signal.addEventListener('abort',()=>{slowAborted=true;reject(new Error('aborted'));},{once:true});
 }),
 async()=>({verified:true,id:'third'}),
],value=>value.verified,Date.now()+1000,20);
assert.equal(fastBatch[0].status,'fulfilled');
assert.equal(fastBatch[1].status,'rejected');
assert.equal(fastBatch[2].status,'fulfilled');
assert.ok(slowAborted);
assert.equal(fastBatch[0].status==='fulfilled'&&fastBatch[0].value.id,'first');
const noVerified=await collectAquaLocalSourceBatch([
 async()=>({verified:false}),async()=>({verified:true}),
],value=>value.verified,Date.now()+1000,20);
assert.ok(noVerified.every(r=>r.status==='fulfilled'));
const deadlineBatch=await collectAquaLocalSourceBatch([
 async()=>({verified:false}),async signal=>new Promise<{verified:boolean}>((_resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true})),
],value=>value.verified,Date.now()+30,20);
assert.equal(deadlineBatch[0].status,'fulfilled');
assert.equal(deadlineBatch[1].status,'rejected');
console.log('LOCAL_SOURCE_COLLECTION_BUDGET_PASS',8);

 // Rank-aware collection regression: slower high-ranked originals must not
 // be cut off by a fast lower-ranked result; retain the original hard limit.
 const rankedSource=(id:string,delay:number,verified=true,fail=false)=>(signal:AbortSignal)=>new Promise<{id:string;verified:boolean}>((resolve,reject)=>{
  const timer=setTimeout(()=>fail?reject(new Error('source_failed')):resolve({id,verified}),delay);
  signal.addEventListener('abort',()=>{clearTimeout(timer);reject(new Error('aborted'));},{once:true});
 });
 const rankedBatch=await collectAquaLocalSourceBatch([
  rankedSource('first',90),rankedSource('second',5),rankedSource('third',10),
 ],value=>value.verified,Date.now()+700,15);
 assert.deepEqual(rankedBatch.map(r=>r.status==='fulfilled'?r.value.id:r.status),['first','second','third']);
 const rankedMiddle=await collectAquaLocalSourceBatch([
  rankedSource('first',5,false),rankedSource('second',90),rankedSource('third',10),
 ],value=>value.verified,Date.now()+700,15);
 assert.deepEqual(rankedMiddle.map(r=>r.status==='fulfilled'?r.value.id:r.status),['first','second','third']);
 const rankedFailed=await collectAquaLocalSourceBatch([
  rankedSource('first',60,false,true),rankedSource('second',5),rankedSource('third',2000),
 ],value=>value.verified,Date.now()+700,15);
 assert.equal(rankedFailed[0].status,'rejected');
 assert.equal(rankedFailed[0].status==='rejected'&&rankedFailed[0].reason.message,'source_failed');
 assert.equal(rankedFailed[1].status==='fulfilled'&&rankedFailed[1].value.id,'second');
 assert.equal(rankedFailed[2].status==='rejected'&&rankedFailed[2].reason.message,'aquarium_qa_local_source_collection_cutoff');
 const rankedDeadline=await collectAquaLocalSourceBatch([
  rankedSource('first',2000),rankedSource('second',5),rankedSource('third',10),
 ],value=>value.verified,Date.now()+80,15);
 assert.deepEqual(rankedDeadline.map(r=>r.status==='fulfilled'?r.value.id:r.status),['rejected','second','third']);
 assert.equal(rankedDeadline[0].status==='rejected'&&rankedDeadline[0].reason.message,'aquarium_qa_local_source_collection_cutoff');
 // Even a lower candidate settling after its sibling's grace cannot alter
 // the returned snapshot. All work remains within the same request slots.
 const rankedLate=await collectAquaLocalSourceBatch([
  rankedSource('first',5),async()=>{await new Promise(r=>setTimeout(r,80));return {id:'late',verified:true}},
 ],value=>value.verified,Date.now()+700,15);
 assert.equal(rankedLate[1].status,'rejected');
 await new Promise(r=>setTimeout(r,100));
 assert.equal(rankedLate[1].status,'rejected');
 console.log('LOCAL_SOURCE_RANK_AWARE_COLLECTION_PASS',10);
// A fetched but irrelevant original must not exhaust the evidence search.
let gapExtractions = 0;
const gapCandidate = 'https://pubmed.ncbi.nlm.nih.gov/11111111/';
const gapQuote = 'Environmental contributors should be considered when evaluating head and lateral line erosion.';
const gapResult = await runAquariumQaExternalEvidenceWithBailian(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  { config: priorityConfig, fetchImpl: async (input, init) => {
    const url = String(input);
    if (url === 'https://model.example/v1/chat/completions') {
      const body = JSON.parse(String(init?.body || '{}'));
      const prompt = (body.messages ?? []).map((m: {content?: string}) => m.content ?? '').join('\n');
      if (prompt.includes('Extract evidence for the aquarium question')) {
        gapExtractions++;
        if (!prompt.includes(gapQuote)) return completion({items: []});
        return completion({items: [{
          sourceUrl: gapCandidate, claim: gapQuote, evidenceText: gapQuote,
          queryRelevance: 'direct', claimSupport: 'supports',
        }]});
      }
    }
    if (url === gapCandidate) {
      return new Response('<html><body>' + gapQuote + ' Aquarium husbandry context. '.repeat(30) + '</body></html>',
        {status: 200, headers: {'content-type': 'text/html'}});
    }
    return priorityFetch(input, init);
  }},
);
assert.equal(gapExtractions, 2, 'source gap should trigger one bounded extra extraction');
assert.equal(gapResult.runtime.evidence[0]?.source.url, gapCandidate);
assert.equal(gapResult.runtime.resolved.answerMode, 'evidence_answer');
assert.ok(gapResult.providerDiagnostics.fetchedSourceCount <= 3);
console.log('Evidence gap replenishment PASS: one bounded retry after first-pass evidence miss.');

const responsesSourceQuote = 'Systemic bacterial disease may present with hemorrhages, skin ulcers, and other signs that require diagnostic evaluation.';
let legacyDiscoveryCalledAfterResponses = false;
const responsesSourceCalls: string[] = [];
const responsesSourceFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  responsesSourceCalls.push(url);
  if (url === 'https://model.example/v1/responses') {
    return jsonResponse({
      output: [{
        type: 'web_search_call',
        action: {
          sources: [{
            url: 'https://www.merckvetmanual.com/fish/septicemia',
            title: 'Bacterial disease',
          }],
        },
      }],
    });
  }
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    if (body.enable_search === true) {
      legacyDiscoveryCalledAfterResponses = true;
      return completion({
        candidates: [{
          url: 'https://www.merckvetmanual.com/fish/nonexistent-hallucinated-path',
        }],
      });
    }
    return completion({
      items: [{
        sourceUrl: 'https://www.merckvetmanual.com/fish/septicemia',
        claim: 'Hemorrhages and ulcers can be compatible with systemic bacterial disease and need diagnostic evaluation.',
        evidenceText: responsesSourceQuote,
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url === 'https://www.merckvetmanual.com/fish/septicemia') {
    return new Response(
      '<html><body>' + responsesSourceQuote + ' Diagnostic context '.repeat(30) + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  throw new Error('unexpected responses source fetch: ' + url);
};
const responsesSourceResult = await runAquariumQaExternalEvidenceWithBailian(
  '鱼身上出现扩大中的红色溃疡和出血点，怎么判断是否需要按细菌性败血症方向检查？',
  { config, fetchImpl: responsesSourceFetch },
);
assert.equal(legacyDiscoveryCalledAfterResponses, false);
assert.ok(responsesSourceCalls.includes('https://model.example/v1/responses'));
assert.ok(responsesSourceCalls.includes('https://www.merckvetmanual.com/fish/septicemia'));
assert.ok(!responsesSourceCalls.includes('https://www.merckvetmanual.com/fish/nonexistent-hallucinated-path'));
assert.equal(responsesSourceResult.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(responsesSourceResult.runtime.evidence.length, 1);
assert.equal(responsesSourceResult.runtime.evidence[0].sourceTier, 'authoritative');

let fallbackRetrySearchAttempts = 0;
const fallbackRetryFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  if (url === 'https://api.tavily.com/search') throw new Error('synthetic Tavily unavailable');
  if (url.startsWith('https://www.ebi.ac.uk/europepmc/webservices/rest/search?')) throw new Error('synthetic Europe PMC unavailable');
  if (url === 'https://model.example/v1/responses') throw new Error('synthetic Responses unavailable');
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    const model = String(body.model || '');
    if (model === 'primary-model') return completion({ error: 'quota' }, 403);
    if (model === 'fallback-model' && body.enable_search === true) {
      fallbackRetrySearchAttempts += 1;
      if (fallbackRetrySearchAttempts === 1) return completion({ error: 'transient quota' }, 403);
      return completion({
        candidates: [{ url: 'https://www.seriouslyfish.com/fish-sleep' }],
        academicQueries: [],
      });
    }
    if (model === 'fallback-model') {
      return completion({
        items: [{
          sourceUrl: 'https://www.seriouslyfish.com/fish-sleep',
          claim: 'Fish can have daily rest periods with lower activity in darkness.',
          evidenceText: fishSleepQuote,
          queryRelevance: 'direct',
          claimSupport: 'supports',
        }],
      });
    }
  }
  if (url === 'https://www.seriouslyfish.com/fish-sleep') {
    return new Response(
      '<html><body>' + fishSleepQuote + ' Additional text '.repeat(30) + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  throw new Error('unexpected fallback retry fetch: ' + url);
};
const fallbackRetry = await runAquariumQaExternalEvidenceWithBailian(
  '鱼晚上会睡觉吗？',  { config, fetchImpl: fallbackRetryFetch },
);
assert.equal(fallbackRetrySearchAttempts, 2);
assert.equal(fallbackRetry.providerDiagnostics.searchModel, 'fallback-model');
assert.equal(fallbackRetry.runtime.resolved.answerMode, 'evidence_answer');


let tavilyLegacyDiscoveryCalled = false;
const tavilyPathCalls: string[] = [];
const tavilyPathFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  tavilyPathCalls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    const messages = body.messages as Array<{ content?: string }>;
    const prompt = messages?.map(message => message.content || '').join('\n') || '';
    if (prompt.includes('Translate the aquarium question')) {
      return completion({ query: 'why do corydoras swim up and down aquarium glass' });
    }
    if (body.enable_search === true) {
      tavilyLegacyDiscoveryCalled = true;
      return completion({
        candidates: [{ url: 'https://www.seriouslyfish.com/nonexistent-hallucinated-path' }],
      });
    }
    return completion({
      items: [{
        sourceUrl: 'https://www.seriouslyfish.com/species/corydoras-aeneus',
        claim: 'Corydoras are social bottom-dwelling aquarium fishes whose behavior should be interpreted in husbandry context.',
        evidenceText: fishSleepQuote,
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }],
    });
  }
  if (url === 'https://api.tavily.com/search') {
    return jsonResponse({
      results: [
        {
          url: 'https://www.nhlbi.nih.gov/news/2022/turn-off-lights-at-night-your-heart-will-thank-you',
          title: 'Turn off the lights at night – your heart will thank you',
          content: 'A human adult cardiovascular sleep study.',
          score: 0.99,
        },
        {
          url: 'https://www.seriouslyfish.com/species/corydoras-aeneus',
          title: 'Bronze Cory - Corydoras aeneus',
          content: 'Corydoras are freshwater aquarium fish with social bottom-dwelling behavior.',
          score: 0.9,
        },
      ],
    });
  }
  if (url === 'https://www.seriouslyfish.com/species/corydoras-aeneus') {
    return new Response(
      '<html><body>' + fishSleepQuote + ' Corydoras husbandry context '.repeat(30) + '</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    );
  }
  if (url === 'https://model.example/v1/responses') {
    throw new Error('Responses fallback must not run after Tavily succeeds');
  }
  throw new Error('unexpected Tavily path fetch: ' + url);
};
const tavilyPath = await runAquariumQaExternalEvidenceWithBailian(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  { config, fetchImpl: tavilyPathFetch },
);
assert.equal(tavilyLegacyDiscoveryCalled, false);
assert.ok(!tavilyPathCalls.includes('https://www.nhlbi.nih.gov/news/2022/turn-off-lights-at-night-your-heart-will-thank-you'));
assert.equal(tavilyPath.providerDiagnostics.searchModel, 'tavily-keyless');
assert.equal(tavilyPath.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(tavilyPath.runtime.evidence[0].sourceTier, 'trusted');

const diatomFallbackQuote = 'Brown diatom films commonly appear in newly established aquariums and can be wiped from glass or decorations; they do not need complete removal.';
const diatomFallbackUrl = 'https://edis.ifas.ufl.edu/publication/FA031';
const diatomFallbackCalls: string[] = [];
let diatomResponsesCalled = false;
const diatomFallbackConfig: AquariumQaNetworkProviderConfig = { ...config, maxFetchedSources: 1 };
const diatomFallbackFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  diatomFallbackCalls.push(url);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    const messages = body.messages as Array<{ content?: string }>;
    const prompt = messages?.map(message => message.content || '').join('\n') || '';
    if (prompt.includes('Translate the aquarium question')) {
      return completion({ query: 'should brown diatom algae in aquarium be completely removed' });
    }
    return completion({ items: [{
      sourceUrl: diatomFallbackUrl,
      claim: diatomFallbackQuote,
      evidenceText: diatomFallbackQuote,
      queryRelevance: 'direct',
      claimSupport: 'supports',
    }] });
  }
  if (url === 'https://api.tavily.com/search') return jsonResponse({ error: 'rate_limited' }, 429);
  if (url.startsWith('https://www.ebi.ac.uk/europepmc/webservices/rest/search?')) {
    return jsonResponse({ resultList: { result: [{ pmid: '27053318' }] } });
  }
  if (url === 'https://model.example/v1/responses') {
    diatomResponsesCalled = true;
    return jsonResponse({ output: [{
      type: 'web_search_call',
      action: { sources: [{ url: diatomFallbackUrl }] },
    }] });
  }
  if (url === diatomFallbackUrl) {
    return new Response('<html><head><title>UF IFAS Aquarium Algae</title></head><body>'
      + diatomFallbackQuote + ' Aquarium care background '.repeat(30)
      + '</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
  }
  if (url.startsWith('https://pubmed.ncbi.nlm.nih.gov/')) {
    throw new Error('The primary trusted fallback must be fetched before the secondary academic candidate.');
  }
  throw new Error('unexpected diatom fallback fetch: ' + url);
};
const diatomFallback = await runAquariumQaExternalEvidenceWithBailian(
  '鱼缸里出现硅藻，需要全部清除吗？',
  { config: diatomFallbackConfig, fetchImpl: diatomFallbackFetch },
);
assert.equal(diatomResponsesCalled, true, 'an academic candidate must not suppress Responses fallback after Tavily HTTP 429');
assert.ok(diatomFallbackCalls.includes(diatomFallbackUrl), 'the fallback original source must be fetched');
assert.equal(diatomFallback.providerDiagnostics.requiredTier, 'trusted');
assert.equal(diatomFallback.runtime.resolved.answerMode, 'evidence_answer');
assert.equal(diatomFallback.runtime.evidence.length, 1);
assert.equal(diatomFallback.runtime.evidence[0].source.url, diatomFallbackUrl);
assert.equal(diatomFallback.runtime.evidence[0].sourceTier, 'authoritative');

const filterNightQuote = 'The filter must remain on 24 hours a day.';
const filterNightUrl = 'https://aqpet.it/en/blogs/tutorial-per-acquario/faq-primo-avvio-dell-acquario-aqpet';
let negativeAnswerPromptSeen = false;
const filterNightFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  if (url === 'https://model.example/v1/chat/completions') {
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    const messages = body.messages as Array<{ content?: string }>;
    const prompt = messages?.map(message => message.content || '').join('\n') || '';
    negativeAnswerPromptSeen = prompt.includes('claimSupport is relative to the source-backed answer')
      && prompt.includes('mark supports, not contradicts');
    return completion({ items: [{
      sourceUrl: filterNightUrl,
      claim: 'Do not turn off the aquarium filter at night; keep it running continuously.',
      evidenceText: filterNightQuote,
      queryRelevance: 'direct',
      claimSupport: 'supports',
    }, {
      sourceUrl: filterNightUrl,
      claim: 'The filter must remain on only during the day.',
      evidenceText: filterNightQuote.replace('24 hours a day', '12 hours a day'),
      queryRelevance: 'direct',
      claimSupport: 'supports',
    }] });
  }
  if (url === filterNightUrl) {
    return new Response('<html><head><title>FAQ – First Start-up of the AQPet Aquarium</title></head><body>'
      + 'Can I turn off the filter at night? No. ' + filterNightQuote
      + ' Turning it off will kill beneficial bacteria and upset the aquarium balance. '
      + 'Aquarium filter startup and maintenance background '.repeat(30)
      + '</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
  }
  throw new Error('unexpected filter night source fetch: ' + url);
};
const filterNightResult = await runAquariumQaExternalEvidenceWithBailian(
  '外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？',
  { config, fetchImpl: filterNightFetch },
);
assert.equal(negativeAnswerPromptSeen, true, 'the extraction prompt must define support relative to a negative answer');
assert.equal(filterNightResult.providerDiagnostics.fetchedSourceCount, 1);
assert.equal(filterNightResult.runtime.evidence.length, 1);
assert.equal(filterNightResult.runtime.evidence[0].source.url, filterNightUrl);
assert.equal(filterNightResult.runtime.evidence[0].evidenceText, filterNightQuote);
assert.equal(filterNightResult.runtime.evidence[0].claim, filterNightQuote);
assert.equal(filterNightResult.runtime.evidence[0].sourceTier, 'trusted');
assert.equal(filterNightResult.runtime.resolved.answerMode, 'evidence_answer');

let readerFallbackUsed = false;
const publisherOffline = await runAquariumQaExternalEvidenceWithBailian(
  '外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？',
  {
    config,
    fetchImpl: async (input, init) => {
      const url = String(input);
      if (url === filterNightUrl) throw new Error('publisher connection refused');
      if (url.startsWith('https://r.jina.ai/')) {
        readerFallbackUsed = true;
        return new Response(filterNightQuote + ' Third-party reader text. '.repeat(20));
      }
      return filterNightFetch(input, init);
    },
  },
);
assert.equal(readerFallbackUsed, false, 'an offline publisher cannot be verified via a third-party reader');
assert.equal(publisherOffline.runtime.evidence.length, 0);
assert.equal(publisherOffline.providerDiagnostics.fetchedSourceCount, 0);

const unsafeNormalizationFetch: typeof fetch = async (input, init) => {
  const url = String(input);
  if (url !== 'https://model.example/v1/chat/completions') {
    throw new Error('unexpected unsafe normalization fetch: ' + url);
  }
  const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
  const messages = body.messages as Array<{ content?: string }>;
  const prompt = messages?.map(message => message.content || '').join('\n') || '';
  assert.ok(prompt.includes('Translate the aquarium question'));
  return completion({ query: 'corydoras glass surfing salt bath dosage' });
};
await assert.rejects(
  normalizeAquariumQaExternalSearchQuery(
    {
      query: '鼠鱼为什么一直沿着玻璃上下来回游？',
      risk: 'low',
      requiredTier: 'trusted',
      maxResults: 5,
    },
    config,
    unsafeNormalizationFetch,
  ),
  /aquarium_qa_search_query_unsafe_expansion/,
);

// Two search needs share one bounded planner call; malformed or unsafe
// plans fall back to the original query, never an invented source URL.
const facetRequest={query:'鱼缸水面出现油膜，怎么区分饲料残留和细菌膜？',risk:'low' as const,requiredTier:'trusted' as const,maxResults:2};
let facetPlannerCalls=0;
const planned=await planAquaLocalSearchQueries(facetRequest,config,async()=>{
 facetPlannerCalls++;
 return completion({queries:['aquarium surface film food residue','aquarium bacterial surface film']});
});
assert.equal(facetPlannerCalls,1);
assert.equal(planned.length,2);
const dual=await planAquaLocalSearchQueries({...facetRequest,query:'角螺爬出水面是否表示水质不好？'},config,async()=>completion({subjectQuote:'角螺',subject:'Clithon corona',queries:['clithon corona climbing out water quality'],conceptQuery:'nerite snail climbing out water quality'}));
assert.deepEqual(dual,['clithon corona climbing out water quality','nerite snail climbing out water quality']);
const unsafeBroad=await planAquaLocalSearchQueries(facetRequest,config,async()=>completion({queries:['aquarium surface film food residue'],conceptQuery:'salt bath dosage surface film'}));
assert.deepEqual(unsafeBroad,['aquarium surface film food residue']);
const distinctFacets=await planAquaLocalSearchQueries(facetRequest,config,async()=>completion({queries:['aquarium surface film food residue','aquarium bacterial biofilm'],conceptQuery:'surface film food residue aquarium'}));
assert.deepEqual(distinctFacets,['aquarium surface film food residue','aquarium bacterial biofilm']);

const anchorRequest={...facetRequest,query:'角螺爬出水面是否表示水质不好？'};
assert.deepEqual(await planAquaLocalSearchQueries(anchorRequest,config,async()=>completion({subjectQuote:'角螺',subject:'nerite snails',queries:['nerite snails climbing out of water','climbing behavior poor water quality']})),['clithon corona climbing out of water','clithon corona climbing behavior poor water quality']);
assert.deepEqual(await planAquaLocalSearchQueries(anchorRequest,config,async()=>completion({subjectQuote:'角螺',subject:'Tangara snail',queries:['Tangara snail climbing behavior','climbing behavior water quality']})),['clithon corona climbing behavior','clithon corona climbing behavior water quality']);
const noCatalogRequest={...facetRequest,query:'鱼缸水面油膜'};
assert.deepEqual(await planAquaLocalSearchQueries(noCatalogRequest,config,async()=>completion({subjectQuote:'苹果螺',subject:'mystery snails',queries:['surface film water quality']})),['surface film water quality']);

assert.deepEqual(await planAquaLocalSearchQueries(facetRequest,config,async()=>completion({queries:['salt bath dosage','https://example.com']})),[facetRequest.query]);
assert.deepEqual(mergeAquaFacetCandidates([
 [{url:'A',findTerms:['a']},{url:'B',findTerms:['b']}],
 [{url:'C',findTerms:['c']},{url:'A',findTerms:['d']}],
],2),[{url:'A',findTerms:['a','d']},{url:'C',findTerms:['c']}]);
const rankQuery='aquarium surface film food residue';
assert.equal(scoreAquaSearchCandidate(rankQuery,'Aquarium water quality','Fish and aquatic animals'),0);
assert.ok(scoreAquaSearchCandidate(rankQuery,'Surface films in aquariums','Food residues accumulate on the surface')>scoreAquaSearchCandidate(rankQuery,'Fish husbandry','Food and water'));
assert.equal(scoreAquaSearchCandidate(rankQuery,'Surface films','Food residues'),scoreAquaSearchCandidate(rankQuery,'Surface film','Food residue'));
const acad=buildAquaLocalAcademicQuery('fish gathering at surface when light turns on waiting for food');
assert.ok(acad?.includes('TITLE_ABS:"fish"'));
assert.ok(acad?.includes('TITLE_ABS:"food"'));
assert.ok(acad?.includes(' OR '));
assert.ok(!acad?.includes('TITLE_ABS:"waiting"'));
assert.ok(acad?.includes(' AND TITLE_ABS:'));
assert.ok(scoreAquaSearchCandidate('aquarium substrate black sediment hypoxia','Substrate oxygen depletion','black sediment accumulates')>scoreAquaSearchCandidate('aquarium substrate black sediment hypoxia','Black phantom tetra','black fish markings'));

const originalBody='<html><head><title>Metadata title</title></head><body><header>Search support tickets</header><nav>Login print</nav><article><h1>Filter troubleshooting</h1><p>Air trapped inside the system can cause intermittent filter noise.</p><p>Do not dismantle the equipment without following the manual.</p></article><footer>Contact us</footer></body></html>';
const bodyText=extractAquaLocalHtmlBody(originalBody);
assert.ok(!/Search support|Login print|Contact us|Metadata title/.test(bodyText));
assert.ok(bodyText.includes('Air trapped inside the system can cause intermittent filter noise.'));
assert.ok(bodyText.includes('Do not dismantle the equipment without following the manual.'));
assert.ok(selectAquaLocalOriginalPassages(bodyText,['filter','noise','air']).every(p=>!p.includes(' … ')));
const contextual='Mystery snails are active freshwater animals. They sometimes climb to the water surface and drop back down.';
const contextualSelected=selectAquaLocalOriginalPassages(contextual,['climb','surface','snails']);
assert.ok(contextualSelected.includes(contextual));
assert.ok(!contextualSelected.some(p=>p.startsWith('They')));
assert.deepEqual(selectAquaLocalOriginalPassages('Mystery snails are active freshwater animals. … They sometimes climb to the water surface and drop back down.',['climb','surface']),[]);
assert.deepEqual(selectAquaLocalOriginalPassages('They sometimes climb to the water surface and drop back down.',['climb','surface']),[]);
assert.ok(selectAquaLocalOriginalPassages(contextualSelected.join(' … '),['climb','surface']).includes(contextual));

let publisherCalls=0;
const publisherFetch:typeof fetch=async(input)=>{
 publisherCalls++;const u=new URL(String(input));assert.equal(u.hostname,'www.aquariumcoop.com');assert.equal(u.searchParams.get('resources[type]'),'article');
 return new Response(JSON.stringify({resources:{results:{articles:[
  {title:'Cloudy aquarium water',url:'/blogs/aquarium/cloudy-water?_psq=cloudy'},
  {title:'Cloudy aquarium water',url:'https://untrusted.example/blogs/aquarium/cloudy-water'},
  {title:'Cloudy water product',url:'/products/cloudy-water'},
  {title:'Cloudy water duplicate',url:'/blogs/aquarium/cloudy-water?_pos=2'}]}}}));
};
const articles=await discoverAquaPublisherArticleCandidates(facetRequest,['aquarium cloudy water'],config,publisherFetch);
assert.deepEqual(articles.map(x=>x.url),['https://www.aquariumcoop.com/blogs/aquarium/cloudy-water']);
assert.deepEqual(await discoverAquaPublisherArticleCandidates({...facetRequest,requiredTier:'authoritative'},['aquarium cloudy water'],config,publisherFetch),[]);
assert.equal(publisherCalls,1);
const rankedPublisher=await discoverAquaPublisherArticleCandidates(facetRequest,['aquarium white cloudy water','suspended particles bacterial bloom'],config,async()=>new Response(JSON.stringify({resources:{results:{articles:[
 {title:'White Cloud Mountain Minnows',url:'/blogs/aquarium/minnows',body:'White cloud mountain minnows are small fish.'},
 {title:'Cloudy aquarium water',url:'/blogs/aquarium/cloudy',body:'Cloudy white water with no visible particles can be associated with a bacterial bloom.'}
]}}})));
assert.equal(rankedPublisher[0]?.url,'https://www.aquariumcoop.com/blogs/aquarium/cloudy');
assert.ok(rankedPublisher.every(x=>Object.keys(x).every(k=>['url','findTerms'].includes(k))));
const publisherTerms:string[]=[];
await discoverAquaPublisherArticleCandidates(facetRequest,['tap water evaporation aquarium total hardness increase'],config,async(input)=>{publisherTerms.push(new URL(String(input)).searchParams.get('q')??'');return new Response(JSON.stringify({resources:{results:{articles:[]}}}));});
assert.ok(publisherTerms[0].includes('hardness'));
assert.ok(publisherTerms[0].includes('evaporation'));
const longPublisherTerms:string[]=[];
await discoverAquaPublisherArticleCandidates(facetRequest,['tap water total hardness increase evaporation only no water change'],config,async(input)=>{longPublisherTerms.push(new URL(String(input)).searchParams.get('q')??'');return new Response(JSON.stringify({resources:{results:{articles:[]}}}));});
assert.ok(longPublisherTerms[0].includes('hardness'));
assert.ok(longPublisherTerms[0].includes('evaporation'));
import {preserveAquaSearchObservation,isAquaLocalAcademicCandidateRelevant,discoverAquaWordPressCandidates} from '../apps/api/src/aquarium-qa-external-evidence-provider';
assert.equal(preserveAquaSearchObservation('角螺爬出水面','clithon corona surface breathing water quality'),'clithon corona surface water quality climbing out of water');
assert.ok(preserveAquaSearchObservation('鱼缸蒸发后补水但不换水','aquarium mineral content').includes('evaporation without water changes'));
assert.ok(preserveAquaSearchObservation('鱼在水面呼吸并爬出水面','fish breathing').includes('breathing'));
assert.equal(isAquaLocalAcademicCandidateRelevant('aquarium water hardness mineral content','Effect of Water Hardness on Catechin and Caffeine Content in Green Tea Infusions','Freshwater and mineral content'),false);
assert.equal(isAquaLocalAcademicCandidateRelevant('aquarium water hardness mineral content','Fish scales for remineralization of early enamel caries','mineral content and hardness'),false);
assert.equal(isAquaLocalAcademicCandidateRelevant('aquarium water hardness mineral content','Water hardness in ornamental fish aquariums','Mineral content'),true);
let wpCalls=0;
const wp=await discoverAquaWordPressCandidates(facetRequest,['aquarium total hardness evaporation'],config,async(input)=>{wpCalls++;const u=new URL(String(input));assert.equal(u.origin,'https://aquariumscience.org');assert.equal(u.searchParams.get('search'),'water hardness');return new Response(JSON.stringify([{type:'post',subtype:'page',title:'Water Hardness',url:'https://aquariumscience.org/4-5-water-hardness/'},{type:'post',subtype:'page',title:'Water Hardness',url:'https://untrusted.example/hardness/'},{type:'post',subtype:'page',title:'Water Hardness',url:'https://aquariumscience.org/wp-json/'}]));});
assert.deepEqual(wp.map(x=>x.url),['https://aquariumscience.org/4-5-water-hardness/']);
assert.deepEqual(await discoverAquaWordPressCandidates({...facetRequest,requiredTier:'authoritative'},['water hardness'],config,async()=>{throw Error('must not call')}),[]);
assert.equal(wpCalls,1);
import {normalizeAquaSearchRelations,summarizeAquaRelationCoverage,selectAquaRelationPassages,retrieveBailianAquariumQaExternalEvidence} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const relationQuestion='鱼缸水流对悬浮颗粒有什么影响？水流对水草养护有什么影响？';
const relationRows=[{span:'水流对悬浮颗粒有什么影响',query:'aquarium water flow suspended particles'},{span:'水流对水草养护有什么影响',query:'aquatic plant water flow nutrient transport'}];
const relationPlan=normalizeAquaSearchRelations(relationQuestion,relationRows);
assert.deepEqual(relationPlan.map(r=>r.id),['R1','R2']);
assert.equal(normalizeAquaSearchRelations(relationQuestion,[relationRows[0],relationRows[0]]).length,1);
assert.equal(normalizeAquaSearchRelations(relationQuestion,[{span:'不存在的原因',query:'fish disease'}]).length,0);
const quoteA='Water flow transports suspended particles throughout an aquarium.';
const quoteB='Water movement carries dissolved nutrients toward aquatic plant leaves.';
const quoteC='Circulation moves suspended particles through the aquarium water.';
const literalBody=[quoteA,quoteC,'Suspended particles can remain suspended when water circulates.',quoteB].join(' ');
const balanced=selectAquaRelationPassages(literalBody,['flow','suspended','particles'],relationPlan.map(r=>r.query));
assert.ok(balanced.includes(quoteB));assert.ok(balanced.every(p=>literalBody.includes(p)));assert.ok(balanced.length<=3);
const source=(id:string)=>({id,title:'Fixture',publisher:'Test',url:'https://www.aquariumcoop.com/blogs/aquarium/fixture-'+id});
const first={id:'a',source:source('a'),claim:quoteA,evidenceText:quoteA,queryRelevance:'direct' as const,claimSupport:'supports' as const};
const second={...first,id:'b',source:source('b'),claim:quoteC,evidenceText:quoteC};
const third={...first,id:'c',source:source('c'),claim:quoteB,evidenceText:quoteB};
const map=new Map([[first.source.url+'|'+quoteA,['R1','R1','R999']],[second.source.url+'|'+quoteC,['R1']],[third.source.url+'|'+quoteB,['R2']]]);
assert.deepEqual(summarizeAquaRelationCoverage(relationPlan,[first,second],map),{planned:2,covered:1,supported:1,missing:1,missingIds:['R2']});
assert.equal(summarizeAquaRelationCoverage(relationPlan,[first,second,{...third,queryRelevance:'partial'}],map).covered,1);
assert.deepEqual(summarizeAquaRelationCoverage(relationPlan,[first,{...third,claimSupport:'contradicts'}],map),{planned:2,covered:2,supported:1,missing:0,missingIds:[]});
import type {AquaLocalRetrievalAuditEvent} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const localAudit:AquaLocalRetrievalAuditEvent[]=[];
const relationConfig={...config,baseUrl:'http://127.0.0.1:11434/v1',model:'qwen3.5:9b',fallbackModels:[],maxFetchedSources:2};
const relationAuditConfig={...relationConfig,onLocalRetrievalAudit:(event:AquaLocalRetrievalAuditEvent)=>{localAudit.push(event);}};
const relationSources=[first,second,third];let relationExtractions=0,relationPlannerCalls=0;
const relationResult=await retrieveBailianAquariumQaExternalEvidence({query:relationQuestion,risk:'low',requiredTier:'trusted',maxResults:2},relationAuditConfig,async(input,init)=>{
 const u=String(input);
 if(u===relationConfig.baseUrl+'/chat/completions'){
  const body=JSON.parse(String(init?.body));
  if(body.messages[0].content.includes('Plan concise English web search')){
   relationPlannerCalls++;
    return completion({queries:relationRows.map(r=>r.query)});
  }
  relationExtractions++;
  const payload=JSON.parse(body.messages.at(-1).content);
   assert.deepEqual(payload.relations.map((r:{id:string})=>r.id),['R1','R2']);
   assert.deepEqual(payload.relations.map((r:{span?:string;focus:string})=>r.span??r.focus),['鱼缸水流对悬浮颗粒有什么影响','水流对水草养护有什么影响']);
   const byRelation=Object.fromEntries(['R1','R2'].map(id=>[id,{supports:payload.passages.filter((p:{id:string;text:string})=>id==='R1'?(p.text===quoteA||p.text===quoteC):p.text===quoteB).map((p:{id:string})=>p.id),contradicts:[]}]));
   return completion({byRelation});
 }
 if(u==='https://api.tavily.com/search'){
  const q=JSON.parse(String(init?.body)).query;
  return jsonResponse({results:q.includes('suspended')?relationSources.map(e=>({url:e.source.url,title:'Aquarium water flow suspended particles',content:'Aquarium flow and particles'})):[]});
 }
 const fixture=relationSources.find(e=>e.source.url===u);
 if(fixture)return new Response('<html><head><title>Aquarium flow fixture</title></head><body><article><p>'+fixture.evidenceText+'</p><p>'+('Background notes are unrelated to the requested subject. '.repeat(7))+'</p></article></body></html>',{headers:{'content-type':'text/html'}});
 return jsonResponse({});
});
assert.equal(relationPlannerCalls,1);
assert.equal(relationExtractions,2);
assert.equal(relationResult.diagnostics.fetchedSourceCount,3);
assert.deepEqual(relationResult.diagnostics.extractionAudit?.relationCoverage,{planned:2,covered:2,supported:2,missing:0});
assert.ok(relationResult.items.some(e=>e.evidenceText===quoteB));
assert.equal(localAudit.filter(e=>e.stage==='plan').length,1);
assert.equal(localAudit.filter(e=>e.stage==='passages').length,2);
assert.equal(localAudit.filter(e=>e.stage==='selection').length,2);
assert.ok(localAudit.some(e=>e.stage==='lane'&&e.channel==='tavily'&&e.rawCount===3));
assert.ok(localAudit.some(e=>e.stage==='passages'&&e.passages.some(p=>p.text===quoteB&&p.sourceUrl===third.source.url)));
assert.ok(localAudit.some(e=>e.stage==='selection'&&Object.values(e.selected).some(v=>v.supports.length>0)));
assert.equal(Object.hasOwn(relationResult.diagnostics,'passages'),false);
const remoteAudit:AquaLocalRetrievalAuditEvent[]=[];
await discoverAquaPublisherArticleCandidates(facetRequest,['aquarium water hardness'],{...config,onLocalRetrievalAudit:e=>remoteAudit.push(e)},async()=>jsonResponse({resources:{results:{articles:[]}}}));
assert.equal(remoteAudit.length,0);
console.log('LOCAL_RETRIEVAL_AUDIT_OPT_IN_PASS',localAudit.length);
import {buildAquaLocalNavigationFallback} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const navigationCases=[
 {id:'Q04',q:'水榕新长出来的叶片越来越小，但旧叶没有发黄，可能是什么原因？',terms:['anubias','new leaves','smaller','but','old leaves','no yellowing']},
 {id:'Q07',q:'气泡石冒出的气泡变大了，但数量变少了，会影响增氧效果吗？',terms:['air stone','larger bubbles','but','fewer bubbles','oxygenation']},
 {id:'Q05',q:'为什么有些水草的根长得很长，叶片却几乎不生长？',terms:['aquatic plants','long roots','but','little leaf growth']},
 {id:'Q08',q:'为什么过滤棉看起来不脏，鱼缸里的细小悬浮物却越来越多？',terms:['filter floss','appears clean','fine suspended particles','increasing']},
] as const;
for(const row of navigationCases){
 const events:AquaLocalRetrievalAuditEvent[]=[];
 const req={...facetRequest,query:row.q};
 const cfg={...relationConfig,onLocalRetrievalAudit:(e:AquaLocalRetrievalAuditEvent)=>events.push(e)};
 let relations:ReturnType<typeof normalizeAquaSearchRelations>=[];
 const plan=await planAquaLocalSearchQueries(req,cfg,async()=>{throw new DOMException('planner timeout','TimeoutError')},r=>{relations=r});
 assert.equal(plan.length,1,row.id);
 assert.match(plan[0],/^[a-z0-9][a-z0-9 ,'-]+$/u,row.id);
 for(const term of row.terms)assert.ok(plan[0].includes(term),row.id+' missing '+term+' '+plan[0]);
 assert.equal(relations.length,1,row.id);
 assert.equal(relations[0].span,row.q,row.id);
 assert.equal(relations[0].query,plan[0],row.id);
 assert.ok(events.some(e=>e.stage==='planner_decision'&&e.decision==='lexical_fallback'),row.id);
 console.log('LOCAL_PLANNER_TIMEOUT_FALLBACK',row.id,plan[0]);
}
// Dependent follow-up questions retain the first observation on timeout.
for(const {q,direction} of [
 {q:'我的鱼缸晚上关灯后pH比白天低，为什么？和溶解二氧化碳有关系吗？',direction:'lower than daytime'},
 {q:'水族箱夜间pH比白天高，为什么？与溶解二氧化碳有关吗？',direction:'higher than daytime'},
]){
 let relations:ReturnType<typeof normalizeAquaSearchRelations>=[];
 const plan=await planAquaLocalSearchQueries({...facetRequest,query:q},relationConfig,async()=>{throw new DOMException('planner timeout','TimeoutError')},r=>{relations=r});
 assert.equal(plan.length,1);
 for(const term of ['aquarium','ph','after dark',direction,'dissolved carbon dioxide'])assert.ok(plan[0].includes(term),term+' missing '+plan[0]);
 assert.equal(relations.length,2);
 assert.ok(relations.every(r=>q.includes(r.span)&&r.query===plan[0]));
 assert.doesNotMatch(plan[0],/photosynthesis|respiration|disease|danio/u);
 console.log('LOCAL_DEPENDENT_RELATION_FALLBACK',plan[0]);
}
const contrastQ=navigationCases[3].q;
let contrastRelations:ReturnType<typeof normalizeAquaSearchRelations>=[];
const contrastQueries=await planAquaLocalSearchQueries({...facetRequest,query:contrastQ},relationConfig,async()=>completion({relations:[
 {span:'过滤棉看起来不脏',query:'why does filter cotton appear clean'},
 {span:'鱼缸里的细小悬浮物却越来越多',query:'why are fine suspended particles increasing in the aquarium'},
]}),r=>{contrastRelations=r});
assert.equal(contrastQueries.length,1);
assert.equal(contrastRelations.length,1);
assert.equal(contrastRelations[0].span,contrastQ);
assert.match(contrastQueries[0],/filter floss.*appears clean.*but.*fine suspended particles.*increasing/u);
assert.doesNotMatch(contrastQueries[0],/filter cotton/u);
const invalidPlan=await planAquaLocalSearchQueries({...facetRequest,query:navigationCases[0].q},relationConfig,async()=>completion({relations:[{span:'不相关的内容',query:'salt bath dosage'}]}));
assert.equal(invalidPlan[0],buildAquaLocalNavigationFallback(navigationCases[0].q));
const unknownQuery='这种奇怪的变化到底是怎么回事？';
assert.equal(buildAquaLocalNavigationFallback(unknownQuery),null);
assert.deepEqual(await planAquaLocalSearchQueries({...facetRequest,query:unknownQuery},relationConfig,async()=>{throw Error('planner unavailable')}),[unknownQuery]);
const highQuestion=navigationCases[0].q;
assert.deepEqual(await planAquaLocalSearchQueries({...facetRequest,query:highQuestion,risk:'high',requiredTier:'authoritative'},relationConfig,async()=>{throw Error('planner unavailable')}),[highQuestion]);
console.log('LOCAL_QUERY_FIDELITY_AND_BOUNDED_FALLBACK_PASS',contrastQueries);
import {preserveAquaChannelQuery} from '../apps/api/src/aquarium-qa-external-evidence-provider';
for(const row of navigationCases){
 const planned=buildAquaLocalNavigationFallback(row.q);
 assert.ok(planned);
 assert.equal(preserveAquaChannelQuery(planned),planned);
 const requests:string[]=[];
 const req={...facetRequest,query:row.q};
 await discoverAquaPublisherArticleCandidates(req,[planned],relationConfig,async(input)=>{
  requests.push(new URL(String(input)).searchParams.get('q')??'');
  return jsonResponse({resources:{results:{articles:[]}}});
 });
 await discoverAquaWordPressCandidates(req,[planned],relationConfig,async(input)=>{
  requests.push(new URL(String(input)).searchParams.get('search')??'');
  return jsonResponse([]);
 });
 assert.equal(requests.length,3,row.id);
 assert.deepEqual(requests.slice(0,2),[planned,planned],row.id);
 const academic=buildAquaLocalAcademicQuery(planned);
 assert.ok(academic,row.id);
 assert.doesNotMatch(academic,/TITLE_ABS:"(?:but|yet|no|not)"|\bNOT\b/u);
 assert.ok(academic.includes(') AND ('),row.id);
 if(row.id==='Q04')assert.ok(academic.includes('TITLE_ABS:"no yellowing"'));
 if(row.id==='Q07')assert.ok(academic.includes('TITLE_ABS:"oxygenation"'));
 if(row.id==='Q05')assert.ok(academic.includes('TITLE_ABS:"growth"'));
 if(row.id==='Q08')assert.ok(academic.includes('TITLE_ABS:"particles"')&&academic.includes('TITLE_ABS:"increasing"'));
 console.log('CHANNEL_QUERY_RELATION_PRESERVED',row.id,JSON.stringify({shopify:requests[0],wordpress:requests[1],academic}));
}
assert.equal(preserveAquaChannelQuery('ordinary fish feeding'),null);
assert.equal(preserveAquaChannelQuery('https://example.com/no'),null);
assert.ok(buildAquaLocalAcademicQuery('tap water hardness evaporation without water changes')?.includes('TITLE_ABS:"without water changes"'));
const wpAuditEvents:AquaLocalRetrievalAuditEvent[]=[];
const wpDualConfig={...relationConfig,onLocalRetrievalAudit:(e:AquaLocalRetrievalAuditEvent)=>wpAuditEvents.push(e)};
const wpRelation='air stone larger bubbles but fewer bubbles oxygenation';
const wpQueries:string[]=[];
const fallbackWP=await discoverAquaWordPressCandidates({...facetRequest,query:navigationCases[1].q},[wpRelation],wpDualConfig,async(input)=>{
 const q=new URL(String(input)).searchParams.get('search')??'';
 wpQueries.push(q);
 return jsonResponse(q===wpRelation?[]:[
  {type:'post',subtype:'page',title:'Air Stones',url:'https://aquariumscience.org/9-3-air-stones/'},
  {type:'post',subtype:'page',title:'Air Stones',url:'https://untrusted.example/air-stones/'},
 ]);
});
assert.deepEqual(wpQueries,[wpRelation,'air stone']);
assert.deepEqual(fallbackWP.map(c=>c.url),['https://aquariumscience.org/9-3-air-stones/']);
assert.ok(fallbackWP[0].findTerms.includes('oxygenation'));
assert.ok(wpAuditEvents.some(e=>e.stage==='lane'&&e.navigationMode==='topic_fallback'));
let dualWPCalls=0;
const fullWP=await discoverAquaWordPressCandidates(facetRequest,[wpRelation],relationConfig,async(input)=>{
 const q=new URL(String(input)).searchParams.get('search')??'';
 dualWPCalls++;
 return jsonResponse([{type:'post',subtype:'page',title:'Air Stones Oxygenation',url:q===wpRelation?'https://aquariumscience.org/full-topic/':'https://aquariumscience.org/short-topic/'}]);
});
assert.equal(dualWPCalls,2);
assert.deepEqual(fullWP.map(c=>c.url),['https://aquariumscience.org/full-topic/']);
let twoLaneCalls=0;
await discoverAquaWordPressCandidates(facetRequest,[wpRelation,'filter floss appears clean but particles increasing'],relationConfig,async()=>{twoLaneCalls++;return jsonResponse([]);});
assert.equal(twoLaneCalls,2);
console.log('WORDPRESS_BOUNDED_RELATION_TOPIC_RECALL_PASS');
import {buildAquaCompactChannelConcepts,scoreAquaChannelCandidate} from '../apps/api/src/aquarium-qa-external-evidence-provider';
// Keep the old per-query request counts and contrast contracts, even when
// the planner timed out. No site-specific route for any measurement.
for(const q of ['aquarium after dark ph lower than daytime dissolved carbon dioxide','aquarium after dark ph higher than daytime dissolved carbon dioxide','aquarium kh lower than daytime dissolved carbon dioxide','aquarium gh higher than daytime dissolved oxygen','aquarium tds higher than daytime electrical conductivity']){
 const concepts=buildAquaCompactChannelConcepts(q);
 assert.ok(concepts.length>=2&&concepts.length<=3,q);
 const metric=q.match(/\b(?:ph|kh|gh|tds)\b/u)![0];
 assert.ok(concepts.includes(metric),q);
 const compound=q.includes('carbon dioxide')?'carbon dioxide':q.includes('oxygen')?'dissolved oxygen':'electrical conductivity';
 assert.ok(concepts.includes(compound),q);
 assert.ok(concepts.every(c=>q.includes(c)),q);
 const req={...facetRequest,query:q},requests:string[]=[];
 await discoverAquaPublisherArticleCandidates(req,[q],relationConfig,async(input)=>{
  requests.push(new URL(String(input)).searchParams.get('q')??'');
  return jsonResponse({resources:{results:{articles:[]}}});
 });
 await discoverAquaWordPressCandidates(req,[q],relationConfig,async(input)=>{
  requests.push(new URL(String(input)).searchParams.get('search')??'');
  return jsonResponse([]);
 });
 assert.deepEqual(requests,[concepts.join(' '),concepts.join(' ')],q);
 const academic=buildAquaLocalAcademicQuery(q);
 assert.ok(academic?.includes('TITLE_ABS:"'+metric+'"')&&academic.includes('TITLE_ABS:"'+compound+'"'),q);
 assert.doesNotMatch(academic!,/TITLE_ABS:"(?:than|lower|higher|dark|carbon|dioxide)"/u);
 console.log('MEASUREMENT_CHANNEL_QUERY_CONTRACT',JSON.stringify({q,requests,academic}));
}
assert.deepEqual(buildAquaCompactChannelConcepts('ordinary fish feeding'),[]);
assert.deepEqual(buildAquaCompactChannelConcepts('https://example.com/ph'),[]);
const measurementQuery='aquarium after dark ph lower than daytime dissolved carbon dioxide';
assert.ok(scoreAquaChannelCandidate(measurementQuery,'CO2 and pH in Planted Aquariums','')>scoreAquaChannelCandidate(measurementQuery,'Dark lower aquarium',''));
const measuredWP=await discoverAquaWordPressCandidates(facetRequest,[measurementQuery],relationConfig,async()=>jsonResponse([
 {type:'post',subtype:'page',title:'Dark lower aquarium',url:'https://aquariumscience.org/dark-example/'},
 {type:'post',subtype:'page',title:'Carbon Dioxide and pH',url:'https://aquariumscience.org/4-4-3-carbon-dioxide-and-ph/'},
 {type:'post',subtype:'page',title:'Carbon Dioxide and pH',url:'https://untrusted.example/ph/'},
]));
assert.equal(measuredWP[0]?.url,'https://aquariumscience.org/4-4-3-carbon-dioxide-and-ph/');
assert.ok(measuredWP.every(c=>new URL(c.url).hostname==='aquariumscience.org'));
console.log('MEASUREMENT_CHANNEL_CONCEPT_RECALL_PASS');

import {buildAquaLocalNavigationFallback as semanticFallback,aquaMechanismResultCompatible} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const semanticCases=[
 ['鱼缸文氏管的出水口插得越深，进气量越小，是为什么？怎么确认是水深的影响？',['venturi','water depth','air intake']],
 ['鱼缸里的沉木表面长出透明胶状物，为什么新沉木比旧沉木更常出现？',['driftwood','transparent','gelatinous growth','new','old','more often']],
 ['小型水族缸使用气举过滤，气泡大小会怎样影响水的循环？',['air lift filter','bubble size','water circulation']],
 ['小水草缸加入液肥后铁的检测值很快降低，是水草吸收还是沉淀？',['liquid fertilizer','iron concentration','uptake','versus','precipitation']],
 ['滤材上的生物膜是否影响水流？',['filter media','biofilm','water flow']],
] as const;
for(const [q,terms] of semanticCases){
 const nav=semanticFallback(q);
 assert.ok(nav,q);
 for(const t of terms)assert.ok(nav!.includes(t),q+' missing '+t);
 const compact=buildAquaCompactChannelConcepts(nav!);
 assert.ok(compact.length>0&&compact.length<=3,q);
 let obligations:ReturnType<typeof normalizeAquaSearchRelations>=[];
 const plan=await planAquaLocalSearchQueries({...facetRequest,query:q},relationConfig,async()=>{throw new DOMException('planner timeout','TimeoutError')},r=>{obligations=r});
 assert.ok(plan.length>0&&plan.length<=2&&plan.every(s=>/^[a-z0-9][a-z0-9 ,'-]+$/u.test(s)),q);
 assert.ok(obligations.length>0&&obligations.every(r=>q.includes(r.span)));
 if(q===semanticCases[0][0]){
  assert.equal(obligations.length,2);
  assert.ok(obligations[1].query.includes('venturi')&&obligations[1].query.includes('water depth'));
 }
 console.log('SEMANTIC_NAVIGATION',JSON.stringify({q,nav,compact,plan,obligations}));
}
const ironQuestion=semanticCases[3][0];
let ironObligations:ReturnType<typeof normalizeAquaSearchRelations>=[];
await planAquaLocalSearchQueries({...facetRequest,query:ironQuestion},relationConfig,async()=>completion({queries:['iron concentration decline','iron uptake vs precipitation'],relations:[{span:'小水草缸加入液肥后铁的检测值很快降低',query:'iron concentration decline'}]}),r=>{ironObligations=r});
assert.equal(ironObligations[0]?.span,ironQuestion);
const outcomeFocus=semanticCases[2][0];
const wrongOutcome='The smaller the gas bubble, the larger interfacial area per unit volume.';
assert.equal(aquaMechanismResultCompatible(outcomeFocus,wrongOutcome,'Air lift filter. '+wrongOutcome),false);
assert.equal(aquaMechanismResultCompatible(outcomeFocus,'Bubble size changes water circulation in an air lift filter.'),true);
assert.equal(aquaMechanismResultCompatible(outcomeFocus,'Bubble size changes water circulation in a powerhead.'),false);
assert.equal(aquaMechanismResultCompatible('文氏管水深为什么影响进气量','Air intake changes with outlet depth in a venturi.'),true);
assert.equal(aquaMechanismResultCompatible('文氏管水深为什么影响进气量','Water flow changes in a venturi.'),false);
assert.equal(aquaMechanismResultCompatible('滤材是否影响水流量','Filter media changes water flow rate.'),true);
assert.equal(aquaMechanismResultCompatible('滤材是否影响水流量','Filter media increases biological surface area.'),false);
const outcomeRel=[{id:'R1',span:outcomeFocus,query:'air lift filter bubble size water circulation'}];
const outcomeVerdict=()=>completion({byRelation:{R1:{supports:[],contradicts:[],mechanisms:[{passageId:'D1P1',conditionSpanId:'D1P1:R1'}]}}});
const outcomeNeg=await selectAquaLocalEvidencePairs(outcomeFocus,outcomeRel,[{id:'D1P1',title:'Air lift filter',text:wrongOutcome}],relationConfig,async()=>outcomeVerdict(),true);
assert.equal(outcomeNeg.data.items.length,0);
const outcomePos=await selectAquaLocalEvidencePairs(outcomeFocus,outcomeRel,[{id:'D1P1',title:'Air lift filter',text:'Bubble size changes water circulation in an air lift filter.'}],relationConfig,async()=>outcomeVerdict(),true);
assert.equal(outcomePos.data.items.length,1);
console.log('SEMANTIC_OBJECT_AND_RESULT_BOUNDARY_PASS');




let timeoutRelations:ReturnType<typeof normalizeAquaSearchRelations>=[];
await planAquaLocalSearchQueries({query:relationQuestion,risk:'low',requiredTier:'trusted',maxResults:2},relationConfig,async()=>{throw Error('planner unavailable')},r=>{timeoutRelations=r});
assert.equal(timeoutRelations.length,2);
assert.ok(timeoutRelations.every(r=>relationQuestion.includes(r.span)));
import {buildAquaSelectorRelations,aquaSelectorObjectCompatible,selectAquaLocalEvidencePairs} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const scopedQuestion='鱼缸水面水流变弱时，水面油膜会受什么影响？水中的溶氧又会受什么影响？';
const scopedRelations=[{id:'R1',span:'鱼缸水面水流变弱时，水面油膜会受什么影响',query:'surface agitation oil film'},{id:'R2',span:'水中的溶氧又会受什么影响',query:'surface agitation dissolved oxygen'}];
assert.equal(buildAquaSelectorRelations(scopedQuestion,scopedRelations)[1].focus,'鱼缸水面水流变弱时，水中的溶氧又会受什么影响');
assert.equal(buildAquaSelectorRelations(scopedQuestion,[scopedRelations[0],{...scopedRelations[1],span:'水温升高时，溶氧又会受什么影响'}])[1].focus,'水温升高时，溶氧又会受什么影响');
const angelTitle='How to look after angelfish',angelText='Signs of disease can include clamped fins and flicking against gravel.';
assert.equal(aquaSelectorObjectCompatible('金鱼专属疾病迹象',angelTitle,angelText),false);
assert.equal(aquaSelectorObjectCompatible('神仙鱼的疾病迹象',angelTitle,angelText),true);
assert.equal(aquaSelectorObjectCompatible('金鱼的昼夜活动',angelTitle,'Most aquarium fish are diurnal.'),true);
assert.equal(aquaSelectorObjectCompatible('金鱼专属昼夜活动',angelTitle,'Most aquarium fish are diurnal.'),false);
const pairFixture=[{id:'D1P1',title:'Aquarium water flow',text:quoteA},{id:'D2P1',title:'Aquarium water flow',text:quoteB}];
const picks=(supports:string[],contradicts:string[]=[])=>({supports,contradicts});
// Ollama's generation schema is request-scoped; its output is still
// independently validated and no invented passage can enter evidence.
const structuredAudit:AquaLocalRetrievalAuditEvent[]=[];
const structuredConfig={...relationConfig,baseUrl:'http://127.0.0.1:11434/v1',model:'qwen3.5:9b',fallbackModels:[],
 onLocalRetrievalAudit:(e:AquaLocalRetrievalAuditEvent)=>structuredAudit.push(e)};
const structuredResult=await selectAquaLocalEvidencePairs(scopedQuestion,scopedRelations,pairFixture,structuredConfig,async(_url,init)=>{
 const body=JSON.parse(String(init?.body));
 assert.equal(body.response_format.type,'json_schema');
 const shape=body.response_format.json_schema.schema.properties.byRelation;
 assert.deepEqual(shape.required,['R1','R2']);
 assert.equal(shape.additionalProperties,false);
 assert.deepEqual(shape.properties.R1.required,['supports','contradicts']);
 assert.deepEqual(shape.properties.R2.properties.supports.items.enum,['D1P1','D2P1']);
 assert.equal(shape.properties.R2.properties.supports.maxItems,4);
 return completion({byRelation:{R1:picks([]),R2:picks(['D2P1'])}});
});
assert.deepEqual(structuredResult.data.items.map(i=>[i.passageId,i.relationIds]),[['D2P1',['R2']]]);
await assert.rejects(selectAquaLocalEvidencePairs(scopedQuestion,scopedRelations,pairFixture,structuredConfig,async()=>completion({
 byRelation:{R1:{supports:'D1P1',contradicts:[]},R2:picks([])},
})),/aquarium_qa_model_invalid_schema/);
assert.ok(structuredAudit.some(e=>e.stage==='selection_schema_failure'&&e.issues.some(i=>i.path==='byRelation.R1.supports'&&i.code==='invalid_type')));
console.log('LOCAL_STRUCTURED_SELECTOR_CONTRACT_PASS');
const pairOutput=await selectAquaLocalEvidencePairs(scopedQuestion,scopedRelations,pairFixture,relationConfig,async()=>completion({byRelation:{R1:picks(['D999P1']),R2:picks(['D2P1']),R999:picks(['D1P1'])}}));
assert.deepEqual(pairOutput.data.items.map(i=>[i.passageId,i.relationIds]),[['D2P1',['R2']]]);
assert.equal(pairOutput.unknown,1);assert.equal(pairOutput.relationRejected,1);
const paired=await selectAquaLocalEvidencePairs(scopedQuestion,scopedRelations,pairFixture,relationConfig,async()=>completion({byRelation:{R1:picks(['D1P1']),R2:picks(['D1P1'])}}));
assert.deepEqual(paired.data.items[0].relationIds,['R1','R2']);
const conflict=await selectAquaLocalEvidencePairs(scopedQuestion,scopedRelations,pairFixture,relationConfig,async()=>completion({byRelation:{R1:picks(['D1P1'],['D1P1']),R2:picks([])}}));
assert.equal(conflict.data.items.length,0);
const mismatch=await selectAquaLocalEvidencePairs('金鱼的疾病迹象',[{id:'R1',span:'金鱼的疾病迹象',query:'goldfish signs'}],[{id:'D1P1',title:angelTitle,text:angelText}],relationConfig,async()=>completion({byRelation:{R1:picks(['D1P1'])}}));
assert.equal(mismatch.data.items.length,0);assert.equal(mismatch.scopeRejected,1);
const mechanismQuestion='气泡石冒出的气泡变大了，但数量变少了，会影响增氧效果吗？';
const mechanismRelation=[{id:'R1',span:mechanismQuestion,query:'air stone bubble size oxygenation'}];
const mechanismQuote='The smaller the gas bubble, the larger interfacial area per unit volume.';
const mechanismFixture=[{id:'D1P1',title:'Air Stones',text:mechanismQuote}];
const conditionalVerdict=(conditionSpanId:string,passageId='D1P1')=>({byRelation:{R1:{supports:[],contradicts:[],mechanisms:[{passageId,conditionSpanId}]}}});
const mechanismSelected=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion(conditionalVerdict('D1P1:R1')),true);
assert.deepEqual(mechanismSelected.data.items,[{passageId:'D1P1',queryRelevance:'partial',claimSupport:'context_only',relationIds:[],conditionalMechanism:{conditionQuote:mechanismQuote,relationTarget:{relationId:'R1',focus:mechanismQuestion,observedAnchors:['bubble','oxygenation'],matchedAnchors:['bubble'],attributeHints:{observed:['bubble:size','bubble:count'],matched:['bubble:size']}}}}]);
const inventedCondition=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion(conditionalVerdict('D1P1:R99')),true);
assert.equal(inventedCondition.data.items.length,0);assert.equal(inventedCondition.relationRejected,1);
const unknownMechanism=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion(conditionalVerdict('D1P1:R1','D9P1')),true);
assert.equal(unknownMechanism.data.items.length,0);assert.equal(unknownMechanism.unknown,1);
const disabledMechanism=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion(conditionalVerdict('D1P1:R1')));
assert.equal(disabledMechanism.data.items.length,0);
const wrongObjectMechanism=await selectAquaLocalEvidencePairs('金鱼专属疾病迹象',[{id:'R1',span:'金鱼专属疾病迹象',query:'goldfish signs'}],[{id:'D1P1',title:angelTitle,text:angelText}],relationConfig,async()=>completion(conditionalVerdict('D1P1:R1')),true);
assert.equal(wrongObjectMechanism.data.items.length,0);assert.equal(wrongObjectMechanism.scopeRejected,1);
const directWins=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion({byRelation:{R1:{supports:['D1P1'],contradicts:[],mechanisms:[{passageId:'D1P1',conditionSpanId:'D1P1:R1'}]}}}),true);
assert.equal(directWins.data.items[0].queryRelevance,'direct');assert.equal(directWins.data.items[0].conditionalMechanism,undefined);
const conflictMechanism=await selectAquaLocalEvidencePairs(mechanismQuestion,mechanismRelation,mechanismFixture,relationConfig,async()=>completion({byRelation:{R1:{supports:['D1P1'],contradicts:['D1P1'],mechanisms:[{passageId:'D1P1',conditionSpanId:'D1P1:R1'}]}}}),true);
assert.equal(conflictMechanism.data.items.length,0);
console.log('L2_SELECTOR_BOUNDARY_PASS',7);
const q04Frozen=readFileSync(new URL('../evals/aquarium-qa/AQUA_T3_SEARCH_PLAN_FIDELITY_20261221060039966.jsonl',import.meta.url),'utf8').trim().split('\n').map(line=>JSON.parse(line)).find(row=>row.id==='Q04');
const q04Group=q04Frozen.events.find((e:{stage:string})=>e.stage==='passages');
const q04BadContradiction=await selectAquaLocalEvidencePairs(q04Frozen.question,q04Group.relations,q04Group.passages,relationConfig,async()=>completion({byRelation:{R1:{supports:[],contradicts:['D1P1'],mechanisms:[{passageId:'D1P2',conditionSpanId:'D1P2:R2'}]}}}),true);
assert.equal(q04BadContradiction.relationRejected,1);
assert.equal(q04BadContradiction.data.items.some(i=>i.claimSupport==='contradicts'),false);
assert.equal(q04BadContradiction.data.items.length,1);
assert.equal(q04BadContradiction.data.items[0].passageId,'D1P2');
assert.equal(q04BadContradiction.data.items[0].queryRelevance,'partial');
const polarQuestion='气泡越小，单位体积的气液接触面积越小吗？';
const polarContradiction=await selectAquaLocalEvidencePairs(polarQuestion,[{id:'R1',span:polarQuestion,query:'bubble size interfacial area'}],mechanismFixture,relationConfig,async()=>completion({byRelation:{R1:{supports:[],contradicts:['D1P1'],mechanisms:[]}}}),true);
assert.equal(polarContradiction.data.items[0]?.claimSupport,'contradicts');
console.log('L2_OPEN_CAUSE_CONTRADICTION_BOUNDARY_PASS');
const q04Background=await selectAquaLocalEvidencePairs(q04Frozen.question,q04Group.relations,q04Group.passages,relationConfig,async(_url,init)=>{
 const payload=JSON.parse(String(init?.body));
 const input=JSON.parse(payload.messages[1].content);
 assert.deepEqual(input.relations[0].observedAnchors,['leaf','yellowing']);
 assert.equal(input.passages[0].id,'D1P2');
 assert.ok(input.passages[0].mechanismRanges.some((r:{id:string;matchedAttributes:string[]})=>r.id==='D1P2:R2'&&r.matchedAttributes.includes('leaf:new:size')));

 for(const id of ['D2P1','D2P2','D2P3'])assert.deepEqual(input.passages.find((p:{id:string})=>p.id===id).mechanismRanges,[]);
 assert.ok(input.passages.find((p:{id:string})=>p.id==='D1P2').mechanismRanges.some((s:{id:string})=>s.id==='D1P2:R2'));
 return completion({byRelation:{R1:{supports:[],contradicts:[],mechanisms:[{passageId:'D2P2',conditionSpanId:'D2P2:R1'},{passageId:'D1P2',conditionSpanId:'D1P2:R2'}]}}});
},true);
assert.equal(q04Background.relationRejected,1);
assert.equal(q04Background.data.items.length,1);
assert.equal(q04Background.data.items[0].passageId,'D1P2');
assert.deepEqual(q04Background.data.items[0].conditionalMechanism?.relationTarget.matchedAnchors,['leaf']);
assert.deepEqual(q04Background.data.items[0].relationIds,[]);
console.log('L2_OBSERVED_RELATION_TARGET_AND_BACKGROUND_REJECTION_PASS');
import {aquaMechanismAttributeHints} from '../apps/api/src/aquarium-qa-external-evidence-provider';
assert.deepEqual(aquaMechanismAttributeHints('水草新叶越来越小','Old leaves become smaller.').conflicts,['leaf']);
assert.deepEqual(aquaMechanismAttributeHints('水草新叶越来越小','New leaves become smaller.').matched,['leaf:new:size']);
assert.deepEqual(aquaMechanismAttributeHints('水草旧叶没有发黄','New leaves become yellow.').conflicts,['leaf']);
assert.deepEqual(aquaMechanismAttributeHints('水草旧叶没有发黄','Old leaves may turn yellow.').matched,['leaf:old:color']);
assert.deepEqual(aquaMechanismAttributeHints('水草新叶越来越小','Leaves become smaller.').conflicts,[]);
const q08Frozen=readFileSync(new URL('../evals/aquarium-qa/AQUA_T3_SEARCH_PLAN_FIDELITY_20261221060039966.jsonl',import.meta.url),'utf8').trim().split('\n').map(line=>JSON.parse(line)).find(row=>row.id==='Q08');
const q08Group=q08Frozen.events.find((e:{stage:string})=>e.stage==='passages');
const q08Attribute=await selectAquaLocalEvidencePairs(q08Frozen.question,q08Group.relations,q08Group.passages,relationConfig,async(_url,init)=>{
 const input=JSON.parse(JSON.parse(String(init?.body)).messages[1].content);
 const parent=input.passages.find((p:{id:string})=>p.id==='D1P1');
 const ranges=parent.mechanismRanges.map((s:{id:string;text?:string;wholePassage?:boolean})=>({...s,text:s.wholePassage?parent.text:s.text}));
 assert.equal(ranges.some((s:{text:string})=>/large particles in the aquarium/i.test(s.text)&&!/\b(?:small|smaller|fine) particles\b/i.test(s.text)),false);
 assert.ok(ranges.some((s:{text:string})=>/smaller particles/i.test(s.text)));
 return completion({byRelation:{R1:{supports:[],contradicts:[],mechanisms:[{passageId:'D1P1',conditionSpanId:'D1P1:R1'}]}}});
},true);
assert.equal(q08Attribute.data.items.length,0);
assert.equal(q08Attribute.relationRejected,1);
console.log('L2_EXPLICIT_ATTRIBUTE_CONFLICT_REPLAY_PASS');





// Frozen real-source replay: use a literal field excerpt with the subject
// deliberately omitted, to exercise title scope, not scientific approval.
const frozenScopeArchiveBytes=readFileSync(new URL('../evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_SOURCES_20261209.json',import.meta.url));
const frozenScopeHash=(value:string|Buffer)=>createHash('sha256').update(value).digest('hex');
assert.equal(frozenScopeHash(frozenScopeArchiveBytes),'0f7b5b4c8b3286c8d082a36fae5038179f7e0b2b8ac3ba31975258daedd619e9');
const frozenScopeArchive=JSON.parse(frozenScopeArchiveBytes.toString('utf8')) as Array<{speciesId:string;field:string;scientificName:string;originalPassage:string;originalPassageSha256:string}>;
const frozenScopeIds=['sp_0010','sp_0431','sp_0432','sp_0435','sp_0436','sp_0446','sp_0448','sp_0439'];
const frozenScopeRows=frozenScopeIds.map(id=>{
 const entry=frozenScopeArchive.find(r=>r.speciesId===id&&r.field==='adult_size');
 assert.ok(entry,id);
 assert.equal(frozenScopeHash(entry.originalPassage),entry.originalPassageSha256,id);
 const literal=entry.originalPassage.match(/Adult size [\d.]+ in/)?.[0];
 assert.ok(literal,id);
 const name=fishData.find(f=>f.id===id)?.name;
 assert.ok(name,id);
 return {...entry,literal,name};
});
let frozenFalseReject=0,frozenFalseAccept=0;
for(let i=0;i<frozenScopeRows.length;i++){
 const row=frozenScopeRows[i],other=frozenScopeRows[(i+1)%frozenScopeRows.length];
 const title=row.scientificName+' care guide';
 if(!aquaSelectorObjectCompatible(row.name+'的成体体长是多少',title,row.literal))frozenFalseReject++;
 if(aquaSelectorObjectCompatible(other.name+'的成体体长是多少',title,row.literal))frozenFalseAccept++;
}
console.log('FROZEN_REAL_TITLE_SCOPE_REPLAY',JSON.stringify({positive:frozenScopeRows.length,negative:frozenScopeRows.length,falseReject:frozenFalseReject,falseAccept:frozenFalseAccept}));
assert.equal(frozenFalseReject,0);
assert.equal(frozenFalseAccept,0);
// Alias collision controls reuse the same frozen literal where available.
// These are scope tests, not a statement about variety-specific size.
const scopeNeon=frozenScopeRows[1],scopeSkirt=frozenScopeRows[0],scopeAngel=frozenScopeRows[5];
const aliasCases=[
 ['长鳍红绿灯的成体尺寸','Black skirt tetra care guide',scopeSkirt.literal,false],
 ['长鳍红绿灯的成体尺寸','Pterophyllum scalare care guide',scopeAngel.literal,false],
 ['长鳍红绿灯的成体尺寸','Paracheirodon innesi care guide',scopeNeon.literal,true],
 ['长鳍红绿灯与黑裙鱼的成体尺寸','Black skirt tetra care guide',scopeSkirt.literal,true],
 ['长鳍红绿灯与黑裙鱼的成体尺寸','Paracheirodon innesi care guide',scopeNeon.literal,true],
 ['长鳍红绿灯与黑裙鱼的成体尺寸','Pterophyllum scalare care guide',scopeAngel.literal,false],
 ['红绿灯的成体尺寸','Black skirt tetra care guide',scopeSkirt.literal,false],
 ['红绿灯的成体尺寸','Black neon tetra care guide',scopeNeon.literal,false],
 ['红绿灯的成体尺寸','Neon tetra care guide',scopeNeon.literal,true],
 ['红绿灯的成体尺寸','Gymnocorymbus ternetzi care guide',scopeSkirt.literal,false],
] as const;
for(const [query,title,excerpt,expected] of aliasCases)assert.equal(aquaSelectorObjectCompatible(query,title,excerpt),expected,query+' / '+title);
console.log('LOCAL_ALIAS_OVERLAP_SCOPE_PASS',aliasCases.length);
// Constructed boundary cases, separate from the real-source error rates.
const chainedContext='Mystery snails can climb. They reach the water surface. They sometimes drop back down into the aquarium.';
assert.deepEqual(selectAquaLocalOriginalPassages(chainedContext,['snails','drop','surface']),[chainedContext]);
const decimalContext='The recommended pH is 7.5 for this freshwater aquarium.';
assert.deepEqual(selectAquaLocalOriginalPassages(decimalContext,['recommended','pH']),[decimalContext]);
assert.deepEqual(selectAquaLocalOriginalPassages('Mystery snails can climb. … They reach the water surface. They sometimes drop back down into the aquarium.',['drop','surface']),[]);
assert.deepEqual(selectAquaLocalOriginalPassages('They sometimes drop back down into the aquarium.',['drop','surface']),[]);
console.log('LOCAL_CONTEXT_GRAIN_AND_BOUNDARY_PASS',4);
// Frozen excerpt from the verified Aquarium Science CO2/pH original (2026-12-21).
// Keep literal comparison and applicable setting together, not just the topic.
const realDielContext='Lethrinops Red Cap Itungi This association goes back and forth constantly with fish respiration, photosynthesis, and aeration. This can move the pH of the water from 6.0 to 8.5 and back again in hours. In a pond in nature, at 2 PM on a sunny day, the water can be 8.8 pH. By 6 AM the water can be 6.5 pH. (Wurts and Durborow, University of Kentucky, 1992, Masser, Texas A&M University, 2012). Planted aquariums or even aquariums with a lot of algae in them can have the same pH swings.';
const realDielDecoy='The various relationships of carbon dioxide in the aquarium is a very convoluted chemical dissertation best left to the obsessive compulsive among us.';
const realDielText=[realDielDecoy,realDielContext].join(' … ');
const dielRelations=['aquarium ph lower at night after lights off than daytime','aquarium dissolved carbon dioxide ph relationship'];
const dielPassages=selectAquaRelationPassages(realDielText,['pH','carbon dioxide','night','daytime'],dielRelations);
assert.ok(dielPassages[0]?.includes('2 PM')&&dielPassages[0]?.includes('6 AM')&&dielPassages[0]?.includes('same pH swings'),JSON.stringify(dielPassages));
assert.ok(dielPassages.every(p=>realDielText.includes(p)&&!p.includes(' … ')&&p.length<=560));
assert.ok(dielPassages.length<=3);
const reselectedDiel=selectAquaRelationPassages(dielPassages.join(' … '),['pH','carbon dioxide','night','daytime'],dielRelations);
assert.ok(reselectedDiel.some(p=>p.includes('2 PM')&&p.includes('6 AM')&&p.includes('same pH swings')));
const boundaryDiel=realDielContext.replace(' By 6 AM',' … By 6 AM');
assert.ok(selectAquaRelationPassages(boundaryDiel,['pH','daytime','night'],dielRelations).every(p=>!p.includes(' … ')&&!(p.includes('2 PM')&&p.includes('6 AM'))));
const otherVariable='Dissolved oxygen increased during daylight in the trial. By 6 AM dissolved oxygen was lower. Similar changes occurred in the planted aquarium.';
assert.ok(selectAquaRelationPassages(otherVariable,['dissolved oxygen','daytime','night'],['dissolved oxygen lower at night than daytime']).some(p=>p.includes('daylight')&&p.includes('6 AM')));
console.log('LOCAL_RELATION_CONTEXT_RANK_AND_RESELECT_PASS',6);
console.log('LOCAL_RELATION_PAIR_SCOPE_AND_SHARED_CONDITIONS_PASS');
console.log('LOCAL_RELATION_COVERAGE_GAP_AND_BALANCED_OUTPUT_PASS');
console.log('LOCAL_PUBLISHER_COHERENT_PREVIEW_RANK_PASS');
console.log('LOCAL_PUBLISHER_ARTICLE_SEARCH_ORIGIN_AND_TIER_PASS');
console.log('LOCAL_PUBLISHER_BODY_AND_ACADEMIC_QUERY_PASS');
console.log('LOCAL_SEARCH_CANDIDATE_NAVIGATION_RANK_PASS');
console.log('LOCAL_MULTI_FACET_PLAN_AND_BALANCED_BUDGET_PASS');

console.log('Aquarium Q&A Bailian network provider PASS: discovery-only search, trusted server fetch, verbatim evidence validation, authoritative high-risk filtering, and no-call routing preserved');
