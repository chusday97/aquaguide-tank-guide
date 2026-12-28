/**
 * Independently fetched publisher HTML evidence, condensed to <=25 original
 * words per page. Local proof: raw HTML fingerprints at capture date.
 * NOT licensed whole-article reuse; NOT expert signoff or action permission.
 * Pure document ingestion, no question templates, symptoms or term routing.
 */
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import type {AquaOriginalDocument,AquaVerifiedSnapshot}
 from './aqua-rag-m0-document-first-shadow';

const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
const hash=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const empty=()=>({documents:[] as AquaOriginalDocument[],
 verifiedSnapshots:[] as AquaVerifiedSnapshot[],
 onHold:0,sourceUse:'publisher_html_bounded_excerpt_not_expert_or_license_approved' as const});
export const buildAquaPublisherCaptureCorpus=(raw:string)=>{
 const result=empty();
 let parsed:unknown;
 try{parsed=JSON.parse(raw)}catch{return result}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return result;
 const data=parsed as Record<string,unknown>;
 if(data.schemaVersion!==1
   ||data.kind!=='AQUA_PUBLISHER_HTML_CAPTURED_BOUNDED_EXCERPTS_NOT_EXPERT_APPROVED'
   ||data.expertScientificSignoff!==false||data.physicalActionPermission!==false
   ||data.sourceFactsPermission!=='BOUNDED_ORIGINAL_FOR_INDEPENDENT_NLI_ONLY'
   ||data.copyrightStatus!=='single_short_excerpt_per_article_license_NOT_REVIEWED'
   ||!Array.isArray(data.entries))return result;
 const ids=new Set<string>(),urls=new Set<string>();
 for(const item of data.entries){
  if(!item||typeof item!=='object'||Array.isArray(item))return empty();
  const v=item as Record<string,unknown>;
  if(typeof v.id!=='string'||!/^[a-z0-9-]{5,70}$/u.test(v.id)
   ||typeof v.publisher!=='string'||!v.publisher.trim()
   ||typeof v.url!=='string'||!v.url.startsWith('https://')
   ||!/^https:\/\/(?:www\.)?(?:petmd\.com|merckvetmanual\.com|vetofish\.com|aquariumcoop\.com|aqueon\.com|tetra-fish\.com|seachem\.zendesk\.com)\//u.test(v.url)   ||/[?#]/u.test(v.url)
   ||typeof v.excerpt!=='string'||v.excerpt.length<24
   ||v.excerpt.trim()!==v.excerpt||v.excerpt.split(/\s+/u).length>25
   ||!hash(v.rawHtmlSha256)||!hash(v.excerptSha256)
   ||v.excerptSha256!==digest(v.excerpt)
   ||ids.has(v.id)||urls.has(v.url))return empty();
  ids.add(v.id);urls.add(v.url);
  const document:AquaOriginalDocument={id:'publisher-capture:'+v.id,
   publisher:v.publisher,url:v.url,rawText:v.excerpt,textSha256:digest(v.excerpt)};
  result.documents.push(document);
  result.verifiedSnapshots.push({documentId:document.id,url:document.url,
   textSha256:document.textSha256,verification:'audited_original_excerpt'});
 }
 return result;
};
// Every checked page supplies a single bounded original quote and immutable
// capture fingerprint. Files are loaded WITHOUT a user question, keeping
// retrieval generalized; neither capture date nor URL is NLI approval.
export const loadAquaPublisherCaptureCorpus=()=>{
 const paths=[
  '../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_BOUNDED_CAPTURE_20261115.json',
  '../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_BOUNDED_CAPTURE_20261117.json',
  '../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_CONTRAST_CAPTURE_20261117.json',
  '../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_DIFFERENTIATOR_CAPTURE_20261117.json',
 ]; const groups=paths.map(path=>buildAquaPublisherCaptureCorpus(
  readFileSync(new URL(path,import.meta.url),'utf8')));
 if(groups.some(group=>group.documents.length===0))return empty();
 const documents=groups.flatMap(group=>group.documents);
 const verifiedSnapshots=groups.flatMap(group=>group.verifiedSnapshots);
 const unique=<T>(values:T[])=>new Set(values).size===values.length;
 if(!unique(documents.map(d=>d.id))
  ||!unique(documents.map(d=>d.url))
  ||verifiedSnapshots.length!==documents.length)return empty();
 return{documents,verifiedSnapshots,onHold:groups.reduce((n,g)=>n+g.onHold,0),
  sourceUse:'publisher_html_bounded_excerpt_not_expert_or_license_approved' as const};
};
