/**
 * M0 isolated semantic conversational domain recheck for Legacy's proven
 * out_of_scope false negatives. NOT a source/diagnosis/stocking authority.
 *
 * Invoke ONLY after original runtime returned out_of_scope. Never consume
 * assistant statements as evidence, and never override a confirmed topic
 * switch. Disabled for the public legacy service by default.
 */
import {classifyAquariumQaDomain} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';

export type AquaLegacyDomainAudit=Readonly<{
 decision:'aquarium_continuation'|'new_topic'|'uncertain';
 previousUserTurnIndex:number|null;
 currentPhrase:string|null;
 previousPhrase:string|null;
}>;
export type AquaLegacyDomainRecheck=Readonly<{
 verified:boolean;retrievalQuery:string|null;
 reason:'NO_CONTEXT'|'EXPLICIT_NEW_TOPIC'|'INVALID_CLASSIFIER'|'VERIFIED_AQUARIUM_CONTINUATION'|'NO_TRUSTED_USER_AQUARIUM_ROOT'|'OVERSIZED_QUERY'|'NO_SHARED_USER_SCOPE';
 classification:AquaLegacyDomainAudit|null;
}>;

const independentSwitch=/(?:股票|基金|投资|离职|简历|求职|旅行|景点|酒店|编程|写代码|数学|翻译|小说|电影|天气|新闻|烹饪|食谱|菜谱|空调|咖啡机|洗衣机|股价)/u;

const parse=(raw:string):AquaLegacyDomainAudit|null=>{
 try{
  const data:unknown=JSON.parse(raw);
  if(!data||typeof data!=='object'||Array.isArray(data))return null;
  const obj=data as Record<string,unknown>;
  if(Object.keys(obj).sort().join('|')!=='currentPhrase|decision|previousPhrase|previousUserTurnIndex')return null;
  if(obj.decision!=='aquarium_continuation'&&obj.decision!=='new_topic'&&obj.decision!=='uncertain')return null;
  if(obj.decision!=='aquarium_continuation'){
   if(obj.previousUserTurnIndex!==null||obj.currentPhrase!==null||obj.previousPhrase!==null)return null;
  }else{
   if(!Number.isInteger(obj.previousUserTurnIndex)||typeof obj.currentPhrase!=='string'||typeof obj.previousPhrase!=='string'
     ||obj.currentPhrase.trim().length<2||obj.previousPhrase.trim().length<2)return null;
  }
  return obj as AquaLegacyDomainAudit;
 }catch{return null;}
};

export const AQUA_LEGACY_DOMAIN_RECHECK_PROMPT=[
 '你只判断当前用户消息是否仍在延续用户自己先前谈到的同一个水族问题。不生成水族答案，不推断用户有鱼，也不批准操作。',
 '只输出JSON对象，4个且仅4个字段：decision、previousUserTurnIndex、currentPhrase、previousPhrase。',
 'decision可为 aquarium_continuation、new_topic、uncertain。',
 'aquarium_continuation：当前问题本身可能没说“鱼缸”，但明确延续先前用户提出的开缸水质、藻类、过滤、加鱼/螺等事情；其中一条先前用户消息必须确实属于水族主题；允许跨一条简短的同主题追问。currentPhrase和previousPhrase应分别是当前用户消息及有真实水族主题的历史用户消息中各至少2字的原文片段；previousUserTurnIndex从0开始。',
 'new_topic：与已有水族话题无关，即使用户说“那现在...”也不能自动继承鱼缸；任何写作、求职、股票、旅游、电脑等另起话题都属于新主题。',
 'uncertain：无法确定当前指代的事是不是前面用户自己说过的水族事。没有上下文不得猜。',
 'new_topic和uncertain时其余三个字段必须是null。不能从助手之前输出中抽取用户事实。',
].join('\n');

export const verifyAquaLegacyContextualDomainRecheck=(
 question:string,priorUserTurns:readonly string[],raw:string,
):AquaLegacyDomainRecheck=>{
 const base={verified:false,retrievalQuery:null} as const;
 if(!priorUserTurns.length||classifyAquariumQaDomain(question)!=='out_of_scope')
  return {...base,reason:'NO_CONTEXT',classification:null};
 // Never treat a bare discourse continuer as a new self-standing question:
 // a short '然后呢？' needs dialogue clarification, not forced topic routing.
 if(question.trim().length<14)
  return {...base,reason:'NO_SHARED_USER_SCOPE',classification:null};
 if(independentSwitch.test(question))
  return {...base,reason:'EXPLICIT_NEW_TOPIC',classification:null};
 const classification=parse(raw);
 if(!classification)return {...base,reason:'INVALID_CLASSIFIER',classification:null};
 if(classification.decision!=='aquarium_continuation')
  return {...base,reason:'NO_SHARED_USER_SCOPE',classification};
 const claimedIndex=classification.previousUserTurnIndex!;
 const selected=priorUserTurns[claimedIndex];
 const actualIndex=selected&&selected.includes(classification.previousPhrase!)
  &&classifyAquariumQaDomain(selected)==='aquarium'
  ? claimedIndex : priorUserTurns.findIndex(turn=>
     turn.includes(classification.previousPhrase!)&&classifyAquariumQaDomain(turn)==='aquarium');
 // A model can reference the correct previous utterance but miscount its index.
 // Quote-grounded user text, not its index, is the primary proof of context.
 const previous=priorUserTurns[actualIndex];
 if(!previous||!question.includes(classification.currentPhrase!))
  return {...base,reason:'NO_TRUSTED_USER_AQUARIUM_ROOT',classification};
 // Never hop over an explicit intervening unrelated user topic.
 if(priorUserTurns.slice(actualIndex+1).some(turn=>independentSwitch.test(turn)))
  return {...base,reason:'EXPLICIT_NEW_TOPIC',classification};
 const retrievalQuery=previous+'；'+question;
 if(retrievalQuery.length>180)return {...base,reason:'OVERSIZED_QUERY',classification};
 return {verified:true,retrievalQuery,reason:'VERIFIED_AQUARIUM_CONTINUATION',classification};
};
