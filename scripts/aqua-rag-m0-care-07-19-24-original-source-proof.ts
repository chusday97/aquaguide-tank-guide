/**
 * Original-publisher, short-quote evidence candidates for 79 Care07/19/24
 * atomized claims. A literal quote is not a conclusion about relevance,
 * species applicability, device safety, commercial rights or science review.
 * Do not store complete publisher articles.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
type PassageCandidate={
 id:string;topicId:string;url:string;sourceId:string;
 shortQuote:string;applicability:string;scopeWarning:string|null;
 boundInCurrentCare:boolean;role:'support_candidate'|'scope_caution'|'subject_gap';
};
const sources:PassageCandidate[]=[
 {id:'G7-S1',topicId:'care_07',url:'https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish',
  sourceId:'merck-providing-fish-home',shortQuote:'The tank should be located out of direct sunlight.',
  applicability:'Aquarium positioning, algae prevention',scopeWarning:'Does not prove any black-out duration, UV device operation or water-change volume.',
  boundInCurrentCare:true,role:'support_candidate'},
 {id:'G7-S2',topicId:'care_07',url:'https://kb.rspca.org.au/categories/companion-animals/fish/how-should-i-care-for-my-tropical-fish',
  sourceId:'rspca-au-tropical-fish-lighting-CANDIDATE',shortQuote:'To minimise algae outbreaks, aquariums should ideally be kept away from direct sunlight or windows.',
  applicability:'Tropical fish aquarium lighting, not universal for all planted aquaria',
  scopeWarning:'New candidate not in current Care source bindings; no commercial use approval.',
  boundInCurrentCare:false,role:'support_candidate'},
 {id:'G7-S3',topicId:'care_07',url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems',
  sourceId:'merck-environmental-disease-CANDIDATE',shortQuote:'Other common causes of low dissolved oxygen in ponds are',
  applicability:'Outdoor ponds, loss of oxygen after algae die-off',
  scopeWarning:'POND example only, not automatic claim of an aquarium emergency or aeration device setting.',
  boundInCurrentCare:false,role:'scope_caution'},
 {id:'G7-S4',topicId:'care_07',url:'https://extension.psu.edu/planktonic-algae',
  sourceId:'penn-state-planktonic-algae-CANDIDATE',shortQuote:'Microscopic algae that are suspended in the water column',
  applicability:'Pond planktonic algae identification, not aquarium treatment',
  scopeWarning:'POND ecology cannot authorize aquarium UV or algae medications.',
  boundInCurrentCare:false,role:'scope_caution'},
 {id:'F19-S1',topicId:'care_19',url:'https://nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',
  sourceId:'nt-labs-aquarium-filter-cleaning',shortQuote:'Mechanical filter media (filter wool / pre-filter cartridges) can be rinsed under tap water.',
  applicability:'Dedicated mechanical-only prefilter cartridges, product-specific and mixed-media caveat',
  scopeWarning:'Does not authorize using untreated tap water on biological ceramics; product source, not independent consensus.',
  boundInCurrentCare:true,role:'support_candidate'},
 {id:'F19-S2',topicId:'care_19',url:'https://nt-labs.com/knowledge-hub/how-to-clean-an-aquarium-filter/',
  sourceId:'nt-labs-aquarium-filter-cleaning',shortQuote:'Remove filter sponges and clean in a bucket of aquarium water',
  applicability:'Filter sponges that carry biological filtration',
  scopeWarning:'Manufacturer guidance; electrical maintenance and safe power isolation require own authority.',
  boundInCurrentCare:true,role:'support_candidate'},
 {id:'F19-S3',topicId:'care_19',url:'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',
  sourceId:'rspca-au-fish-water-quality',shortQuote:'It is important to avoid over-cleaning the filter media as this will remove the beneficial bacteria.',
  applicability:'Biological filter media supporting nitrifying bacteria',
  scopeWarning:'Protecting biological bacteria is distinct from universal prohibition on cleaning all filter materials.',
  boundInCurrentCare:true,role:'support_candidate'},
 {id:'F19-S4',topicId:'care_19',url:'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',
  sourceId:'rspca-au-fish-water-quality',shortQuote:'Do not use tap water to clean the filter, as the chlorine (or chloramines) may also kill the beneficial bacteria.',
  applicability:'Filter with biological bacteria, potential chlorine/chloramine in untreated tap water',
  scopeWarning:'Not an unconditional claim about already-dechlorinated replacement water or independent mechanical-only prefiltres.',
  boundInCurrentCare:true,role:'scope_caution'},
 {id:'D24-S1',topicId:'care_24',url:'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',
  sourceId:'merck-fish-digestive-diseases-CANDIDATE',
  shortQuote:'Signs of infection may include lethargy, weight loss, and white, stringy feces.',
  applicability:'Certain fish intestinal protozoal infections, in context of other signs',
  scopeWarning:'Association is NOT a diagnosis from white stool alone; cannot authorize antibiotics or parasite medications.',
  boundInCurrentCare:false,role:'scope_caution'},
 {id:'D24-S2',topicId:'care_24',url:'https://www.merckvetmanual.com/all-other-pets/fish/routine-health-care-of-fish',
  sourceId:'merck-routine-fish-health',
  shortQuote:'The best preventive care to keep fish and their environment healthy includes providing a good diet, monitoring the water quality',
  applicability:'General routine fish care, not white-feces-specific etiology',
  scopeWarning:'Does not establish stool disease, stop-feeding duration, medication or universal temperature.',
  boundInCurrentCare:true,role:'support_candidate'},
 {id:'D24-S3',topicId:'care_24',url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/parasitic-diseases-of-fish',
  sourceId:'merck-parasitic-fish-diseases',
  shortQuote:'Affected fish are lethargic, frequently lay on their side, and have pale feces.',
  applicability:'Heavy Goussia intestinal infection of comet goldfish in specific clinical context',
  scopeWarning:'Species-specific clinical association cannot be generalized to all fish or prove parasitic disease.',
  boundInCurrentCare:true,role:'scope_caution'}
];
const queue=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json','utf8')) as{
 rows:Array<{topicId:string;bindingRefs:Array<{sourceId:string}>}>;
};
const byTopic=new Map<string,Set<string>>();
for(const row of queue.rows){
 const s=byTopic.get(row.topicId)??new Set<string>();
 for(const ref of row.bindingRefs)s.add(ref.sourceId);
 byTopic.set(row.topicId,s);
}
for(const item of sources)assert.equal(Boolean(byTopic.get(item.topicId)?.has(item.sourceId)),item.boundInCurrentCare);
const normalize=(s:string)=>s
 .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
 .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
 .replace(/<[^>]+>/gu,' ')
 .replace(/&nbsp;|&#160;|&#xA0;/giu,' ')
 .replace(/&amp;/giu,'&').replace(/&quot;/giu,'"')
 .replace(/&#39;|&apos;/giu,"'")
 .replace(/&rsquo;|&#8217;/giu,'’').replace(/&lsquo;|&#8216;/giu,'‘')
 .replace(/&#(\d+);/gu,(_,d)=>String.fromCodePoint(Number(d)))
 .replace(/\s+/gu,' ').replace(/[\u2019\u2018]/gu,"'").toLowerCase().trim();
const output='evals/aquarium-qa/AQUA_CARE_07_19_24_ORIGINAL_PUBLISHER_SHORTQUOTE_PROOF_20261111.json';
const results:any[]=[];
const cache=new Map<string,{httpStatus:number|null;sha256:string|null;plain:string;bytes:number;resolvedUrl:string|null;error:string|null}>();
for(const item of sources){
 if(!cache.has(item.url)){
  let d={httpStatus:null as number|null,sha256:null as string|null,plain:'',bytes:0,
   resolvedUrl:null as string|null,error:null as string|null};
  try{
   const response=await fetch(item.url,{signal:AbortSignal.timeout(18000)});
   d.httpStatus=response.status;d.resolvedUrl=response.url;
   if(response.ok && new URL(response.url).protocol==='https:'){
    const header=Number(response.headers.get('content-length')||'0');
    if(header>3000000)throw Error('body_too_large');
    const body=new Uint8Array(await response.arrayBuffer());
    if(body.byteLength>3000000)throw Error('body_too_large');
    d.bytes=body.byteLength;d.sha256=createHash('sha256').update(body).digest('hex');
    d.plain=normalize(new TextDecoder().decode(body));
   }
  }catch(e){d.error=String(e).slice(0,130)}
  cache.set(item.url,d);
 }
 const page=cache.get(item.url)!;
 const matched=Boolean(page.sha256 && page.plain.includes(normalize(item.shortQuote)));
 results.push({
  id:item.id,topicId:item.topicId,sourceId:item.sourceId,
  sourceUrl:item.url,resolvedUrl:page.resolvedUrl,sourceSha256:page.sha256,
  sourceHttpStatus:page.httpStatus,sourceBytes:page.bytes,
  literalShortQuote:item.shortQuote,matchedInCurrentPublisherPage:matched,
  pageFetchError:page.error,
  applicability:item.applicability,scopeWarning:item.scopeWarning,
  boundInCurrentCare:item.boundInCurrentCare,
  role:item.role,
  scientificEntailment:'not_independently_adjudicated',
  professionalSignoff:false,licenseApproval:false,actionPermission:false,
 });
 console.log('CARE_SOURCE_EXACT_QUOTE',item.id,matched?'FOUND':'NOT_FOUND',
  page.httpStatus,item.role,item.sourceId);
 writeFileSync(output,JSON.stringify({
  schema:1,stage:'original_quoted_excerpt_presence_only_not_professional_approval',
  sourceCount:cache.size,results,scientificClaimsApproved:0
 },null,2));
}
const summary={
 topics:3,sourcesVisited:cache.size,quoteCandidates:results.length,
 exactQuoteFound:results.filter(r=>r.matchedInCurrentPublisherPage).length,
 bindingNewCandidates:results.filter(r=>!r.boundInCurrentCare).length,
 reviewedScienceClaims:0,permittedOperations:0,
};
writeFileSync(output,JSON.stringify({schema:1,summary,results,
 stage:'original_short_quote_presence_only_not_entailment',
 scientificClaimsApproved:0,publishApproved:false},null,2));
console.log('AQUA_CARE_THREE_DOMAIN_SOURCE_PROOF_SUMMARY',JSON.stringify(summary));
