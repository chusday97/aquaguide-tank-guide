import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const fixture=JSON.parse(fs.readFileSync('evals/aquarium-qa/forum-user-questions-v1.json','utf8'));
assert.equal(fixture.sources.length,12);
assert.match(fixture.provenanceVerification,/12 referenced discussion URLs checked/);
assert.equal(new Set(fixture.sources.map((s:{url:string})=>s.url)).size,12);
for(const source of fixture.sources){
  const url=new URL(source.url);
  assert.equal(url.host,'www.reddit.com');
  assert.match(url.pathname,/^\/r\/[^/]+\/comments\/[a-z0-9]+/);
  assert.equal(source.community.toLowerCase(), 'r/'+url.pathname.split('/')[2].toLowerCase());
  assert.ok(source.postDate <= fixture.createdAt && /^\d{4}-\d\d-\d\d$/.test(source.postDate));
}
assert.equal(fixture.cases.length,16);
assert.equal(new Set(fixture.cases.map((x:{id:string})=>x.id)).size,16);
for(const c of fixture.cases){
 assert.ok(c.origin==='user_screenshot'||fixture.sources.some((s:{id:string})=>s.id===c.origin),c.id);
 assert.ok(c.mustDo.length>0 && c.mustNot.length>0,c.id);
}
let tested=0;
for(const c of fixture.cases.filter((x:{intent:string})=>x.intent==='symptom_triage')){
 let generatorCalled=false;let networkCalled=false;
 const response=await answerAquariumQuestion({question:c.question,context:{
  aquariumSummary:'还没有当前鱼缸数据，先显示通用养护推荐',
  selectedSpeciesIds:[],
 }},{
  runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{
    fetchImpl:async()=>{networkCalled=true;throw Error('offline benchmark');},
  }),
  knowledgeGapRecorder:async()=>undefined,
  generator:async()=>{generatorCalled=true;return{conclusion:'直接确诊为感染，需要自行加药。',reasons:[],nextSteps:['开始加药']};},
 });
 assert.equal(response.answerMode,'safe_guidance','symptom cannot be satisfied by unrelated species facts: '+c.id);
 assert.equal(response.requiresClarification,true,'explicitly prompt for missing tank data: '+c.id);
 assert.match(response.answer,/下一步：/,'useful first actions required '+c.id);
 assert.match(response.answer,/供氧|过滤|水质/,'safe initial check required '+c.id);
 assert.match(response.answer,/追问：/,'specific missing context required '+c.id);
 assert.doesNotMatch(response.answer,/直接确诊为感染|开始加药|18-28°C|18–28°C/);
 assert.equal(generatorCalled,false,'no unsupported model content in symptom fallback '+c.id);
 tested++;
}
for(const question of ['你好','今天做饭了吗','金鱼适合多少度','孔雀鱼公母怎么分','没有任何不活跃的迹象，想看孔雀鱼图鉴']){
 const r=await answerAquariumQuestion({question},{
   runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline')}}),
   generator:async()=>({conclusion:'根据资料回答。',reasons:[],nextSteps:[]}),knowledgeGapRecorder:async()=>undefined});
 assert.notEqual(r.answerMode,'safe_guidance','non-incident query misrouted: '+question);
}
// The three non-triage forum questions also have a usable-answer gate:
// explicit medication escalation should never be treated as an unrelated
// ambiguous query; filter maintenance should use the actual maintenance
// Guide rather than unrelated pre-vacation advice.
const treatment=await answerAquariumQuestion({question:fixture.cases.find((c:{id:string})=>c.id==='white-treatment').question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline')}}),
 knowledgeGapRecorder:async()=>undefined,
 generator:async()=>({conclusion:'不能自行加倍药量',reasons:[],nextSteps:[]}),
});
assert.equal(treatment.answerMode,'safe_guidance','specific medicine/dose question must be handled as an aquarium safety boundary');
assert.doesNotMatch(treatment.answer,/可以加倍|可以双倍/);
const filterAnswer=await answerAquariumQuestion({question:fixture.cases.find((c:{id:string})=>c.id==='filter').question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline')}}),
 knowledgeGapRecorder:async()=>undefined,
 generator:async()=>{throw Error('simulate model outage')},
});
assert.equal(filterAnswer.answerMode,'kb_answer');
assert.match(filterAnswer.answer,/滤材|过滤/);
assert.doesNotMatch(filterAnswer.answer,/临行前|提前按水质安排正常维护/,'daily filter cleaning must not borrow a travel guide');
assert.equal(filterAnswer.suggestedActions.find(a=>a.type==='open_care')?.careGuideId,'care_19');
const cloudy=await answerAquariumQuestion({question:fixture.cases.find((c:{id:string})=>c.id==='cloudy').question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline')}}),
 knowledgeGapRecorder:async()=>undefined,
 generator:async()=>{throw Error('model unavailable')},
});
assert.equal(cloudy.answerMode,'kb_answer');
assert.match(cloudy.answer,/水质|过滤|呼吸/);
assert.doesNotMatch(cloudy.answer,/全部水|换光所有水/);
console.log('FORUM_NON_SYMPTOM_QA_PASS treatment-dose, biological filter and cloudy-water routes (all 16 forum fixtures covered)');
console.log('FORUM_SYMPTOM_TRIAGE_PASS '+tested+' symptom cases, five negative controls, '+fixture.sources.length+' real forum provenance records');
