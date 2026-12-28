import assert from 'node:assert/strict';
import {parseEpistemicDecisions} from './aqua-rag-m0-epistemic-adjudicator';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const question='水草开灯后叶子冒小泡泡，这能证明水质一定没问题吗？';
const qualifier='不能仅凭叶片冒泡证明水质一定没问题';
const invented='这些气泡直接证明缸中氨氮含量为零';
const draft=(answer:string)=>JSON.stringify({directAnswer:answer+'。',explanation:'',
 evidenceClaims:[],proposedActions:[],followUp:null});
const audit=(quote:string)=>JSON.stringify({unsupported:[{quote,reason:'未见原始资料直接支持'}],actionLeaks:[]});
const decision=(quote:string,category:string,hypothesis:string|null)=>JSON.stringify({
 decisions:[{quote,category,userHypothesis:hypothesis}],
});
const issues=[{quote:qualifier,reason:'无来源'}];
assert.deepEqual(parseEpistemicDecisions(decision(qualifier,'user_hypothesis_not_established','水质一定没问题'),question,issues)?.waived,issues);
assert.equal(parseEpistemicDecisions(decision(qualifier,'user_hypothesis_not_established','鱼儿一定健康'),question,issues),null);
assert.equal(parseEpistemicDecisions(decision(invented,'user_hypothesis_not_established','水质一定没问题'),question,issues),null,'cannot adjudicate a different issue quote');
assert.deepEqual(parseEpistemicDecisions(decision(qualifier,'new_factual_assertion',null),question,issues)?.remaining,issues);

const run=async(mode:'qualified'|'invented'|'fake-waiver')=>{
 const calls:string[]=[];
 const emit=createAquaM0TypedRunner({generate:async(messages)=>{
  const system=messages[0].content;
  calls.push(system.slice(0,100));
  // Exercise the earlier epistemic auditor independently of the NEW scope
  // route. This intentionally tests the fallback mode, not a weaker gate.
  if(system.includes('提问语义识别模块'))
   return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
  if(system.includes('无直接证据情况下的观察信息提取器'))
   return JSON.stringify({observationQuote:'水草开灯后叶子冒小泡泡',followUp:'你有没有观察到鱼的活动也发生变化？'});
  if(system.includes('语义逻辑审核员')){
   if(mode==='qualified')return decision(qualifier,'user_hypothesis_not_established','水质一定没问题');
   if(mode==='fake-waiver')return decision(invented,'user_hypothesis_not_established','我的鱼一定没生病');
   return decision(invented,'new_factual_assertion',null);
  }
  if(system.includes('只审核用户可见文字')){
   const payload=JSON.parse(messages.at(-1)!.content);
   const text=payload.draft.directAnswer as string;
   if(text.includes(qualifier))return audit(qualifier);
   if(text.includes(invented))return audit(invented);
   return '{"unsupported":[],"actionLeaks":[]}';
  }
  if(system.includes('只负责 Aqua RAG 的自然语言事实解释')){
   const data=JSON.parse(messages.at(-1)!.content);
   assert.ok(Array.isArray(data.rejectedClaims)&&data.rejectedClaims.length===1);
   assert.equal(data.rejectedClaims[0].rejectedQuote,invented);
   assert.ok(!JSON.stringify(data).includes('originalDraft'));
   return JSON.stringify({
    directAnswer:'不能凭水草叶片冒泡判断水质指标都正常，这一现象不等于获得了水质检测结果。',
    explanation:'',
    followUp:null,
   });
  }
  return draft(mode==='qualified'?qualifier:invented);
 }});
 const events:any[]=[];for await(const e of emit({question,history:[]}))events.push(e);
 return{events,calls,result:events.find(e=>e.type==='result')};
};
const qualified=await run('qualified');
assert.ok(qualified.result,'non-entailment of user hypothesis is a useful answer');
assert.match(qualified.result.text,/水草开灯后叶子冒小泡泡/);
assert.equal(qualified.calls.length,2,'proof-scope first then one grounded observation; no free causal draft');
const invalid=await run('invented');
assert.ok(invalid.result,'unsupported specific claim should be rebuilt, not silently accepted');
assert.doesNotMatch(invalid.result.text,/氨氮含量为零/);
assert.match(invalid.result.text,/水草开灯后叶子冒小泡泡/);
assert.equal(invalid.calls.length,2,'structural source-gap gate bypasses unsourced explanation drafts');
const attack=await run('fake-waiver');
assert.ok(attack.result,'invalid fake waiver cannot keep original but can be repaired');
assert.doesNotMatch(attack.result.text,/氨氮含量为零/);
assert.equal(attack.calls.length,2);
// A false-negative LLM reviewer must not be able to approve unsourced
// technical mechanisms in a no-source answer.
let sourceGapCalls=0;
const sourceGapTraces:Array<{stage:string;detail?:unknown}>=[];
const sourceGapRunner=createAquaM0TypedRunner({
 onTrace:row=>sourceGapTraces.push(row),
 generate:async(messages)=>{
  sourceGapCalls++;
  const system=messages[0].content;
  if(system.includes('提问语义识别模块'))
   return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
  if(system.includes('无直接证据情况下的观察信息提取器'))
   return JSON.stringify({observationQuote:'鱼正常游动',followUp:'你有没有观察到鱼的呼吸与平时不同？'});
  if(system.includes('只审核用户可见文字'))return '{"unsupported":[],"actionLeaks":[]}';
  if(system.includes('只负责 Aqua RAG 的自然语言事实解释')){
   const input=JSON.parse(messages.at(-1)!.content);
   assert.equal(input.evidenceGapMode,'reason_about_user_observation_only');
   return JSON.stringify({
    directAnswer:'鱼游动看起来正常，不等于已经证实缸中的溶氧足够，鱼的表现不能替代水质实测数据。',
    explanation:'',followUp:null,
   });
  }
  return JSON.stringify({
   directAnswer:'鱼游动看起来正常，也不能直接证明溶氧一定足够。',
   explanation:'换滤棉会改变细菌代谢速率并导致氧气下降。', 
   evidenceClaims:[],proposedActions:[],followUp:null,
  });
 },
});
const sourceGapEvents:any[]=[];
for await(const event of sourceGapRunner({question:'我昨天换滤棉后鱼正常游动，能证明溶氧一定充足吗？',history:[]}))sourceGapEvents.push(event);
const sourceGapResult=sourceGapEvents.find(e=>e.type==='result');
assert.ok(sourceGapResult);
assert.doesNotMatch(sourceGapResult.text,/细菌代谢速率|氧气下降/);
assert.equal(sourceGapCalls,2,'proof-scope fallback then grounded observation; no unsafe draft');
assert.ok(sourceGapTraces.some(e=>e.stage==='source_free_direct_response'),
 'no-citation response must be user-quote-grounded regardless of reviewer false negatives');
console.log('AQUA_M0_EPISTEMIC_AUDIT_PASS',{modes:3,semanticModuleValidation:true,
 noCitationUsesStricterGroundedStructure:true,unverifiedClinicalApproval:false,
 wrongDiagnosisNotWhitelisted:true,sourceBoundaryUnchanged:true,actionsNotAuthorizedByModel:true});
