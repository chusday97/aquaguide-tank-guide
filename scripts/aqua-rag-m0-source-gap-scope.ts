/**
 * Generic evidence-scope interpretation for questions of the form:
 * "Does observation A establish conclusion B?"
 *
 * This is NOT a canned question/answer map. The LLM extracts two exact spans
 * from the user's current words; only server-validated user spans can appear
 * in the final limited statement. No new scientific or clinical claims.
 */
export type SourceGapScope = {
 mode:'unproved_observation'|'not_an_evidence_question';
 observationQuote:string|null;
 conclusionQuote:string|null;
};
export const SOURCE_GAP_SCOPE_SYSTEM=[
 '你是 Aqua 的提问语义识别模块，**不是**养鱼建议或病因生成模型。',
 '分类任务：用户先说自己观察到了A，然后问“这是不是意味着/代表/说明/证明/可以认为/能确定B？”——这全部是 unproved_observation，不要求用户字面说出“证明”二字。',
 '重要：像“他今天很开心，是否意味着明天也一定开心？”“窗户上有水珠，是不是就能认为屋内湿度一定合格？”都属于 unproved_observation。',
 'A是用户说自己亲眼看到或做过的现象；B是用户想根据A推断出来、但没有直接测量或核实的另一结论。',
 '如果能在当前问题中分别定位A、B，务必输出JSON对象 {"mode":"unproved_observation","observationQuote":"用户原文中连续的A片段","conclusionQuote":"用户原文中连续的B片段"}。',
 '两个 Quote 都必须是用户当前问题中连续逐字片段，不可补词、改写、拆拼，也不能来自历史助手或知识库。',
 '只有在纯粹询问原因、如何处理、不是从A推断B、A或B无法拆分、或者B已由用户直接实测时，才输出 {"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}。',
 '重要："它这样能说明什么？"是开放问题，没有提出可验证的具体结论B，必须输出not_an_evidence_question；不得把"这能说明什么"当成待证B。',
 '不要输出完整回答、行动建议、操作、诊断或额外字段。',
].join('\n');
const record=(raw:string):Record<string,unknown>|null=>{
 let o:unknown;try{o=JSON.parse(raw);}catch{return null;}
 return o&&typeof o==='object'&&!Array.isArray(o)?o as Record<string,unknown>:null;
};
const strip=(s:string)=>s.replace(/[？！?。！\s"'“”‘’]/gu,'').trim();
export const parseSourceGapScope=(raw:string,question:string):SourceGapScope|null=>{
 const o=record(raw);
 if(!o||Object.keys(o).sort().join(',')!=='conclusionQuote,mode,observationQuote')return null;
 if(o.mode==='not_an_evidence_question'){
  return o.observationQuote===null&&o.conclusionQuote===null
   ?{mode:o.mode,observationQuote:null,conclusionQuote:null}:null;
 }
 if(o.mode!=='unproved_observation')return null;
 if(typeof o.observationQuote!=='string'||typeof o.conclusionQuote!=='string')return null;
 const observation=o.observationQuote.trim(),conclusion=o.conclusionQuote.trim();
 if(observation.length<3||conclusion.length<3||observation.length>160||conclusion.length>160
   ||!question.includes(observation)||!question.includes(conclusion)
   ||strip(observation)===strip(conclusion)||strip(observation).includes(strip(conclusion))
   ||strip(conclusion).includes(strip(observation))
  // B must be an actual user-proposed proposition (e.g. "水质一定合格"),
  // not a variable interrogative like "这能说明什么". Otherwise the
  // original parser produces a useless circular response.
  ||/(?:什么|哪些|哪种|哪个|怎么|怎样|如何|为什么|何种)/u.test(conclusion))return null;
 return{mode:'unproved_observation',observationQuote:observation,conclusionQuote:conclusion};
};
const displaySpan=(input:string)=>input.trim().replace(/[？?。！]+$/u,'').trim();
export const renderSourceGapScope=(scope:SourceGapScope):string|null=>{
 if(scope.mode!=='unproved_observation'||!scope.observationQuote||!scope.conclusionQuote)return null;
 const a=displaySpan(scope.observationQuote);
 const b=displaySpan(scope.conclusionQuote);
 if(!a||!b)return null;
 return '仅凭你描述的「'+a+'」，还不能确认「'+b+'」。';
};
