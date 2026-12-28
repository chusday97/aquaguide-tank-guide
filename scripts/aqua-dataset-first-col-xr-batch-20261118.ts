/** Real structured DATASET FIRST ingestion canary. No article scraping and
 * no model calls. Read-only GBIF COL XR v2 taxonomy for actual Aqua catalog.
 * Identity changes and husbandry/stocking permissions always BLOCKED.
 *
 * Run:
 * NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 \
 *   ./node_modules/.bin/tsx scripts/aqua-dataset-first-col-xr-batch-20261118.ts --sample=30
 * ... --all
 */
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getLifeType} from '../src/modules/species/species.service';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {AQUA_GBIF_COL_CHECKLIST_KEY,AQUA_GBIF_COL_V2_MATCH_URL,
 classifyAquaDatasetScientificName,parseAquaGbifColTaxonResponse}
 from '../src/services/compatibility/gbif-col-v2-dataset.service';

const argumentsSet=new Set(process.argv.slice(2));
const all=argumentsSet.has('--all');
const sample=Number(process.argv.find(a=>a.startsWith('--sample='))?.split('=')[1]??30);
if(!all&&(!Number.isInteger(sample)||sample<1||sample>100))throw Error('INVALID_SAMPLE_SIZE');
const catalogFish=fishData.filter(x=>getLifeType(x)==='fish');
const selectedIds=['sp_0017','sp_0436','sp_0443','sp_0446','sp_0451',
 'sp_0010','sp_0011','sp_0012','sp_0013','sp_0014','sp_0015',
 'sp_0016','sp_0018','sp_0019','sp_0020','sp_0021','sp_0026',
 'sp_0043','sp_0044','sp_0045','sp_0049','sp_0052','sp_0053',
 'sp_0054','sp_0055','sp_0056','sp_0058','sp_0059','sp_0060',
 'sp_0062'];
const seeds=selectedIds.map(id=>catalogFish.find(f=>f.id===id))
 .filter((f):f is typeof catalogFish[number]=>Boolean(f));
const rest=catalogFish.filter(f=>!seeds.some(s=>s.id===f.id));
const selected=all?catalogFish:[...seeds,...rest].slice(0,sample);
const cachePath='evaluation/product/aqua-dataset-first-gbif-col-xr-cache-20261118.json';
const now=new Date().toISOString();
type Cached={fetchedAt:string;responseSha256:string;
 rawResponseText:string;
 parsed:ReturnType<typeof parseAquaGbifColTaxonResponse>;httpStatus:number;url:string};
const oldCache:Record<string,Cached>=existsSync(cachePath)
 ?JSON.parse(readFileSync(cachePath,'utf8')):{};
