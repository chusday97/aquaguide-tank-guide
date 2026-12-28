/**
 * Small, source-scoped retrieval catalogue for local M0 research.
 * Each entry is a verifiable KNOWLEDGE FACT, not a question->answer template.
 * Human readable facts are bounded translations/paraphrases of the linked
 * source excerpts; they have not been independently veterinarian signed.
 * Never infer a fish's actual age, pairing status or a causal diagnosis.
 */
import type {TypedSource} from './aqua-rag-m0-typed-authority';
import type {EvidenceQuestionNeed} from './aqua-rag-m0-evidence-field-scope';

export type M0ReadingFact={
 id:string;
 sourceId:string;
 quote:string;
 statement:string;
 kind:'knowledge'|'observation';
};
export type M0Reading={
 source:TypedSource;
 field:'reproduction';
 scope:'general_fish'|'commercial_variety';
 subjectAliases:readonly string[];
 facts:readonly M0ReadingFact[];
};

const miniQuoteAge='在饵料充足，水温适宜的情况下经过5～6个月的饲养迷你鹦鹉鱼可达到性成熟。';
const miniQuotePair='迷你鹦鹉鱼通过自然配对';
const merckQuote='Proper substrate, cover, temperature, pH, live foods, lighting, and number of fish are all likely considerations.';

export const M0_BREEDING_READINGS:readonly M0Reading[]=[
 {
  field:'reproduction',scope:'commercial_variety',
  subjectAliases:['迷你鹦鹉鱼','宝蓝迷你鹦鹉','白金迷你鹦鹉','迷你鹦鹉'],
  source:{
   id:'m0_hebei_fisheries_mini_parrot_2019',kind:'external',checked:true,
   title:'闫少静等｜迷你鹦鹉鱼的饲养与繁育｜河北渔业 2019(5)',
   url:'https://m.yc6318.cn/aqwz/aritcle19581.html',
   excerpt:miniQuoteAge+'\n'+miniQuotePair,
  },
  facts:[
   {id:'mini_maturity_prerequisite',
    sourceId:'m0_hebei_fisheries_mini_parrot_2019',kind:'knowledge',
    quote:miniQuoteAge,
    statement:'该品系的繁育资料指出，在饵料和水温适宜的条件下，经过一段生长期才会达到性成熟；不能把到家或入缸的时长当作已经性成熟的证据。'},
   {id:'mini_natural_pairing',
    sourceId:'m0_hebei_fisheries_mini_parrot_2019',kind:'knowledge',
    quote:miniQuotePair,
    statement:'资料记录迷你鹦鹉鱼通过自然配对，不能把“两条鱼同缸”直接当作“已经配对”。'},
   {id:'mini_observe_pairing',
    sourceId:'m0_hebei_fisheries_mini_parrot_2019',kind:'observation',
    quote:miniQuotePair,
    statement:'先回忆两条鱼是否已表现出稳定的配对互动，而不是只看是否同缸。'},
  ],
 },
 {
  field:'reproduction',scope:'general_fish',subjectAliases:[],
  source:{
   id:'m0_merck_fish_breeding_general_2026',kind:'external',checked:true,
   title:'Merck Veterinary Manual｜Breeding and Reproduction of Fish（2026更新）',
   url:'https://www.merckvetmanual.com/all-other-pets/fish/breeding-and-reproduction-of-fish',
   excerpt:merckQuote,
  },
  facts:[
   {id:'general_breeding_environment',
    sourceId:'m0_merck_fish_breeding_general_2026',kind:'knowledge',
    quote:merckQuote,
    statement:'兽医手册列出了繁殖环境、躲避物、水温、pH、饵料等需按鱼种核对的条件；这些是排查维度，不代表当前鱼缸已存在异常。'},
   {id:'general_observe_conditions',
    sourceId:'m0_merck_fish_breeding_general_2026',kind:'observation',
    quote:merckQuote,
    statement:'先根据对应鱼种的可靠资料核对现有饲养条件，不能仅凭繁殖暂未发生就自行调高水温。'},
  ],
 },
] as const;

export const retrieveM0BreedingReadings=(need:EvidenceQuestionNeed|null,question:string):M0Reading[]=>{
 if(!need||need.field!=='reproduction'||need.purpose!=='cause')return [];
 const matchedSpecific=M0_BREEDING_READINGS.filter(r=>r.scope==='commercial_variety'
  &&r.subjectAliases.some(alias=>question.includes(alias)));
 const general=M0_BREEDING_READINGS.filter(r=>r.scope==='general_fish');
 return [...matchedSpecific,...general];
};

