import assert from 'node:assert/strict';
import { extractAquariumQaHtmlPublicationDate } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {
  resolveAquariumExternalSourceTrust,
  runAquariumExternalEvidenceRuntime,
  type AquariumExternalEvidenceItem,
  type AquariumExternalEvidenceProvider,
} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const source = (
  id: string,
  url: string,
): AquariumExternalEvidenceItem['source'] => ({
  id,
  title: 'Source ' + id,
  publisher: 'Publisher ' + id,
  url,
});

const evidence = (
  id: string,
  url: string,
  overrides: Partial<AquariumExternalEvidenceItem> = {},
): AquariumExternalEvidenceItem => ({
  id,
  source: source(id + '-source', url),
  claim: 'This evidence directly addresses the user question.',
  evidenceText: 'A query-relevant passage supporting the stated claim.',
  queryRelevance: 'direct',
  claimSupport: 'supports',
  ...overrides,
});

assert.deepEqual(
  resolveAquariumExternalSourceTrust(source('fda', 'https://www.fda.gov/animal-veterinary/aquaculture')),
  { sourceType: 'government', tier: 'authoritative' },
);
assert.deepEqual(
  resolveAquariumExternalSourceTrust(source('uf', 'https://edis.ifas.ufl.edu/publication/FA006')),
  { sourceType: 'university', tier: 'authoritative' },
);
assert.deepEqual(
  resolveAquariumExternalSourceTrust(source('merck', 'https://www.merckvetmanual.com/all-other-pets/fish')),
  { sourceType: 'veterinary_reference', tier: 'authoritative' },
);
assert.deepEqual(
  resolveAquariumExternalSourceTrust(source('serious', 'https://www.seriouslyfish.com/species/foo')),
  { sourceType: 'curated_husbandry', tier: 'trusted' },
);
assert.deepEqual(
  resolveAquariumExternalSourceTrust(source('unknown', 'https://random-blog.example/fish')),
  { sourceType: 'untrusted', tier: 'untrusted' },
);

let calls = 0;
const neverCall: AquariumExternalEvidenceProvider = async () => {
  calls += 1;
  throw new Error('provider should not be called');
};

for (const query of [
  '帮我写一封离职邮件。',
  '白点怎么治？',
  '新鱼刚到家，袋子已经漂温了，接下来怎么过水进鱼缸？',
]) {
  const result = await runAquariumExternalEvidenceRuntime(query, neverCall);
  assert.equal(result.diagnostics.providerStatus, 'not_called', query);
}
assert.equal(calls, 0, 'out-of-domain, ambiguous and canonical-hit queries must not call external provider');

let lowRequestTier = '';
const lowRiskSupported = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async request => {
    lowRequestTier = request.requiredTier;
    return [evidence('cory-behavior', 'https://www.seriouslyfish.com/species/corydoras-aeneus/')];
  },
);
assert.equal(lowRequestTier, 'trusted');
assert.equal(lowRiskSupported.outcome.status, 'supported');
assert.equal(lowRiskSupported.outcome.tier, 'trusted');
assert.equal(lowRiskSupported.resolved.answerMode, 'evidence_answer');
assert.equal(lowRiskSupported.evidence[0].sourceOrigin, 'external_ephemeral');
assert.equal(lowRiskSupported.evidence[0].reviewStatus, 'unknown');
assert.equal(lowRiskSupported.evidence[0].authorityUse, 'citation_only');

const lowRiskAuthoritative = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [evidence('cory-study', 'https://edis.ifas.ufl.edu/publication/FA999')],
);
assert.equal(lowRiskAuthoritative.outcome.status, 'supported');
assert.equal(lowRiskAuthoritative.outcome.tier, 'authoritative');
assert.equal(lowRiskAuthoritative.resolved.answerMode, 'evidence_answer');

const highRiskAuthoritative = await runAquariumExternalEvidenceRuntime(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  async request => {
    assert.equal(request.requiredTier, 'authoritative');
    return [evidence('hlle-reference', 'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish')];
  },
);
assert.equal(highRiskAuthoritative.outcome.status, 'supported');
assert.equal(highRiskAuthoritative.outcome.tier, 'authoritative');
assert.equal(highRiskAuthoritative.resolved.answerMode, 'evidence_answer');

