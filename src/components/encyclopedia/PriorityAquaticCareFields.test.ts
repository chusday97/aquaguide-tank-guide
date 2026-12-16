import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {fishData} from '../../data/fishData';
import {getExtendedAtlasCareProfile} from '../../data/catalogExtendedAtlasCareReferences';
import {getPriorityAquaticCareProfile} from '../../data/catalogPriorityAquaticCareReferences';
import {PriorityAquaticCareFields,CategoryAtlasSourceLinks,getAtlasDisplayRange,isUnifiedAtlasRecord} from './PriorityAquaticCareFields';
test('195 category profiles use shared cards, preserve every applicable field and use a single archive in encyclopedia',()=>{
 const fish=fishData.filter(isUnifiedAtlasRecord); assert.equal(fish.length,195);
 for(const f of fish){
  const p=getExtendedAtlasCareProfile(f)??getPriorityAquaticCareProfile(f)!;
  for(const isEn of [false,true]){
   const html=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:f,isEn,showSourceArchive:false}));
   assert.equal([...html.matchAll(/data-atlas-category-card=/g)].length,p.fields.length,f.id);
   assert.equal([...html.matchAll(/data-atlas-care-help-trigger=/g)].length,p.fields.length,f.id);
   assert.equal([...html.matchAll(/data-atlas-care-source-trigger=/g)].length,p.fields.filter(x=>x.reference).length,f.id);
   assert.doesNotMatch(html,/data-atlas-category-source-details=/);
   const archive=renderToStaticMarkup(createElement(CategoryAtlasSourceLinks,{fish:f}));
   assert.match(archive,/data-priority-aquatic-source=/);
   for(const v of p.fields.filter(x=>!x.reference))assert.ok(html.includes('data-atlas-category-card="'+v.key+'"')&&html.includes('data-atlas-pending-field="'+v.key+'"'),f.id+':'+v.key);
  }
 }
});
test('range bars use existing fish scales, no graphs for ambiguous data or research tolerance',()=>{
 assert.deepEqual(getAtlasDisplayRange('temperature','24–26 ℃','group_reference'),{left:8/18*100,width:2/18*100,temperature:true});
 assert.ok(getAtlasDisplayRange('ph','8.1–8.3','group_reference'));
 for(const [key,value,scope] of [['water','适温22–28℃；耐受4–32℃','species_reference'],['temperature','耐受4–32℃','species_reference'],['temperature','4–32℃','species_reference'],['temperature','24–26℃','wild_context'],['temperature','24–26℃','research_context'],['light','低至中光','group_reference'],['temperature','24℃','species_reference']])assert.equal(getAtlasDisplayRange(key,value,scope),null);
 const coral=fishData.find(f=>f.id==='sp_0326')!;
 const html=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:coral,isEn:false}));
 assert.match(html,/data-atlas-category-range="temperature"/);
 assert.match(html,/data-atlas-category-range="ph"/);
 assert.match(html,/data-atlas-category-card="specific_gravity"/);
 assert.deepEqual([...html.matchAll(/data-atlas-category-card="([^"]+)"/g)].slice(0,3).map(m=>m[1]),['temperature','ph','specific_gravity']);
 assert.doesNotMatch(html,/data-atlas-category-card="gh"/);
 const rock=fishData.find(f=>f.id==='sp_0343')!;
 assert.doesNotMatch(renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:rock,isEn:false})),/data-atlas-category-range=/);
});
