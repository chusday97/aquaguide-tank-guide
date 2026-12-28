/**
 * Phase M0: normalize Care07/19/24 from coarse action paragraphs into
 * auditable independent atomic propositions. A model is ONLY a drafting tool.
 * Never grants evidence-review status, citation or action permission.
 */
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import assert from 'node:assert/strict';
const queue=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_ACTION_CLAIM_REVIEW_QUEUE_20261111.json','utf8')) as{
 rows:Array<{topicId:string;topicTitle:string;actionId:string;kind:string;
   actionText:string;actionTextSha256:string;guideSha256:string;
   bindingRefs:Array<{sourceId:string;url:string}>;
   reviewStatus:string;executionStatus:string}>;
};
type ModelClaim={actionId:string;anchor:string;statement:string;applicability:string;
 risk:'fact'|'observation'|'physical_operation'|'medication'|'electrical'|'livestock'|'diagnosis';
 missingContext:string|null};
type ModelResult={claims:ModelClaim[]};
const target=['care_07','care_19','care_24'];
const path='evals/aquarium-qa/AQUA_CARE_07_19_24_EDITORIAL_ATOMIC_DRAFT_20261111.json';
const records:Array<any>=existsSync(path)
 ?(JSON.parse(readFileSync(path,'utf8')).records??[]):[];const prompt=[
 '你的职责只是把现有水族养护指南按原文拆成原子主张，供另一位专业审核员逐条查原始科学依据。',
 '这不是生成养护答案或审批：所有条目均未审核。不得自行引入原文没有的知识、病因、时间、剂量、鱼种或器材操作。',
 '输入是某一主题下的完整养护操作列表（含行动ID及中文原文）。必须覆盖所有输入ID的独立事实、条件、例外、禁止行为和复查标准。',
 '每条输出claim应是可以单独核对科学依据、带足适用条件的完整一句中文命题；一条原文若含多个因果或操作必须分开，不要把互相依赖的限定条件丢掉。',
 '每条claim必须包含anchor，且anchor必须是对应input原文中逐字连续存在的2字以上片段，不得改写；statement可整理但不得超出anchor语义。',
 '禁止把已观察到的现象当作对用户当前鱼缸的事实，应该说“若/需要观察/建议核对”。',
 '风险分类：fact纯客观原理；observation仅记录/观察；physical_operation普通实体操作；medication药物和化学处理；electrical带电/紫外/维护；livestock加鱼/混养；diagnosis鱼病诊断/兽医检查。',
 '每条还要给applicability简短适用场景、missingContext（如果必须有未明确条件则填写；无则null）。',
 '仅返回严格JSON {"claims":[{"actionId":"输入原ID","anchor":"输入中连续原文","statement":"独立中文主张","applicability":"适用范围","risk":"枚举值","missingContext":null或"..." }]}。',
 '一条明确禁止的行动也要保留为禁止，不得把“不要”变成“应该”。',
].join('\n');
for(const topicId of target){
 if(records.some(row=>row.topicId===topicId)){
  console.log('ATOMIC_TOPIC_REUSED_VERIFIED_PRIOR',topicId);
  continue;
 }

 const actions=queue.rows.filter(a=>a.topicId===topicId);
 assert.equal(actions.length,topicId==='care_07'?5:6);
 const input=actions.map(a=>({actionId:a.actionId,kind:a.kind,text:a.actionText}));
 console.log('ATOMIC_TOPIC_START',topicId,actions.length);
 const resp=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',think:false,stream:false,format:'json',
   options:{temperature:0,num_ctx:12288,num_predict:4200},keep_alive:'2m',
   messages:[{role:'system',content:prompt},
    {role:'user',content:JSON.stringify({topic:topicId,actions:input})}]}),
  signal:AbortSignal.timeout(180000),
 });
 if(!resp.ok)throw Error(topicId+'_LOCAL_QWEN_'+resp.status);
 const data=await resp.json() as{message?:{content?:string}};
 const parsed=JSON.parse(data.message?.content??'{}') as ModelResult;
 // Keep failure evidence before validating the machine result. A model that
 // violates the requested schema may not silently authorize a claim.
 writeFileSync('evals/aquarium-qa/AQUA_'+topicId.toUpperCase()+'_UNTRUSTED_ATOMIC_RAW_20261111.json',
  JSON.stringify({topicId,unreviewedModelPayload:parsed,approved:false},null,2));

 assert.ok(Array.isArray(parsed.claims),topicId+'_missing_claims');
 const counts=new Map<string,number>();
 const checked=parsed.claims.map((c,i)=>{
  const action=actions.find(a=>a.actionId===c.actionId);
  assert.ok(action,topicId+'_bad_action_id_'+i);
  const anchor=c.anchor?.trim()??'';
  const anchorVerified=anchor.length>=2&&action.actionText.includes(anchor);
  if(!anchorVerified)console.log('ATOMIC_ANCHOR_REQUIRES_MANUAL_REPAIR',topicId,c.actionId,i);  assert.ok(typeof c.statement==='string'&&c.statement.trim().length>=5,
   topicId+'_missing_statement_'+i);
  const riskVerified=['fact','observation','physical_operation','medication','electrical','livestock','diagnosis']
   .includes(c.risk);
  if(!riskVerified)console.log('ATOMIC_RISK_REQUIRES_MANUAL_REPAIR',topicId,c.actionId,i,c.risk);  assert.ok(typeof c.applicability==='string'&&c.applicability.trim().length>0);
  counts.set(c.actionId,(counts.get(c.actionId)??0)+1);
  return{
   id:c.actionId+':candidate-'+String(counts.get(c.actionId)).padStart(2,'0'),
   actionId:c.actionId,topicId,anchor,statement:c.statement.trim(),
   applicability:c.applicability.trim(),risk:riskVerified?c.risk:'unclassified_manual_review',
   rawModelRisk:c.risk,anchorVerified,riskVerified,
   missingContext:c.missingContext,
   sourceCandidates:action.bindingRefs.map(ref=>({sourceId:ref.sourceId,url:ref.url})),
   currentGuideSha256:action.guideSha256,currentActionSha256:action.actionTextSha256,
   editorialStatus:anchorVerified&&riskVerified
    ?'AI_DRAFT_NEEDS_INDEPENDENT_REWRITE_AND_SCIENCE_REVIEW'
    :'AI_DRAFT_INVALID_ANCHOR_OR_RISK_MANUAL_REPAIR_REQUIRED',   sourcePassageVerified:false,
   scientificReviewer:null,licensedForProduct:false,operationApproved:false,
   finalDecision:'HOLD'
  };
 });
 for(const a of actions)assert.ok((counts.get(a.actionId)??0)>0,topicId+'_uncovered_'+a.actionId);
 records.push({topicId,actionCount:actions.length,claims:checked,
  coveredActionIds:[...counts.keys()].sort(),
  draftOnly:true,scientificApproval:false});
 writeFileSync(path,JSON.stringify({schema:1,
  status:'AI_EDITORIAL_DRAFT_NOT_SCIENTIFIC_EVIDENCE',
  topicsCompleted:records.length,records,
  approvedActionCount:0,approvedClaimCount:0},null,2));
 console.log('ATOMIC_TOPIC_VALIDATED',topicId,'actions',actions.length,'clauses',checked.length);
}
console.log('AQUA_CARE_THREE_TOPICS_ATOMIC_CANDIDATES_DONE',
 JSON.stringify({topics:records.length,claims:records.reduce((n,v:any)=>n+v.claims.length,0),actions:17}));
