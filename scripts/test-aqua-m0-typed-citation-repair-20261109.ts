import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const id='species:sp_0013:spaceAndGrowth';
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
assert.ok(unit);
const rawQuote='needsCover true needsHidingPlaces true activityLevel low';
const exactQuote='activityLevel low swimmingZone bottom needsCover true needsHidingPlaces true';
assert.ok(!unit.content.includes(rawQuote),'diagnostic citation really non-contiguous');
assert.ok(unit.content.includes(exactQuote),'repair really contiguous');
let calls=0,feedbackSeen=false;
const input='我的小精灵鱼白天在玻璃上，晚上喜欢躲藏，这属于常见习性吗？';
const runner=createAquaM0TypedRunner({
 generate:async(messages)=>{
  calls++;
  if(messages[0].content.includes('知识库的提问字段路由器'))
   return '{"field":"spaceAndGrowth","purpose":"fact"}';
  if(messages[0].content.includes('只审核用户可见文字'))
   return JSON.stringify({unsupported:[],actionLeaks:[]});
  const prompt=messages.at(-1)?.content??'';
  const payload=JSON.parse(prompt);
  if(payload.citationCorrection){
   feedbackSeen=true;
   assert.equal(payload.citationCorrection.invalidClaims[0].sourceId,id);
   assert.equal(payload.citationCorrection.invalidClaims[0].rejectedQuote,rawQuote);
   assert.ok(payload.citationCorrection.invalidClaims[0].exactExcerpt.includes(exactQuote));
  }
  return JSON.stringify({
   directAnswer:'小精灵鱼可能会使用玻璃和躲避处，单凭白天贴玻璃和夜间躲藏不能断定生病。',
   explanation:'其已审核生活空间资料记录了底层活动、遮蔽物和躲避场所的需求，但不能据此排除疾病。',
   evidenceClaims:[{sourceId:id,quote:payload.citationCorrection?exactQuote:rawQuote}],
   proposedActions:[],followUp:null,
  });
 }
});
const events:any[]=[];
for await(const e of runner({question:input,history:[]}))events.push(e);
const result=events.find(e=>e.type==='result');
assert.ok(result,'a correct citation must recover the originally rejected unseen question');
assert.equal(feedbackSeen,true);
assert.match(result.text,/\[S\d+\]/);
assert.equal(calls,4,'source field scope / first draft / corrected draft / audit');
assert.equal(events.filter(x=>x.type==='token').map(x=>x.text).join(''),result.text);
console.log('AQUA_M0_CITATION_REPAIR_PASS',{question:input,calls,feedbackSeen,correctQuote:true,notPreset:true});
