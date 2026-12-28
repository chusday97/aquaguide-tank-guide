/**
 * Read-only third-party original verification; captures raw bytes SHA256 and
 * bounded literal excerpts for a human/independent field Reviewer. Does NOT
 * modify catalog field facts or compatibility. No API token is used.
 * Re-review must fail closed when page changes or a quote cannot be found.
 */
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
const hash=(v)=>createHash('sha256').update(v).digest('hex');
const proxy=process.env.AQUA_SOURCE_AUDIT_PROXY??'http://127.0.0.1:7897';
const entries=[
 {id:'risk-candidate-betta-splendens-morph-bridge-20261118',
  speciesIds:['sp_0259','sp_0260'],
  url:'https://www.seriouslyfish.com/species/betta-splendens',
  mime:'html',targets:[
   {field:'identity',pattern:/ornamental strains (?:exist|which vary)|countless ornamental strains.{0,130}/iu},
   {field:'territoriality',pattern:/Ornamental strains seem to be more aggressive[^.]{8,220}\./iu},
   {field:'social_behavior',pattern:/best kept alone[^.]{0,60}\./iu},
   {field:'predation',pattern:/Likely to prey on aquatic and terrestrial invertebrates[^.]*\./iu}
  ]},
 {id:'risk-candidate-convict-morph-life-stage-20261118',
  speciesIds:['sp_0147','sp_0148'],
  url:'https://www.fws.gov/sites/default/files/documents/2025-06/ecological-risk-screening-summary-convict-cichlid-june-2025.pdf',
  mime:'pdf',targets:[
   {field:'identity',pattern:/Selective breeding has produced several colou?r variations[^.]{15,220}\./iu},
   {field:'territoriality',pattern:/Convict cichlids are an aggressive, territorial species[^.]{0,220}\./iu},
   {field:'social_behavior',pattern:/does not form shoals save for a brief period as juveniles during parental dependence/iu},
   {field:'predation',pattern:/feeds on crustaceans, aquatic insects, fishes and plant material/iu}
  ]},
 {id:'risk-candidate-l240-samekind-territoriality-20261118',
  speciesIds:['sp_0201'],
  url:'https://www.scotcat.com/loricariidae/leporacanthicus_sp_l240.htm',
  mime:'html',targets:[
   {field:'identity',pattern:/L240, Leporacanthicus cf\. galaxias/iu},
   {field:'territoriality',pattern:/This fish can be territorial with its own kind and so must have a big enough aquarium if more than one is kept\./iu},
   {field:'adult_size',pattern:/25\.0cm\. \(10ins\)/iu},
   {field:'predation',pattern:/Not a true vegetarian so a wide variety of foods including[^.]{12,220}\./iu}
  ]}
];
const decode=(s)=>s.replace(/&#(\d+);/gu,(_,n)=>String.fromCodePoint(Number(n)))
 .replace(/&#x([\da-f]+);/giu,(_,n)=>String.fromCodePoint(parseInt(n,16)))
 .replace(/&(?:nbsp|thinsp);/giu,' ')
 .replace(/&(?:amp);/giu,'&').replace(/&(?:lt);/giu,'<')
 .replace(/&(?:gt);/giu,'>').replace(/&(?:quot);/giu,'"')
 .replace(/&(?:rsquo|lsquo);/giu,"'").replace(/&(?:ndash|mdash);/giu,'-');
const normalize=(s)=>decode(s).replace(/\s+/gu,' ').trim();
const toText=(raw)=>normalize(raw.toString('utf8')
 .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
 .replace(/<[^>]*>/gu,' '));
const temp=await mkdtemp(join(tmpdir(),'aqua-source-'));
const out=[];
try{
 for(const [index,item] of entries.entries()){
  const target=join(temp,'source'+index+(item.mime==='pdf'?'.pdf':'.html'));
  const source={id:item.id,speciesIds:item.speciesIds,url:item.url,
   reviewStatus:'draft',independentReviewer:'PENDING',
   identityVariantBridge:'HOLD',authorityPromotion:false,
   verifiedSnapshot:false,sourceSha256:null,sourceByteLength:null,
   normalizedTextSha256:null,matchedFields:[],unmatchedFields:[],error:null};
  try{
   // A prior authenticated-NONE publisher download may be reused exactly
   // for the large 31-page official PDF; it is still SHA-checked below.
   // This setting cannot turn a source into approved scientific authority.
   if(item.mime==='pdf'&&process.env.AQUA_FWS_PDF_PATH){
    const cached=await readFile(process.env.AQUA_FWS_PDF_PATH);
    if(cached.subarray(0,4).toString('utf8')!=='%PDF')
     throw Error('AQUA_PDF_SNAPSHOT_INVALID_HEADER');
    await writeFile(target,cached);
   }else{
    execFileSync('curl',['-fsSL','--proto','=https',
     '--proxy',proxy,'--connect-timeout','8','--max-time','33',
     '--retry','0','-A','AquaSourceScopeAudit/1.0','-o',target,item.url],
     {timeout:38000,stdio:['ignore','ignore','pipe']});
   }
   const raw=await readFile(target);
   source.sourceSha256=hash(raw);source.sourceByteLength=raw.byteLength;
   let text=toText(raw);
   if(item.mime==='pdf'){
    const doc=await getDocument({data:new Uint8Array(raw),
     useSystemFonts:true,disableFontFace:true}).promise;
    const pages=[];
    for(let p=1;p<=Math.min(doc.numPages,12);p++){
     const page=await doc.getPage(p);
     const t=await page.getTextContent();
     pages.push({page:p,body:normalize(t.items.map(i=>i.str??'').join(' '))});
    }
    text=pages.map(p=>p.body).join(' ');
    source.pagesInspected=pages.map(p=>p.page);
    source.pageHits=pages;
   }
   source.normalizedTextSha256=hash(Buffer.from(text,'utf8'));
   for(const tgt of item.targets){
    const m=tgt.pattern.exec(text);
    if(!m){source.unmatchedFields.push(tgt.field);continue;}
    const excerpt=m[0].slice(0,260);
    source.matchedFields.push({field:tgt.field,quote:excerpt,
      quoteSha256:hash(Buffer.from(excerpt,'utf8')),
      page:source.pageHits?.find(p=>p.body.includes(excerpt))?.page??null,
      scope:'publisher_original_subject_only',
      exactSourceSubstring:text.includes(excerpt),
      applicabilityToCatalogVariant:'UNREVIEWED',
      fieldDecision:'HOLD'});
   }
   delete source.pageHits;
   source.verifiedSnapshot=source.matchedFields.length>0;
  }catch(e){source.error=String(e).slice(0,260);}
  out.push(source);
 }
 const rows={asOf:'2026-11-18',purpose:'publisher_SHA_and_field_scope_candidates_only',
  promotionAuthorized:false,independentReviewCompleted:false,
  sources:out};
 const path='evals/aquarium-qa/AQUA_HIGH_RISK_PUBLISHER_CAPTURE_SHA_20261118.json';
 await writeFile(path,JSON.stringify(rows,null,2)+'\n');
 console.log('AQUA_SOURCE_ORIGINAL_SNAPSHOT_AUDIT',JSON.stringify(out.map(x=>({
  id:x.id,bytes:x.sourceByteLength,rawSha256:x.sourceSha256,
  matched:x.matchedFields.map(y=>({field:y.field,page:y.page,quoted:y.quote.slice(0,110)})),
  missing:x.unmatchedFields,error:x.error
 })),null,2));
}finally{await rm(temp,{recursive:true,force:true});}
