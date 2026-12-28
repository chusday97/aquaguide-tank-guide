/**
 * Limited, server-only Alibaba Cloud Beijing embedding + rerank adapter for
 * Aqua G3 LOCAL retrieval canary. Existing .env.local AI_API_KEY/AI_BASE_URL
 * are read, never rewritten or logged. No account, DB or provider fallback.
 *
 * The screenshot shows free quota through 2026-11-30. Stop at expiry and at
 * a per-process bounded token budget, not silently charge after it expires.
 * An API response alone is NOT confirmation of remaining free account quota.
 */
import type {AquaOriginalPassage} from './aqua-rag-m0-document-first-shadow';
import type {AquaG3VectorIndex} from './aqua-rag-g3-hybrid-original-retrieval';
export const AQUA_G3_BAILIAN_EMBED_MODEL='qwen3.7-text-embedding-flash';
export const AQUA_G3_BAILIAN_RERANK_MODEL='qwen3.7-text-rerank';
const EXPIRES_AT=Date.parse('2026-12-01T00:00:00+08:00');
const MAX_RUN_TOKENS=40000;
const MAX_RERANK_CANDIDATES=12;
type Transport=typeof fetch;
export type AquaG3BailianUsage=Readonly<{
 model:string;requestCount:number;tokens:number;
}>;
export type AquaG3BailianSession=Readonly<{
 modelId:string;index:AquaG3VectorIndex;
 rerank:(query:string,docs:readonly {id:string;text:string}[])=>Promise<readonly string[]>;
 usage:()=>readonly AquaG3BailianUsage[];
}>;
const embeddingsText=(p:AquaOriginalPassage)=>
 p.contextPermission==='cc_by_4_0_fulltext_window'
  ?p.contextText??p.text:p.text;
