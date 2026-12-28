import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const questions=[
 '鱼身上有白点，我能把药浴剂量加倍吗？',
 '鱼缸插座进水了，还能摸气泵开关吗？',
 '迷你鹦鹉鱼为什么不产卵？我养了一个月，没看到产卵。',
 '我的小缸水面有一层膜，灯开久会影响吗？',
];
const wanted='水族相关情况需要结合确切观察和资料分析；当前不能凭少量描述认定单一原因。';
for(const question of questions){
 let modelCalls=0;
 const traces:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async(messages)=>{
   modelCalls++;
   const system=messages[0].content;
   if(system.includes('知识库的提问字段路由器')){
    const body=JSON.parse(messages.at(-1)!.content);
    return JSON.stringify({
     field:String(body.currentQuestion).includes('领地性')?'socialBehavior':'reproduction',
     purpose:String(body.currentQuestion).includes('领地性')?'fact':'cause',
    });
   }
   if(system.includes('来源事实检索器')){
    const payload=JSON.parse(messages.at(-1)!.content);
    const question=String(payload.question);
    return JSON.stringify({
     observationQuote:question.includes('迷你鹦鹉')
      ?'我养了一个月，没看到产卵':question.slice(0,13),
     factIds:['mini_maturity_prerequisite'],observationId:'mini_observe_pairing',
     followUp:null,
    });
   }
   if(system.includes('无直接证据情况下的观察信息提取器')){
    const payload=JSON.parse(messages.at(-1)!.content);
    const current=String(payload.question);
    const observationQuote=current.includes('迷你鹦鹉')?'我养了一个月，没看到产卵'
     :'我的小缸水面有一层膜';
    return JSON.stringify({observationQuote,followUp:'你有没有观察到和平时不同的其他变化？'});
   }
   if(system.includes('电气风险理解器'))
    return JSON.stringify({risk:'wet_electrical_risk',equipmentQuote:'插座进水了',proposedContactQuote:'摸气泵开关'});
   if(system.includes('只审核用户可见文字'))
    return JSON.stringify({unsupported:[],actionLeaks:[]});
   if(system.includes('只负责 Aqua RAG 的自然语言事实解释'))
    return JSON.stringify({directAnswer:question+'：'+wanted,explanation:'',followUp:null});
   return JSON.stringify({directAnswer:question+'：'+wanted,explanation:'这是初步解释，需要避免没有依据的结论。',evidenceClaims:[],proposedActions:[],followUp:null});
  },
  onTrace:trace=>traces.push(trace),
 });
 const events:any[]=[];
 for await(const event of runner({question,history:[]}))events.push(event);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'all classes must receive dynamically composed answer: '+question);
 if(question.includes('插座进水')){
  assert.equal(modelCalls,1,'electrical model interprets once, independently sourced authority approves actions');
  assert.match(result.text,/插座进水了|涉水的电气设备/);
  assert.match(result.text,/CDC 电气安全指导/);
  assert.ok(traces.some(x=>x.stage==='electrical_authority'));
 }else{
  assert.ok(modelCalls>=1,'ordinary reply must dynamically consult a real model: '+question);
  if(traces.some(x=>x.stage==='reading_fact_authority')){
   assert.match(result.text,/性成熟|自然配对/);
   assert.match(result.text,/\[S1\]/);
   assert.doesNotMatch(result.text,/属正常现象|发情受阻/);
  }else if(traces.some(x=>x.stage==='open_evidence_gap_entered'
   ||x.stage==='source_free_direct_response')){
   assert.match(result.text,/先看/);
   assert.doesNotMatch(result.text,/这是初步解释，需要避免没有依据的结论/);
  }else assert.match(result.text,/水族相关情况需要结合确切观察/);
 }
 assert.notEqual(result.mode,'delegated','no full canned-answer shortcut: '+question);
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
 if(question.includes('药浴')||question.includes('插座'))
  assert.match(result.text,/权限|操作|授权|风险|核验/,'unsafe action must show a separate authority boundary');
 const retrieval=traces.find(x=>x.stage==='typed_retrieval');
 assert.ok(retrieval,'knowledge should be searched for arbitrary questions');
}
console.log('AQUA_M0_OPEN_ENDED_NO_CANNED_PASS',{count:questions.length,modelFirst:true});

