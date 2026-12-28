/**
 * Aqua Atlas source-ID preserving display dedupe.
 * No deletions/merges of saved species IDs or source evidence.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getSearchSuggestions } from '../src/services/search/search-suggestions.service';
import {
  buildAtlasDisplayItems, deriveSpeciesGroups, findGroupForSpecies,
  getGroupSourceSpeciesIds, getBaseScientificName, getVariantLabel, distinctDisplaySpecies,
} from '../src/lib/speciesGrouping';

const groups=deriveSpeciesGroups(fishData);
const allCards=buildAtlasDisplayItems(fishData);
const rawIds=fishData.map(f=>f.id);
assert.equal(fishData.length,486);
assert.equal(new Set(rawIds).size,486,'source records must remain unchanged');
assert.equal(groups.length,87,'must not erase real groups');
let hiddenAliasCount=0;
let sourceMappedIds=0;
for(const group of groups) {
  const sourceIds=getGroupSourceSpeciesIds(group);
  const displayKeys=group.variants.map(f=>
    f.name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()+
    '|'+f.scientificName.toLowerCase().replace(/\s+/g,' ').trim()
  );
  assert.equal(new Set(displayKeys).size,displayKeys.length,
    group.groupName+' repeats an indistinguishable entry');
  assert.equal(group.variantCount,group.variants.length,'variantCount is number of real named choices');
  hiddenAliasCount+=sourceIds.length-group.variants.length;
  for(const id of sourceIds) {
    sourceMappedIds++;
    assert.equal(findGroupForSpecies(id,groups)?.groupId,group.groupId,
      'saved ID aliases must still resolve to this group');
  }
  const rendered=allCards.filter(c=>c.kind==='group'&&c.group.groupId===group.groupId);
  assert.equal(rendered.length,1,'an alias must not create a second atlas card');
}
assert.equal(hiddenAliasCount,28,'all 28 original duplicate display aliases hidden');
const yamatoRecords=fishData.filter(f=>f.scientificName==='Caridina multidentata');
assert.deepEqual(yamatoRecords.map(f=>f.id),['sp_0427','sp_0454']);
assert.equal(yamatoRecords[0].name,yamatoRecords[1].name);
assert.equal(yamatoRecords[0].image,yamatoRecords[1].image);
const yamato=findGroupForSpecies('sp_0454',groups);
assert.ok(yamato);
assert.equal(yamato.baseScientificName,'caridina multidentata');
assert.deepEqual(getGroupSourceSpeciesIds(yamato),['sp_0427','sp_0454']);
assert.deepEqual(yamato.variants.map(v=>v.id),['sp_0427']);
assert.equal(yamato.variantCount,1);
assert.equal(yamato.representativeSpecies.id,'sp_0427');
assert.equal(allCards.filter(c=>c.kind==='group'&&c.group.groupId===yamato.groupId).length,1);
const trueStrains=['poecilia reticulata','neocaridina davidi','caridina cantonensis'];
for(const scientific of trueStrains){
  const g=groups.find(g=>g.baseScientificName===scientific);
  assert.ok(g);
  assert.ok(g.variantCount>=3,scientific+' named variants must remain distinct');
  assert.ok(new Set(g.variants.map(x=>getVariantLabel(x,g))).size>=2,
    scientific+' still has distinct user-visible labels');
}
const searchCatalog = distinctDisplaySpecies(fishData);
assert.equal(searchCatalog.length, 458, 'search list removes only the 28 exact indistinguishable aliases');
const yamatoSearch = getSearchSuggestions({query:'大和藻虾',locale:'zh-CN',
  scope:'encyclopedia',species:searchCatalog,careTopics:[]});
assert.equal(yamatoSearch.totalSpeciesMatches, 1, 'search must not offer both raw duplicates');
assert.equal(yamatoSearch.suggestions.filter(s=>s.kind==='species').length, 1);
assert.equal(yamatoSearch.suggestions.find(s=>s.kind==='species')?.targetId,'sp_0427');
const preferredAliasSearch = getSearchSuggestions({query:'大和藻虾',locale:'zh-CN',
  scope:'encyclopedia',species:distinctDisplaySpecies(fishData,new Set(['sp_0454'])),careTopics:[]});
assert.equal(preferredAliasSearch.totalSpeciesMatches,1);
assert.equal(preferredAliasSearch.suggestions.find(s=>s.kind==='species')?.targetId,'sp_0454',
  'historical saved favorite or stocked ID should remain a valid search target');
const noGroupSourceIds=rawIds.filter(id=>!findGroupForSpecies(id,groups));
assert.ok(noGroupSourceIds.length>0,'non-grouped singletons still available');
const duplicatedIdentities=groups.filter(g=>getGroupSourceSpeciesIds(g).length>g.variantCount).length;
console.log('AQUA_ATLAS_DUPLICATE_VARIANT_GUARD_PASS',JSON.stringify({
  sourceRecords:fishData.length,
  rawGroupCount:groups.length,
  hiddenAliases: hiddenAliasCount,
  affectedGroups:duplicatedIdentities,
  preservedSourceIds:sourceMappedIds,
  atlasCardCount:allCards.length,
  yamatoDisplayCount:yamato.variantCount,
  yamatoRepresentative:yamato.representativeSpecies.id,
  yamatoLegacyAlias:'sp_0454',
  legitimateStrainGroupsUnchanged:true,
  writes:0
}));
