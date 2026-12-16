import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fishData } from './fishData';
import { getPriorityAquaticCareProfile, priorityAquaticCareIds, priorityAquaticSources } from './catalogPriorityAquaticCareReferences';
import { PriorityAquaticCareFields, isPriorityAtlasRecord, isPriorityAtlasReferenceOnly } from '../components/encyclopedia/PriorityAquaticCareFields';

test('B1 exact scope covers 80 catalog records, never affects freshwater-fish candidate',()=>{
 const eligible=fishData.filter(f=>['海水鱼','虾螺蟹','水母','龟类'].includes(f.category));
 assert.equal(eligible.length,80);assert.equal(new Set(priorityAquaticCareIds).size,80);
 assert.deepEqual([...priorityAquaticCareIds].sort(),eligible.map(f=>f.id).sort());
 for(const f of fishData){
 const profile=getPriorityAquaticCareProfile(f);
 assert.equal(!!profile,eligible.includes(f),f.id);
 if(!profile)continue;
 assert.equal(profile.compatibilityEligible,false);
 assert.equal(getPriorityAquaticCareProfile({...f,scientificName:'Unmatched taxon'}),null);
 assert.ok(profile.fields.filter(x=>x.reference).length>=2,f.id);
 for(const x of profile.fields)if(x.reference){
  assert.ok(x.reference.zh&&x.reference.en);
  assert.match(priorityAquaticSources[x.reference.source][1],/^https:\/\//);
 }
 for(const isEn of [false,true]){
 const html=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:f,isEn}));
 assert.ok(html.includes('data-atlas-priority-aquatic-care="'+f.id+'"'),f.id);
 assert.ok(html.includes('data-priority-aquatic-compatibility-eligible="false"'),f.id);
 assert.ok(html.includes('data-priority-aquatic-source='),f.id);
 assert.doesNotMatch(html,/google\.com\/search/);
 if(profile.fields.some(x=>!x.reference))assert.ok(html.includes('data-priority-aquatic-pending-count='),f.id);
 }
 }
});
test('taxon-specific fields replace irrelevant fish defaults, retain evidence boundaries',()=>{
 const get=(id:string)=>getPriorityAquaticCareProfile(fishData.find(f=>f.id===id)!)!;
 const jelly=get('sp_0380'),slider=get('sp_0460'),crab=get('sp_0006'),pig=get('sp_0465');
 assert.equal(jelly.kind,'jellyfish');assert.equal(jelly.fields.find(x=>x.key==='temperature')?.reference?.scope,'species_reference');
 assert.match(jelly.fields.find(x=>x.key==='temperature')?.reference?.zh??'',/23–28℃/);
 assert.match(jelly.fields.find(x=>x.key==='salinity')?.reference?.zh??'',/31–35 ppt/);
 assert.equal(get('sp_0377').fields.find(x=>x.key==='temperature')?.reference?.scope,'group_reference');
 assert.match(get('sp_0379').fields.find(x=>x.key==='temperature')?.reference?.zh??'',/21–25℃/); assert.ok(jelly.fields.some(x=>x.key==='bell_size'));assert.ok(!jelly.fields.some(x=>x.key==='gh'));
 assert.ok(slider.fields.some(x=>x.key==='uvb'&&x.reference));assert.ok(slider.fields.some(x=>x.key==='carapace_size'));assert.ok(!slider.fields.some(x=>x.key==='gh'));
 assert.equal(crab.kind,'landCrab');assert.ok(crab.fields.find(x=>x.key==='housing')?.reference?.zh.includes('陆'));
 assert.equal(pig.kind,'pigNosedTurtle');assert.ok(!pig.fields.some(x=>x.key==='basking'));
 assert.notEqual(get('sp_0001').fields.find(x=>x.key==='gh')?.reference?.zh,get('sp_0002').fields.find(x=>x.key==='gh')?.reference?.zh);
 const marine=get('sp_0452');assert.ok(marine.fields.some(x=>x.key==='salinity'));assert.ok(!marine.fields.some(x=>x.key==='gh'));
});

