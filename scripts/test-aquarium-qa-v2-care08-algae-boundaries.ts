import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {careObservationFacets} from '../apps/api/src/aquarium-qa-v2-care-field-relevance';

const facet=careObservationFacets.find(f=>f.id==='algae-on-plants-or-tank');
assert.ok(facet);
const target='care:care_08:summary';
const positives=[
 '鱼缸玻璃上长了棕色灰一样的薄层，是怎么回事？',
 '新缸缸壁上有褐色粉末一样的膜',
 '水草的叶子上出现黑色毛状的东西',
 '沉木上的黑毛越长越多，鱼没异常',
 '水草老叶长黑毛而新叶正常，可能是哪些原因？',
 '小黑毛藻长满叶子，怎么办',
];
const negatives=[
 '我的鱼身上长黑毛，水草很干净',
 '我的鱼身上出现黑色绒毛，可是水草很干净，这是黑毛藻吗？',
 '鱼鳍上有黑色毛状东西，缸壁没有长藻',
 '水草叶片发黄但没有长藻',
 '鱼缸水草叶片长白色绒毛，没有黑毛或藻',
 '鱼缸里是褐色饲料粉末，不是缸壁生藻',
 '我的水面有黑色泡沫，水草没有藻',
 '窗户玻璃上有棕色灰，鱼缸很干净',
];
const ask=async(question:string)=>{
 let ctx=[],sources=[],cited=[],mode='',answer='';
 for await(const e of runAquaV2Shadow({question},{enableUnreviewedCarePilot:true,
  assessEvidence:async()=>[],
  stream:async function*(){yield '先确认附着物在哪个位置，再考虑区别原因。';},
 })){
  if(e.type==='context')ctx=e.guides.map(x=>({id:x.knowledgeId,reviewStatus:x.reviewStatus,authority:x.authority}));
  if(e.type==='sources')sources=e.sources.map(x=>x.id);
  if(e.type==='result'){cited=e.citedSourceIds;mode=e.mode;answer=e.text;}
 }
 assert.equal(cited.length,0,'pending Care may not claim citations');
 assert.ok(ctx.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative'));
 return {ctx,mode,answer};
};
for(const q of positives){
 assert.ok(facet.occurs(q),'facet false negative '+q);
 const a=await ask(q);
 assert.ok(a.ctx.some(x=>x.id===target),'no Care08 in candidate context '+q);
}
for(const q of negatives){
 assert.ok(!facet.occurs(q),'facet false positive '+q);
 const a=await ask(q);
 assert.ok(!a.ctx.some(x=>x.id===target),'wrong Care08 context '+q);
}
console.log('CARE08_LOCAL_ENTITY_AND_APPEARANCE_PASS 6 positives 8 negatives 0 pending→reviewed');
