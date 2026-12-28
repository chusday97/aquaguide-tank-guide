import assert from 'node:assert/strict';
import {createAquaG3OllamaVectorIndex as make,AQUA_G3_EMBED_MODEL}
 from './aqua-rag-g3-local-ollama-vector';
import {rankAquaG3HybridOriginalPassages}from './aqua-rag-g3-hybrid-original-retrieval';
import {buildAquaG3DocumentCorpus}from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments}from './aqua-rag-m0-document-first-shadow';
const c=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
assert.equal(passages.length,30);
await assert.rejects(()=>make(passages,{origin:'https://remote-model.example'}),/LOCALHOST_ONLY/);
let requests=0;
const fetcher:typeof fetch=async(input,init)=>{
 requests++;
 const url=String(input);
 if(url.endsWith('/api/tags'))
  return new Response(JSON.stringify({models:[{name:AQUA_G3_EMBED_MODEL}]}),{status:200});
 if(url.endsWith('/api/embed')){
  const req=JSON.parse(String(init?.body)) as {input:string[];model:string};
  assert.equal(req.model,AQUA_G3_EMBED_MODEL);
  const vectors=req.input.map(txt=>txt.includes('milky white or gray')
    ||txt.includes('乳白色')?[0,1,0]:[1,0,0]);
  return new Response(JSON.stringify({embeddings:vectors}),{status:200});
 }
 throw Error('UNEXPECTED_URL:'+url);
};
const idx=await make(passages,{fetcher});
assert.equal(idx.vectors.size,passages.length);
const hit=await rankAquaG3HybridOriginalPassages('成熟鱼缸乳白色浑浊',
 passages,{vectorIndex:idx,topK:5});
assert.equal(hit.mode,'hybrid_vector_and_lexical');
assert.equal(hit.hits[0]?.id,'publisher-capture:aqueon-old#0');
assert.ok(hit.hits[0]?.semanticCosine!==null);
assert.equal(requests,3);
const capturedContext:string[]=[];
const captureFetcher:typeof fetch=async(input,init)=>{
 const url=String(input);
 if(url.endsWith('/api/tags'))
  return new Response(JSON.stringify({models:[{name:AQUA_G3_EMBED_MODEL}]}),{status:200});
 if(url.endsWith('/api/embed')){
  const req=JSON.parse(String(init?.body)) as {input:string[]};
  capturedContext.push(...req.input);
  return new Response(JSON.stringify({embeddings:req.input.map(()=>[1,0,0])}),{status:200});
 }
 throw Error('UNEXPECTED_URL:'+url);
};
const licensedParent={...passages[0],text:'short child quote',
 contextText:'A complete licensed CC-BY parent window with the surrounding condition and result.',
 contextPermission:'cc_by_4_0_fulltext_window' as const};
await make([licensedParent],{fetcher:captureFetcher});
assert.deepEqual(capturedContext,[licensedParent.contextText],
 'Embedding must vectorize the licensed parent context window');
capturedContext.length=0;
const excerptOnly={...licensedParent,contextPermission:'excerpt_only' as const};
await make([excerptOnly],{fetcher:captureFetcher});
assert.deepEqual(capturedContext,[excerptOnly.text],
 'unlicensed parent context must not enter the embedding input');

const fakeMiss:typeof fetch=async()=>new Response(JSON.stringify({models:[
 {name:'qwen3.5:9b'}
]}),{status:200});
await assert.rejects(()=>make(passages,{fetcher:fakeMiss}),/EMBEDDING_MODEL_NOT_INSTALLED/);
console.log('AQUA_G3_OLLAMA_VECTOR_ADAPTER_CONTRACT_PASS',{
 sources:passages.length,model:AQUA_G3_EMBED_MODEL,
 mockedVectorsOnly:true,noModelInstalledClaim:true,
 noExternalNetworkCalls:true,sourceShaBound:true
});