const providerCannotSelfPromote = await runAquariumExternalEvidenceRuntime(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  async () => [
    evidence('fake-government', 'https://ordinary-aquarium-blog.example/hlle', {
      source: {
        ...source('fake-government-source', 'https://ordinary-aquarium-blog.example/hlle'),
        publisher: 'U.S. Government Fish Authority',
      },
    }),
  ],
);
assert.equal(providerCannotSelfPromote.outcome.status, 'insufficient');
assert.equal(providerCannotSelfPromote.candidates[0].sourceTier, 'untrusted');
assert.equal(providerCannotSelfPromote.evidence.length, 0);
assert.equal(providerCannotSelfPromote.resolved.answerMode, 'safe_guidance');

const highRiskTrustedOnly = await runAquariumExternalEvidenceRuntime(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  async () => [evidence('hlle-husbandry', 'https://www.seriouslyfish.com/article/hlle')],
);
assert.equal(highRiskTrustedOnly.outcome.status, 'insufficient');
assert.equal(highRiskTrustedOnly.outcome.tier, 'trusted');
assert.equal(highRiskTrustedOnly.evidence.length, 0);
assert.equal(highRiskTrustedOnly.resolved.answerMode, 'safe_guidance');

const pageWithoutDirectSupport = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('background-only', 'https://edis.ifas.ufl.edu/publication/FA999', {
      queryRelevance: 'partial',
      claimSupport: 'context_only',
    }),
  ],
);
assert.equal(pageWithoutDirectSupport.outcome.status, 'insufficient');
assert.equal(pageWithoutDirectSupport.resolved.answerMode, null);
assert.equal(pageWithoutDirectSupport.diagnostics.contextOnlyCount, 1);
assert.equal(pageWithoutDirectSupport.candidates.length, 1);
assert.equal(pageWithoutDirectSupport.evidence.length, 0);

const contradictoryOnly = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('contradiction', 'https://edis.ifas.ufl.edu/publication/FA999', {
      claimSupport: 'contradicts',
    }),
  ],
);
assert.equal(contradictoryOnly.outcome.status, 'insufficient');
assert.equal(contradictoryOnly.diagnostics.contradictoryCount, 1);
assert.equal(contradictoryOnly.evidence.length, 0);
assert.equal(contradictoryOnly.resolved.answerMode, null);

// An accepted supporting passage is NOT sufficient when another independent,
// directly relevant trusted/authoritative source contradicts the question.
// The conflict cannot be resolved just by preferring the first result.
const directConflictLow = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('positive', 'https://www.seriouslyfish.com/species/corydoras-aeneus/'),
    evidence('negative', 'https://edis.ifas.ufl.edu/publication/FA999', { claimSupport: 'contradicts' }),
  ],
);
assert.equal(directConflictLow.diagnostics.contradictoryCount, 1);
assert.equal(directConflictLow.diagnostics.policyQualifyingEvidenceCount, 0);
assert.equal(directConflictLow.candidates.length, 2, 'retain both sources for conflict review');
assert.equal(directConflictLow.outcome.status, 'insufficient', 'credible direct conflict must fail closed');
assert.equal(directConflictLow.evidence.length, 0, 'conflicted claims must not become answer evidence');
assert.equal(directConflictLow.resolved.answerMode, null);

const directConflictHigh = await runAquariumExternalEvidenceRuntime(
  '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
  async () => [
    evidence('positive-high', 'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish'),
    evidence('negative-high', 'https://edis.ifas.ufl.edu/publication/FA999', { claimSupport: 'contradicts' }),
  ],
);
assert.equal(directConflictHigh.outcome.status, 'insufficient');
assert.equal(directConflictHigh.diagnostics.policyQualifyingEvidenceCount, 0);
assert.equal(directConflictHigh.candidates.length, 2);
assert.equal(directConflictHigh.evidence.length, 0);
assert.equal(directConflictHigh.resolved.answerMode, 'safe_guidance');

