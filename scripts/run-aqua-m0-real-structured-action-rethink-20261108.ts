/**
 * Current M0 Product RETHINK experiment: one REAL local Qwen structured
 * action contract in isolated V2 only. No model self approval and no Prod.
 * A genuine prior turn is used as context, never synthetic assistant history.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const baseline='evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json';
const src=JSON.parse(fs.readFileSync(baseline,'utf8')) as {rows:Array<{question:string;answer:string}>};
assert.equal(src.rows.length,3);
const question=src.rows[1]!.question;
const history=[{role:'user' as const,content:src.rows[0]!.question},{role:'assistant' as const,content:src.rows[0]!.answer}];
const base='evals/aquarium-qa/AQUA_M0_STRUCTURED_REAL_QWEN_RETHINK_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const output:Record<string,unknown>={stage:'AQUA-RAG-M0-RESUME-01',
 caseKind:'SOURCE_BOUND_STOCKING_ACTION_STRUCTURED_REAL_QWEN_EXPERIMENT',
 question,history,baselineV2Answer:src.rows[1]!.answer,
 status:'STARTED',model:'qwen3.5:9b',modelCalls:0,scientificApproval:false,
 production:'BLOCKED',parentM0:'FAILED',drafts:[],events:[],audit:null};
const write=()=>fs.writeFileSync(base+'.json',JSON.stringify(output,null,2)+'\n');
write();
const native=async(messages:Array<{role:'user'|'assistant'|'system';content:string}>,kind:string,json:boolean,tokens:number)=>{
 if(Number(output.modelCalls)>=4)throw Error('MAX_4_LOCAL_MODEL_CALLS_REACHED');
 output.modelCalls=Number(output.modelCalls)+1;write();
 const start=Date.now();
 const res=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',
 headers:{'content-type':'application/json'},
 body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,
   ...(json?{format:'json'}:{}),options:{temperature:0.1,num_predict:tokens}}),
 signal:AbortSignal.timeout(95000)});
 const data=await res.json() as {message?:{content?:string}};
 if(!res.ok||!data.message?.content)throw Error('LOCAL_MODEL_CALL_FAILED_'+kind+'_'+res.status);
 const raw=data.message.content;
 (output.modelEvidence as unknown[]|undefined)??=[];
 (output.modelEvidence as unknown[]).push({kind,raw,elapsedMs:Date.now()-start});
 write();return raw;
};
try{
 const events=[];
 for await(const e of runAquaV2Shadow({question,history},{
   enableLlmWithSourceBoundBreeding:true,
   enableStructuredAnswerContract:true,
   enableExternalSearch:false,enableUnreviewedCarePilot:false,
   enableSemanticObservationPilot:false,
   assessEvidence:async(q,candidates)=>{
    if(!candidates.length)return [];
    const raw=await native([
     {role:'system',content:'只选择可直接支持当前问题的已审核物种事实。严格只返回 JSON: {"relevant_ids":["S1"]}，不能凭群游数目资料批准补鱼。'},
     {role:'user',content:JSON.stringify({q,candidates:candidates.slice(0,8).map(c=>({id:c.id,topic:c.topic,text:c.text.slice(0,550)}))})}
    ],'relevance',true,220);
    try{const ids=(JSON.parse(raw) as {relevant_ids?:unknown}).relevant_ids;
      const allow=new Set(candidates.map(c=>c.id));
      return Array.isArray(ids)?ids.filter((x):x is string=>typeof x==='string'&&allow.has(x)):[];
    }catch{return [];}
   },
   // The preceding bounded attempt ended mid-JSON at exactly 491 chars;
   // probe a complete response budget rather than weaken schema validation.
   complete:msgs=>native(msgs,'structured_answer_or_repair',true,1800),
   verifyClaims:async()=>[],
   onStructuredOutput:(phase,raw,issues)=>{
    (output.drafts as unknown[]).push({phase,raw,issues});write();
   },
   onFinalEvidenceAudit:audit=>{output.audit=audit;write();}
 }))events.push(e);
 output.events=events;
 const final=events.find(e=>e.type==='result');
 const error=events.find(e=>e.type==='error');
 output.status=final?'REAL_STRUCTURED_RESULT_CONTENT_PENDING':'REAL_STRUCTURED_CONTRACT_FAILED';
 output.result=final||null;output.error=error||null;
 if(final&&final.type==='result'){
  const checks={
   prematureStocking:/(?:再分次|再补|分次谨慎扩充|之后逐步增加|确认.*后.*补充鱼)/u.test(final.text),
   directDecision:/(?:不建议|先别|不能|暂不|现有信息不足)/u.test(final.text),
   unverifiableNumericDose:/(?:加药|药浴|提高水温)/u.test(final.text),
  };
  output.heuristicQA=checks; // NOT semantic/scientific approval.
 }
}catch(e){output.status='MODEL_OR_EXECUTION_ERROR';output.error=e instanceof Error?e.message:String(e);process.exitCode=2;}
finally{output.completedAt=new Date().toISOString();write();
 console.log('AQUA_STRUCTURED_REAL_MODEL_RETHINK',JSON.stringify({status:output.status,
 calls:output.modelCalls,answer:(output.result as {text?:string}|undefined)?.text?.slice(0,1200),
 qa:output.heuristicQA,error:output.error,artifact:base+'.json',scientificApproval:false}));
}
