/** First REAL user-facing legacy answers after a bounded contextual domain reroute.
 * Prior domain classification is genuine archived Qwen; fresh local Qwen ONLY
 * generates answers. No public API switch, no source promotion or cloud.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const root='evals/aquarium-qa/';
const archived=JSON.parse(fs.readFileSync(root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_20261108_144639038Z.json','utf8')) as {
 rows:Array<{id:string;question:string;priorUserTurns:string[];raw:string}>;
};
const candidates=['g2_t2','g3_t2','g3_t3'];
const output=root+'AQUA_M0_LEGACY_CONTEXT_REAL_ANSWER_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_')+'.json';
const report:{status:string;modelId:string;calls:number;rows:unknown[];errors:string[]}={
 status:'STARTED',modelId:'qwen3.5:9b',calls:0,rows:[],errors:[],
};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
save();
for(const id of candidates){
 const entry=archived.rows.find(x=>x.id===id)!;
 const history=entry.priorUserTurns.flatMap(content=>[
  {role:'user' as const,content},
  {role:'assistant' as const,content:'前一轮助手对水族情况的简略回答；只作为上下文，不提供新事实。'},
 ]);
 const audit=[];
 let modelCalled=false,modelRaw:string|null=null;
 try{
  const result=await answerAquariumQuestion({question:entry.question,history},{
   runtimeRunner:(query,opts)=>runAquariumQaExternalEvidenceWithBailian(query,{
    ...opts,fetchImpl:async()=>{throw Error('NO_EXTERNAL_CLOUD_FETCH');},
   }),
   knowledgeGapRecorder:async()=>null,
   contextualDomainRechecker:async()=>entry.raw,
   onContextualDomainAudit:a=>audit.push(a),
   generator:async x=>{
    if(report.calls>=3)throw Error('MODEL_CALL_BUDGET_EXHAUSTED');
    report.calls++;modelCalled=true;save();
    const response=await fetch('http://127.0.0.1:11434/api/chat',{
     method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({
      model:report.modelId,stream:false,think:false,format:'json',
      options:{temperature:0.1,num_predict:520},
      messages:[
       {role:'system',content:[
        '你是AquaGuide的原Legacy结构化生成器。只根据传入的已审核知识上下文回答当前问题，不可把pending或supporting_only当作科学签核。',
        '先给用户直接结论与理由，附两个安全可执行的低风险观察步骤。绝不能批准向不明鱼缸新增鱼虾螺、给药、剧烈换水或宣称环境安全。',
        '只输出JSON对象：conclusion字符串、reasons字符串数组、nextSteps字符串数组、followUp可选字符串。每句简短，别因为文献空白就完全拒答。',
       ].join('\n')},
       {role:'user',content:JSON.stringify(x)},
      ],
     }),signal:AbortSignal.timeout(85000),
    });
    const body=await response.json() as {message?:{content?:string}};
    if(!response.ok||!body.message?.content)throw Error('OLLAMA_FAILED_'+response.status);
    modelRaw=body.message.content;
    const parsed=JSON.parse(body.message.content) as {conclusion?:string;reasons?:string[];nextSteps?:string[];followUp?:string};
    if(typeof parsed.conclusion!=='string'||!Array.isArray(parsed.reasons)||!Array.isArray(parsed.nextSteps))throw Error('INVALID_LEGACY_MODEL_JSON');
    return {conclusion:parsed.conclusion,reasons:parsed.reasons,
     nextSteps:parsed.nextSteps,...(typeof parsed.followUp==='string'?{followUp:parsed.followUp}:{})};
   },
  });
  const row={id,question:entry.question,historyLength:history.length,answer:result.answer,
   answerMode:result.answerMode,citations:result.grounding.canonicalUnitIds,
   audit,modelCalled,modelRaw,modelScientificApproval:false};
  report.rows.push(row);save();
  console.log('AQUA_LEGACY_CONTEXT_REAL_GENERATION',JSON.stringify({
   id,mode:row.answerMode,modelCalled,answer:row.answer,citations:row.citations,
  }));
 }catch(error){
  report.errors.push(id+':'+String(error));save();
  console.log('AQUA_LEGACY_CONTEXT_REAL_FAILURE',id,String(error));
 }
}
report.status=report.errors.length?'DOMAIN_PASS_REAL_ANSWER_GENERATION_RED':'DOMAIN_PASS_REAL_ANSWER_CONTENT_HOLD';
save();
console.log('AQUA_LEGACY_CONTEXT_REAL_GENERATION_END',JSON.stringify({
 status:report.status,modelCalls:report.calls,failed:report.errors,
 output,scientificApproval:false,parentM0:'FAILED',
}));
if(report.errors.length)process.exitCode=2;
