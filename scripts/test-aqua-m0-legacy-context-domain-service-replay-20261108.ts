/** Archived genuine Qwen semantic result; actual LEGACY service domain route RED to pilot GREEN.
 * No extra model call. Inject local no-network runtime and inert generator:
 * verifies route only, never claims quality of the final fish care advice.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
const root='evals/aquarium-qa/';
const old=JSON.parse(fs.readFileSync(root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_20261108_144639038Z.json','utf8')) as {
 rows:Array<{id:string;question:string;priorUserTurns:string[];raw:string;expected:boolean}>;
};
const byId=new Map(old.rows.map(x=>[x.id,x]));
const lastAssistant='上一轮助手的回答（不属于用户事实）';
const requests:unknown[]=[];
const ask=async(id:string,optIn:boolean)=>{
 const row=byId.get(id)!;
 const history=row.priorUserTurns.flatMap(content=>[{role:'user' as const,content},
  {role:'assistant' as const,content:lastAssistant}]);
 const received:string[]=[];
 const audits:unknown[]=[];
 let classifierCalls=0;
 const result=await answerAquariumQuestion({question:row.question,history},{
  runtimeRunner:(query,options)=>{
   received.push(query);
   return runAquariumQaExternalEvidenceWithBailian(query,{
    ...options,fetchImpl:async()=>{throw Error('CLOUD_EXTERNAL_DISABLED');},
   });
  },
  knowledgeGapRecorder:async()=>null,
  generator:async()=>({
   conclusion:'已记录用户当前追问，但尚无足够直接来源作科学签核。',
   reasons:['此为隔离的领域路由回归，不能据此确定水族措施。'],
   nextSteps:['先核对知识来源并确认鱼缸现有信息。'],
  }),
  ...(optIn?{
   contextualDomainRechecker:async input=>{
    classifierCalls++;
    assert.equal(input.currentUserQuestion,row.question);
    assert.deepEqual(input.priorUserTurns,row.priorUserTurns);
    return row.raw;
   },
   onContextualDomainAudit:item=>audits.push(item),
  }:{}),
 });
 requests.push({id,optIn,received,mode:result.answerMode,classifierCalls,audits,answer:result.answer});
 return {received,result,classifierCalls,audits};
};
for(const id of ['g2_t2','g3_t2','g3_t3']){
 const disabled=await ask(id,false);
 assert.equal(disabled.result.answerMode,'out_of_scope',id+' archived failure must reproduce');
 assert.equal(disabled.received.length,1,id+' no double query by default');
 const enabled=await ask(id,true);
 assert.equal(enabled.classifierCalls,1);
 assert.equal(enabled.received.length,2,'bounded one retry only '+id);
 assert.notEqual(enabled.result.answerMode,'out_of_scope','validated grounded followup must reach aquarium route '+id);
 const audit=enabled.audits[0] as {accepted:boolean;newSourcePermissions:number;actionPermissionGranted:boolean};
 assert.equal(audit.accepted,true);
 assert.equal(audit.actionPermissionGranted,false);
 assert.equal(audit.newSourcePermissions,0);
 console.log('AQUA_LEGACY_CONTEXT_REAL_QWEN_SERVICE_RED_GREEN',JSON.stringify({
  id,before:disabled.result.answerMode,after:enabled.result.answerMode,
  legacyRuntimeQueries:enabled.received,scienceApproved:false,
 }));
}
for(const id of ['shift_resume','shift_cooking','shift_programming','shift_appliances','ambiguous','history_only_assistant','intervening_switch']){
 const disabled=await ask(id,false);
 const enabled=await ask(id,true);
 assert.equal(enabled.received.length,disabled.received.length,
  'non-continuation must not cause additional retrieval '+id);
 assert.equal(enabled.result.answerMode,disabled.result.answerMode,
  'pilot cannot change baseline classification on unrelated case '+id);
 assert.equal(enabled.result.answer,disabled.result.answer,
  'pilot cannot mutate a negative response '+id);
}
const output=root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_SERVICE_REPLAY_20261108.json';
fs.writeFileSync(output,JSON.stringify({
 status:'LEGACY_CONTEXTUAL_DOMAIN_RECHECK_LOCAL_TECH_PASS_SCIENCE_HOLD',
 originalRealQwen:old.rows.length,modelCallsAdded:0,
 beforeFailuresReproduced:3,positiveReroutes:3,negativeNoRetries:7,requests,
 sourcePromotions:0,scientificApproval:false,parentM0:'FAILED',production:'BLOCKED',
},null,2)+'\n');
console.log('AQUA_LEGACY_CONTEXT_DOMAIN_SERVICE_REPLAY_END',JSON.stringify({
 originalRealQwen:10,positives:3,negatives:7,
 modelCallsAdded:0,out:output,parentM0:'FAILED',production:'BLOCKED',
}));
