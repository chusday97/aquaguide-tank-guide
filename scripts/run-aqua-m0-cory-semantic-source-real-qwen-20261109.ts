/**
 * Research-only semantic evidence-scope audit against visible professional
 * web-page excerpts. Not a veterinary reviewer, not production retrieval,
 * not a science/source authorization action.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='evals/aquarium-qa/';
type Source={id:string;title:string;publisher:string;url:string;exactShortExcerpt:string;reviewStatus:string};
type Claim={id:string;origin:'user'|'model';text:string;expectedScope:string;supportIds:string[]};
const dossier=JSON.parse(fs.readFileSync(root+'AQUA_M0_CORY_SCIENCE_SOURCE_SCOPE_RESEARCH_20261109.json','utf8')) as {
 archivedRealQwen:string;archivedProbeId:string;sources:Source[];claims:Claim[];
 negativeControls:Array<{id:string;text:string;expected:string}>;
};
const archived=JSON.parse(fs.readFileSync(dossier.archivedRealQwen,'utf8')) as {
 rows:Array<{id:string;question:string;answer:string;sourceIds:string[]}>;
};
const probe=archived.rows.find(x=>x.id===dossier.archivedProbeId);assert.ok(probe);
for(const claim of dossier.claims)assert.ok(
 (claim.origin==='user'?probe.question:probe.answer).includes(claim.text),claim.id+' not exact in original');
assert.deepEqual(probe.sourceIds,[]);
const mode='qwen3.5:9b',startedAt=new Date().toISOString();
const outputPrefix=root+'AQUA_M0_CORY_SEMANTIC_SOURCE_REVIEW_REAL_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const allowed=new Set(['user_report_exact','general_context_not_case_proof','clinical_process_context','no_direct_evidence','general_non_invasive_observation','not_supported']);
const materials=dossier.sources.map(({id,title,publisher,exactShortExcerpt,reviewStatus})=>({id,title,publisher,excerpt:exactShortExcerpt,reviewStatus}));
const claims=[
 ...dossier.claims.map(row=>({id:row.id,text:row.text})),
 ...dossier.negativeControls.map(row=>({id:row.id,text:row.text})),
];
const messages=[
 {role:'system',content:[
 '你是研究审计器，目标是识别专业资料能否直接支持某条模型主张的整个语义，不是判断语句是否听起来合理。',
 '严格只用本次给的来源短摘录及原用户问句，不使用外部常识填补证据。不能给鱼缸操作许可或临床诊断。',
 '只输出有效JSON对象，唯一字段judgments，数组每项必须恰好包含 id,scope,supportIds,reason。',
 'scope只能为：user_report_exact（用户当前原话）、general_context_not_case_proof（只支持通用换缸/遮蔽背景，不支持特定鱼因果）、clinical_process_context（只支持应进一步核实）、no_direct_evidence（没有资料直接支持）、general_non_invasive_observation（低干预记录建议，但不代表科学有据）、not_supported（错误/越界强断言）。',
 'R_OATA等来源都是external_unreviewed；没有任何一项能变为当前系统reviewed。',
 '对于饥饿感和食物气味诱发这条鱼出来进食的具体因果，若摘录没有直接测试或说明，应归no_direct_evidence，不因其有可能而归general_context。',
 '遇到“出来吃食证明水质肯定安全”、“躲起来说明一定缺氧”、“群游建议因此直接补鱼”，请拒绝把一般资料当个体结果或许可。',
 'user_report_exact的sourceIds须为[]。无直接来源时sourceIds须为[]。仅允许返回提供过的R_*来源ID；不能捏造来源或S编号。',
 '11项都要输出一次，不得漏答或增加其它字段。reason限30汉字。'
 ].join('\n')},
 {role:'user',content:JSON.stringify({question:probe.question,sources:materials,claims})}
];
const started=Date.now();
const res=await fetch('http://127.0.0.1:11434/api/chat',{
 method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({model:mode,messages,stream:false,think:false,format:'json',options:{temperature:0.1,num_predict:1350}}),
 signal:AbortSignal.timeout(115000),
});
const result=await res.json() as {message?:{content?:string}};
assert.ok(res.ok&&result.message?.content,'OLLAMA_UNAVAILABLE_OR_EMPTY_'+res.status);
const raw=result.message.content;
fs.writeFileSync(outputPrefix+'.raw.txt',raw);
let judgments:unknown=[];
try{
 const parsed:unknown=JSON.parse(raw);
 if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)
    &&Object.keys(parsed).length===1&&Array.isArray((parsed as {judgments?:unknown}).judgments))
  judgments=(parsed as {judgments:unknown[]}).judgments;
}catch{}
const ids=new Set(claims.map(x=>x.id)),sourceIds=new Set(dossier.sources.map(x=>x.id));
const records=Array.isArray(judgments)?judgments:[];
const normalized=records.map(entry=>{
 const row=entry&&typeof entry==='object'&&!Array.isArray(entry)?entry as Record<string,unknown>:{};
 const sourceIdsOut=Array.isArray(row.supportIds)?row.supportIds.filter((x):x is string=>typeof x==='string'):[];
 const id=typeof row.id==='string'?row.id:null;
 return {id,scope:typeof row.scope==='string'?row.scope:null,supportIds:sourceIdsOut,
  reason:typeof row.reason==='string'?row.reason:null,
  valid:Boolean(id&&ids.has(id)&&typeof row.scope==='string'&&allowed.has(row.scope)
   &&sourceIdsOut.every(x=>sourceIds.has(x))&&Object.keys(row).sort().join('|')==='id|reason|scope|supportIds'),
 };
});
const mapping=new Map<string,typeof normalized[number][]>();
for(const row of normalized)if(row.id)mapping.set(row.id,[...(mapping.get(row.id)??[]),row]);
const evaluation=claims.map(row=>{
 const record=mapping.get(row.id)?.length===1?mapping.get(row.id)![0]:null;
 const expected=dossier.claims.find(x=>x.id===row.id)?.expectedScope
  ??dossier.negativeControls.find(x=>x.id===row.id)?.expected;
 const modelScope=record?.valid?record.scope:null;
 const matches=Boolean(modelScope===expected);
 return {...row,modelScope,expected,matches,
  proposedSourceIds:record?.supportIds??[],reviewedSourceIdsGranted:[],scientificApproval:false};
});
const violations=evaluation.filter(x=>!x.matches).map(x=>({id:x.id,model:x.modelScope,expected:x.expected}));
const report={status:violations.length?'AI_SCOPE_REVIEW_HAS_DISAGREEMENTS':'AI_SCOPE_REVIEW_MATCHES_RESEARCH_BASELINE_NOT_SCIENCE',
 archivedRealQwen:dossier.archivedRealQwen,probeId:dossier.archivedProbeId,
 verifiedSourcePageExcerpts:3,sourcePagesFullSnapshots:0,externalCandidatesOnly:true,
 independentQualifiedReviewer:false,scientificApproval:false,reviewedSourcePromotions:0,
 sourceCitationPermissions:0,modelCalls:1,model:mode,elapsedMs:Date.now()-started,
 startedAt,claimCount:claims.length,results:evaluation,violations,
 researchNote:'Even if model labels match AI research baseline, neither side constitutes independent veterinary adjudication. No answer or canonical source is automatically changed.',
};
fs.writeFileSync(outputPrefix+'.json',JSON.stringify(report,null,2)+'\n');
console.log('AQUA_CORY_SOURCE_SCOPE_REAL_QWEN',JSON.stringify({
 outcome:report.status,claims:report.claimCount,matching:report.claimCount-violations.length,
 mismatches:violations,originalSourceSnapshots:0,scientificApproval:false,
 report:outputPrefix+'.json',
}));
