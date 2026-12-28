import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {getBestPhase2AuthorityField,getPhase2Authority} from '../src/modules/knowledge/phase2AuthorityRegistry';
import {resolveSpeciesFeedingPresentation} from '../src/modules/knowledge/speciesFeedingPresentation';

// The displayed diet field is taken from fish.feedingProfile. Its attribution
// must not be from an unrelated earliest reviewed_supported batch when the
// exact source URL in the current profile has its own registered, reviewed
// authority. This does NOT authorize the profile's other unreviewed fields.
const expectedSourceMatch=['sp_0475','sp_0013','sp_0447'];
const targetSet=new Set(expectedSourceMatch);
const same=(a:string,b:string)=>a.trim().replace(/\/+$/,'')===b.trim().replace(/\/+$/,'');
let changed=0,checked=0;
for(const fish of fishData){
 const display=resolveSpeciesFeedingPresentation(fish);
 if(display?.mode!=='direct')continue;
 checked++;
 const best=getBestPhase2AuthorityField(fish.id,'feeding');
 assert.ok(best?.status==='reviewed_supported');
 const merged=getPhase2Authority(fish.id)?.feeding;
 const url=fish.feedingProfile?.sourceUrl||'';
 const exact=merged?.status==='reviewed_supported'&&merged.citationIds.some(id=>{
  const source=getKnowledgeSource(id);
  return source?.reviewStatus==='reviewed'&&Boolean(url)&&same(source.url,url);
 });
 if(targetSet.has(fish.id)){
  assert.ok(exact,'exact source provenance precondition: '+fish.id);
  assert.ok(merged);
  assert.deepEqual(display.sourceIds,merged.citationIds,
   'displayed feeding fields must cite the exact reviewed matching source: '+fish.id);
  assert.notDeepEqual(best.citationIds,merged.citationIds,'case has no first-vs-last divergence '+fish.id);
  changed++;
 }else{
  assert.deepEqual(display.sourceIds,best.citationIds,
   'non-target feeding presentation must not change: '+fish.id);
 }
}
assert.equal(changed,3);
const neon=fishData.find(f=>f.id==='sp_0431');
assert.ok(neon);
const neonDisplay=resolveSpeciesFeedingPresentation(neon);
assert.deepEqual(neonDisplay?.sourceIds,getBestPhase2AuthorityField('sp_0431','feeding')?.citationIds,
 'neon source already includes its current primary original and must not change');
for(const id of expectedSourceMatch){
 const fish=fishData.find(f=>f.id===id);
 assert.ok(fish?.feedingProfile?.needsReview,'legacy numeric/portion fields must remain flagged for review');
 const display=resolveSpeciesFeedingPresentation(fish);
 assert.ok(display);
 assert.equal(display.feedingFrequency,undefined,'unreviewed feeding frequency must not be promoted');
 assert.equal(display.portionRule,undefined,'unreviewed portion advice must not be promoted');
 // Negative: a user/legacy profile URL not registered as an admitted source
 // cannot force attribution to a later unrelated authority.
 const spoof={...fish,feedingProfile:{...fish.feedingProfile,sourceUrl:'https://unregistered.invalid/not-a-review'}};
 assert.deepEqual(resolveSpeciesFeedingPresentation(spoof)?.sourceIds,
  getBestPhase2AuthorityField(id,'feeding')?.citationIds,
  'unregistered profile provenance must not change source attribution: '+id);
}
console.log(JSON.stringify({result:'PASS',test:'M0_FEEDING_CITATION_MATCHES_VISIBLE_FACT',matchedChanges:changed,
  checkedDirectPresentations:checked,allOtherPresentationSourceIdsUnchanged:true,unreviewedFrequencyOrPortionPromoted:0}));
