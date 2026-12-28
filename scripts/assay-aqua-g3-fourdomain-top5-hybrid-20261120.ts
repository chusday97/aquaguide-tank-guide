/**
 * Source-only disease/mixing/water/care Top-5 acceptance.
 * No model-writer calls, no simulated vectors and no answer authorization.
 * Saves an exclusive evidence record and reports real model readiness.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {rankAquaG3HybridOriginalPassages} from './aqua-rag-g3-hybrid-original-retrieval';
import {createAquaG3OllamaVectorIndex,AQUA_G3_EMBED_MODEL} from './aqua-rag-g3-local-ollama-vector';

type Domain='disease'|'mixing'|'water'|'care';
type Gold=Readonly<{version:string;queries:ReadonlyArray<Readonly<{
 id:string;domain:Domain;question:string;
 goldSourceIds:readonly string[];scope:string;
}>>}>;
const goldPath='evals/aquarium-qa/AQUA_G3_FOURDOMAIN_TOP5_GOLD_20261120.json';
const outputArgument = process.argv.slice(2).find(argument => argument.startsWith('--output='));
const resultPath = outputArgument?.slice('--output='.length)
  || 'evals/aquarium-qa/AQUA_G3_FOURDOMAIN_HYBRID_TOP5_20261120.json';
const source=readFileSync(goldPath,'utf8');
const gold=JSON.parse(source) as Gold;
const domains=['disease','mixing','water','care'] as const;
if(gold.queries.length!==16||new Set(gold.queries.map(q=>q.id)).size!==16
 ||domains.some(d=>gold.queries.filter(q=>q.domain===d).length!==4))
 throw Error('G3_FOURDOMAIN_GOLD_INVALID');
const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const idSet=new Set(originals.map(p=>p.id));
for(const q of gold.queries)for(const id of q.goldSourceIds)
 if(!idSet.has(id))throw Error('G3_GOLD_SOURCE_MISSING:'+q.id+':'+id);
let modelUnavailableReason:string|null=null;
let vectorIndex:Awaited<ReturnType<typeof createAquaG3OllamaVectorIndex>>|null=null;
const before=Date.now();
try{vectorIndex=await createAquaG3OllamaVectorIndex(originals);}
catch(err){modelUnavailableReason=err instanceof Error?err.message:String(err);}
const embeddingIndexElapsedMs=Date.now()-before;
const rows=[];
for(const q of gold.queries){
 const started=Date.now();
 const lex=await rankAquaG3HybridOriginalPassages(q.question,originals,{topK:5});
 const lexicalElapsedMs=Date.now()-started;
 const embedStart=Date.now();
 const hybrid=vectorIndex
  ?await rankAquaG3HybridOriginalPassages(q.question,originals,
    {topK:5,vectorIndex}):null;
 const hybridElapsedMs=vectorIndex?Date.now()-embedStart:null;
 const summarize=(result:typeof lex)=>{
  const actualIds=result.hits.map(h=>h.id);
  return{
   mode:result.mode,sourceIds:actualIds,
   foundGold:q.goldSourceIds.filter(id=>actualIds.includes(id)),
   missedGold:q.goldSourceIds.filter(id=>!actualIds.includes(id)),
   hitAt5:q.goldSourceIds.length
    ?q.goldSourceIds.some(id=>actualIds.includes(id)):null,
   sourceGapLabel:q.goldSourceIds.length===0,
   unjudgedCandidateCount:actualIds.filter(id=>!q.goldSourceIds.includes(id)).length
  };
 };
 rows.push({id:q.id,domain:q.domain,question:q.question,
  scope:q.scope,expected:q.goldSourceIds,
  lexical:summarize(lex),hybrid:hybrid?summarize(hybrid):null,
  lexicalElapsedMs,hybridElapsedMs});
}
const metric=(key:'lexical'|'hybrid')=>{
 const labels=rows.filter(row=>row.expected.length);
 const total=labels.reduce((a,row)=>a+row.expected.length,0);
 const found=labels.reduce((a,row)=>a+(row[key]?.foundGold.length??0),0);
 return{
  foundGold:found,totalGold:total,
  recallAt5:total?Number((found/total).toFixed(4)):null,
  byDomain:Object.fromEntries(domains.map(domain=>{
   const subset=labels.filter(row=>row.domain===domain);
   const t=subset.reduce((a,row)=>a+row.expected.length,0);
   const f=subset.reduce((a,row)=>a+(row[key]?.foundGold.length??0),0);
   return [domain,{found:f,total:t,recallAt5:t?Number((f/t).toFixed(4)):null}];
  }))
 };
};
const real=vectorIndex?metric('hybrid'):null;
const outcome=!vectorIndex?'BLOCKED_REAL_EMBEDDING_NOT_INSTALLED':
 real!.recallAt5!==null&&real!.recallAt5>=0.9
 ?'NUMERIC_RECALL_PASS_SOURCE_ADMISSION_UNVERIFIED':'REAL_HYBRID_RECALL_BELOW_TARGET';
const report={
 gate:'AQUA_G3_FOURDOMAIN_TOP5',outcome,
 createdAt:new Date().toISOString(),
 goldSha256:createHash('sha256').update(source).digest('hex'),
 sourceCount:originals.length,questions:rows.length,
 targetRecallAt5:0.9,realEmbeddingModel:vectorIndex?.modelId??null,
 expectedEmbeddingModel:AQUA_G3_EMBED_MODEL,
 unavailableReason:modelUnavailableReason,
 embeddingIndexElapsedMs,realEmbeddingReady:Boolean(vectorIndex),
 syntheticVectorsUsed:false,writerCalls:0,reviewerCalls:0,
 structuredFacts:'existing_canonical_read_only_not_promoted_to_publisher_quotations',
 sourcePermission:'candidate_only_review_required',
 wrongObjectReviewerApprovalNotMeasured:true,
 lexical:metric('lexical'),hybrid:real,rows
};
writeFileSync(resultPath,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({
 outcome,sourceCount:originals.length,questions:rows.length,
 modelUnavailableReason,lexical:report.lexical,hybrid:report.hybrid,
 resultPath
}));
if(!vectorIndex||outcome==='REAL_HYBRID_RECALL_BELOW_TARGET')
 process.exitCode=2;