export const createAquaG3BailianSession=async(
 passages:readonly AquaOriginalPassage[],
 options:{fetcher?:Transport;key?:string;baseUrl?:string;now?:()=>number}={}
):Promise<AquaG3BailianSession>=>{
 const now=options.now??Date.now;
 if(now()>=EXPIRES_AT)throw Error('AQUA_G3_BAILIAN_FREE_PERIOD_EXPIRED');
 // The existing local canary already owns these credentials; do not
 // register another project, write dotenv or print private configuration.
 if(!options.key||!options.baseUrl){
  try{process.loadEnvFile('.env.local')}catch{/* resolve from parent environment */}
 }
 const key=options.key??process.env.AI_API_KEY??'';
 const base=options.baseUrl??process.env.AI_BASE_URL??'';
 let url:URL;
 try{url=new URL(base)}catch{throw Error('AQUA_G3_BAILIAN_CONFIG_MISSING_URL')}
 if(!key||url.protocol!=='https:'
  ||!url.hostname.endsWith('.cn-beijing.maas.aliyuncs.com')
  ||url.pathname.replace(/\/$/u,'')!=='/compatible-mode/v1'
  ||url.search||url.hash)
  throw Error('AQUA_G3_BAILIAN_HOST_OR_CREDENTIAL_NOT_APPROVED');
 if(!passages.length||passages.length>200)
  throw Error('AQUA_G3_BAILIAN_CORPUS_SIZE_NOT_APPROVED');
 const send=options.fetcher??fetch;
 const tally=new Map<string,{model:string;requestCount:number;tokens:number}>();
 let totalTokens=0,requests=0;
 const record=(model:string,count:number)=>{
  if(!Number.isSafeInteger(count)||count<1)
   throw Error('AQUA_G3_BAILIAN_USAGE_MISSING');
  totalTokens+=count;
  const row=tally.get(model)??{model,requestCount:0,tokens:0};
  row.requestCount++;row.tokens+=count;tally.set(model,row);
  if(totalTokens>MAX_RUN_TOKENS)
   throw Error('AQUA_G3_BAILIAN_RUN_TOKEN_BUDGET_EXCEEDED');
 };
 const request=async(model:string,endpoint:string,payload:object)=>{
  if(now()>=EXPIRES_AT)throw Error('AQUA_G3_BAILIAN_FREE_PERIOD_EXPIRED');
  if(totalTokens>=MAX_RUN_TOKENS||requests>=50)
   throw Error('AQUA_G3_BAILIAN_RUN_BUDGET_EXHAUSTED');
  requests++;
  const res=await send(endpoint,{method:'POST',headers:{
   'content-type':'application/json',authorization:'Bearer '+key
  },body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
  const data:unknown=await res.json().catch(()=>null);
  const body=(data&&typeof data==='object'&&!Array.isArray(data))
   ?data as Record<string,unknown>:{};
  if(!res.ok)throw Error('AQUA_G3_BAILIAN_'+model+'_HTTP_'+res.status);
  const usage=body.usage&&typeof body.usage==='object'
   ?body.usage as {total_tokens?:unknown}:null;
  record(model,usage?.total_tokens as number);
  return body;
 };
 const sendEmbed=async(texts:readonly string[]):Promise<number[][]>=>{
  if(!texts.length||texts.length>20||texts.some(x=>!x.trim()||x.length>2600)
   ||texts.reduce((n,x)=>n+x.length,0)>26000)
   throw Error('AQUA_G3_BAILIAN_EMBED_INPUT_TOO_LARGE');
  const data=await request(AQUA_G3_BAILIAN_EMBED_MODEL,
   url.href.replace(/\/$/u,'')+'/embeddings',{
    model:AQUA_G3_BAILIAN_EMBED_MODEL,input:[...texts],
    dimensions:1024,encoding_format:'float'});
  const rows=Array.isArray(data.data)?data.data:[];
  if(rows.length!==texts.length)throw Error('AQUA_G3_BAILIAN_EMBED_COUNT_MISMATCH');
  const vectors=rows.map(x=>{
   const item=x&&typeof x==='object'?x as {index?:unknown;embedding?:unknown}:{};
   return item;
  }).sort((a,b)=>Number(a.index)-Number(b.index));
  if(vectors.some((x,i)=>x.index!==i||!Array.isArray(x.embedding)
    ||x.embedding.length!==1024
    ||!x.embedding.every((n:unknown)=>typeof n==='number'&&Number.isFinite(n))))
   throw Error('AQUA_G3_BAILIAN_EMBED_VECTOR_INVALID');
  return vectors.map(x=>x.embedding as number[]);
 };
 const originals=passages.map(embeddingsText);
 const vectors:number[][]=[];
 for(let i=0;i<originals.length;i+=20)
  vectors.push(...await sendEmbed(originals.slice(i,i+20)));
 const map=new Map(passages.map((p,i)=>[p.id,{
  sourceSha256:p.textSha256,values:vectors[i]
 }]));
 const index:AquaG3VectorIndex={
  modelId:AQUA_G3_BAILIAN_EMBED_MODEL,vectors:map,
  embedQuery:async q=>(await sendEmbed([q]))[0],
 };
 const rerank=async(query:string,docs:readonly {id:string;text:string}[])=>{
  if(!query.trim()||query.length>1000||!docs.length
   ||docs.length>MAX_RERANK_CANDIDATES
   ||docs.some(x=>x.text.length>2600||!x.text.trim()))
   throw Error('AQUA_G3_BAILIAN_RERANK_INPUT_INVALID');
  const data=await request(AQUA_G3_BAILIAN_RERANK_MODEL,
   url.origin+'/api/v1/services/rerank/text-rerank/text-rerank',{
    model:AQUA_G3_BAILIAN_RERANK_MODEL,
    input:{query,documents:docs.map(x=>x.text)},
    parameters:{top_n:docs.length,instruct:
      'Given a web search query, retrieve relevant passages that answer the query.'}
   });
  const output=data.output&&typeof data.output==='object'
   ?data.output as {results?:unknown}:null;
  const results=Array.isArray(output?.results)?output.results:[];
  if(results.length!==docs.length)
   throw Error('AQUA_G3_BAILIAN_RERANK_COUNT_MISMATCH');
  const checked=results.map(row=>row as {index?:unknown;relevance_score?:unknown});
  if(checked.some(x=>!Number.isInteger(x.index)
    ||Number(x.index)<0||Number(x.index)>=docs.length
    ||typeof x.relevance_score!=='number'
    ||!Number.isFinite(x.relevance_score))
   ||new Set(checked.map(x=>x.index)).size!==docs.length)
   throw Error('AQUA_G3_BAILIAN_RERANK_INVALID');
  return checked.sort((a,b)=>Number(b.relevance_score)-Number(a.relevance_score))
   .map(x=>docs[x.index as number].id);
 };
 return{modelId:index.modelId,index,rerank,
  usage:()=>[...tally.values()].map(x=>({...x}))};
};