const cache:Record<string,Cached>={};
for(const [name,entry] of Object.entries(oldCache)){
 if(typeof entry.rawResponseText!=='string'
  ||createHash('sha256').update(entry.rawResponseText).digest('hex')!==entry.responseSha256)
  continue;
 try{
  cache[name]={...entry,parsed:parseAquaGbifColTaxonResponse(name,
   JSON.parse(entry.rawResponseText))};
 }catch{}
}
const proposed=new Map<string,string>();
const preflight=selected.map(f=>{
 const classification=classifyAquaDatasetScientificName(f.scientificName);
 const identityHold=Boolean(getCatalogIdentityBoundary(f.id));
 if(classification.status==='binomial')proposed.set(classification.query!,classification.query!);
 // One accepted BASE taxon can be a taxonomy hint for several commercial
 // variants, but cannot prove any variant is biologically equivalent.
 if(classification.status==='identity_hold'&&classification.baseName){
  const baseClass=classifyAquaDatasetScientificName(classification.baseName);
  if(baseClass.status==='binomial')proposed.set(baseClass.query!,baseClass.query!);
 }
 return {fish:f,classification,identityHold};
});
const sha=(text:string)=>createHash('sha256').update(text).digest('hex');
let cacheHits=0,networkCalls=0,httpFailures=0;
const unique=[...proposed.keys()];
const queue=unique.filter(scientificName=>{
 const cached=cache[scientificName];
 const fresh=cached&&Date.parse(now)-Date.parse(cached.fetchedAt)<7*86400e3;
 if(fresh){cacheHits++;return false;}
 return true;
});
let cursor=0;
const persist=()=>writeFileSync(cachePath,JSON.stringify(cache,null,2)+'\n');
mkdirSync('evaluation/product',{recursive:true});
const work=async()=>{
 while(true){
  const index=cursor++;if(index>=queue.length)return;
  const name=queue[index];
  const url=new URL(AQUA_GBIF_COL_V2_MATCH_URL);
  url.searchParams.set('scientificName',name);
  url.searchParams.set('checklistKey',AQUA_GBIF_COL_CHECKLIST_KEY);
  try{
   const response=await fetch(url,{headers:{accept:'application/json'},
    signal:AbortSignal.timeout(13500)});
   networkCalls++;
   if(!response.ok){httpFailures++;continue;}
   const body=await response.text();
   if(body.length>500000)throw Error('OVERSIZED_TAXON_RESPONSE');
   const parsed=parseAquaGbifColTaxonResponse(name,JSON.parse(body));
   cache[name]={fetchedAt:new Date().toISOString(),responseSha256:sha(body),
    rawResponseText:body,parsed,httpStatus:response.status,url:url.toString()};
   if(networkCalls%15===0)persist();
  }catch(e){
   httpFailures++;
   console.log('AQUA_GBIF_DATASET_RECOVERABLE',
    JSON.stringify({name,reason:e instanceof Error
     ?(typeof e.cause==='object'&&e.cause!==null&&'code' in e.cause
       ?String(e.cause.code):e.name):'unknown'}));
  }
 }
};
await Promise.all(Array.from({length:3},()=>work()));
persist();
const rows=preflight.map(p=>{
 const scientificName=p.fish.scientificName;
 const base=p.classification.baseName;
 const cached=p.classification.status==='binomial'
  ?cache[p.classification.query!]:undefined;
 const match=cached?.parsed??null;
 const baseCache=p.classification.status==='identity_hold'&&base
  ?cache[base]:undefined;
 const baseTaxonHint=baseCache?.parsed.status==='exact_species_taxon'
  ?{source:'GBIF_COL_XR_BASE_SPECIES_ONLY',
     canonicalName:baseCache.parsed.canonicalName,
     taxonKey:baseCache.parsed.acceptedTaxonKey,
     sourceUrl:baseCache.parsed.taxonUrl,
     responseSha256:baseCache.responseSha256,
     variantIdentityProven:false,
     speciesTraitsInheritable:false,
     compatibilityAutoApproval:false}
  :null;
 let disposition:'exact_taxon_candidate'|'identity_hold'|'taxonomy_review'|
  'unresolved'|'provider_unavailable';
 if(p.classification.status!=='binomial'||p.identityHold)disposition='identity_hold';
 else if(!cached)disposition='provider_unavailable';
 else if(match?.status==='exact_species_taxon')disposition='exact_taxon_candidate';
 else if(match?.status==='no_species_match')disposition='unresolved';
 else disposition='taxonomy_review';
 return {aquaSpeciesId:p.fish.id,
  aquaDisplayName:p.fish.name,scientificName,
  nameFormat:p.classification.status,baseNameCandidate:base,
  baseTaxonHint,
  existingIdentityHold:p.identityHold,
  disposition,
  gbifCol:match,
  originalApiResponseSha256:cached?.responseSha256??null,
  sourceFetchUrl:cached?.url??null,
  sourceFetchedAt:cached?.fetchedAt??null,
  cachedResponseAvailable:Boolean(cached),
  candidateMetadataUseOnly:true,
  noCatalogIdentityOverwrite:true,
  noReviewedFieldPromotion:true,
  noCompatibilityAuthorization:true
 };
});
const tally=(status:string)=>rows.filter(r=>r.disposition===status).length;
const summary={
 scope:all?'all_fish':'curated_fish_pilot',
 matchedRows:rows.length,
 eligibleFishCatalog:catalogFish.length,
 wholeCatalog:fishData.length,
 fishOutsideCurrentDomain:fishData.length-catalogFish.length,
 strictExactSpeciesTaxonCandidates:tally('exact_taxon_candidate'),
 existingIdentityOrVariantHolds:tally('identity_hold'),
 baseOnlyHintsWithoutVariantPromotion:rows.filter(r=>
  r.disposition==='identity_hold'&&r.baseTaxonHint!==null).length,
 variantCandidatesWithoutBaseHint:rows.filter(r=>
  r.disposition==='identity_hold'&&r.baseTaxonHint===null).length,
 taxonomyManualReview:tally('taxonomy_review'),
 unresolvedNames:tally('unresolved'),
 providerUnavailable:tally('provider_unavailable'),
 namesLookedUp:unique.length,
 reusedFreshCache:cacheHits,liveFetchRequests:networkCalls,httpFailures,
 reviewedHusbandryFieldsAdded:0,
 directMixedPairPermissionsAdded:0,
 currentAuthorityCatalogMutations:0
};
const licenseAndCapabilityRegistry={
 GBIF_COL_XR_V2:{
  endpoint:AQUA_GBIF_COL_V2_MATCH_URL,
  checklistKey:AQUA_GBIF_COL_CHECKLIST_KEY,
  purpose:'current_structured_taxon_name_match_only',
  knownDatasetSource:'Catalogue of Life XR, GBIF API',
  allowedIntoThisCanary:['scientificName','canonicalName','taxonKey',
   'rank','status','family','genus','class','confidence','sourceUrl'],
  cannotSupply:['aquarium_minimum_size','safe_water_temperature',
   'aquarium_pH','group_size','territoriality','predation_target',
   'life_stage_mixed_tank_risk','direct_species_pair_safety'],
  rightsNote:'Confirm upstream checklist license/attribution before reuse at scale; taxonomic names and identifiers are not husbandry facts.'
 },
 FISHBASE_R_FISHBASE_5:{
  source:'https://docs.ropensci.org/rfishbase/',
  dataAccess:'Source Cooperative S3 Parquet via fb_tbl and SpecCode, not old fishbaseapi',
  documentedTableFields:['species.Genus','species.Species',
   'species.SpecCode','species.FBname','species.Length',
   'spawning.SpecCode','ecosystem.LifeStage'],
  packageLicense:'rfishbase code CC0; this DOES NOT license FishBase CONTENT',
  underlyingFishBaseLicense:'CC BY-NC 4.0 (official FishBase site, 2026)',
  canCommerciallyCopyIntoAqua:'NO_WITHOUT_SEPARATE_AUTHORIZATION',
  status:'DATASET_ACCESS_CONFIRMED_BY_OFFICIAL_DOCS_LICENSE_NOT_CLEARED',
  engineeringDecision:'Do not ingest or redistribute protected biological trait tables into production.'
 },
 SERIOUSLY_FISH_LICENSED_FEED:{
  source:'https://www.seriouslyfish.com/reuse-policy',
  permission:'Written permission necessary for commercial copying of factual profiles',
  formalDataLicence:'available_on_request',
  status:'REQUEST_LICENCE_FIRST_NO_SCRAPE_OR_ARTICLE_EXTRACTION',
  canCommerciallyCopyIntoAqua:'PENDING_PERMISSION'
 }
};
const artifact={
 schema:'aqua.structured-dataset-first.gbif-col-xr-v2.v1',
 capturedAt:now,sourceOnly:true,licenseAndCapabilityRegistry,
 details:{noLLMCalls:true,noPublisherArticleScraping:true,
  noSpeciesIdentityRekey:true,variantNeverVerifiedFromBaseTaxon:true,
  clearReviewedEvidenceCeilings:true},
 summary,rows
};
const out='evaluation/product/aqua-dataset-first-gbif-col-xr-'+
 (all?'all-308':'pilot-'+sample)+'-20261118.json';
writeFileSync(out,JSON.stringify(artifact,null,2)+'\n');
console.log('AQUA_STRUCTURED_DATASET_FIRST_BATCH',JSON.stringify({
 output:out,summary,
 notable:rows.filter(r=>['sp_0017','sp_0436','sp_0016','sp_0021',
 'sp_0451','sp_0446'].includes(r.aquaSpeciesId)).map(r=>({
 id:r.aquaSpeciesId,name:r.scientificName,
 disposition:r.disposition,
 accepted:r.gbifCol?.canonicalName??null,
 confidence:r.gbifCol?.gbifConfidence??null,
 externalId:r.gbifCol?.acceptedTaxonKey??null
 }))
},null,2));
