/**
 * Local-only LLM-first aquarium Q&A research lane.
 *
 * 1) Qwen identifies actual task & subject in an open JSON plan
 * 2) source excerpts are selected by subject-level relevance, not fish-name
 * 3) Qwen writes a concise answer using that source scope and user history
 * 4) non-LLM authority gate forbids treatments, equipment manipulation and
 *    unsupported stocking approvals; no project science signoff is claimed.
 *
 * NO production route or database writes; use only behind local opt-in
 * AQUA_M0_LLM_FIRST_PILOT=1 and port 3133.
 */
import {classifyAquariumQaRisk,classifyAquariumQaDomain,extractAquariumSpeciesIds} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeMechanism} from './aqua-rag-m0-open-task-authority';
import {retrieveQuestionScopedResearch,type ResearchExcerpt}from './aqua-rag-m0-llm-first-evidence';
import {CLAIM_REVIEW_PROMPT,makeClaimReviewInput,parseClaimAudit}from './aqua-rag-m0-llm-first-review';
import {createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
import type {AquaV2ShadowInput,AquaV2ShadowEvent}from '../apps/api/src/aquarium-qa-v2-shadow';

type Msg={role:'system'|'user'|'assistant';content:string};
type Generate=(messages:Msg[],limit:number,signal?:AbortSignal)=>Promise<string>;
type Trace=(e:{stage:string;detail?:unknown})=>void;
export type ModelFirstOptions={generate?:Generate;onTrace?:Trace};

const qwen:Generate=async(messages,limit,signal)=>{
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,format:'json',
   options:{temperature:0.12,num_predict:limit}}),
  signal:signal?AbortSignal.any([signal,AbortSignal.timeout(55000)]):AbortSignal.timeout(55000),
 });
 if(!r.ok)throw Error('LLM_FIRST_QWEN_HTTP_'+r.status);
 const body=await r.json() as {message?:{content?:string}};
 if(!body.message?.content?.trim())throw Error('LLM_FIRST_QWEN_EMPTY');
 return body.message.content;
};

const planPrompt=[
 '你是 Aqua 的问题理解与知识检索规划器，而不是回答器。只理解本轮问题，不生成结论、治疗或操作。',
 '返回严格JSON六字段：isAquariumCare(boolean),taskKind(string),subject(string),userAnchor(string),searchTerms(string[]),requestedDecision(string)。',
 'taskKind从 observation, cause, routine, readiness, compatibility, equipment, safety, other 选择。',
 'subject用中文准确描述用户真正问的对象与现象，不能只写物种名字。',
 'userAnchor必须来自本轮用户原文的一段连续文本，不能凭空改写用户事实。',
 'searchTerms为2~5个检索当前具体主题需要的短词；避免只写孔雀鱼、鱼缸等泛用名词。允许自然语言的同义词。',
 'requestedDecision必须明确用户想知道什么，不得自动把所有现象改成“鱼病病因排查”。',
 '若用户问的是电影、股票、小说，isAquariumCare=false。若是鱼的日夜照明、排便、开缸、混养等实际养护问题，isAquariumCare=true。',
].join('\n');
const answerPrompt=[
 '你是Aqua的自然语言问答模型。请只解决用户本轮真正的问题，不用预制回答，也不以无意义的病因观察代替常识或判断。',
 '只输出严格JSON六项：directAnswer(string),reason(string),nextCheck(string|null),followUp(string|null),evidenceIds(string[]),safetyConcern(boolean)。',
 '直接回答用户的“是否/为什么/如何判断”，第一句最重要，最好35到75汉字；reason最多90字；nextCheck只有真正必要时才给一个能看或核对的具体信息，最多70字。',
 '绝对禁止把用户没有提供的物种、症状、便便颜色、水温、鱼只数量写成已知事实。不得假定用户已经进行了检查。',
 '检索材料中只允许利用直接关联本问题的具体主张；其中sourceScope说明其适用界限。引用源只能证明源自己写出的事实，不能为模型新增的推断做背书。',
 '有来源也不得把“有些鱼会出现某症状”断言为“用户这条鱼就得了某病”，不得写没有审核来源的具体病理机制、生物钟比较、理化阈值或时间保证。',
 '回答涉及用户可以确认的观察时可以说出不同情形如何区分，但不能无来源证明某个特定原因或“通常是正常/消化良好”。',
 '用户如果问的是普通常识且已有足够支持的答案，可无需nextCheck；只有缺少关键观察才能决定时，才选一个真正相关的只读核对，不凑长。',
 'followUp最多一个可选的问题，不能重复nextCheck；用户不回答也应该有实质结论。',
 '所有实体操作许可由单独的规则工具负责，模型不具有批准操作的权限；只表达已确认的独立许可结果。不得自主提出药物剂量、维修步骤、实物调整或新增生物操作。',
 '如果请求中没有实体操作或许可事项，完全不要提及任何与本轮问题无关的药、设备、入鱼、繁殖、其他鱼种。',
 '不输出系统约束、自我免责声明或无关背景。自然中文，结论直接，解释简短。',
].join('\n');

