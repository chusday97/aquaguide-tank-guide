/** GBIF/Catalogue of Life XR v2 taxonomic DATASET adapter.
 * This is a taxonomy-only read path. It NEVER imports husbandry facts,
 * settles variant identity, or authorizes compatibility/stocking.
 *
 * Official 2026 migration:
 * https://data-blog.gbif.org/post/catalogue-of-life-taxonomic-backbone/
 */
export const AQUA_GBIF_COL_CHECKLIST_KEY =
  '7ddf754f-d193-4cc9-b351-99906754a03b' as const;
export const AQUA_GBIF_COL_V2_MATCH_URL =
  'https://api.gbif.org/v2/species/match' as const;

type ObjectRow = Record<string,unknown>;
const obj = (v:unknown): ObjectRow =>
  v!==null&&typeof v==='object'&&!Array.isArray(v)
    ? v as ObjectRow : {};
const clean = (v:unknown):string =>
  typeof v==='string' ? v.trim().replace(/\s+/gu,' ') : '';
const nameNormal = (s:string)=>s.trim().toLocaleLowerCase('en');

export type AquaGbifTaxonDataMatch = Readonly<{
  status:'exact_species_taxon'|'taxon_requires_review'|'no_species_match';
  reasonCode:string;
  requestedScientificName:string;
  canonicalName:string|null;
  acceptedTaxonKey:string|null;
  acceptedRank:string|null;
  acceptedStatus:string|null;
  gbifMatchType:string|null;
  gbifConfidence:number|null;
  family:string|null;
  genus:string|null;
  clazz:string|null;
  taxonUrl:string|null;
  checklistKey:typeof AQUA_GBIF_COL_CHECKLIST_KEY;
  taxonomicMatchOnly:true;
  variantIdentityVerified:false;
  husbandryTraitsVerified:false;
  directPairCompatibilityVerified:false;
}>;

export const classifyAquaDatasetScientificName=(scientificName:string)=>{
 const name=scientificName.trim().replace(/\s+/gu,' ');
 const simple=/^([A-Z][a-z-]+) ([a-z][a-z-]+)$/u;
 const matches=name.match(simple);
 if(matches)return {status:'binomial' as const,query:name,baseName:name};
 // A horticultural/morph/commercial name is not a Linnaean taxon.
 // Keep a base-name hint but NEVER promote an exact variant from it.
 const hint=name.match(/^([A-Z][a-z-]+) ([a-z][a-z-]+)/u);
 const baseName=hint&&!/^(?:sp|spp|cf|aff|var)$/iu.test(hint[2])
  ?hint.slice(1).join(' '):null;
 return {status:'identity_hold' as const,query:null,baseName};
};

export const parseAquaGbifColTaxonResponse=(
 queriedScientificName:string,payload:unknown,
 minimumConfidence=95,
):AquaGbifTaxonDataMatch=>{
 const p=obj(payload);const usage=obj(p.usage);const diagnostics=obj(p.diagnostics);
 const taxonomy=Array.isArray(p.classification)
  ?p.classification.map(obj):[];
 const rank=clean(usage.rank);const status=clean(usage.status);
 const canonicalName=clean(usage.canonicalName)||null;
 const confidence=Number.isFinite(diagnostics.confidence)
  ?Number(diagnostics.confidence):null;
 const matchType=clean(diagnostics.matchType);
 const taxonKey=typeof usage.key==='string'||typeof usage.key==='number'
  ?String(usage.key):null;
 const taxon=(wanted:string)=>clean(taxonomy.find(t=>
   clean(t.rank)===wanted)?.name)||null;
 const kingdom=taxon('KINGDOM');
 const clazz=taxon('CLASS');
 // Do not accept genus-only fallback or animal false positives.
 // All fish types in this specific pilot are ray-finned fishes, or
 // chondrichthyans if marine species are included.
 const fishLineage=kingdom==='Animalia'
  &&['Teleostei','Cladistia','Cladistii','Actinopterygii','Elasmobranchii',
   'Chondrichthyes','Sarcopterygii','Myxini']
    .includes(clazz??'');
 const exact=canonicalName!==null
  &&nameNormal(canonicalName)===nameNormal(queriedScientificName)
  &&rank==='SPECIES'&&status==='ACCEPTED'
  &&matchType==='EXACT'&&confidence!==null
  &&confidence>=minimumConfidence
  &&fishLineage&&Boolean(taxonKey);
 const missing=!taxonKey||!canonicalName||matchType==='NONE';
 return {
  status:exact?'exact_species_taxon':missing?'no_species_match':'taxon_requires_review',
  reasonCode:exact?'gbif_col_xr_exact_accepted_species':
   missing?'gbif_col_xr_no_species_match':
   !fishLineage?'non_fish_or_incomplete_lineage':
   rank!=='SPECIES'?'non_species_rank':
   status!=='ACCEPTED'?'synonym_or_unaccepted_name':
   matchType!=='EXACT'||confidence===null||confidence<minimumConfidence
     ?'fuzzy_or_low_confidence':
   'canonical_name_mismatch',
  requestedScientificName:queriedScientificName,
  canonicalName,acceptedTaxonKey:taxonKey,
  acceptedRank:rank||null,acceptedStatus:status||null,
  gbifMatchType:matchType||null,gbifConfidence:confidence,
  family:taxon('FAMILY'),genus:taxon('GENUS'),
  clazz,taxonUrl:taxonKey?'https://www.gbif.org/taxon/'+encodeURIComponent(taxonKey):null,
  checklistKey:AQUA_GBIF_COL_CHECKLIST_KEY,
  taxonomicMatchOnly:true,variantIdentityVerified:false,
  husbandryTraitsVerified:false,directPairCompatibilityVerified:false
 };
};