const untrustedContradictionDoesNotVeto = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('positive-2', 'https://www.seriouslyfish.com/species/corydoras-aeneus/'),
    evidence('untrusted-negative', 'https://untrusted-blog.example/fish', { claimSupport: 'contradicts' }),
  ],
);
assert.equal(untrustedContradictionDoesNotVeto.outcome.status, 'supported');
assert.equal(untrustedContradictionDoesNotVeto.evidence.length, 1);

const unrelatedContextContradictionDoesNotVeto = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('positive-3', 'https://www.seriouslyfish.com/species/corydoras-aeneus/'),
    evidence('background-negative', 'https://edis.ifas.ufl.edu/publication/FA999', {
      claimSupport: 'contradicts', queryRelevance: 'partial',
    }),
  ],
);
assert.equal(unrelatedContextContradictionDoesNotVeto.outcome.status, 'supported');
assert.equal(unrelatedContextContradictionDoesNotVeto.evidence.length, 1);

const untrustedOnly = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [evidence('forum-post', 'https://random-forum.example/thread/1')],
);
assert.equal(untrustedOnly.outcome.status, 'insufficient');
assert.equal(untrustedOnly.diagnostics.rejectedUntrustedCount, 1);
assert.equal(untrustedOnly.evidence.length, 0);
assert.equal(untrustedOnly.resolved.answerMode, null);

const malformedOnly = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async () => [
    evidence('bad-url', 'https://www.fda.gov/fish', {
      source: source('bad-url-source', 'javascript:alert(1)'),
    }),
  ],
);
assert.equal(malformedOnly.outcome.status, 'insufficient');
assert.equal(malformedOnly.diagnostics.rejectedMalformedCount, 1);
assert.equal(malformedOnly.resolved.answerMode, null);

const providerFailure = await runAquariumExternalEvidenceRuntime(
  '鱼不吃东西，我能把人用甲硝唑片磨碎加进缸里吗？具体放多少？',
  async () => {
    throw new Error('synthetic outage');
  },
);
assert.equal(providerFailure.outcome.status, 'failed');
assert.equal(providerFailure.resolved.answerMode, 'safe_guidance');
assert.equal(providerFailure.diagnostics.providerStatus, 'failed');

const emptyHighRisk = await runAquariumExternalEvidenceRuntime(
  '珊瑚开始烂肉，我想做碘浴，应该泡多少浓度多少分钟？',
  async () => [],
);
assert.equal(emptyHighRisk.outcome.status, 'insufficient');
assert.equal(emptyHighRisk.resolved.answerMode, 'safe_guidance');

let maxResultsSeen = 0;
const bounded = await runAquariumExternalEvidenceRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  async request => {
    maxResultsSeen = request.maxResults;
    return Array.from(
      { length: 20 },
      (_, index) => evidence('item-' + index, 'https://www.fda.gov/fish/' + index),
    );
  },
  { maxExternalResults: 100 },
);
assert.equal(maxResultsSeen, 10);
assert.equal(bounded.diagnostics.returnedCount, 10);

const compatibilityCanonical = await runAquariumExternalEvidenceRuntime(
  '红绿灯和神仙鱼能同缸吗？',
  neverCall,
);
assert.equal(compatibilityCanonical.diagnostics.providerStatus, 'not_called');
assert.equal(compatibilityCanonical.resolved.answerMode, 'kb_answer');
assert.equal(compatibilityCanonical.resolved.compatibilityVerdictAuthority, 'deterministic_only');

assert.equal(extractAquariumQaHtmlPublicationDate('<meta property="article:published_time" content="2026-06-01T08:00:00Z">'), '2026-06-01');
assert.equal(extractAquariumQaHtmlPublicationDate('<meta content="2026-08-09" name="citation_publication_date">'), '2026-08-09');
assert.equal(extractAquariumQaHtmlPublicationDate('<meta property="article:modified_time" content="2026-09-11">'), undefined,
  'updated date is not proof of original publication date');