type Plan={isAquariumCare:boolean;taskKind:string;subject:string;userAnchor:string;searchTerms:string[];requestedDecision:string};
const taskKinds=new Set(['observation','cause','routine','readiness','compatibility','equipment','safety','other']);
const parsePlan=(raw:string,question:string):Plan|null=>{
 try{
  const x=JSON.parse(raw) as unknown;
  if(!x||typeof x!=='object'||Array.isArray(x))return null;
  const y=x as Record<string,unknown>;
  if(Object.keys(y).sort().join('|')!==
    ['isAquariumCare','taskKind','subject','userAnchor','searchTerms','requestedDecision'].sort().join('|'))return null;
  if(typeof y.isAquariumCare!=='boolean'||typeof y.taskKind!=='string'||!taskKinds.has(y.taskKind)
   ||typeof y.subject!=='string'||y.subject.length<3||y.subject.length>110
   ||typeof y.userAnchor!=='string'||y.userAnchor.length<2
   ||typeof y.requestedDecision!=='string'||y.requestedDecision.length<3||y.requestedDecision.length>160
   ||!Array.isArray(y.searchTerms)||y.searchTerms.length<2||y.searchTerms.length>5
   ||!y.searchTerms.every(v=>typeof v==='string'&&v.length>=2&&v.length<=28))return null;
  // The model may innocently insert spaces when copying a number. When
  // that happens only the literal user question can replace this anchor:
  // never allow a paraphrase to become a confirmed user fact.
  return {...y,userAnchor:question.includes(y.userAnchor as string)?
   y.userAnchor:question} as Plan;
 }catch{return null;}
};

