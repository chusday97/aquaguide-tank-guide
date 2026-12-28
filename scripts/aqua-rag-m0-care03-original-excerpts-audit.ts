/**
 * M0 local source evidence proof for 22 pre-segmented care03 atomic claims.
 * Only verifies exact short public-article text on current publisher pages
 * and pins original HTTP response SHA. NO auto scientific or license approval.
 * No entire third-party article is stored.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const input='evals/aquarium-qa/m0-care03-atomic-claim-review.v1.json';
const output='evals/aquarium-qa/AQUA_CARE03_ATOMIC_ORIGINAL_EXCERPT_PROOFS_20261111.json';
type Claim={claimId:string;claimZh:string;actionId:string;reviewDecision:'pending';sourceLocator:string};
type EvidencePacket={clauses:Claim[];sources:Record<string,{url:string;publisher:string}>;professionalSignoffComplete:false;productionReleaseEligible:false};
const packet=JSON.parse(readFileSync(input,'utf8')) as EvidencePacket;
assert.equal(packet.professionalSignoffComplete,false);
assert.equal(packet.productionReleaseEligible,false);
const needles:Readonly<Record<string,{source:string;exact:string;warning?:string}>>={
 'C03-I1-01':{source:'AU',exact:'appropriate quantity of an aquarium Water Conditioner'},
 'C03-I1-02':{source:'AU',exact:'bacteria involved in the Nitrogen Cycle are aerobic',warning:'quote only supports oxygen need; separate source needed for continuous flow'},
 'C03-I1-03':{source:'UK',exact:'research the temperature requirements of the fish species'},
 'C03-I1-04':{source:'UK',exact:'There is no exact rule for how long cycling will take'},
 'C03-I2-01':{source:'UK',exact:'new owners use ‘fishless cycling’'},
 'C03-I2-02':{source:'MERCK_ENV',exact:'fish food or ammonium chloride before adding fish'},
 'C03-I2-03':{source:'AU',exact:'Carefully read the label of the product that you are using',warning:'source is conditioner label; bacteria product label is not directly established'},
 'C03-I2-04':{source:'UK',exact:'During cycling, you should test your water every other day',warning:'quote does not enumerate ammonia and nitrite parameters'},
 'C03-I2-05':{source:'AU',exact:'When nitrates are being produced and ammonia and nitrite levels are zero'},
 'C03-I3-01':{source:'UK',exact:'Only add fish when there has been a spike in the levels of ammonia and nitrite, followed by a return to zero.'},
 'C03-I3-02':{source:'MERCK_ENV',exact:'Maturation of the biofilter will be indicated when TAN',warning:'source gives biological maturity indicators, not a stocking authorization'},
 'C03-I3-03':{source:'MERCK_MGMT',exact:'Treatment should include decrease in feeding, water changes',warning:'applies to live-fish new tank syndrome; does not authorize individual treatment'},
 'C03-A1-01':{source:'UK',exact:'clear water doesn’t always mean healthy water',warning:'the source supports water quality not necessarily full stocking suitability'},
 'C03-A1-02':{source:'UK',exact:'There is no exact rule for how long cycling will take'},
 'C03-A2-01':{source:'UK',exact:'Only add fish when there has been a spike in the levels of ammonia and nitrite, followed by a return to zero.'},
 // This is an editorial injunction. There is no directly equivalent original
 // quote, so it cannot be silently promoted as an exact scientific passage.
 'C03-A2-03':{source:'AU',exact:'avoid over-cleaning the filter media as this will remove the beneficial bacteria'},
 'C03-A2-04':{source:'MERCK_MGMT',exact:'Treatment should include decrease in feeding, water changes',warning:'live-fish only, conditional medical management'},
 'C03-N1-01':{source:'AU',exact:'test the water every two to three days for ammonia and nitrite',warning:'nitrate is not in this short quote; cannot verify all three parameters'},
 'C03-N1-02':{source:'AU',exact:'When nitrates are being produced and ammonia and nitrite levels are zero'},
 'C03-N1-03':{source:'AU',exact:'Do not add large numbers of fish to your aquarium at any one time',warning:'the quote does not itself condition stocking on prior proven filter maturation'},
 'C03-N1-04':{source:'UK',exact:'clear water doesn’t always mean healthy water',warning:'only proves clarity caveat, not standalone fixed-days claim'},
};
const decode=(s:string)=>s.replace(/&nbsp;|&#160;|&#xA0;/giu,' ')
 .replace(/&amp;/giu,'&').replace(/&quot;/giu,'"')
 .replace(/&#39;|&apos;/giu,"'")
 .replace(/&rsquo;|&#8217;/giu,'’').replace(/&lsquo;|&#8216;/giu,'‘')
 .replace(/&ndash;/giu,'–').replace(/&mdash;/giu,'—')
 .replace(/&#(\d+);/gu,(_,d)=>String.fromCodePoint(Number(d)))
 .replace(/&#x([0-9a-f]+);/giu,(_,d)=>String.fromCodePoint(parseInt(d,16)));
const normalize=(s:string)=>decode(s).replace(/\s+/gu,' ').trim()
 .replace(/[\u2019]/gu,"'").replace(/[\u2018]/gu,"'").toLowerCase();
const readResponse=async(resp:Response)=>{
 const reader=resp.body?.getReader();if(!reader)throw Error('empty_body');
 const chunks:Uint8Array[]=[];let len=0;
 while(true){const item=await reader.read();if(item.done)break;
  if(item.value){len+=item.value.byteLength;
   if(len>2_500_000){await reader.cancel();throw Error('source_oversize');}
   chunks.push(item.value);}}
 const all=new Uint8Array(len);let off=0;
 for(const chunk of chunks){all.set(chunk,off);off+=chunk.length;}
 return all;
};
const sources:Record<string,{url:string;http:number|null;sha256:string|null;date:string;plain:string;error:string|null}>={};
for(const [key,origin] of Object.entries(packet.sources)){
 const info={url:origin.url,http:null as number|null,sha256:null as string|null,
  date:new Date().toISOString(),plain:'',error:null as string|null};
 try{
  assert.equal(new URL(origin.url).protocol,'https:');
  const response=await fetch(origin.url,{signal:AbortSignal.timeout(18000)});
  info.http=response.status;
  if(response.ok&&new URL(response.url).protocol==='https:'){
   const bytes=await readResponse(response);
   info.sha256=createHash('sha256').update(bytes).digest('hex');
   // strip scripts/JSON/styles/HTML tags, but DO NOT cache source content
   const html=new TextDecoder().decode(bytes);
   info.plain=normalize(html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/giu,' ')
    .replace(/<[^>]+>/gu,' '));
  }else info.error='http_not_ok';
 }catch(error){info.error=String(error).slice(0,90);}
 sources[key]=info;
 console.log('CARE03_SOURCE_FETCH',key,info.http,info.sha256?'hashed':'unavailable',
  info.error??'');
}
const rows=packet.clauses.map(c=>{
 const target=needles[c.claimId];
 const source=target?sources[target.source]:null;
 const exactMatched=Boolean(target&&source?.sha256
  &&source.plain.includes(normalize(target.exact)));
 return{
  claimId:c.claimId,actionId:c.actionId,claimZh:c.claimZh,
  originalReviewDecision:c.reviewDecision,sourceLocator:c.sourceLocator,
  nominatedSource:target?.source??null,
  nominatedUrl:target?packet.sources[target.source].url:null,
  // Short source quote candidate only, not a license to reproduce the page.
  shortQuote:exactMatched?target?.exact:null,
  pageSha256:source?.sha256??null,
  retrievedAt:source?.date??null,
  quotePresentInCurrentOriginal:exactMatched,
  quoteCoverage:target
   ?exactMatched?'exact_short_quote_candidate':'not_found_or_source_unavailable'
   :'no_candidate_for_editorial_inference',
  scopeWarning:target?.warning??null,
  scienceEntailment:'not_independently_adjudicated',
  treatmentAndStockingApproved:false,
  humanExpertSigned:false,commercialLicenseApproved:false,
  mayPromoteReviewStatus:false,reviewDecision:'HOLD',
 };
});
assert.equal(rows.length,22);
assert.equal(rows.filter(r=>r.mayPromoteReviewStatus).length,0);
const stats={
 actions:new Set(rows.map(x=>x.actionId)).size,
 clauses:rows.length,
 shortQuoteFound:rows.filter(r=>r.quotePresentInCurrentOriginal).length,
 notFound:rows.filter(r=>r.quoteCoverage==='not_found_or_source_unavailable').length,
 noCandidate:rows.filter(r=>r.quoteCoverage==='no_candidate_for_editorial_inference').length,
 expertSigned:0,productionEligible:0,
};
writeFileSync(output,JSON.stringify({schema:1,kind:'care03_short_quote_presence_not_entailment',
 atomicPacketSha256:createHash('sha256').update(readFileSync(input)).digest('hex'),
 stats,sourceStatus:Object.entries(sources).map(([id,s])=>({id,url:s.url,http:s.http,
  sha256:s.sha256,checkedAt:s.date,error:s.error})),rows},null,2));
console.log('CARE03_ATOMIC_SOURCE_SHORT_QUOTE_AUDIT',JSON.stringify(stats));
