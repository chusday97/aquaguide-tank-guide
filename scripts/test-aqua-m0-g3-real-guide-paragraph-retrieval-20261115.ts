import assert from 'node:assert/strict';
import {loadAquaRealCareDocuments,indexAquaRealCarePassages,
 rankAquaRealCarePassages} from './aqua-rag-m0-real-guide-documents';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';

const docs=loadAquaRealCareDocuments();
const passages=indexAquaRealCarePassages(docs);
assert.equal(docs.length,34);
assert.ok(passages.length>=34*3,'real current guide bodies must yield paragraphs, not 34 first-page snippets');
const byId=new Map(docs.map(d=>[d.id,d]));
assert.equal(new Set(passages.map(p=>p.id)).size,passages.length);
for(const passage of passages){
 const original=byId.get(passage.documentId)!;
 assert.equal(passage.sourceSha256,original.sourceSha256);
 assert.equal(original.contentZh.slice(passage.offset,passage.offset+passage.contentZh.length),
  passage.contentZh,'every retrieved paragraph is byte-positioned in the ACTUAL source text');
 assert.equal(original.contentEn.split('\n')[passage.line-1].trim(),passage.contentEn);
 assert.equal(passage.claimAuthority,false);
 assert.equal(passage.actionPermission,false);
}
const unseen=[
 '鱼刚从店里运回来，水袋和隔离缸水质可能不一样，手头应该先查什么？',
 '清理鱼缸时发现玻璃表面有绿膜，怎样确认附着位置？',
 '我的水草刚种下去，旧叶枯黄但新叶还长，原指南里哪一段讲这种现象？'
];
for(const question of unseen){
 const found=rankAquaRealCarePassages(question,[],passages,6);
 assert.ok(found.length>0,question);
 assert.ok(found.every(f=>docs.some(d=>d.id===f.documentId)),'no fake indexed document');
}
const source=buildAquaG3DocumentCorpus();
assert.equal(source.held,19);
assert.ok(source.documents.every(d=>d.url.startsWith('https://')));
assert.ok(!source.documents.some(d=>d.id.startsWith('care_')),
 'internal guide retrieval never upgrades to verified publisher citation');
console.log('AQUA_G3_REAL_GUIDE_PARAGRAPH_RETRIEVAL_PASS',JSON.stringify({
 guides:docs.length,passages:passages.length,unseenQueries:unseen.length,
 publisherOnlyEvidence:source.documents.length,held:source.held,
 citeInternalGuides:false
}));
