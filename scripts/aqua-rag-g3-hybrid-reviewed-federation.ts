/**
 * Aqua G3 one entry for existing read-only reviewed facts and verified
 * publisher passages. No factual upgrade: these are separate lanes.
 *
 * Exact canonical facts remain governed by existing reviewed source gates.
 * Original publisher hits are candidates for the unmodified independent
 * Writer / Reviewer source admission, never pre-approved answer claims.
 */
import {indexAquaOriginalDocuments,type AquaOriginalDocument,
 type AquaVerifiedSnapshot,type AquaOriginalPassage}
 from './aqua-rag-m0-document-first-shadow';
import {retrieveAquaG3UnifiedReviewedFact}
 from './aqua-rag-m0-unified-reviewed-retrieval';
import {rankAquaG3HybridOriginalPassages,type AquaG3HybridResult,
 type AquaG3VectorIndex}
 from './aqua-rag-g3-hybrid-original-retrieval';
import {createAquaG3OllamaVectorIndex}
 from './aqua-rag-g3-local-ollama-vector';
import {createAquaG3BailianSession,AQUA_G3_BAILIAN_RERANK_MODEL}
 from './aqua-rag-g3-bailian-embedding-rerank';

type SourceCorpus=Readonly<{
 documents:readonly AquaOriginalDocument[];
 verifiedSnapshots:readonly AquaVerifiedSnapshot[];
}>;
export type AquaG3UnifiedRetrievalDiagnostics=Readonly<{
 stage:'g3_unified_retrieval';
 mode:AquaG3HybridResult['mode'];
 reviewedFactId:string|null;
 reviewedFactKind:'reviewed_species_field'|'reviewed_care_cause'|null;
 originalPassageCount:number;
 candidateCount:number;
 selectedPassageIds:readonly string[];
 sourceAuthority:'candidate_only_independent_four_axis_required';
 physicalActionPermission:false;
 compatibilityVerdictPermission:false;
 embeddingModel:string|null;
 rerankModel:string|null;
 actualCloudTokens:readonly {model:string;requestCount:number;tokens:number}[];
 realEmbeddingConfirmed:boolean;
 elapsedMs:number;
}>;
export type AquaG3UnifiedRetrieval=Readonly<{
 verifiedOriginalPassages:readonly AquaOriginalPassage[];
 reviewedFactId:string|null;
 select:(args:Readonly<{question:string;historyUser:readonly string[];
  candidates:readonly AquaOriginalPassage[];excludeIds:readonly string[];
  topK?:number}>)=>Promise<Readonly<{
   ids:readonly string[];
   details:AquaG3HybridResult;
   trace:AquaG3UnifiedRetrievalDiagnostics;
  }>>;
}>;
/**
 * Only a fresh local Ollama model can satisfy the real-embedding gate.
 * vectorIndex injected in tests is explicitly NOT marked as real.
 */
export const createAquaG3UnifiedRetrieval=async(input:Readonly<{
 question:string;historyUser:readonly string[];corpus:SourceCorpus;
 vectorIndex?:AquaG3VectorIndex;
 provider?:'ollama'|'bailian';
 onDiagnostic?:(diagnostic:AquaG3UnifiedRetrievalDiagnostics)=>void;
}>):Promise<AquaG3UnifiedRetrieval>=>{
 const originals=indexAquaOriginalDocuments(
  input.corpus.documents,input.corpus.verifiedSnapshots);
 // Reuse source embeddings across all queries in one test run. The cloud
 // path is an explicit local-canary opt-in; synthetic test vectors never
 // trigger cloud rerank or count as real embeddings.
 const bailian=!input.vectorIndex&&input.provider==='bailian'
  ?await createAquaG3BailianSession(originals):null;
 const vectorIndex=input.vectorIndex??bailian?.index
  ??await createAquaG3OllamaVectorIndex(originals);
 const reviewed=retrieveAquaG3UnifiedReviewedFact(
  input.question,input.historyUser);
 const validIds=new Set(originals.map(p=>p.id));
 return{
  verifiedOriginalPassages:originals,
  reviewedFactId:reviewed?.id??null,
  select:async(args)=>{
   const started=Date.now();
   const allowed=new Set(args.candidates.map(p=>p.id));
   const exclude=new Set(args.excludeIds);
   // Never allow unverified or previously excluded ids to sneak back
   // through this retrieval-only step.
   const candidates=originals.filter(p=>validIds.has(p.id)
    &&allowed.has(p.id)&&!exclude.has(p.id));
   const first=await rankAquaG3HybridOriginalPassages(
    args.question,candidates,{topK:bailian?12:Math.max(5,args.topK??5),vectorIndex});
   // Rerank only the original SHA-verified candidates from first-stage
   // BM25 + real embedding. Rerank cannot create sources or bypass Review.
   const rerankedIds=bailian?await bailian.rerank(args.question,
    first.hits.map(hit=>({id:hit.id,text:hit.contextText}))):null;
   const byId=new Map(first.hits.map(hit=>[hit.id,hit]));
   const sorted=rerankedIds?rerankedIds.map(id=>byId.get(id)!)
    :[...first.hits];
   const details={...first,hits:sorted.slice(0,bailian?Math.max(5,args.topK??5):sorted.length)};
   const ids=details.hits.map(hit=>hit.id).slice(0,Math.min(3,args.topK??3));
   const trace:AquaG3UnifiedRetrievalDiagnostics={
    stage:'g3_unified_retrieval',mode:details.mode,
    reviewedFactId:reviewed?.id??null,reviewedFactKind:reviewed?.kind??null,
    originalPassageCount:originals.length,candidateCount:candidates.length,
    selectedPassageIds:ids,
    sourceAuthority:'candidate_only_independent_four_axis_required',
    physicalActionPermission:false,compatibilityVerdictPermission:false,
    embeddingModel:details.diagnostic.semanticModel,
    rerankModel:bailian?AQUA_G3_BAILIAN_RERANK_MODEL:null,
    actualCloudTokens:bailian?[...bailian.usage()]:[],
    realEmbeddingConfirmed:!input.vectorIndex
     &&details.diagnostic.semanticVectorCoverage>0
     &&details.mode==='hybrid_vector_and_lexical',
    elapsedMs:Date.now()-started,
   };
   input.onDiagnostic?.(trace);
   return{ids,details,trace};
  }
 };
};
