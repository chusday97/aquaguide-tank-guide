/**
 * Loopback-only, optional LLM-driven clarification intake for the original
 * React CareQaPanel. This endpoint never gives husbandry instructions,
 * asserts a diagnosis, or grants citation / deterministic action authority.
 *
 * It runs BEFORE RAG only for a genuinely vague, non-urgent current question.
 * A choice becomes user context only after the user explicitly taps it.
 */
import type {Express} from 'express';
import express from 'express';
import {assistantAskInputSchema} from '../src/modules/assistant/assistant.schema';
import {parseAquaClarification,shouldProbeAquaClarification,type AquaClarification}
 from '../src/modules/assistant/assistant.clarification';
import {classifyAquariumQaDomain,classifyAquariumQaRisk}
 from '../src/modules/knowledge/retrieval/retrieval.baseline';

type PlannerRequest={question:string;history:Array<{role:'user'|'assistant';content:string}>;aquariumSummary?:string};
export type AquaClarificationPlanner=(input:PlannerRequest)=>Promise<string>;

const systemPrompt=[
 '你是水族RAG检索导航规划器，不是鱼病诊断器。不能回答用户的问题，也不能决定治疗或动物增养许可。',
 '用户的输入已通过非紧急、内容过于模糊的前置筛查。优先输出needed:true，帮用户选最有用的知识检索方向；无须先补水温、pH等信息。',
 '只输出合法JSON对象：{"needed":true,"prompt":"一个简短的选择提问","topicCodes":["breathing","movement","appearance"]}。只有确实无须澄清时可返回{"needed":false}。',
 'topicCodes只能从这些唯一英文代码中选2至4个，且不得重复：breathing, movement, appearance, feeding, behavior, water, equipment, plants, compatibility, breeding。',
 '根据当前问题与用户确实提供的历史语境动态选择有关的方面，优先让不同代码引导不同类型的养护资料检索。',
 '不准生成自由文本选项，不准臆造用户已经出现的症状。topicCodes只是用户选择的“关注方向”，不是已确诊或已观察到的事实。',
 'prompt使用与用户当前问题相同的语言，不得包含诊断、病名结论或操作指示。只有model真的无法分出两个有意义的方向才返回needed:false。',
].join('\n');

export const planAquaClarificationWithLocalQwen:AquaClarificationPlanner=async(input)=>{
 const res=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
   options:{temperature:0.1,num_predict:280},
   messages:[
    {role:'system',content:systemPrompt},
    {role:'user',content:JSON.stringify({
     currentQuestion:input.question,
     previousUserStatements:input.history.filter(x=>x.role==='user').slice(-2).map(x=>x.content),
     aquariumSummary:input.aquariumSummary?.slice(0,300)??'',
    })},
   ]}),
  signal:AbortSignal.timeout(23000),
 });
 if(!res.ok)throw Error('AQUA_LOCAL_CLARIFIER_PROVIDER_'+res.status);
 const payload=await res.json() as {message?:{content?:string}};
 if(typeof payload.message?.content!=='string')throw Error('AQUA_LOCAL_CLARIFIER_EMPTY');
 return payload.message.content;
};

export const mountAquaV2ClarificationPreview=(app:Express,opts:{
 enabled:boolean;plan?:AquaClarificationPlanner;maxRequests?:number;
 onPlanForTesting?:(value:Readonly<{question:string;offered:boolean}>)=>void;
})=>{
 if(!opts.enabled)return false;
 let calls=0;
 app.post('/api/v1/aquarium-qa/clarify',express.json({limit:'16kb'}),async(req,res)=>{
  res.setHeader('cache-control','no-store');
  res.setHeader('x-aqua-preview','local-opt-in-v2-not-production');
  const origin=req.get('origin'),host=req.get('host');
  if(origin){
   let valid=false;
   try{const url=new URL(origin);valid=url.protocol==='http:'&&url.hostname==='127.0.0.1'&&url.host===host;}
   catch{/* rejected below */}
   if(!valid){res.status(403).json({error:'Local same-origin only'});return;}
  }
  const parsed=assistantAskInputSchema.safeParse(req.body);
  if(!parsed.success){res.status(400).json({error:'INVALID_CLARIFICATION_INPUT'});return;}
  const question=parsed.data.question;
  const domain=classifyAquariumQaDomain(question);
  // When an urgent question is recognized, never hold up urgent response
  // with optional intake UI. Preserve full RAG safety execution.
  const risk=classifyAquariumQaRisk(question,domain);
  // Legacy domain routing mistakes short '我的鱼怎么了' for out-of-scope.
  // A clear fish/aquarium subject may still be worth clarifying, without
  // turning unrelated ambiguous questions into aquarium topics.
  const subjectIsAquarium=domain==='aquarium'||/(?:鱼|鱼缸|水族|虾|螺|珊瑚|海缸)/u.test(question);
  if(!subjectIsAquarium||risk==='high'||!shouldProbeAquaClarification(question)){
   res.json({clarification:null,reason:'DIRECT_ANSWER'});return;
  }
  if(++calls>(opts.maxRequests??12)){
   res.json({clarification:null,reason:'CLARIFICATION_BUDGET_REACHED'});return;
  }
  const input:PlannerRequest={question,history:parsed.data.history,
   aquariumSummary:parsed.data.context?.aquariumSummary};
  let clarification:AquaClarification|null=null;
  try{clarification=parseAquaClarification(await (opts.plan??planAquaClarificationWithLocalQwen)(input));}
  catch{/* no modal on local model unavailable; ordinary RAG continues */}
  try{opts.onPlanForTesting?.({question,offered:Boolean(clarification)});}catch{/* no effect */}
  res.json({clarification,reason:clarification?'SELECT_ONE_OBSERVATION':'DIRECT_ANSWER'});
 });
 return true;
};
