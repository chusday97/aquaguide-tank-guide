import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {isExplicitTankPlantUserContext,isCatalogAquaticPlantUserContext} from './aqua-rag-m0-typed-runner';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
const corpus=buildAquaG3DocumentCorpus();
const inherited=corpus.documents.filter(x=>x.id.startsWith('original-reviewed-care:'));
assert.equal(inherited.length,reviewedProfessionalIssueFacts.length);
assert.equal(corpus.documents.length,30);
assert.equal(corpus.verifiedSnapshots.length,corpus.documents.length);
for(const f of reviewedProfessionalIssueFacts){
 const id='original-reviewed-care:'+f.id;
 const row=corpus.documents.find(x=>x.id===id);
 const proof=corpus.verifiedSnapshots.find(x=>x.documentId===id);
 assert.ok(row&&proof);
 assert.equal(row.rawText,f.originalQuote);
 assert.equal(row.textSha256,createHash('sha256').update(f.originalQuote).digest('hex'));
 assert.equal(proof.verification,'audited_original_excerpt');
 assert.equal(proof.textSha256,row.textSha256);
 assert.equal(row.url,getKnowledgeSource(f.sourceId)?.url);
 assert.ok(canonicalAquariumRetrievalIndex.some(x=>x.id==='care:professional:'+f.id
  &&x.metadata.reviewStatus==='reviewed'));
}
const pending=canonicalAquariumRetrievalIndex.filter(x=>x.metadata.reviewStatus==='pending');
assert.equal(pending.length,237);
const question='水榕旧叶开始泛黄、有一些针孔，新长出的叶子却暂时完整。怎么根据现有专业资料区分营养问题和叶片自然变化？同缸还有另一株水草。';
assert.ok(isExplicitTankPlantUserContext(question));
assert.ok(isCatalogAquaticPlantUserContext(question));
assert.ok(isCatalogAquaticPlantUserContext('水榕旧叶开始泛黄、有一些针孔，新长的叶子仍然完整。'));
// Long cataloged names may share a plant-group suffix. Identity aids
// domain routing only; it does NOT approve the plant's care mechanisms.
assert.ok(isCatalogAquaticPlantUserContext('一株椒草新长出的叶子很小、颜色发浅，旧叶却深绿。'));
assert.ok(isCatalogAquaticPlantUserContext('我养的椒草新叶发白，但老叶尚无明显破洞。'));
assert.equal(isCatalogAquaticPlantUserContext('一盆室内绿萝旧叶发黄，新叶很小'),false);
assert.equal(isCatalogAquaticPlantUserContext('盆栽绿萝旧叶黄了，叶片出现针孔。'),false);
assert.equal(isCatalogAquaticPlantUserContext('投资股票时水榕旧叶为何黄？'),false);
assert.ok(isExplicitTankPlantUserContext('缸里这株植物的茎正在变软，但叶子还在长。'));
assert.equal(isExplicitTankPlantUserContext('盆栽绿萝有几片旧叶发黄。'),false);
assert.equal(isExplicitTankPlantUserContext('股票投资中，为什么同缸植物的叶子变黄？'),false);
console.log('AQUA_G3_CANONICAL_TO_DOCUMENT_FEDERATION_AND_GENERIC_PLANT_DOMAIN_PASS',{
 originalVerifiedDocs:28,reviewedCareQuotes:inherited.length,totalDocuments:corpus.documents.length,
 pendingStillHeld:pending.length,cloudCalls:0,explicitTankPlantRoute:true
});
