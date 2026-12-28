/**
 * Care07/19/24 scientific-context evidence packet: original source full-page
 * SHA + bounded surrounding context; no article redistributions, expert signoff,
 * medication, stocking, electrical maintenance, or license permission.
 */
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
type C={id:string;topicId:string;sourceId:string;url:string;needle:string;claimScope:string;limitation:string};
const claims:C[]=[
 {id:'UV-01',topicId:'care_07',sourceId:'fluval-uvc-faq',url:'https://fluvalaquatics.com/us/faqs/uvc-in-line-clarifier',needle:'If the cloudiness is due to suspended bacteria or algae',claimScope:'In-line UVC clarifier can help suspended algae under device installation conditions',limitation:'Manufacturer product claim, not all water-clouding sources; no treatment authorization'},
 {id:'UV-02',topicId:'care_07',sourceId:'sicce-uvc-submersible',url:'https://www.sicce.com/en/products/filters/uv-c-clarifier.html',needle:'fully submersible',claimScope:'Sicce enclosed UV-C device with IP68 rating may be placed in water per that model manual',limitation:'Not all UVC products are submersible; never exposes the lamp or grants installation authority'},
 {id:'FILTER-01',topicId:'care_19',sourceId:'nt-labs-aquarium-filter-cleaning',url:'https://nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',needle:'Mechanical filter media (filter wool / pre-filter cartridges) can be rinsed under tap water',claimScope:'Separate non-biological mechanical media may be rinsed under tap water according to maker',limitation:'Cannot generalize to media with biological filtering or all devices'},
 {id:'FILTER-02',topicId:'care_19',sourceId:'nt-labs-aquarium-filter-cleaning',url:'https://nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',needle:'Remove filter sponges and clean in a bucket of aquarium water',claimScope:'Biological filter sponge gentle cleaning in aquarium water',limitation:'Does not prove a fixed rinse count or universal ceramic media process'},
 {id:'FILTER-03',topicId:'care_19',sourceId:'rspca-au-fish-water-quality',url:'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',needle:'avoid over-cleaning the filter media',claimScope:'Overcleaning can remove beneficial biofilter bacteria',limitation:'RSPCA recommendation is about biological function and untreated chlorine/chloramine'},
 {id:'STOOL-01',topicId:'care_24',sourceId:'merck-fish-disorders',url:'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',needle:'white, stringy feces',claimScope:'Non-specific stool sign appearing among signs for some fish infections',limitation:'The article does not authorize parasitic diagnosis from feces alone'},
 {id:'STOOL-02',topicId:'care_24',sourceId:'merck-parasitic-fish-diseases',url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/parasitic-diseases-of-fish',needle:'histologic evaluation',claimScope:'Some fish intestinal parasites may need direct observation, wet mounts, or histology',limitation:'Clinical indications species-specific; diagnostic collection is for qualified professionals only'},
];
const htmlToPlain=(html:string)=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
 .replace(/<[^>]+>/gu,' ')
 .replace(/&nbsp;|&#160;|&#xA0;/giu,' ')
 .replace(/&amp;/giu,'&')
 .replace(/&quot;/giu,'"')
 .replace(/&#39;|&apos;/giu,"'")
 .replace(/&#(\d+);/gu,(_,d)=>String.fromCodePoint(Number(d)))
 .replace(/\s+/gu,' ').trim();
const byUrl=new Map<string,{http:number;sha:string|null;html:string;url:string;bytes:number;error:string|null}>();
const rows:any[]=[];
for(const c of claims){
 let item=byUrl.get(c.url);
 if(!item){
  item={http:0,sha:null,html:'',url:c.url,bytes:0,error:null};
  try{
   const rsp=await fetch(c.url,{headers:{accept:'text/html'},signal:AbortSignal.timeout(22000)});
   item.http=rsp.status;item.url=rsp.url;
   if(!rsp.ok||!rsp.url.startsWith('https://'))throw Error('source_status_'+rsp.status);
   const length=Number(rsp.headers.get('content-length')||'0');
   if(length>2400000)throw Error('source_too_large');
   const b=new Uint8Array(await rsp.arrayBuffer());
   if(b.byteLength>2400000)throw Error('source_too_large');
   item.bytes=b.byteLength;
   item.sha=createHash('sha256').update(b).digest('hex');
   item.html=htmlToPlain(new TextDecoder().decode(b));
  }catch(e){item.error=String(e).slice(0,140)}
  byUrl.set(c.url,item);
 }
 const idx=item.html.toLowerCase().indexOf(c.needle.toLowerCase());
 const match=idx>=0&&item.http===200;
 const context=match?item.html.slice(Math.max(0,idx-180),Math.min(item.html.length,idx+c.needle.length+235)):'';
 rows.push({id:c.id,topicId:c.topicId,sourceId:c.sourceId,sourceUrl:c.url,
  finalUrl:item.url,httpStatus:item.http,bodySha256:item.sha,bodyBytes:item.bytes,
  shortNeedle:c.needle,matchedOnLiveOriginal:match,contextForReviewer:context,
  proposedClaimScope:c.claimScope,evidenceLimitation:c.limitation,
  evidenceSupport:'CONTEXT_CANDIDATE_NOT_ENTAILMENT',licenseApproved:false,
  professionalApproved:false,actionAuthorized:false,error:item.error});
 console.log('CARE_ORIGINAL_CONTEXT',c.id,match?'MATCH':'NO_MATCH',item.http,'sha',Boolean(item.sha));
}
const summary={claims:rows.length,originalPages:byUrl.size,matched:rows.filter(r=>r.matchedOnLiveOriginal).length,
 unmatched:rows.filter(r=>!r.matchedOnLiveOriginal).length,expertSigned:0,
 licensed:0,authorizedOperations:0};
writeFileSync('evals/aquarium-qa/AQUA_CARE_THREE_RISK_CONTEXT_FULLPAGE_SHA_20261111.json',
 JSON.stringify({schema:1,sourceRetrievalDate:new Date().toISOString(),summary,rows},null,2));
console.log('AQUA_CARE_THREE_RISK_ORIGINAL_CONTEXT_SUMMARY',JSON.stringify(summary));
