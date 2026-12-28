/**
 * Post-edit original-context harvester. Stores publisher URL/body SHA and
 * bounded paragraph-context samples (no full article), explicitly no signoff.
 */
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const catalog=[
 ['FDA-UVC','care_07','https://www.fda.gov/radiation-emitting-products/tanning/ultraviolet-uv-radiation',['UVC radiation can cause severe burns of the skin','never look directly into a UVC light source']],
 ['SICCE-IP68','care_07','https://www.sicce.com/en/products/filters/uv-c-clarifier.html',['fully submersible (IP68)']],
 ['AQUAUV-INLINE','care_07','https://aquaultraviolet.com/pages/faq',['Is this unit submersible?','No.']],
 ['RSPCA-SUN','care_07','https://kb.rspca.org.au/categories/companion-animals/fish/how-should-i-care-for-my-tropical-fish',['To minimise algae outbreaks, aquariums should ideally be kept away from direct sunlight']],
 ['NT-MECHANICAL','care_19','https://nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',['Mechanical filter media (filter wool / pre-filter cartridges) can be rinsed under tap water','Remove filter sponges and clean in a bucket of aquarium water']],
 ['RSPCA-FILTER','care_19','https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',['Do not use tap water to clean the filter','Never use soap or detergents when cleaning an aquarium','avoid over-cleaning the filter media']],
 ['MERCK-HISTORY','care_24','https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish',['a good history is critical to establish a diagnosis','fresh tissue samples','Wet-mount examination']],
 ['MERCK-SIGNS','care_24','https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',['white, stringy feces']],
 ['MERCK-PARASITE','care_24','https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/parasitic-diseases-of-fish',['Wet mount, histologic evaluation']],
 ['MERCK-ROUTINE','care_24','https://www.merckvetmanual.com/all-other-pets/fish/routine-health-care-of-fish',['water quality, nutrition, sanitation','veterinarian']],
] as const;
const strip=(html:string)=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
 .replace(/<[^>]*>/gu,' ')
 .replace(/&nbsp;|&#160;|&#xA0;/giu,' ')
 .replace(/&amp;/giu,'&').replace(/&quot;/giu,'"')
 .replace(/&#39;|&apos;/giu,"'")
 .replace(/&#(\d+);/gu,(_,d)=>String.fromCodePoint(Number(d)))
 .replace(/\s+/gu,' ').trim();
const output='evals/aquarium-qa/AQUA_CARE_REVISED_6_FULL_CONTEXT_SOURCE_PROBES_20261111.json';
const rows:any[]=[];
for(const [id,topic,url,needles] of catalog){
 const item:any={id,topic,url,httpStatus:null,finalUrl:null,rawBodySha256:null,
  shortExcerptProbes:[],noExpertApproval:true,noCommercialLicenseApproval:true,error:null};
 try{
  const r=await fetch(url,{headers:{accept:'text/html'},signal:AbortSignal.timeout(18000)});
  item.httpStatus=r.status;item.finalUrl=r.url;
  if(r.ok&&r.url.startsWith('https://')){
   const bytes=new Uint8Array(await r.arrayBuffer());
   if(bytes.byteLength>2600000)throw Error('OVER_LIMIT');
   item.rawBodySha256=createHash('sha256').update(bytes).digest('hex');
   const plain=strip(new TextDecoder().decode(bytes));
   for(const needle of needles){
    const pos=plain.toLowerCase().indexOf(needle.toLowerCase());
    const context=pos<0?null:plain.slice(Math.max(0,pos-200),Math.min(plain.length,pos+needle.length+350));
    item.shortExcerptProbes.push({needle,quoteFound:pos>=0,
      boundedContextForReview:context,
      // This proves source text presence, not full claim entailment.
      quoteScienceApproved:false});
   }
  }else item.error='HTTP_'+r.status;
 }catch(e){item.error=String(e).slice(0,135)}
 rows.push(item);
 console.log('CARE_CONTEXT_PROBE',id,item.httpStatus,
  item.shortExcerptProbes.filter((x:any)=>x.quoteFound).length+'/'+needles.length,
  item.error||'');
 writeFileSync(output,JSON.stringify({schema:1,stage:'PUBLISHER_CONTEXT_NO_EXPERT_APPROVAL',
  rows,allScienceApprovals:0},null,2));
}
const summary={pages:rows.length,pagesWithSha:rows.filter(r=>r.rawBodySha256).length,
 probes:rows.reduce((s,r)=>s+r.shortExcerptProbes.length,0),
 found:rows.reduce((s,r)=>s+r.shortExcerptProbes.filter((x:any)=>x.quoteFound).length,0),
 humanScienceSigned:0,licensed:0};
writeFileSync(output,JSON.stringify({schema:1,summary,rows,
 sourceUse:'short contextual quotes only, professional and copyright review pending'},null,2));
console.log('CARE_REVISED_6_SOURCE_CONTEXT_SUMMARY',JSON.stringify(summary));
