/**
 * Read the REAL currently deployed Care Guide catalog, not a per-question
 * FAQ/keyword table. Guide bodies are usable for search/context ONLY.
 *
 * Important: conditionEn/howEn/whyEn are bilingual INTERNAL editorial text,
 * not original English publisher pages. Neither a catalog hash nor an
 * internal guide's citations upgrades its medical/scientific truth status.
 * Claims for public citation still require independently verified publisher
 * originals in aqua-rag-m0-audited-document-corpus.ts.
 */
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const filePath='src/data/latestCareGuideCatalog.ts';
const catalogSha=hash(readFileSync(new URL('../src/data/latestCareGuideCatalog.ts',import.meta.url),'utf8'));
const tokenSet=(text:string)=>{
 const words=[...new Intl.Segmenter('zh-CN',{granularity:'word'}).segment(text)]
  .filter(w=>w.isWordLike).map(w=>w.segment.toLowerCase().trim())
  .filter(w=>w.length>=2);
 const contiguous=(text.match(/[\u3400-\u9fff]{2,}/gu)??[])
  .flatMap(x=>Array.from({length:Math.max(0,x.length-1)},(_,i)=>x.slice(i,i+2)));
 const english=text.toLowerCase().match(/[a-z]{3,}/gu)??[];
 return new Set([...words,...contiguous,...english].filter(w=>w.length<=24));
};
export type AquaRealCareDocument=Readonly<{
 id:string;title:string;titleEn:string;
 sourcePath:typeof filePath;sourceSha256:string;
 contentZh:string;contentEn:string;
 provenance:'internal_care_editorial_not_publisher_verified';
 claimAuthority:false;actionPermission:false;
}>;
/** All 34 actual, current-guide records are ingested before any question. */
export const loadAquaRealCareDocuments=():AquaRealCareDocument[]=>
 latestCareGuides.map(guide=>{
  const contentZh=[
   '题目：'+guide.title,'适用条件：'+guide.condition,
   ...guide.steps.flatMap(s=>[
    '第'+s.step+'步：'+s.title+'。'+s.how,
    '理由：'+s.why,
   ]),
   '禁忌：'+guide.avoid,
  ].join('\n');
  const contentEn=[
   'Title: '+guide.titleEn,'Condition: '+guide.conditionEn,
   ...guide.steps.flatMap(s=>[
    'Step '+s.step+': '+s.titleEn+'. '+s.howEn,
    'Rationale: '+s.whyEn,
   ]),
   'Cautions: '+guide.avoidEn,
  ].join('\n');
  return {id:guide.id,title:guide.title,titleEn:guide.titleEn,
   sourcePath:filePath,sourceSha256:catalogSha,
   contentZh,contentEn,
   provenance:'internal_care_editorial_not_publisher_verified' as const,
   claimAuthority:false as const,actionPermission:false as const};
 });
/** Language-agnostic lexical prefilter across the whole real catalog.
 * It ranks guides only as search hints, never makes a factual decision. */
export function rankAquaRealCareDocuments(
 question:string,historyUser:readonly string[],
 docs:readonly AquaRealCareDocument[],limit=4,
):AquaRealCareDocument[]{
 const query=tokenSet([question,...historyUser.slice(-1)].join(' '));
 const df=new Map<string,number>();
 const searchable=docs.map(doc=>tokenSet(
  doc.title+' '+doc.titleEn+' '+doc.contentZh+' '+doc.contentEn));
 for(const tokens of searchable)for(const tok of tokens)
  if(query.has(tok))df.set(tok,(df.get(tok)??0)+1);
 return docs.map((doc,i)=>{
  const tokens=searchable[i];
  let score=0;
  for(const tok of query)if(tokens.has(tok)){
   const idf=Math.log(1+(docs.length+1)/(1+(df.get(tok)??docs.length)));
   score+=idf*(tok.length>=3?1.4:1);
  }
  return {doc,score};
 }).filter(v=>v.score>0)
  .sort((a,b)=>b.score-a.score||a.doc.id.localeCompare(b.doc.id))
  .slice(0,Math.max(0,limit)).map(x=>x.doc);
}
/** Every real catalog paragraph is an addressable, version-fenced retrieval
 * unit. The English parallel text is INTERNAL translation, not publisher
 * evidence. A hit is a search hint, never permission to cite or operate. */
export type AquaRealCarePassage=Readonly<{
 id:string;documentId:string;title:string;
 sourcePath:typeof filePath;sourceSha256:string;
 line:number;offset:number;contentZh:string;contentEn:string;
 provenance:'internal_care_editorial_not_publisher_verified';
 claimAuthority:false;actionPermission:false;
}>;
export const indexAquaRealCarePassages=(
 docs:readonly AquaRealCareDocument[]=loadAquaRealCareDocuments(),
):AquaRealCarePassage[]=>docs.flatMap(doc=>{
 const zh=doc.contentZh.split('\n'),en=doc.contentEn.split('\n');
 if(zh.length!==en.length)return [];
 const passages:AquaRealCarePassage[]=[];
 let offset=0;
 for(let i=0;i<zh.length;i++){
  const line=zh[i].trim(),originalEn=en[i].trim();
  if(line.length>=12&&originalEn.length>=8){
   passages.push({
    id:doc.id+'#'+offset,documentId:doc.id,title:doc.title,
    sourcePath:doc.sourcePath,sourceSha256:doc.sourceSha256,
    line:i+1,offset,contentZh:line,contentEn:originalEn,
    provenance:doc.provenance,claimAuthority:false,actionPermission:false,
   });
  }
  offset+=zh[i].length+1;
 }
 return passages;
});
/** Generic passage-level lexical retrieval across all current guide text,
 * not finite topic names or prewritten question->answer mappings. */
export const rankAquaRealCarePassages=(
 question:string,historyUser:readonly string[],
 passages:readonly AquaRealCarePassage[],limit=6,
):AquaRealCarePassage[]=>{
 const terms=tokenSet([question,...historyUser.slice(-1)].join(' '));
 const passageTerms=passages.map(p=>tokenSet(p.title+' '+p.contentZh+' '+p.contentEn));
 const dfs=new Map<string,number>();
 for(const termsInPassage of passageTerms)for(const t of terms)
  if(termsInPassage.has(t))dfs.set(t,(dfs.get(t)??0)+1);
 return passages.map((passage,i)=>{
  let score=0;
  for(const term of terms)if(passageTerms[i].has(term)){
   const idf=Math.log(1+(passages.length+1)/(1+(dfs.get(term)??passages.length)));
   score+=idf*(term.length>=3?1.4:1);
  }
  return{passage,score};
 }).filter(x=>x.score>0)
  .sort((a,b)=>b.score-a.score||a.passage.id.localeCompare(b.passage.id))
  .slice(0,Math.max(0,limit)).map(x=>x.passage);
};

