/** Retrieval-only P0 acceptance baseline: no Writer/Reviewer/cloud calls.
 * Existing 30 original short publisher excerpts, snapshot + SHA checked.
 * Chinese user queries are novel to this test and never paired with
 * manually authored English translations during retrieval.
 */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {rankAquaG3HybridOriginalPassages} from './aqua-rag-g3-hybrid-original-retrieval';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
assert.ok(original.length>20);
const scenarios=[
 {domain:'fish_health',question:'同一缸红绿灯鱼只有一条收着鱼鳍，其他鱼都正常，怎么区别水质问题和这条鱼的异常？',
  expectedRelevantPassageIds:['original-atom:public:oata:newfish-transport-light-stress#0'],
  evidenceScope:'background only; no direct comparative fact in the original'},
 {domain:'plant',question:'一株椒草新长的叶子颜色很浅而且明显变小，老叶深绿，为什么？',
  expectedRelevantPassageIds:['publisher-capture:coop-nitrogen-oldleaf-tips#0'],
  evidenceScope:'old-leaf deficiency context only; NOT causal support for new-leaf finding'},
 {domain:'water',question:'运行半年的鱼缸清洗过滤棉后水变成乳白色，鱼没有浮头，怎么区分细悬浮颗粒和微生物浑浊？',
  expectedRelevantPassageIds:['publisher-capture:aqueon-old#0','publisher-capture:coop-cloudy-particles#0','publisher-capture:seachem-dust-settle#0'],
  evidenceScope:'partial sources for established cloudy water and suspended particles'},
 {domain:'equipment',question:'鱼缸里的两个温度计读数相差三度，加热棒灯亮，如何区分温度计偏差和加热棒问题？',
  expectedRelevantPassageIds:[],
  evidenceScope:'no direct thermometer comparison original presently available'},
] as const;
const rows=[];
for(const item of scenarios){
 const scored=await rankAquaG3HybridOriginalPassages(item.question,original,{topK:5});
 assert.equal(scored.mode,'lexical_only');
 assert.equal(scored.diagnostic.semanticModel,null,'No embedding provider installed');
 assert.ok(scored.hits.every(x=>original.some(p=>p.id===x.id
  &&p.textSha256===x.textSha256&&p.url===x.url)),'never invent sources');
 rows.push({domain:item.domain,question:item.question,sourcePool:original.length,
  retrievalMode:scored.mode,
  expectedRelatedSourceIds:item.expectedRelevantPassageIds,
  expectedEvidenceScope:item.evidenceScope,
  retrievedIds:scored.hits.map(x=>x.id),
  expectedAtTop5:item.expectedRelevantPassageIds.filter(id=>scored.hits.some(x=>x.id===id)),
  missingExpected:item.expectedRelevantPassageIds.filter(id=>!scored.hits.some(x=>x.id===id)),
  evidenceClaimAuthority:'source_identity_only_no_causal_permission',
  vectorIndexReady:false,
 });
}
const englishQuery=await rankAquaG3HybridOriginalPassages(
 'Established aquarium milky white cloudy water due to bacterial overgrowth',
 original,{topK:5});
assert.ok(englishQuery.hits.some(x=>x.id==='publisher-capture:aqueon-old#0'),
 'English BM25 retrieval must work before testing multilingual semantic recall');
const artificialQuery='制造的无关语句';
const vectors=new Map(original.map((p,i)=>[p.id,{sourceSha256:p.textSha256,
 values:i===5?[0,1,0]:[1,0,0]}] as const));
const synthetic=await rankAquaG3HybridOriginalPassages(artificialQuery,
 original,{topK:5,vectorIndex:{
  modelId:'SYNTHETIC_UNIT_TEST_NOT_REAL_EMBEDDINGS',
  vectors,embedQuery:async()=>[0,1,0],
 }});
assert.equal(synthetic.mode,'hybrid_vector_and_lexical');
assert.equal(synthetic.hits[0]?.id,original[5].id,
 'True vector channel can rescue a semantically matching candidate when a real embedding exists');
const invalid=await rankAquaG3HybridOriginalPassages(artificialQuery,
 original,{topK:5,vectorIndex:{
  modelId:'SYNTHETIC_BAD_VECTOR',
  vectors:new Map([[original[5].id,{sourceSha256:original[5].textSha256,
   values:[NaN,0,0]}]]),
  embedQuery:async()=>[0,1,0],
 }});
assert.equal(invalid.mode,'lexical_only');
assert.equal(invalid.hits.length,0);
assert.ok(invalid.diagnostic.rejectedVectorCount>=1);
const result={status:'BASELINE_RETRIEVAL_ONLY_NOT_LIVE_RAG',
 generatedAt:new Date().toISOString(),
 sourceDocuments:corpus.documents.length,originalPassages:original.length,
 userDomains:scenarios.length,queries:rows,
 chineseExpectedHits:rows.reduce((sum,x)=>sum+x.expectedAtTop5.length,0),
 expectedCandidates:rows.reduce((sum,x)=>sum+x.expectedRelatedSourceIds.length,0),
 englishLexicalPositive:true,vectorSemanticRealReady:false,
 fakeVectorsOnlyForUnitIntegrity:true,noWriterOrReviewerCalls:true,
 notAScientificTruthCertification:true};
writeFileSync('evals/aquarium-qa/AQUA_G3_P0_RETRIEVAL_ONLY_BASELINE_20261119.json',
 JSON.stringify(result,null,2)+'\n');
console.log('AQUA_G3_P0_RETRIEVAL_BASELINE',JSON.stringify({
 sourceDocuments:result.sourceDocuments,originalPassages:result.originalPassages,
 fourDomains:result.userDomains,chineseExpectedHits:result.chineseExpectedHits,
 expectedCandidates:result.expectedCandidates,englishLexicalPositive:true,
 realEmbeddingReady:false,syntheticVectorContractPass:true,rows
}));
