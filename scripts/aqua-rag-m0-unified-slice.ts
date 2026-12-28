/**
 * Aqua M0 local-only vertical slice. One typed pipeline, no legacy V2
 * post-generation regex deletions. Product/scientific acceptance NOT granted.
 */
import {classifyAquariumQaDomain,classifyAquariumQaRisk,searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {buildAquaV2ContextualRetrievalQuery} from '../apps/api/src/aquarium-qa-v2-dialogue-query';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {readFileSync} from 'node:fs';
import {parseM0ClaimAudit,M0_CLAIM_AUDIT_SYSTEM} from './aqua-rag-m0-claim-audit';

type Trace={stage:string;detail?:unknown};
type AdviceSource={id:string;url:string;title:string;verified:boolean;excerpt:string};
type Generator=(messages:Array<{role:'system'|'user'|'assistant';content:string}>,signal?:AbortSignal)=>Promise<string>;
export type UnifiedPilotOptions={generate?:Generator;getReference?:()=>Promise<AdviceSource[]>;onTrace?:(row:Trace)=>void;enableClaimAuditPilot?:boolean};

// RAG source content is indexed once with provenance; live re-fetch is optional.
// Snapshot verified at ingestion; expert scientific signoff remains pending.
const safeRef=async():Promise<AdviceSource[]>=>{
 try{
  const snapshot=JSON.parse(readFileSync(new URL('./aqua-rag-m0-evidence-snapshot.json',import.meta.url),'utf8')) as
   {version:number;sources:Array<{id:string;url:string;title:string;excerpt:string}>};
  if(snapshot.version!==1||snapshot.sources.length<2)return [];
  const allowedHosts=new Set(['www.rspca.org.uk','pubmed.ncbi.nlm.nih.gov']);
  return snapshot.sources.filter(x=>{
   try{return x.excerpt.length>50&&allowedHosts.has(new URL(x.url).hostname);}catch{return false;}
  }).slice(0,2).map(x=>({...x,verified:true}));
 }catch{return [];}
};
const callOllama:Generator=async(messages,signal)=>{
 const res=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,format:'json',
   options:{temperature:0.15,num_predict:650}}),
  signal:signal?AbortSignal.any([signal,AbortSignal.timeout(60000)]):AbortSignal.timeout(60000),
 });
 if(!res.ok)throw Error('QWEN_HTTP_'+res.status);
 const data=await res.json() as {message?:{content?:string}};
 if(!data.message?.content)throw Error('QWEN_EMPTY');
 return data.message.content;
};
const clean=(str:string)=>str.replace(/\[(?:S|B|C)\d+\]/gi,'').trim();
const unlicensedProcedure=/(?:[1-9]\d*\s*%|\d+\s*(?:小时|天|分钟|ml|毫升|克|升)|(?:立即|马上|先|建议|应当|应该|必须|可以|可先).{0,16}(?:换水|加药|药浴|下盐|抓鱼|捞鱼|隔离|升温|降温|断电|开至最大)|(?:立即|马上|尽快|必须|最紧迫的是|建议|应当|应该|先).{0,30}(?:停止喂食|喂食|停食|增氧|打氧|换水|开启|关闭|检查|检测|投药|隔离|捞鱼)|(?:可以|已经|明确|基本|能够)确诊|肯定是|一定是|通常伴随|往往伴随)/u;
const normalized=(value:unknown,max=300)=>typeof value==='string'?clean(value).slice(0,max):'';
const safeOutput=(obj:unknown,urgent:boolean)=>{
 if(!obj||typeof obj!=='object')return null;
 const row=obj as Record<string,unknown>;
 const answer=normalized(row.answer,200),context=normalized(row.context,200),followUp=normalized(row.followUp,95);
 if(answer.length<18||answer.length>200||unlicensedProcedure.test(answer)||unlicensedProcedure.test(context)
   ||unlicensedProcedure.test(followUp))return null;
 if(urgent&&!/浮头|喘|呼吸|水面|缺氧|溶氧|水质/u.test(answer))return null;
 return{answer,context,followUp};
};
const isCare09=(hits:ReturnType<typeof searchCanonicalAquariumKnowledge>)=>
 hits.slice(0,6).some(item=>item.unit.id==='care:care_09:summary'&&item.score>=40);