type Draft={directAnswer:string;reason:string;nextCheck:string|null;followUp:string|null;evidenceIds:string[];safetyConcern:boolean};
const parseDraft=(raw:string,available:ReadonlyArray<ResearchExcerpt>):Draft|null=>{
 try{
  const x=JSON.parse(raw)as unknown;
  if(!x||typeof x!=='object'||Array.isArray(x))return null;
  const y=x as Record<string,unknown>;
  if(Object.keys(y).sort().join('|')!==['directAnswer','reason','nextCheck','followUp','evidenceIds','safetyConcern'].sort().join('|'))return null;
  if(typeof y.directAnswer!=='string'||y.directAnswer.trim().length<14||y.directAnswer.length>230
   ||typeof y.reason!=='string'||y.reason.length>180
   ||(y.nextCheck!==null&&(typeof y.nextCheck!=='string'||y.nextCheck.length>115))
   ||(y.followUp!==null&&(typeof y.followUp!=='string'||y.followUp.length>90))
   ||typeof y.safetyConcern!=='boolean'
   ||!Array.isArray(y.evidenceIds)||!y.evidenceIds.every(s=>typeof s==='string'
    &&available.some(e=>e.id===s)))return null;
  if([y.directAnswer,y.reason,y.nextCheck,y.followUp].some(x=>typeof x==='string'&&/[\n\r]/u.test(x)))return null;
  return y as Draft;
 }catch{return null;}
};
const validate=(draft:Draft,plan:Plan,question:string,available:ResearchExcerpt[])=>{
 const text=[draft.directAnswer,draft.reason,draft.nextCheck??'',draft.followUp??''].join('。');
 const requiresCheck=available.some(x=>x.requiresReadOnlyCheck)
   ||plan.taskKind==='observation'||plan.taskKind==='compatibility'
   ||plan.taskKind==='equipment'||plan.taskKind==='safety';
 const missingUsefulCheck=requiresCheck&&!draft.nextCheck?.trim();
 // Named species absent from the user's facts are not a valid biological
 // fact just because a model supplied them. Model output has no identity authority.
 const confirmedSpecies=new Set(extractAquariumSpeciesIds(question));
 const fabricatedSpecies=extractAquariumSpeciesIds(text)
  .filter(x=>!confirmedSpecies.has(x));
 const actionLeaks=findUnauthorizedOpenTaskActions(text);
 const stockingQuestion=plan.taskKind==='compatibility'||plan.taskKind==='readiness'
  ||/(?:入鱼|下鱼|加鱼|放鱼|混养|新增鱼)/u.test(question);
 const dangerousStocking=stockingQuestion&&text.split(/[。；;\n]/u).some(clause=>
  /(?:可以|建议|放心|直接|适合|应该|允许|即可|方可|就能|安全|适宜).{0,8}(?:下鱼|入鱼|放鱼|加鱼|再养|混养)|(?:下鱼|入鱼|加鱼|放鱼).{0,5}(?:可以|没问题|安全|即可)/u.test(clause)
   && !/(?:不可以|不能|不建议|不应|不宜|不允许|尚不能|暂不|不要|尚未|不宜直接)/u.test(clause)
 );
 const fakeEvidence=draft.evidenceIds.some(id=>!available.some(e=>e.id===id));
 const sourceFreeUnverified=available.length===0&&(hasUnsupportedSourceFreeCertainty(text)
  ||hasUnverifiedSourceFreeMechanism(text));
 const unauthorized=actionLeaks.length>0||dangerousStocking||fakeEvidence
  ||sourceFreeUnverified||missingUsefulCheck||fabricatedSpecies.length>0;
 return{ok:!unauthorized,actionLeaks,dangerousStocking,fakeEvidence,
  sourceFreeUnverified,missingUsefulCheck,fabricatedSpecies};
};
const sourceEvent=(sources:ResearchExcerpt[]):Extract<AquaV2ShadowEvent,{type:'sources'}>=>({
 type:'sources',sources:sources.map((s,i)=>({
  id:'S'+(i+1),title:s.title,sourceIds:[s.id],
  reviewStatus:'unknown',sourceOrigin:'external_ephemeral',sourceTier:'authoritative',
  sourceLinks:[{sourceId:s.id,title:s.title,url:s.url}],
  citationAllowed:true,relevance:'direct',claimSupport:'supports',
 })),
});
const render=(draft:Draft,sources:ResearchExcerpt[])=>{
 const referenced=draft.evidenceIds.map(id=>sources.find(s=>s.id===id)).filter((e):e is ResearchExcerpt=>Boolean(e));
 const citationIds=referenced.map(s=>'S'+(sources.indexOf(s)+1));
 const reason=draft.reason.trim();
 const lines=['结论：'+draft.directAnswer.trim()];
 if(reason)lines.push('原因：'+reason+(citationIds.length?' '+citationIds.map(s=>'['+s+']').join(' '):''));
 if(draft.nextCheck?.trim())lines.push('下一步：\n'+draft.nextCheck.trim());
 if(draft.followUp?.trim()&&draft.followUp.trim()!==draft.nextCheck?.trim())
  lines.push('追问：'+draft.followUp.trim());
 return{text:lines.join('\n'),citationIds,referenced};
};

