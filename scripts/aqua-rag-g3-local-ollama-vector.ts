/** Local-only Ollama multilingual embeddings, read-only P0 retrieval test.
 * NOT a new truth database: SHA/URL/publisher inherited from already
 * verified publisher passages.  No model download or filesystem writes.
 * Fail fast when exact embedding model is not installed, never switch to
 * the generative qwen3.5:9b model or silently claim vector retrieval.
 */
import type {AquaOriginalPassage} from './aqua-rag-m0-document-first-shadow';
import type {AquaG3VectorIndex} from './aqua-rag-g3-hybrid-original-retrieval';
export const AQUA_G3_EMBED_MODEL='qwen3-embedding:0.6b';
const isVector=(v:unknown):v is number[]=>Array.isArray(v)
 &&v.length>=2&&v.every(x=>typeof x==='number'&&Number.isFinite(x));
export const createAquaG3OllamaVectorIndex=async(
 passages:readonly AquaOriginalPassage[],
 options:{origin?:string;model?:string;fetcher?:typeof fetch;timeoutMs?:number}={},
):Promise<AquaG3VectorIndex>=>{
 const origin=options.origin??'http://127.0.0.1:11434';
 // Never allow a remote URL/credential provider from an evaluation helper.
 if(!/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/u.test(origin))
  throw Error('AQUA_G3_EMBED_LOCALHOST_ONLY');
 const model=options.model??AQUA_G3_EMBED_MODEL;
 const fetcher=options.fetcher??fetch;
 const timeout=options.timeoutMs??15000;
 const tagsResponse=await fetcher(origin+'/api/tags',{
  signal:AbortSignal.timeout(Math.min(4000,timeout))
 });
 if(!tagsResponse.ok)throw Error('AQUA_G3_OLLAMA_MODEL_LIST_UNAVAILABLE');
 const tags=await tagsResponse.json() as {models?:Array<{name:string}>};
 if(!tags.models?.some(x=>x.name===model))
  throw Error('AQUA_G3_EMBEDDING_MODEL_NOT_INSTALLED:'+model);
 const embed=async(texts:readonly string[])=>{
  const result=await fetcher(origin+'/api/embed',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model,input:[...texts],truncate:false}),
   signal:AbortSignal.timeout(timeout)
  });
  if(!result.ok)throw Error('AQUA_G3_EMBEDDING_REQUEST_FAILED:'+result.status);
  const json=await result.json() as {embeddings?:unknown[]};
  if(!Array.isArray(json.embeddings)||json.embeddings.length!==texts.length
    ||!json.embeddings.every(isVector))
   throw Error('AQUA_G3_EMBEDDING_VECTOR_INVALID');
  const vectors=json.embeddings as number[][];
  if(new Set(vectors.map(v=>v.length)).size!==1)
   throw Error('AQUA_G3_EMBEDDING_DIMENSION_MISMATCH');
  return vectors;
 };
 // Embed the licensed parent window, not an isolated child sentence.
 const vectors=await embed(passages.map(p=>
  p.contextPermission==='cc_by_4_0_fulltext_window'?(p.contextText??p.text):p.text));
 const index=new Map(passages.map((p,i)=>[p.id,{
  sourceSha256:p.textSha256,values:vectors[i]
 }] as const));
 return{modelId:model,vectors:index,
  embedQuery:async question=>(await embed([question]))[0]};
};
