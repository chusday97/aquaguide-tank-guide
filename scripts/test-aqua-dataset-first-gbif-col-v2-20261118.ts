import assert from 'node:assert/strict';
import {classifyAquaDatasetScientificName,
 parseAquaGbifColTaxonResponse,AQUA_GBIF_COL_CHECKLIST_KEY}
 from '../src/services/compatibility/gbif-col-v2-dataset.service';

const response=(name:string,changes:Record<string,unknown>={})=>({
 usage:{key:'FN9R',canonicalName:name,rank:'SPECIES',
  status:'ACCEPTED',genericName:'Apistogramma'},
 diagnostics:{matchType:'EXACT',confidence:99},
 classification:[
  {rank:'KINGDOM',name:'Animalia'},{rank:'CLASS',name:'Actinopterygii'},
  {rank:'FAMILY',name:'Cichlidae'},{rank:'GENUS',name:'Apistogramma'}
 ],
 ...changes
});
const q='Apistogramma agassizii';
const exact=parseAquaGbifColTaxonResponse(q,response(q));
assert.equal(exact.status,'exact_species_taxon');
assert.equal(exact.acceptedTaxonKey,'FN9R');
assert.equal(exact.family,'Cichlidae');
const bichir=parseAquaGbifColTaxonResponse('Polypterus ornatipinnis',{
 ...response('Polypterus ornatipinnis'),
 classification:[{rank:'KINGDOM',name:'Animalia'},
  {rank:'CLASS',name:'Cladistii'},
  {rank:'FAMILY',name:'Polypteridae'},
  {rank:'GENUS',name:'Polypterus'}]
});
assert.equal(bichir.status,'exact_species_taxon',
 'COL XR Class Cladistii is an aquatic fish lineage, not an insect');
assert.equal(exact.checklistKey,AQUA_GBIF_COL_CHECKLIST_KEY);
assert.equal(exact.husbandryTraitsVerified,false);
assert.equal(exact.directPairCompatibilityVerified,false);
assert.equal(exact.variantIdentityVerified,false);
assert.deepEqual(classifyAquaDatasetScientificName('Mikrogeophagus ramirezi var. Gold'),
 {status:'identity_hold',query:null,baseName:'Mikrogeophagus ramirezi'});
assert.deepEqual(classifyAquaDatasetScientificName('Leporacanthicus sp. L240'),
 {status:'identity_hold',query:null,baseName:null});
assert.deepEqual(classifyAquaDatasetScientificName('Poecilia reticulata'),
 {status:'binomial',query:'Poecilia reticulata',baseName:'Poecilia reticulata'});
assert.equal(parseAquaGbifColTaxonResponse(q,
 response(q,{usage:{key:'FN9R',canonicalName:q,rank:'GENUS',status:'ACCEPTED'}})
).status,'taxon_requires_review');
assert.equal(parseAquaGbifColTaxonResponse(q,
 response(q,{usage:{key:'FN9R',canonicalName:q,rank:'SPECIES',status:'SYNONYM'}})
).status,'taxon_requires_review');
assert.equal(parseAquaGbifColTaxonResponse(q,
 response(q,{diagnostics:{matchType:'EXACT',confidence:84}})
).status,'taxon_requires_review');
assert.equal(parseAquaGbifColTaxonResponse(q,
 response(q,{usage:{key:'FN9R',canonicalName:'Apistogramma borellii',
  rank:'SPECIES',status:'ACCEPTED'}})
).status,'taxon_requires_review');
assert.equal(parseAquaGbifColTaxonResponse(q,
 response(q,{classification:[{rank:'KINGDOM',name:'Animalia'},
 {rank:'CLASS',name:'Insecta'}]})
).status,'taxon_requires_review');
assert.equal(parseAquaGbifColTaxonResponse(q,
 {diagnostics:{matchType:'NONE'}}).status,'no_species_match');
console.log('AQUA_GBIF_COL_XR_V2_DATASET_STRICT_NAME_AND_VARIANT_GATES_PASS');