export const BREEDING_READING_SELECT_PROMPT=[
 '你是Aqua来源事实检索器，不写用户回答，不诊断个体病因，不推荐干预动作。',
 '请从给定factId和observationId中选择与本轮用户问题最相关的已验证文献事实，服务器会按来源原文和引用编号渲染。',
 '严格输出JSON对象，恰好包括 observationQuote、factIds、observationId、followUp 四项。',
 'observationQuote必须从本轮用户说的话连续逐字复制，不改“我/你”，不拼接，长度3到160字。只摘取用户描述的事实或未发生的结果，不要包括后面的疑问句、问号或“为什么/怎么判断”等问法。',
 'factIds是来源knowledge事实ID组成的数组，最多2项；只能在给定factIds中选，优先与实际问题直接相关，不得新建。',
 'observationId是给定observationIds中一个ID或null，选最直接帮助用户排查的一个，只允许只读观察，不执行鱼缸操作。',
 'followUp是用户方便回答的一个具体短问题或null，不能包含两个问号，不许要求用户先测完一整套参数，也不许贴“发情/生病/中毒”等未经审核的病因标签。',
 '不要把一般繁殖条件解释成该鱼未产卵的已确认原因；不要建议加药、调温、换水、移动鱼只或混养。',
].join('\n');

export type BreedingReadingSelection={
 observationQuote:string;factIds:string[];observationId:string|null;followUp:string|null;
};

export const parseBreedingReadingSelection=(
 raw:string,question:string,facts:readonly M0ReadingFact[],
):BreedingReadingSelection|null=>{
 let parsed:unknown;try{parsed=JSON.parse(raw);}catch{return null;}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
 const v=parsed as Record<string,unknown>;
 if(Object.keys(v).sort().join(',')!=='factIds,followUp,observationId,observationQuote')return null;
 if(typeof v.observationQuote!=='string'||v.observationQuote.length<3
  ||v.observationQuote.length>160||!question.includes(v.observationQuote)
  ||/[？?]/u.test(v.observationQuote))return null;
 if(!Array.isArray(v.factIds)||v.factIds.length<1||v.factIds.length>2
  ||new Set(v.factIds).size!==v.factIds.length)return null;
 const map=new Map(facts.map(f=>[f.id,f]));
 if(!v.factIds.every(id=>typeof id==='string'&&map.get(id)?.kind==='knowledge'))return null;
 if(v.observationId!==null
  &&(typeof v.observationId!=='string'||map.get(v.observationId)?.kind!=='observation'))return null;
 if(v.followUp!==null){
  if(typeof v.followUp!=='string'||v.followUp.length<7||v.followUp.length>75
   ||!v.followUp.endsWith('？')||v.followUp.slice(0,-1).includes('？')
   ||v.followUp.includes('\n')||v.followUp.includes('；')||v.followUp.includes('。'))return null;
 }
 return{observationQuote:v.observationQuote,factIds:v.factIds as string[],
  observationId:v.observationId as string|null,
  followUp:v.followUp as string|null};
};

export const renderBreedingReadingAnswer=(
 selection:BreedingReadingSelection,readings:readonly M0Reading[],
 sourceOrder:readonly TypedSource[]=readings.map(r=>r.source),
):{text:string;citedSourceIds:string[]}|null=>{
 const sources=sourceOrder;
 const facts=readings.flatMap(r=>r.facts);
 const byId=new Map(facts.map(f=>[f.id,f]));
 const citationFor=(f:M0ReadingFact)=>{
  const index=sources.findIndex(s=>s.id===f.sourceId&&s.excerpt.includes(f.quote));
  if(index===-1)return null;
  return 'S'+(index+1);
 };
 const cited=new Set<string>();
 const rows:string[]=[];
 for(const id of selection.factIds){
  const fact=byId.get(id);
  if(!fact||fact.kind!=='knowledge')return null;
  const cite=citationFor(fact);
  if(!cite)return null;
  cited.add(cite);
  rows.push((rows.length+1)+'. '+fact.statement+' ['+cite+']');
 }
 const output=[
  '结论：仅凭「'+selection.observationQuote+'」还不能确定繁殖未如预期的具体原因；可以先核对以下有繁育资料支持的条件。',
  '原因：\n'+rows.join('\n'),
 ];
 if(selection.observationId){
  const f=byId.get(selection.observationId);
  if(!f||f.kind!=='observation')return null;
  const cite=citationFor(f);
  if(!cite)return null;
  cited.add(cite);
  output.push('下一步：\n1. '+f.statement+' ['+cite+']');
 }
 // When the user has already been given a concrete observation priority,
 // asking about that same behavior again clutters the first screen.
 // Keep a short optional follow-up only if there is no observation step.
 if(selection.followUp&&!selection.observationId)
  output.push('追问：'+selection.followUp);
 output.push('来源：这些资料仅支持排查方向，不代表你的鱼已被诊断，也未获独立水产专业签核。');
 return{text:output.join('\n'),citedSourceIds:[...cited]};
};