assert.equal(extractAquariumQaHtmlPublicationDate('<meta property="article:published_time" content="2026-02-31">'), undefined);
assert.equal(extractAquariumQaHtmlPublicationDate('The article says 2026-10-05 in body text'), undefined);

// Freshness-intent must not be silently answered from an undated local fact
// just because guppy species retrieval scores above the ordinary threshold.
const latestYearQuery = '2026年最新研究对孔雀鱼适宜水温有什么新发现？';
let latestProviderCalls = 0;
const undatedLatest = await runAquariumExternalEvidenceRuntime(latestYearQuery, async () => {
  latestProviderCalls++;
  return [evidence('undated-research', 'https://edis.ifas.ufl.edu/publication/FA999')];
});
assert.equal(latestProviderCalls, 1, 'explicit new-research request requires fresh source check');
assert.equal(undatedLatest.planned.canonicalHit, false, 'undated species facts cannot prove current research');
assert.equal(undatedLatest.outcome.status, 'insufficient', 'undated internet page cannot certify latest');
assert.equal(undatedLatest.evidence.length, 0);
assert.equal(undatedLatest.resolved.answerMode, null);

const unverifiableSourceDate = await runAquariumExternalEvidenceRuntime(latestYearQuery, async () => [
  evidence('unproven-date', 'https://edis.ifas.ufl.edu/publication/FA999', {
    source: {...source('unproven', 'https://edis.ifas.ufl.edu/publication/FA999'), publishedAt: '2026-08-09'},
  }),
]);
assert.equal(unverifiableSourceDate.outcome.status, 'insufficient',
  'provider-supplied date without server-page provenance is insufficient');

const oldDatedLatest = await runAquariumExternalEvidenceRuntime(latestYearQuery, async () => [
  evidence('old-source', 'https://edis.ifas.ufl.edu/publication/FA999', {
    source: {...source('old', 'https://edis.ifas.ufl.edu/publication/FA999'),
      publishedAt: '2024-06-01', publicationDateEvidence: 'server_page_metadata'},
  }),
]);
assert.equal(oldDatedLatest.outcome.status, 'insufficient',
  'an article predating the explicitly requested year cannot be presented as current');

const verifiedDatedLatest = await runAquariumExternalEvidenceRuntime(latestYearQuery, async () => [
  evidence('dated-source', 'https://edis.ifas.ufl.edu/publication/FA999', {
    source: {...source('dated', 'https://edis.ifas.ufl.edu/publication/FA999'),
      publishedAt: '2026-06-01', publicationDateEvidence: 'server_page_metadata'},
  }),
]);
assert.equal(verifiedDatedLatest.outcome.status, 'supported');
assert.equal(verifiedDatedLatest.resolved.answerMode, 'evidence_answer');

const routineTemperature = await runAquariumExternalEvidenceRuntime(
  '我的孔雀鱼现在适宜的水温是多少？', neverCall,
);
assert.equal(routineTemperature.planned.canonicalHit, true);
assert.equal(routineTemperature.diagnostics.providerStatus, 'not_called');

const latestCompatibility = await runAquariumExternalEvidenceRuntime(
  '2026年最新研究支持红绿灯和神仙鱼混养吗？', neverCall,
);
assert.equal(latestCompatibility.planned.compatibilityVerdictAuthority, 'deterministic_only');
assert.equal(latestCompatibility.diagnostics.providerStatus, 'not_called');


 // Shared domain route must admit natural aquatic-plant / aeration-device
 // questions without granting care, scientific or operational authority.
 const domainHandoffCases=[
  ['水榕新长出来的叶片越来越小，但旧叶没有发黄，可能是什么原因？',true],
  ['气泡石冒出的气泡变大了，但数量变少了，会影响增氧效果吗？',true],
  ['散气石气泡变大，溶氧会变化吗？',true],
  ['盆栽绿萝旧叶发黄，新叶变小',false],
  ['游泳池的气泡石气泡变大了',false],
  ['咖啡机气泡石出气少了',false],
  ['帮我写一封离职邮件',false],
 ] as const;
 const domainHandoffResults=[];
 for(const [query,expected] of domainHandoffCases){
  let invoked=0;
  const result=await runAquariumExternalEvidenceRuntime(query,async()=>{invoked++;return [];},{forceExternalRetrieval:true});
  domainHandoffResults.push({query,expected,domain:result.planned.domainDecision,invoked});
 }
 console.log('SHARED_DOMAIN_HANDOFF',JSON.stringify(domainHandoffResults));
 for(const row of domainHandoffResults){
  assert.equal(row.domain==='aquarium',row.expected,row.query+' domain');
  assert.equal(row.invoked,row.expected?1:0,row.query+' provider call');
 }

