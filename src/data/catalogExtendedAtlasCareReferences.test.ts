import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { fishData } from './fishData';
import { getExtendedAtlasCareProfile, extendedAtlasIds } from './catalogExtendedAtlasCareReferences';
import { getPriorityAquaticCareProfile, priorityAquaticCareIds } from './catalogPriorityAquaticCareReferences';
import { PriorityAquaticCareFields, isUnifiedAtlasRecord, isUnifiedAtlasReferenceOnly } from '../components/encyclopedia/PriorityAquaticCareFields';
test('486 catalog identities; 291 existing fish, 80 existing category profiles and 115 new profiles',()=>{
 assert.equal(fishData.length,486);
 assert.equal(new Set(fishData.map(f=>f.id)).size,486);
 assert.equal(extendedAtlasIds.length,115);
 assert.equal(priorityAquaticCareIds.length,80);
 assert.equal(new Set([...extendedAtlasIds,...priorityAquaticCareIds]).size,195);
 assert.equal(fishData.filter(isUnifiedAtlasRecord).length,195);
 for(const f of fishData){
 const extended=getExtendedAtlasCareProfile(f), original=getPriorityAquaticCareProfile(f);
 assert.equal(!!extended,extendedAtlasIds.includes(f.id),f.id+' extended identity');
 assert.equal(!!original,priorityAquaticCareIds.includes(f.id),f.id+' original identity');
 if(!extended)continue;
 assert.equal(extended.compatibilityEligible,false);
 assert.equal(isUnifiedAtlasReferenceOnly(f),true);
 assert.equal(getExtendedAtlasCareProfile({...f,scientificName:'Unmatched taxon'}),null);
 assert.equal(getExtendedAtlasCareProfile({...f,category:'鱼类'}),null);
 assert.equal(isUnifiedAtlasReferenceOnly({...f,scientificName:'Unmatched taxon'}),true);
 assert.ok(extended.fields.length>=7);
 for(const x of extended.fields){assert.ok(x.label[0]&&x.label[1]); if(x.reference){assert.ok(x.reference.zh&&x.reference.en);assert.match(x.reference.url,/^https:\/\//)}}
 for(const isEn of [false,true]){
 const html=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:f,isEn}));
 assert.ok(html.includes('data-atlas-extended-care="'+f.id+'"'));
 assert.ok(html.includes('data-priority-aquatic-compatibility-eligible="false"'));
 assert.equal([...html.matchAll(/data-priority-aquatic-field-source=/g)].length,extended.fields.filter(x=>x.reference).length);
 if(extended.fields.some(x=>!x.reference))assert.ok(html.includes('data-priority-aquatic-pending-count='));
 const mismatch=renderToStaticMarkup(createElement(PriorityAquaticCareFields,{fish:{...f,scientificName:'Unmatched taxon'},isEn}));
 assert.match(mismatch,/data-atlas-priority-identity-mismatch/);assert.doesNotMatch(mismatch,/data-priority-aquatic-field=/);
 }
 }
});
test('classification-specific fields, source and unresolved identity remain visible',()=>{
 const get=(id:string)=>getExtendedAtlasCareProfile(fishData.find(f=>f.id===id)!)!;
 const field=(id:string,key:string)=>get(id).fields.find(f=>f.key===key)!;
 assert.equal(field('sp_0371','temperature').reference?.scope,'group_reference');assert.match(field('sp_0371','temperature').reference!.zh,/商品种未确认/);
 assert.match(field('sp_0331','spacing').reference!.zh,/2.5/);
 assert.match(field('sp_0316','risk').reference!.zh,/入侵/);
 assert.equal(get('sp_0316').referenceRecordId,'sp_0097');
 assert.equal(field('sp_0357','water').reference?.scope,'group_reference');assert.match(field('sp_0357','water').reference!.zh,/同属对照/);
 assert.ok(get('sp_0009').fields.some(f=>f.key==='air_temperature'));assert.ok(!get('sp_0009').fields.some(f=>f.key==='water_temperature'));
});
test('Amazon sword duplicate catalog records receive the same attributed CO2 context without new identities',()=>{
 for(const id of ['sp_0094','sp_0310']){const f=fishData.find(x=>x.id===id)!;const p=getExtendedAtlasCareProfile(f)!;const v=p.fields.find(x=>x.key==='co2')!;assert.equal(p.compatibilityEligible,false);assert.match(v.reference!.zh,/不必额外注入CO₂/);assert.match(v.reference!.url,/aquapets\.ca/);assert.equal(v.hold,undefined);assert.equal(getExtendedAtlasCareProfile({...f,scientificName:'Wrong taxon'}),null);}
});