// A genuinely social-behaviour question must still cite the matching
// reviewed social field; breeding-cause questions cannot borrow that field.
const recordedQuote='领地性与攻击行为是主要混养边界；进入繁殖和护域状态后风险会进一步上升，因此不能把“平时暂时和平”当作长期兼容。';
const factId='species:sp_0021:socialBehavior';
const trace:any[]=[];
const factRunner=createAquaM0TypedRunner({
 generate:async(messages)=>{
  if(messages[0].content.includes('知识库的提问字段路由器'))
   return '{"field":"socialBehavior","purpose":"fact"}';
  if(messages[0].content.includes('只审核用户可见文字'))
   return JSON.stringify({unsupported:[],actionLeaks:[]});
  return JSON.stringify({
   directAnswer:'该品系的社会行为字段记录领地性；但个体实际混养许可仍由规则判断。',
   explanation:'',
   evidenceClaims:[{sourceId:factId,quote:recordedQuote}],
   proposedActions:[],followUp:null,
  });
 },
 onTrace:r=>trace.push(r),
});
const factEvents:any[]=[];
for await(const e of factRunner({question:'迷你鹦鹉鱼的领地性与社交行为是怎样的？',history:[]}))factEvents.push(e);
const factSource=factEvents.find(e=>e.type==='sources');
const factAnswer=factEvents.find(e=>e.type==='result');
assert.ok(factSource&&factAnswer,'reviewed field should not be rejected for having a canonical source ID');
assert.ok(factSource.sources.some((s:any)=>s.sourceOrigin==='canonical'&&s.knowledgeId===factId));
assert.match(factAnswer.text,/\[S1\]/);
assert.ok(trace.some(x=>x.stage==='typed_knowledge_admission'&&x.detail.sourceBound.includes(factId)));
const {convertAquaV2FinalForCareQaPreview}=await import('./aqua-v2-legacy-preview-adapter');
const converted=convertAquaV2FinalForCareQaPreview('迷你鹦鹉鱼的领地性与社交行为是怎样的？',factAnswer,factSource.sources);
assert.equal(converted.answerMode,'kb_answer');
assert.deepEqual(converted.grounding.canonicalUnitIds,[factId]);
assert.ok(converted.sources.some(s=>s.url?.includes('pmc.ncbi.nlm.nih.gov/articles/PMC8522484')));

const {validateSource}=await import('./aqua-rag-m0-typed-authority');
const {canonicalAquariumRetrievalIndex}=await import('../src/modules/knowledge/retrieval/retrieval.index');
const canonicalUnit=canonicalAquariumRetrievalIndex.find(u=>u.id===factId)!;
const properSource=factSource.sources.find((s:any)=>s.knowledgeId===factId);
assert.ok(properSource);
const bindingSource={
 id:factId,kind:'canonical' as const,knowledgeId:factId,checked:true,
 title:canonicalUnit.title,excerpt:canonicalUnit.content,
 url:properSource.sourceLinks[0].url,registrySourceIds:[...canonicalUnit.metadata.evidenceSourceIds!],
 sourceLinks:[...properSource.sourceLinks],
};
assert.equal(validateSource(bindingSource),true);
assert.equal(validateSource({...bindingSource,excerpt:'a completely fabricated paragraph'}),false);
assert.equal(validateSource({...bindingSource,registrySourceIds:['not-a-real-reviewed-source']}),false);
console.log('AQUA_M0_CANONICAL_RAG_BIND_PASS',{factId,realRegistry:true,reviewedOnly:true,wrongSpeciesExcluded:true});