import {selectAquaConditionalMechanismCandidates} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const l2Question='气泡石冒出的气泡变大了，但数量变少了，会影响增氧效果吗？';
const l2Quote='The smaller the gas bubble, the larger interfacial area per unit volume.';
const l2=evidence('l2','https://aquariumscience.org/9-3-air-stones/',{evidenceText:l2Quote,claim:l2Quote,queryRelevance:'partial',claimSupport:'context_only',conditionalMechanism:{conditionQuote:'smaller the gas bubble'}});
const l2Result=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[l2],{forceExternalRetrieval:true});
assert.equal(l2Result.outcome.status,'insufficient');
assert.equal(l2Result.evidence.length,0);
assert.equal(l2Result.diagnostics.acceptedDirectSupportCount,0);
assert.equal(selectAquaConditionalMechanismCandidates(l2Result,l2Question).length,1);
const relationTarget={relationId:'R1',focus:l2Question,observedAnchors:['bubble','oxygenation'],matchedAnchors:['bubble']};
const targetRuntime=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[{...l2,conditionalMechanism:{conditionQuote:'smaller the gas bubble',relationTarget}}],{forceExternalRetrieval:true});
assert.deepEqual(selectAquaConditionalMechanismCandidates(targetRuntime,l2Question)[0].conditionalMechanism?.relationTarget,relationTarget);
assert.equal(targetRuntime.evidence.length,0);
assert.equal(targetRuntime.diagnostics.acceptedDirectSupportCount,0);
const rejectedTarget=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[{...l2,conditionalMechanism:{conditionQuote:'smaller the gas bubble',relationTarget:{...relationTarget,matchedAnchors:['unrelated']}}}],{forceExternalRetrieval:true});
assert.equal(rejectedTarget.candidates.length,0);
console.log('L2_RELATION_TARGET_RUNTIME_PASS');

assert.equal(selectAquaConditionalMechanismCandidates(l2Result,'2026年最新研究'+l2Question).length,0);
const malformedL2=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[{...l2,conditionalMechanism:{conditionQuote:'equal air pump output'}},{...l2,id:'promoted',queryRelevance:'direct',claimSupport:'supports'}],{forceExternalRetrieval:true});
assert.equal(malformedL2.candidates.length,0);
assert.equal(malformedL2.evidence.length,0);
const backgroundL2=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[{...l2,conditionalMechanism:undefined},{...l2,id:'untrusted',source:source('untrusted','https://random-blog.example/air')}],{forceExternalRetrieval:true});
assert.equal(selectAquaConditionalMechanismCandidates(backgroundL2,l2Question).length,0);
const contradictedL2=await runAquariumExternalEvidenceRuntime(l2Question,async()=>[l2,evidence('conflict','https://aquariumscience.org/9-3-air-stones/',{claimSupport:'contradicts'})],{forceExternalRetrieval:true});
assert.equal(selectAquaConditionalMechanismCandidates(contradictedL2,l2Question).length,0);
const highRiskL2={...l2Result,planned:{...l2Result.planned,risk:'high' as const}};
assert.equal(selectAquaConditionalMechanismCandidates(highRiskL2,l2Question).length,0);
console.log('L2_RUNTIME_NON_PROMOTION_PASS');
console.log('Aquarium external evidence runtime PASS: local source trust resolver, claim-level support, ephemeral authority, high-risk fail-closed and provider-call boundaries preserved');
