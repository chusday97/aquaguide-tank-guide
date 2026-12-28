/** Aqua G3 P0 retrieval-only candidate ranking (LOCAL, not live answer).
 * An original publisher excerpt is an evidence CANDIDATE, not an
 * independently reviewed scientific claim or authorization to operate.
 * Exact source/provenance/sha are inherited from indexAquaOriginalDocuments.
 *
 * Hybrid uses lexical BM25 + actual precomputed embedding vectors from a
 * declared model. If unavailable, report lexical_only; never claim semantic
 * success from a keyword or mock implementation.
 */
import type {AquaOriginalPassage} from './aqua-rag-m0-document-first-shadow';

export type AquaG3VectorIndex=Readonly<{
 modelId:string;
 vectors:ReadonlyMap<string,Readonly<{sourceSha256:string;values:readonly number[]}>>;
 embedQuery:(text:string)=>Promise<readonly number[]>;
}>;
export type AquaG3RetrievalHit=Readonly<{
 id:string;documentId:string;publisher:string;url:string;
 text:string;contextText:string;contextPermission:'excerpt_only'|'cc_by_4_0_fulltext_window';
 textSha256:string;sourceContentSha256?:string;sourceRepresentationUrl?:string;
 lexicalScore:number;semanticCosine:number|null;rankScore:number;
}>;
export type AquaG3HybridResult=Readonly<{
 mode:'lexical_only'|'hybrid_vector_and_lexical';
 hits:readonly AquaG3RetrievalHit[];
 diagnostic:Readonly<{
 candidateCount:number;lexicalMatchedCount:number;
 semanticModel:string|null;semanticVectorCoverage:number;
 rejectedVectorCount:number;queryHasMatchingVector:boolean;
 contextualPassageCount:number;licensedContextPassageCount:number;
 medianContextChars:number;
 }>;
}>;
const enStop=new Set(['the','and','for','that','are','with','have','from',
 'this','can','may','will','your','their','they','not','you','its','into',
 'than','when','which','most','been','only','then','more','there','they',
 'after','some','fish','aquarium','water','tank']);
const permittedContext=(p:AquaOriginalPassage)=>
 p.contextPermission==='cc_by_4_0_fulltext_window'?(p.contextText??p.text):p.text;