test('B1 second pass preserves 80 exact profiles and fills at least 200 original gaps without upgrading decision eligibility',()=>{
 const rows=fishData.flatMap(f=>{const p=getPriorityAquaticCareProfile(f);return p?[p]:[];});
 assert.equal(rows.length,80);
 assert.equal(rows.flatMap(p=>p.fields).length,808);
 assert.equal(rows.flatMap(p=>p.fields).filter(x=>x.reference).length,808);
 for(const p of rows)assert.equal(p.compatibilityEligible,false);
 const get=(id:string,key:string)=>rows.find(p=>p.id===id)?.fields.find(f=>f.key===key)?.reference;
 assert.match(get('sp_0024','tank_size')?.zh??'',/681 L/);
 assert.match(get('sp_0003','gh')?.zh??'',/4–8 dGH/);
 assert.equal(get('sp_0380','bell_size')?.scope,'wild_context');
 assert.match(get('sp_0460','carapace_size')?.zh??'',/25–31 cm/);
 assert.equal(get('sp_0297','adult_size')?.scope,'group_reference');
});

test('third pass upgrades specific references without promoting trade groups or mixing taxa',()=>{
 const get=(id:string,key:string)=>getPriorityAquaticCareProfile(fishData.find(f=>f.id===id)!)?.fields.find(f=>f.key===key)?.reference;
 assert.equal(get('sp_0452','temperature')?.scope,'species_reference');
 assert.equal(get('sp_0366','temperature')?.scope,'group_reference');
 assert.equal(get('sp_0430','gh')?.scope,'group_reference');
 assert.equal(get('sp_0382','bell_size')?.scope,'wild_context');
 assert.match(get('sp_0461','basking')?.zh??'',/30–32℃/);
 assert.equal(get('sp_0297','adult_size')?.scope,'group_reference');
});

test('B1 display guard follows existing fish domain and withholds mismatched identity',()=>{
 const selected=fishData.filter(isPriorityAtlasRecord);
 assert.equal(selected.length,80);
 assert.equal(selected.filter(isPriorityAtlasReferenceOnly).length,63);
 assert.equal(selected.filter(f=>!isPriorityAtlasReferenceOnly(f)).length,17);
 assert.ok(fishData.filter(f=>!isPriorityAtlasRecord(f)).every(f=>!isPriorityAtlasReferenceOnly(f)));
 let fieldLinks=0,pending=0;
 for(const f of selected){
  const profile=getPriorityAquaticCareProfile(f)!;
  for(const isEn of [false,true]){
   const html=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:f,isEn}));
   const links=[...html.matchAll(/data-priority-aquatic-field-source="/g)].length;
   assert.equal(links,profile.fields.filter(x=>x.reference).length,f.id);
   fieldLinks+=links;
   pending+=profile.fields.filter(x=>!x.reference).length;
   if(profile.kind==='landCrab')assert.match(html,isEn?/Air \/ enclosure temperature/:/空气／环境温度/);
   const mismatched={...f,scientificName:'Unmatched taxon'};
   assert.ok(isPriorityAtlasReferenceOnly(mismatched));
   const held=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:mismatched,isEn}));
   assert.ok(held.includes('data-atlas-priority-identity-mismatch'));
   assert.doesNotMatch(held,/data-priority-aquatic-field=/);
  }
 }
 assert.equal(fieldLinks,1616);assert.equal(pending,0);
});
test('new group and system references are exact-ID display only; species targets remain unresolved',()=>{
 const get=(id:string,key:string)=>getPriorityAquaticCareProfile(fishData.find(f=>f.id===id)!)!.fields.find(f=>f.key===key)!.reference;
 for(const id of ['sp_0379','sp_0382']){const v=get(id,'lighting');assert.equal(v?.scope,'general_reference');assert.match(v!.zh,/专属光照参数仍待补/);assert.equal(v?.source,'azaJellyLighting2021');}
 const t=get('sp_0464','basking');assert.equal(t?.scope,'group_reference');assert.match(t!.zh,/32–35℃.*不是水温/);const jelly=get('sp_0382','temperature');assert.equal(jelly?.scope,'wild_context');assert.match(jelly!.zh,/专属圈养温度资料待补/);assert.equal(get('sp_0297','adult_size')?.scope,'group_reference');
});
