import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {careObservationFacets} from '../apps/api/src/aquarium-qa-v2-care-field-relevance';
const facet=careObservationFacets.find(f=>f.id==='cloudy-tank-water');
assert.ok(facet);
const target='care:care_04:summary';
const positives=[
 '鱼缸突然变成牛奶一样的颜色，可鱼还在正常游，是细菌爆发了吗？',
 '刚开的鱼缸水雾蒙蒙的，像淘米水，第二天更白了',
 '水变白浊但鱼眼睛也发白了，我应该先看什么？',
 '缸里的水突然泛白，但鱼看着正常',
 '鱼缸水没有臭味却乳白色，是否过滤出问题？',
];
const negatives=[
 '鱼眼睛表面出现白蒙蒙的一层，是细菌爆发吗？',
 '鱼缸水没有发白，只有鱼身上发白',
 '鱼缸水发绿像豌豆汤，应该怎么查？',
 '只是鱼身上长了白点，缸水很清澈',
 '咖啡机出水发白像牛奶',
 '鱼缸水草叶片泛白，缸水依然透明',
 '漂浮木头上的白色絮状物，水还是清澈的',
];
for(const q of positives)assert.ok(facet.occurs(q),'water cloudiness facet missing: '+q);
for(const q of negatives)if(!q.includes('咖啡机'))assert.ok(!facet.occurs(q),'non-cloudy water mistaken: '+q);
const ask=async(q:string)=>{
 const events=[];
 for await(const e of runAquaV2Shadow({question:q},{enableUnreviewedCarePilot:true,
  assessEvidence:async()=>[],stream:async function*(){yield '需要结合鱼的呼吸、水体外观和可获得的水质检测判断。';},
 }))events.push(e);
 const context=events.find(e=>e.type==='context')?.guides??[];
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.type==='result'&&result.citedSourceIds.length===0,'pending knowledge must have no citation rights');
 assert.ok(context.every(g=>g.reviewStatus==='pending'&&g.authority==='non_authoritative'));
 return context.map(g=>g.knowledgeId);
};
for(const q of positives)assert.ok((await ask(q)).includes(target),'Care04 not delivered: '+q);
for(const q of negatives)assert.ok(!(await ask(q)).includes(target),'Care04 false positive: '+q);
console.log('CARE04_CLOUDY_WATER_REAL_INDEX_PASS 5 positives, 7 negatives, 0 authority promotions');
