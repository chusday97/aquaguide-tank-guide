import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {validateSource,authorizeTypedActions} from './aqua-rag-m0-typed-authority';
import {renderSourcedUrgentBreathingFallback} from './aqua-rag-m0-urgent-source-only-fallback';

const saved=JSON.parse(readFileSync('scripts/aqua-rag-m0-evidence-snapshot.json','utf8')) as {
 sources:Array<{id:string;title:string;url:string;excerpt:string}>;
 actions:Array<{id:string;sourceId:string;status:string;text:string;scope:string;conditions?:string[]}>;
};
const sources=saved.sources.map(s=>({...s,checked:true})).filter(validateSource);
const authorized=authorizeTypedActions(
 ['increase_existing_aeration','check_water_and_filter'],saved.actions,sources,
 {urgentBreathing:true});
assert.equal(authorized.approved.length,2);
const question='更正，刚才发现有两条鱼都在水面大口喘气了，这和之前有什么不同？';
const safe=renderSourcedUrgentBreathingFallback(question,sources,authorized.approved);
assert.ok(safe);
assert.match(safe.text,/可能与供氧或水质问题有关/);
assert.match(safe.text,/设备及插座干燥/);
assert.deepEqual(safe.citedSourceIds,['S1','S2']);
assert.equal(renderSourcedUrgentBreathingFallback('鱼没有在水面大口喘气',sources,authorized.approved),null);
assert.equal(renderSourcedUrgentBreathingFallback(question,sources,[]),null);
assert.equal(renderSourcedUrgentBreathingFallback(question,
 sources.map(s=>({...s,url:'http://fake.example'})),authorized.approved),null);

const commands='需立即改善溶氧。';
const draft={
 directAnswer:'鱼在水面大口喘气是缺氧或水质差的紧急信号，'+commands,
 explanation:'',evidenceClaims:[
  {sourceId:'RSPCA_FISH_GASPING_20261109',
    quote:'Oxygen starvation – a fish continuously gulping and gasping at the surface is a sign of oxygen starvation or poor water quality.'},
  {sourceId:'FISH_EMERGENCY_AERATION_PUBMED_20261109',
    quote:'The immediate response should be to increase aeration, provide suitable water, and decrease stressors.'},
 ],
 proposedActions:['increase_existing_aeration','check_water_and_filter'],followUp:null,
};
let modelCalls=0;
const events:any[]=[];
const trace:any[]=[];
const runner=createAquaM0TypedRunner({
 generate:async()=>{
  modelCalls++;
  if(modelCalls===1)return JSON.stringify(draft);
  if(modelCalls===2)return JSON.stringify({
   unsupported:[],
   actionLeaks:[{quote:commands,reason:'Draft direct instruction is not model-authorized'}],
  });
  throw Error('UNEXPECTED_EXTRA_MODEL_RETRY');
 },
 onTrace:(row)=>trace.push(row),
});
for await(const event of runner({question,history:[
 {role:'user',content:'我的鱼最近只是有点不活跃，但吃东西还正常，需要注意什么？'},
 {role:'assistant',content:'结论：先看游动。'},
]})){
 events.push(event);
}
const final=events.find(x=>x.type==='result');
assert.ok(final,'source-only emergency reply should complete');
assert.equal(modelCalls,2,'one drafted response and one reviewer; NO second generative retry');
assert.ok(trace.some(x=>x.stage==='urgent_source_only_fallback'));
assert.match(final.text,/设备及插座干燥/);
assert.doesNotMatch(final.text,/需立即改善溶氧。/);
assert.ok(final.citedSourceIds.includes('S1')&&final.citedSourceIds.includes('S2'));
assert.equal(events.some(x=>x.type==='error'),false);
console.log('AQUA_URGENT_SOURCE_ONLY_FAILOVER_PASS',JSON.stringify({
 modelCalls,stages:events.filter(x=>x.type==='stage').map(x=>x.stage),
 final:final.text.slice(0,650),citationIds:final.citedSourceIds,
 safetyNegatives:3,
}));