const tokenize=(s:string)=>{
 const clean=s.normalize('NFKC').toLowerCase();
 const english=(clean.match(/[a-z][a-z0-9-]{2,}/gu)??[])
  .filter(word=>!enStop.has(word));
 const chinese=(clean.match(/[\u3400-\u9fff]{2,}/gu)??[])
  .flatMap(w=>Array.from({length:w.length-1},(_,i)=>w.slice(i,i+2)));
 return [...english,...chinese];
};
const cosine=(a:readonly number[],b:readonly number[])=>{
 if(a.length!==b.length||a.length<2
   ||a.some(n=>!Number.isFinite(n))||b.some(n=>!Number.isFinite(n)))return null;
 let dot=0,aa=0,bb=0;
 for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];}
 return aa>0&&bb>0?dot/Math.sqrt(aa*bb):null;
};
const bm25Scores=(question:string,docs:readonly AquaOriginalPassage[])=>{
 const tokens=docs.map(d=>tokenize(d.text+' '+permittedContext(d)));
 const query=new Set(tokenize(question));
 const sizes=tokens.map(ts=>ts.length),avg=sizes.reduce((a,b)=>a+b,0)/Math.max(1,sizes.length);
 const df=new Map<string,number>();
 for(const t of tokens)for(const term of new Set(t))
  if(query.has(term))df.set(term,(df.get(term)??0)+1);
 return tokens.map((ts,i)=>{
  const tf=new Map<string,number>();
  for(const t of ts)if(query.has(t))tf.set(t,(tf.get(t)??0)+1);
  let score=0;
  for(const [term,count] of tf){
   const freq=df.get(term)??0;
   const idf=Math.log(1+(docs.length-freq+0.5)/(freq+0.5));
   score+=idf*count*2.2/(count+1.2*(1-0.75+0.75*sizes[i]/Math.max(1,avg)));
  }
  return score;
 });
};
export const rankAquaG3HybridOriginalPassages=async(
 query:string,candidates:readonly AquaOriginalPassage[],
 options:{topK?:number;vectorIndex?:AquaG3VectorIndex}={},
):Promise<AquaG3HybridResult>=>{
 // Existing SHA-bound professional passages must already be verified by
 // indexAquaOriginalDocuments before this candidate scorer runs.
 const topK=Math.max(1,Math.min(20,Math.floor(options.topK??5)));
 const docs=candidates.filter(p=>/^https:\/\//u.test(p.url)
  &&/^[a-f0-9]{64}$/u.test(p.textSha256)&&p.text.trim().length>=24);
 const lex=bm25Scores(query,docs);
 const lexicalRank=lex.map((s,i)=>({i,s})).filter(x=>x.s>0)
  .sort((a,b)=>b.s-a.s||docs[a.i].id.localeCompare(docs[b.i].id));
 const lexicalRrf=new Map(lexicalRank.map((x,rank)=>[x.i,1/(60+rank+1)]));
 let semanticRank:Array<{i:number;s:number}>=[];
 let modelId:string|null=null,coverage=0,rejected=0,hasQueryVector=false;
 if(options.vectorIndex){
  const index=options.vectorIndex;
  // Never silently fall back to an incompatible embedding model dimension.
  const q=await index.embedQuery(query);
  hasQueryVector=q.length>=2&&q.every(n=>Number.isFinite(n));
  if(hasQueryVector){
   modelId=index.modelId;
   semanticRank=docs.map((d,i)=>{
    const v=index.vectors.get(d.id);
    const score=v&&v.sourceSha256===d.textSha256?cosine(q,v.values):null;
    if(v&&score===null)rejected++;
    if(score!==null)coverage++;
    return{i,s:score};
   }).filter((x):x is {i:number;s:number}=>x.s!==null)
    .sort((a,b)=>b.s-a.s||docs[a.i].id.localeCompare(docs[b.i].id));
  }
 }
 const semanticRrf=new Map(semanticRank
  .filter(x=>x.s>=0.3)
  .map((x,rank)=>[x.i,1/(60+rank+1)]));
 const ranked=docs.map((d,i)=>({
  id:d.id,documentId:d.documentId,publisher:d.publisher,url:d.url,
  text:d.text,contextText:permittedContext(d),
  contextPermission:d.contextPermission??'excerpt_only',
  textSha256:d.textSha256,
  ...(d.sourceContentSha256?{sourceContentSha256:d.sourceContentSha256}:{}),
  ...(d.sourceRepresentationUrl?{sourceRepresentationUrl:d.sourceRepresentationUrl}:{}),
  lexicalScore:lex[i],
  semanticCosine:semanticRank.find(x=>x.i===i)?.s??null,
  rankScore:(lexicalRrf.get(i)??0)+(semanticRrf.get(i)??0),
 })).filter(x=>x.rankScore>0)
 .sort((a,b)=>b.rankScore-a.rankScore||a.id.localeCompare(b.id));
 const seenWindows=new Set<string>();
 const final=ranked.filter(x=>{
  if(seenWindows.has(x.documentId))return false;
  seenWindows.add(x.documentId);return true;
 }).slice(0,topK);
 return{mode:semanticRrf.size?'hybrid_vector_and_lexical':'lexical_only',
  hits:final,diagnostic:{
   candidateCount:docs.length,lexicalMatchedCount:lexicalRank.length,
   semanticModel:semanticRrf.size?modelId:null,
   semanticVectorCoverage:coverage,rejectedVectorCount:rejected,
   queryHasMatchingVector:hasQueryVector&&coverage>0,
   contextualPassageCount:docs.filter(p=>p.contextPermission==='cc_by_4_0_fulltext_window'
    &&(p.contextText??p.text).length>p.text.length).length,
   licensedContextPassageCount:docs.filter(p=>p.contextPermission==='cc_by_4_0_fulltext_window').length,
   medianContextChars:docs.map(p=>permittedContext(p).length).sort((a,b)=>a-b)[Math.floor(docs.length/2)]??0,
  }};
};
