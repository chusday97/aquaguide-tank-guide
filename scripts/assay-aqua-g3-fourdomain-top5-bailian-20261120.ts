/**
 * Four-domain 16-case retrieval-only acceptance with the REAL Aliyun BaiLian
 * qwen3.7-text-embedding-flash + qwen3.7-text-rerank pair.
 *
 * Uses existing registered .env.local without modification.
 * No Writer/Reviewer calls or database updates. A source hit is only a
 * retrieval candidate, not a reviewed clinical cause or stocking decision.
 * Exclusive output prevents overwriting earlier accepted evidence.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildAquaG3DocumentCorpus}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';
import {createAquaG3UnifiedRetrieval}
 from './aqua-rag-g3-hybrid-reviewed-federation';
import {rankAquaG3HybridOriginalPassages}
 from './aqua-rag-g3-hybrid-original-retrieval';
import {AQUA_G3_BAILIAN_EMBED_MODEL,AQUA_G3_BAILIAN_RERANK_MODEL}
 from './aqua-rag-g3-bailian-embedding-rerank';
type Domain='disease'|'mixing'|'water'|'care';
type Gold={version:string;queries:Array<{
 id:string;domain:Domain;question:string;scope:string;goldSourceIds:string[];
}>};
const src='evals/aquarium-qa/AQUA_G3_FOURDOMAIN_TOP5_GOLD_20261120.json';
const dst='evals/aquarium-qa/AQUA_G3_FOURDOMAIN_BAILIAN_TOP5_20261120.json';
const goldText=readFileSync(src,'utf8');
const gold=JSON.parse(goldText) as Gold;
const domains=['disease','mixing','water','care'] as const;
if(gold.queries.length!==16
 ||domains.some(d=>gold.queries.filter(q=>q.domain===d).length!==4)
 ||new Set(gold.queries.map(q=>q.id)).size!==16)
 throw Error('AQUA_G3_BAILIAN_GOLD_INVALID');
const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const ids=new Set(originals.map(p=>p.id));
for(const q of gold.queries)for(const id of q.goldSourceIds)
 if(!ids.has(id))throw Error('AQUA_G3_GOLD_ID_NOT_IN_SOURCE:'+q.id+':'+id);
const started=Date.now();
let failure:string|null=null;
let retriever:Awaited<ReturnType<typeof createAquaG3UnifiedRetrieval>>|null=null;
try{
 retriever=await createAquaG3UnifiedRetrieval({
  question:gold.queries[0].question,historyUser:[],
  corpus,provider:'bailian'
 });
}catch(err){failure=err instanceof Error?err.message:String(err);}
const embedTime=Date.now()-started;
const rows=[];
for(const q of gold.queries){
 const lexStart=Date.now();
 const baseline=await rankAquaG3HybridOriginalPassages(
  q.question,originals,{topK:5});
 const baselineMs=Date.now()-lexStart;
 let actualIds:readonly string[]|null=null;
 let rankMode:string|null=null;
 let cloudUsage:unknown=null, cloudMs:number|null=null;
 if(retriever&&!failure){
  try{
   const t=Date.now();
   const r=await retriever.select({
    question:q.question,historyUser:[],candidates:originals,excludeIds:[],
    topK:5
   });
   cloudMs=Date.now()-t;
   actualIds=r.details.hits.map(x=>x.id);
   rankMode=r.details.mode;
   cloudUsage=r.trace.actualCloudTokens;
   if(rankMode!=='hybrid_vector_and_lexical'||!r.trace.rerankModel
    ||!r.trace.realEmbeddingConfirmed)
    throw Error('AQUA_G3_BAILIAN_REAL_HYBRID_NOT_CONFIRMED');
  }catch(err){
   failure=err instanceof Error?err.message:String(err);
  }
 }
 const found=(list:readonly string[]|null)=>list===null?null:
  q.goldSourceIds.filter(id=>list.includes(id));
 rows.push({
  id:q.id,domain:q.domain,question:q.question,
  goldSourceIds:q.goldSourceIds,sourceScope:q.scope,
  directSourceGapCase:q.goldSourceIds.length===0,
  lexicalTop5:baseline.hits.map(x=>x.id),
  lexicalFound:found(baseline.hits.map(x=>x.id)),
  cloudTop5:actualIds,cloudFound:found(actualIds),
  cloudMode:rankMode,lexicalMs:baselineMs,cloudMs,cloudUsage
 });
 if(failure)break;
}
const calc=(key:'lexicalFound'|'cloudFound')=>{
 const usable=rows.filter(x=>x.goldSourceIds.length>0&&x[key]!==null);
 const total=usable.reduce((n,x)=>n+x.goldSourceIds.length,0);
 const found=usable.reduce((n,x)=>n+(x[key]?.length??0),0);
 return{found,total,recallAt5:total?Number((found/total).toFixed(4)):null,
  byDomain:Object.fromEntries(domains.map(domain=>{
   const subset=usable.filter(x=>x.domain===domain);
   const t=subset.reduce((n,x)=>n+x.goldSourceIds.length,0);
   const f=subset.reduce((n,x)=>n+(x[key]?.length??0),0);
   return[domain,{found:f,total:t,recallAt5:t?Number((f/t).toFixed(4)):null}];
  }))};
};
const lexical=calc('lexicalFound');
const cloud=calc('cloudFound');
const allComplete=rows.length===16&&!failure;
const outcome=!allComplete?'REAL_CLOUD_RETRIEVAL_INCOMPLETE':
 cloud.recallAt5!==null&&cloud.recallAt5>=0.9
  ?'NUMERIC_SOURCE_RECALL_PASS_PENDING_INDEPENDENT_REVIEW'
  :'REAL_CLOUD_SOURCE_RECALL_BELOW_TARGET';
const report={
 gate:'AQUA_G3_FOURDOMAIN_TOP5_REAL_BAILIAN',
 createdAt:new Date().toISOString(),
 originalGoldSha256:createHash('sha256').update(goldText).digest('hex'),
 outcome,verifiedOriginalPassages:originals.length,
 questionCount:gold.queries.length,completedRows:rows.length,
 expectedRealModels:[AQUA_G3_BAILIAN_EMBED_MODEL,AQUA_G3_BAILIAN_RERANK_MODEL],
 realCloudUsed:!!retriever,embeddingInitializationMs:embedTime,
 failure,syntheticVectors:false,writerCalls:0,reviewerCalls:0,
 sourceAuthority:'candidate_only_no_scientific_or_physical_permission',
 contextPermissionPreserved:true,
 manualWrongObjectReviewPending:true,
 sourceGapCases:gold.queries.filter(q=>!q.goldSourceIds.length).length,
 modelQuotaFreeRemainingNotMeasured:true,expenditureLimitedPerProcess:true,
 lexical,cloud:allComplete?cloud:null,rows,
};
writeFileSync(dst,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log('AQUA_G3_REAL_BAILIAN_FOURDOMAIN_TOP5',
 JSON.stringify({outcome,completed:rows.length,originals:originals.length,
  lexical,cloud:report.cloud,failure,report:dst,
  totalMs:Date.now()-started}));
if(outcome!=='NUMERIC_SOURCE_RECALL_PASS_PENDING_INDEPENDENT_REVIEW')
 process.exitCode=2;
