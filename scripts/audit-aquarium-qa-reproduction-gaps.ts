import fs from 'node:fs';
import {fishData} from '../src/data/fishData';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
// Current source-verified **topic coverage**, not fish fertility, species
// knowledge correctness or clinical clearance.
const covered=(suffix:string)=>new Set(canonicalAquariumRetrievalIndex.filter(unit=>
  unit.id.endsWith(':'+suffix) && unit.metadata.corpus==='species_fact'
  && unit.metadata.reviewStatus==='reviewed'
  && unit.metadata.authorityUse==='direct_answer'
  && unit.metadata.evidenceSourceIds?.length
).flatMap(unit=>unit.metadata.speciesIds??[]));
const social=covered('socialBehavior'),repro=covered('reproduction');
const rows=fishData.map(({id,name,scientificName})=>({
  id,name,scientificName,
  reviewedReproduction:repro.has(id),
  reviewedSocial:social.has(id),
  missingReproductionWithSocial:social.has(id)&&!repro.has(id),
}));
const report={
  audit:'aquarium-qa-reviewed-species-reproduction-facet-coverage-v1',
  date:'2026-10-31',
  caveat:'Missing reproduction evidence means there is NO authorized answer for species-specific reproduction procedure; does not imply the species cannot reproduce. Does not treat generic/legacy fish descriptions or unreviewed morph inheritance as clinical authority.',
  totals:{species:rows.length,reviewedReproduction:rows.filter(x=>x.reviewedReproduction).length,reviewedSocial:rows.filter(x=>x.reviewedSocial).length,socialButNoReproduction:rows.filter(x=>x.missingReproductionWithSocial).length},
  observedFailure:{query:'迷你鹦鹉鱼不生娃',speciesId:'sp_0021',missingReproduction:!repro.has('sp_0021')},
  gapSpecies:rows.filter(x=>!x.reviewedReproduction),
};
const output='evaluation/product/aquarium-qa-reviewed-reproduction-gaps.v1.json';
fs.mkdirSync('evaluation/product',{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log('QA_BREEDING_FACET_GAP_AUDIT='+JSON.stringify(report.totals));
console.log('FOCUS_SP0021='+JSON.stringify(report.observedFailure));
console.log('report='+output);
