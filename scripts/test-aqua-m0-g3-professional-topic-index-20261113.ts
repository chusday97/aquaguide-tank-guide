import assert from 'node:assert/strict';
import {loadAquaProfessionalProblemStaging,retrieveAquaProfessionalGuideTopicHints as find}
 from './aqua-rag-m0-professional-guide-topic-retrieval';
const idx=loadAquaProfessionalProblemStaging();
assert.ok(idx);
assert.equal(idx.cases.length,17);
const cases=[
 {q:'鱼鳍夹紧一直不展开，可能是什么情况？',title:'Clamped fin'},
 {q:'鱼身有很多盐粒一样的白点，还会蹭缸，可能什么原因？',title:'Fish ick'},
 {q:'新鱼缸的水突然浑浊发白，先怎么区分？',title:'Cloudy Water'},
 {q:'鱼缸里长了很多藻，怎么判断原因？',title:'Keep Algae'},
 {q:'鱼缸检测出氨氮升高，为什么？',title:'Fix Ammonia'},
 {q:'水族箱的鱼腹胀并竖鳞，怎么理解？',title:'Dropsy'},
];
for(const {q,title} of cases){
 const hits=find(q);
 assert.ok(hits.some(x=>x.title.includes(title)),JSON.stringify({q,title,hits}));
 assert.ok(hits.every(h=>h.authorization==='NO_CAUSAL_OR_ACTION_APPROVAL'));
 assert.ok(hits.every(h=>h.reviewStatus==='pending_topic_only'));
 assert.ok(hits.every(h=>!('candidateCauses' in h)&&!('actionCandidatesHold' in h)));
}
assert.equal(find('为什么笔记本电脑散热风扇会转动？').length,0);
assert.equal(find('手机照片出现白点怎么处理').length,0);
assert.ok(find('补充：水还是很浑浊，下一步观察什么？',['鱼缸水突然变浑浊']).length>0);
assert.equal(find('补充：还是很浑浊，下一步观察什么？',['手机摄像头坏了']).length,0);
console.log('AQUA_PROFESSIONAL_BATCH_RETRIEVAL_CROSS_TOPIC_AND_HOLD_PASS',
 JSON.stringify({cases:idx.cases.length,queries:cases.length,unsafeSentToModel:0}));