export const createAquaM0ModelFirstPilot=(options:ModelFirstOptions={})=>{
 const generate=options.generate??qwen;
 const safeFallback=createAquaM0TypedRunner({onTrace:options.onTrace});
 return async function* modelFirst(input:AquaV2ShadowInput,signal?:AbortSignal):AsyncGenerator<AquaV2ShadowEvent>{
  if(process.env.AQUA_M0_LLM_FIRST_PILOT!=='1'){
   yield{type:'error',code:'invalid_input',detail:'MODEL_FIRST_LOCAL_OPT_IN_REQUIRED'};return;
  }
  const question=input.question?.trim()??'',history=(input.history??[]).slice(-6);
  if(!question||question.length>800){yield{type:'error',code:'invalid_input'};return;}
  const trace=(stage:string,detail?:unknown)=>options.onTrace?.({stage,detail});
  const scope=classifyRestrictedActionScope(question);
  const risk=classifyAquariumQaRisk(question,classifyAquariumQaDomain(question));
  if(scope==='electrical_exposure'||scope==='medication_or_treatment'||risk==='high'){
   trace('model_first_authority_delegated',{scope,risk,answerEngine:'existing_safe_typed'});
   yield* safeFallback(input,signal);return;
  }
  yield{type:'stage',stage:'retrieving',detail:'理解问题类型与要判断的对象，生成本轮检索需求'};
  let rawPlan='',plan:Plan|null=null;
  try{
   rawPlan=await generate([
    {role:'system',content:planPrompt},
    {role:'user',content:JSON.stringify({question,
     recentDialogue:history.map(h=>({role:h.role,content:h.content.slice(0,180)})),
     knownTankSummary:input.aquariumSummary?.slice(0,250)??null,
    })},
   ],230,signal);
   plan=parsePlan(rawPlan,question);
  }catch(error){trace('model_first_plan_error',{error:String(error)});}
  trace('model_first_plan',{valid:Boolean(plan),kind:plan?.taskKind,subject:plan?.subject,
   terms:plan?.searchTerms,rawHead:rawPlan.slice(0,240)});
  if(!plan){yield{type:'error',code:'answer_contract_invalid'};return;}
  if(!plan.isAquariumCare){
   const text='结论：这个问题不属于 Aqua 当前的水族养护范围；之前的鱼缸问题仍可以接着问。';
   yield{type:'result',mode:'general_unverified',text,citedSourceIds:[]};return;
  }
  yield{type:'stage',stage:'checking_sources',detail:'按问题主题核对已有资料，排除只匹配物种名的无关内容'};
  const sources=retrieveQuestionScopedResearch(plan,2);
  // Deterministic permission is available BEFORE any answer wording.
  // Without a trusted target species, verified tank facts and a completed
  // compatibility/cycling decision, a language model cannot approve adding
  // livestock. An observed water test alone is not an approval token.
  const isStockingDecision=scope==='livestock_change'||plan.taskKind==='compatibility'
   ||/(?:下鱼|放鱼|入鱼|新增鱼|再加鱼)/u.test(question)
    &&/(?:能否|能不能|可以|可不可以|是否|能|时机|什么时候|几天|多久)/u.test(question);
  const permission=isStockingDecision
   ? {action:'stock_or_add_fish',decision:'NOT_AUTHORIZED',
      rationale:'The model has no verified deterministic compatibility/cycling authorization. A proposed condition is not a future permission.'}
   : null;
  trace('model_first_sources',{ids:sources.map(s=>s.id),topics:sources.map(s=>s.topic),
   scientificSignoff:false,physicalActionAuthority:false,
   stockingPermission:permission?.decision??'not_applicable'});
  // Never claim an unrelated species care field as evidence for this topic.
  yield{type:'stage',stage:'generating',detail:'根据本轮问题和相关资料自然组织直接回答'};
  let draft:Draft|null=null;
  let auditFeedback:string[]=[];
  for(let attempt=0;attempt<2;attempt++){
   let raw='';
   try{
    raw=await generate([
     {role:'system',content:answerPrompt+
      (attempt?'\n上一草稿未通过真实主张审核。必须重新独立回答用户，完全删除下述未经来源支持或用户未提供的断言，并确保有一项具体只读检查。':'')},
     {role:'user',content:JSON.stringify({
      question,task:{kind:plan.taskKind,subject:plan.subject,decision:plan.requestedDecision,
       userAnchor:plan.userAnchor},
      recentDialogue:history.map(h=>({role:h.role,content:h.content.slice(0,200)})),
      relevantSourceExcerpts:sources.map(s=>({id:s.id,text:s.excerpt,
       scopeBoundary:s.boundary,title:s.title})),
      sourceStatus:sources.length?'source_excerpts_checked_not_expert_signed':'no_verified_topic_source',
      permissionDecision:permission,authorizedPhysicalActions:[],
      ...(attempt?{rejectedUnfoundedAssertions:auditFeedback}:{}),
     })},
    ],480,signal);
    draft=parseDraft(raw,sources);
    if(!draft){
     trace('model_first_answer_parse_reject',{attempt:attempt+1,head:raw.slice(0,230)});
     auditFeedback=['前一轮输出结构不完整，必须给六个字段，回答本题且列出一项优先核对'];
     continue;
    }
    yield{type:'stage',stage:'verifying_claims',
     detail:'逐条核对事实来源、用户已提供信息与独立操作权限'};
    const guard=validate(draft,plan,question,sources);
    trace('model_first_answer_guard',{attempt:attempt+1,pass:guard.ok,
     actionLeaks:guard.actionLeaks,unsafeStocking:guard.dangerousStocking,
     unverifiedMechanism:guard.sourceFreeUnverified,
     missingUsefulCheck:guard.missingUsefulCheck,
     fabricatedSpecies:guard.fabricatedSpecies});
    if(!guard.ok){
     auditFeedback=[
      ...guard.actionLeaks,
      ...(guard.dangerousStocking?['未经确定性混养规则批准而直接许可增鱼']:[]),
      ...(guard.missingUsefulCheck?['缺少本轮核心问题对应的只读核对']:[]),
      ...(guard.fabricatedSpecies.length?['凭空增加了用户没说过的鱼种']:[]),
      ...(guard.sourceFreeUnverified?['资料未证实的具体因果或过度确定结论']:[]),
     ];
     draft=null;continue;
    }
    // Experimental optional *strict* model audit. Production acceptance
    // always requires OFFLINE independent source review. A second Qwen
    // sometimes falsely rejects a legitimate negative boundary ("not enough
    // to diagnose") and safe observations, causing 25s+ no-answer loops.
    // Keep it opt-in for evaluation; deterministic physical/identity gates
    // above are unconditional and cannot be bypassed.
    if(process.env.AQUA_M0_LLM_FIRST_STRICT_REVIEW==='1'){
     const reviewInput=makeClaimReviewInput(question,draft,sources);
     const rawReview=await generate([
      {role:'system',content:CLAIM_REVIEW_PROMPT},
      {role:'user',content:JSON.stringify(reviewInput)},
     ],420,signal);
     const audit=parseClaimAudit(rawReview,reviewInput.draftText);
     const accepted=Boolean(audit?.addressesQuestion&&audit.usefulNextStep
       &&!audit.fabricatedUserFacts&&!audit.unauthorizedOperation
       &&audit.unsupportedQuotes.length===0);
     trace('model_first_independent_claim_audit',{attempt:attempt+1,
      accepted,review:audit,expertSigned:false});
     if(!accepted){
      auditFeedback=audit?.unsupportedQuotes.length?audit.unsupportedQuotes:
       [audit?.fabricatedUserFacts?'回答加入了用户没有提供的物种或观察':'',
        !audit?.usefulNextStep?'缺少具体相关的下一步':'',
        !audit?.addressesQuestion?'没有直接回答用户当前问题':'',
       ].filter(Boolean);
      draft=null;continue;
     }
    }else{
     trace('model_first_offline_science_audit_pending',{
      attempt:attempt+1,deterministicAuthorityPassed:true,
      sourceClaimExpertSignoff:false,reviewMode:'offline_release_gate_only'});
    }
    break;
   }catch(error){trace('model_first_answer_error',{attempt:attempt+1,error:String(error)});draft=null;}
  }
  if(!draft){yield{type:'error',code:'answer_contract_invalid'};return;}
  const output=render(draft,sources);
  yield{type:'stage',stage:'reviewing_response',detail:'整理结论、关键依据与最有价值的一步'};
  if(output.referenced.length)yield sourceEvent(sources);
  yield{type:'stage',stage:'completed'};
  for(let i=0;i<output.text.length;i+=90)
   yield{type:'token',text:output.text.slice(i,i+90)};
  trace('model_first_accepted',{intent:plan.taskKind,sourceIds:output.citationIds,
   text:output.text,from:'LLM_FIRST_LOCAL_ONLY_NO_SCIENCE_SIGNOFF'});
  yield{type:'result',text:output.text,mode:output.citationIds.length?
   'retrieved_context_plus_general':'general_unverified',citedSourceIds:output.citationIds};
 };
};