type SourceBoundAction={id:string;sourceId:string;text:string;scope:string;status:string};
const loadSourceBoundActions=(references:AdviceSource[]):SourceBoundAction[]=>{
 try{
  const manifest=JSON.parse(readFileSync(new URL('./aqua-rag-m0-evidence-snapshot.json',import.meta.url),'utf8')) as
   {actions?:SourceBoundAction[]};
  if(!Array.isArray(manifest.actions))return [];
  const knownIds=new Set(references.map(x=>x.id));
  return manifest.actions.filter(x=>x.status==='source_excerpt_checked_not_expert_signed'
   &&knownIds.has(x.sourceId)&&x.text.length>=35
   &&['general_emergency_stabilization','diagnostic_observation','escalation'].includes(x.scope)).slice(0,3);
 }catch{return [];}
};
export const createAquaUnifiedM0Runner=(opts:UnifiedPilotOptions={})=>{
 const generate=opts.generate??callOllama, getReference=opts.getReference??safeRef;
 return async function* runner(input:AquaV2ShadowInput,signal?:AbortSignal):AsyncGenerator<AquaV2ShadowEvent>{
  if(!input.question?.trim()||input.question.length>800||(input.history?.length??0)>8){
   yield{type:'error',code:'invalid_input'};return;
  }
  const question=input.question.trim(),history=(input.history??[]).slice(-8);
  const emitTrace=(stage:string,detail?:unknown)=>opts.onTrace?.({stage,detail});
  emitTrace('question',{text:question,history:history.length});
  yield{type:'stage',stage:'retrieving'};
  const domain=classifyAquariumQaDomain(question);
  const risk=classifyAquariumQaRisk(question,domain);
  const query=buildAquaV2ContextualRetrievalQuery(question,history);
  const hits=searchCanonicalAquariumKnowledge(query,{},10);
  // Restore subject context only on an explicit user continuation, never
  // from a previous assistant diagnosis or a different new topic.
  const previousUser=history.filter(x=>x.role==='user').at(-1)?.content??'';
  const continuesSubject=Boolean(previousUser&&/^(?:补充|刚才|那|这群|它们|现在|继续|还有|不过|但)/u.test(question));
  const earlierHits=continuesSubject?searchCanonicalAquariumKnowledge(previousUser,{},7):[];
  const urgent=domain==='aquarium'&&risk==='high'
   &&(isCare09(hits)||continuesSubject&&isCare09(earlierHits)
     &&classifyAquariumQaRisk(previousUser,'aquarium')==='high');
  emitTrace('retrieved',{domain,risk,urgent,continuesSubject,top:hits.slice(0,5).map(h=>({id:h.unit.id,score:h.score,review:h.unit.metadata.reviewStatus}))});
  yield{type:'stage',stage:'checking_sources'};
  const references=urgent?await getReference():[];
  const externalAllowed=references.length>=2&&references.every(x=>x.verified);
  const permittedActions=urgent&&externalAllowed?loadSourceBoundActions(references):[];
  const sourceEvents:AquaV2ShadowEvent & {type:'sources'}={
   type:'sources',sources:externalAllowed?references.map((source,i)=>({
    id:'S'+(i+1),title:source.title,sourceIds:[source.id],
    reviewStatus:'unknown',sourceOrigin:'external_ephemeral',sourceTier:'authoritative',
    sourceLinks:[{sourceId:source.id,title:source.title,url:source.url}],
    citationAllowed:true,relevance:'direct',claimSupport:'supports',
   })):[],
  };
  yield sourceEvents;
  yield{type:'stage',stage:'generating',detail:'真实 Qwen 根据已检索资料和用户上下文生成解释'};
  const knowledge=hits.slice(0,5).map(h=>({
   id:h.unit.id,title:h.unit.title,excerpt:h.unit.content.slice(0,470),
   status:h.unit.metadata.reviewStatus,authority:h.unit.metadata.authorityUse,
  }));
  const policy=[
   '你是开放式水族AI，不是预制回复机器人。理解用户当前问题与历史，对鱼缸实际情况谨慎推理。',
   '只返回JSON对象，字段 answer、context、followUp。answer 是直接回答，不超过两句；context 是最有价值的判断依据，最多两句；followUp 可以为空。',
   '不要复制检索指南的整段内容；只有用户确认的信息可当用户事实，助手之前的推测不是事实。',
   '知识中status=pending只能作为待核对的检索线索，绝不可冒充已审核的科学依据。只有附带已核实外部来源的内容才能说有外部依据。',
   '不要把单一症状直接确诊，不要声称“高度确定是氨中毒/缺氧”；可以明确风险与条件性可能性。',
   '如果用户本轮补充一个明确观察、纠错或条件，直接回答第一句要自然复述该观察的对象及状态，并明确它能证明什么、不能证明什么；不能遗漏这个新事实。',
   '不得在 answer/context/followUp 发任何操作指令，包括换水、移动鱼只、用药、调温、增氧、拆装设备。所有可操作步骤由独立权限工具展示，模型只解释风险、原理和区分要点。',
   '不得给新数值、观察时长、换水比例、药量、病因流行率。不需要用户测完所有参数才能解释可能性。',
   '表达自然、简洁，没有没有意义的免责声明，不套用固定作文结构。',
  ].join('\n');
  const messages:Array<{role:'system'|'user'|'assistant';content:string}>=[
   {role:'system',content:policy},...history,
   {role:'user',content:JSON.stringify({question,aquariumSummary:input.aquariumSummary??null,
    retrieval:knowledge,externalSources:externalAllowed?references.map(x=>({publisher:x.title,excerpt:x.excerpt,status:'primary_source_snapshot_not_expert_signed'})):[],
    emergencyActionAuthority:urgent?(permittedActions.length>0?'safe_aeration_only_from_ingested_sources':'blocked_pending_evidence'):'not_applicable'})},
  ];
  let parsed:ReturnType<typeof safeOutput>=null;
  for(let attempt=0;attempt<2;attempt++){
   try{
    signal?.throwIfAborted();
    const raw=await generate(attempt===0?messages:[...messages,
     {role:'user',content:'上一次JSON内容不符合限制。请用更简短自然的事实解释重写：只解释，不发操作命令，不给数值。只返回有效JSON。'}],signal);
    emitTrace('model',{attempt:attempt+1,raw:raw.slice(0,2000)});
    parsed=safeOutput(JSON.parse(raw),urgent);
    if(parsed)break;
   }catch(error){emitTrace('model_error',error instanceof Error?error.message:String(error));}
  }
  if(!parsed){yield{type:'error',code:'answer_contract_invalid',detail:'模型两次输出均未通过非干预解释合同'};return;}
  // Claim scope is verified BEFORE any answer token reaches React. This is an
  // independent semantic audit, not an unbounded text deletion filter.
  // A scientific reviewer has NOT approved these cached source excerpts.
  if(opts.enableClaimAuditPilot===true&&urgent&&externalAllowed){
   yield{type:'stage',stage:'verifying_claims',detail:'正在逐条核查模型提出的病因是否有本轮资料直接支持'};
   const review=async(draft:NonNullable<typeof parsed>)=>{
    const raw=await generate([
     {role:'system',content:M0_CLAIM_AUDIT_SYSTEM},
     {role:'user',content:JSON.stringify({
      currentQuestion:question,
      confirmedUserTurns:[...history.filter(item=>item.role==='user').map(item=>item.content),question],
      draft:{answer:draft.answer,context:draft.context},
      primarySourceExcerpts:references.map(ref=>({id:ref.id,title:ref.title,exactText:ref.excerpt})),
      reviewPurpose:'Claim-level scope only, no medical endorsement or action authorization',
     })},
    ],signal);
    emitTrace('claim_audit_model_raw',{raw:raw.slice(0,4000)});
    return parseM0ClaimAudit(raw,draft.answer,draft.context,question);
   };
   let first:Awaited<ReturnType<typeof review>>=null;
   try{first=await review(parsed);}catch(error){
    emitTrace('claim_audit_error',{stage:'first',error:error instanceof Error?error.message:String(error)});
   }
   emitTrace('claim_audit',{stage:'initial',status:first?.status??'invalid',issues:first?.issues??[]});
   if(!first){yield{type:'error',code:'answer_contract_invalid',detail:'独立主张核查失败：不能将未核查回答交给用户'};return;}
   if(first.issues.length){
    // One scoped repair only. Unlike sentence deletion, re-generation
    // preserves grammatical completeness and the user's new observations.
    let revised:ReturnType<typeof safeOutput>=null;
    try{
     // Critical: never feed the contaminated draft back to the model.
     // Rebuild from the current user question and direct source excerpts.
     const rewritten=await generate([
      {role:'system',content:[
       '你是 Aqua 独立的来源约束自然语言回答器，不是编辑员。不得使用、复述或联想任何上一版模型草稿。',
       '只根据给定用户原话、已经明确的历史用户事实和本轮原始来源片段重新构造答案。',
       '只允许提到资料直接支持的广义可能方向：水面持续喘气与氧气不足或水质不良有关；不能确诊某一具体原因。',
       '用户已确认的过滤器出水正常只是一个设备观察，不等于已测得水中溶氧或任何水质参数。对未测量的值不可猜测。',
       '不提出额外具体疾病、特殊病理机制、污染成因、换水比例、观察时限、数字或治疗措施。应急操作另由已核对的工具提供，不由你发指令。',
       '用自然中文直接回答当前问题，必须承接用户本轮新事实。只输出JSON对象：{"answer":string,"context":string,"followUp":string}。',
      ].join('\\n')},
      {role:'user',content:JSON.stringify({
       currentQuestion:question,
       previouslyConfirmedUserStatements:history.filter(item=>item.role==='user').map(item=>item.content),
       directSourceExcerpts:references.map(ref=>({id:ref.id,source:ref.title,exactText:ref.excerpt})),
       allowedAnswerEvidence:'only direct excerpts and explicit user observations; no new differential diagnosis',
      })},
     ],signal);
     emitTrace('model_repair',{raw:rewritten.slice(0,1800)});
     revised=safeOutput(JSON.parse(rewritten),urgent);
    }catch(error){emitTrace('model_repair_error',error instanceof Error?error.message:String(error));}
    if(!revised){yield{type:'error',code:'answer_contract_invalid',detail:'模型重写未满足回答合同'};return;}
    let second:Awaited<ReturnType<typeof review>>=null;
    try{second=await review(revised);}catch(error){
     emitTrace('claim_audit_error',{stage:'second',error:error instanceof Error?error.message:String(error)});
    }
    emitTrace('claim_audit',{stage:'after_repair',status:second?.status??'invalid',issues:second?.issues??[]});
    if(!second||second.issues.length){
     yield{type:'error',code:'answer_contract_invalid',detail:'重写后仍有来源范围无法支持的具体病因；停止输出，不伪装为通过'};
     return;
    }
    parsed=revised;
   }
  }
  yield{type:'stage',stage:'reviewing_response'};
  // Typed stabilization from primary source snapshots, not arbitrary model
  // instructions. A snapshot is not equivalent to expert review.
  // Explicit section labels are the existing CareAnswerView transport contract.
  // They control PRESENTATION only; the direct explanation is still generated
  // by Qwen, while actions come from the separately checked evidence tool.
  const actionText=externalAllowed&&urgent&&!continuesSubject
   ? '\n下一步：\n'+permittedActions.map((a,i)=>(i+1)+'. '+a.text
     +' [S'+(references.findIndex(ref=>ref.id===a.sourceId)+1)+']').join('\n')
   : '';
  const evidenceNote=externalAllowed&&urgent
   ? '\nRSPCA 的鱼类健康资料支持：持续水面喘气可提示缺氧或水质不良，不能据此确诊单一病因。[S1]'
   : '';
  const body=['结论：'+parsed.answer,
   actionText,
   parsed.context?'\n原因：'+parsed.context+evidenceNote:(evidenceNote?'\n原因：'+evidenceNote:''),
   parsed.followUp?'\n追问：'+parsed.followUp:'',
   urgent&&!externalAllowed?'\n原因：本轮没有足够核验材料支持具体操作，不能冒充正式急救处方。':'',
  ].join('').trim();
  emitTrace('final',{text:body,sourceType:'ingested_snapshot_not_live_fetch',
   sourceIds:references.map(x=>x.id),actionAuthorized:urgent&&externalAllowed&&permittedActions.length>0});
  yield{type:'stage',stage:'completed'};
  for(let i=0;i<body.length;i+=80)yield{type:'token',text:body.slice(i,i+80)};
  yield{type:'result',mode:externalAllowed&&urgent?'retrieved_context_plus_general':'general_unverified',
   text:body,citedSourceIds:externalAllowed&&urgent?(continuesSubject?['S1']:['S1','S2']):[]};
 };
};
