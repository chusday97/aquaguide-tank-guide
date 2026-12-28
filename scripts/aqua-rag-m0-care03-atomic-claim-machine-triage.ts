/**
 * Non-authoritative AI triage of 22 Care03 atomic claims against LIVE exact
 * original-page short snippets. This is NOT independent professional signoff.
 * All claims remain HOLD, regardless of LLM opinion.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const source='evals/aquarium-qa/AQUA_CARE03_ATOMIC_ORIGINAL_EXCERPT_PROOFS_20261111.json';
const out='evals/aquarium-qa/AQUA_CARE03_ATOMIC_MACHINE_CLAIM_TRIAGE_20261111.json';
const packet=JSON.parse(readFileSync(source,'utf8')) as{
 rows:Array<{claimId:string;actionId:string;claimZh:string;shortQuote:string|null;
  scopeWarning:string|null;quotePresentInCurrentOriginal:boolean;
  reviewDecision:'HOLD';sourceLocator:string;nominatedUrl:string|null;
  pageSha256:string|null}>;
 stats:{clauses:number};
};
assert.equal(packet.stats.clauses,22);
type Result={id:string;verdict:'direct'|'partial'|'insufficient'|'contradicted';reason:string};
const all:Result[]=[];
const prompt=[
 '你是核对水族养护来源的事实审核员。以下是中文原子主张和经过当前官网网页全文逐字匹配的短英文引文。',
 '请独立比较每条主张的全部条件和范围，仅能根据给出的短引文判断，不得补充自己的水族知识。',
 '这是机器初筛不是专家审核，不得自行审批加鱼、药量、鱼病治疗或用电设备操作。',
 '输出严格 JSON {"results":[{"id":"...","verdict":"direct|partial|insufficient|contradicted","reason":"一句简短中文原因"}]}',
 'direct：短引文明确直接支持主张全部含义、条件和限定；',
 'partial：支持主张一部分，但中文添加了其他条件、次数、剂量或超出了原文适用范围；',
 'insufficient：原文短句并不能建立该主张，或没有原句；',
 'contradicted：原文直接反对主张；',
 '不要把相近主题、产品标签建议、检测频率与自动操作批准混为一谈。',
 '若原句只有泛化原则（例如过滤需要氧），却缺少这条操作的时序/数量/安全条件，只能partial/insufficient。',
 '原页面的公开性和英文短句真实性，不代表版权许可、专业签字或科学适用性已经批准。'
].join('\n');
const batches=[packet.rows.slice(0,11),packet.rows.slice(11)];
for(let b=0;b<batches.length;b++){
 const entries=batches[b];
 const payload=entries.map(c=>({id:c.claimId,claim:c.claimZh,
  quote:c.shortQuote??null,editorialWarning:c.scopeWarning??null,
  originalQuoteFound:c.quotePresentInCurrentOriginal}));
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
   format:'json',options:{temperature:0,num_ctx:8192,num_predict:1600},
   messages:[{role:'system',content:prompt},
    {role:'user',content:JSON.stringify(payload)}]}),
  signal:AbortSignal.timeout(135000),
 });
 if(!r.ok)throw Error('QWEN_CARE_CLAIM_HTTP_'+r.status);
 const response=await r.json() as {message?:{content?:string}};
 let parsed:{results:Result[]};
 try{parsed=JSON.parse(response.message?.content??'');}
 catch{throw Error('QWEN_CARE_CLAIM_JSON_INVALID_BATCH_'+b);}
 if(!Array.isArray(parsed.results))throw Error('QWEN_CARE_CLAIM_NO_RESULTS_'+b);
 const byId=new Map(parsed.results.map(v=>[v.id,v]));
 for(const c of entries){
  const result=byId.get(c.claimId);
  if(!result||!['direct','partial','insufficient','contradicted'].includes(result.verdict)
   ||typeof result.reason!=='string')throw Error('QWEN_CARE_CLAIM_MISSING_'+c.claimId);
  // Even perfect model reasoning never confers expert review. A source
  // scope warning or missing quote cannot be cleared by a model decision.
  const verdict=c.quotePresentInCurrentOriginal
   ?(c.scopeWarning&&result.verdict==='direct'?'partial':result.verdict)
   :'insufficient';
  all.push({id:c.claimId,verdict,reason:result.reason.slice(0,180)});
 }
 console.log('CARE03_MACHINE_TRIAGE_BATCH',b+1,all.length);
}
const rows=packet.rows.map(c=>({
  claimId:c.claimId,actionId:c.actionId,claimZh:c.claimZh,
  sourceUrl:c.nominatedUrl,pageSha256:c.pageSha256,
  evidenceQuote:c.shortQuote,
  editorialWarning:c.scopeWarning,
  machineVerdict:all.find(v=>v.id===c.claimId)!.verdict,
  machineReason:all.find(v=>v.id===c.claimId)!.reason,
  finalScientificDecision:'PENDING_INDEPENDENT_EXPERT',
  professionalSignoff:false,commercialLicenseApproved:false,
  operationApproved:false,answerDirectlyCitableAsReviewed:false,
}));
const summary={
 atomicClaims:rows.length,
 ...Object.fromEntries(['direct','partial','insufficient','contradicted'].map(v=>
  [v,rows.filter(r=>r.machineVerdict===v).length])),
 expertApproved:0,publishable:0,
};
writeFileSync(out,JSON.stringify({schema:1,
 kind:'model_only_triage_not_expert_review',
 originalProofFile:source,summary,rows},null,2));
console.log('CARE03_CLAIM_BY_CLAIM_MACHINE_TRIAGE',JSON.stringify(summary));
