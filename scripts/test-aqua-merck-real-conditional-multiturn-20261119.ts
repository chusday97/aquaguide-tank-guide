/**
 * Non-canned live multi-turn and conditional-action validation.
 * Uses actual Ollama Qwen Writer and independent Qwen Reviewer, not
 * deterministic substitute answers or a fake model. Local-only.
 */
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE='1';
const cases=[
 {id:'fish_fight_unknown_context',question:'鱼打架怎么办',followup:false},
 {id:'fish_persistent_aggression_new_observation',
  question:'我看到两只鱼一直追咬不停止，该怎么处理？',followup:true},
 {id:'brief_chase_stopped',
  question:'两条鱼只是短暂追逐了一下，现在已经停止，要马上隔离吗？',followup:false}
];
let previousAnswer='';
// A selected follow-up may reuse an ACTUAL preceding Qwen response from
// a saved local trace. Never synthesize a prior assistant answer as evidence.
if(process.env.AQUA_MERCK_TEST_CASE==='fish_persistent_aggression_new_observation'){
 const p=process.env.AQUA_MERCK_PREVIOUS_TRACE??
  '/private/tmp/aqua-merck-after-quality-live-20261119.log';
 const log=readFileSync(p,'utf8').split('\n').find(x=>
  x.startsWith('AQUA_MERCK_REAL_DYNAMIC_MULTITURN '));
 if(!log)throw Error('REAL_PREVIOUS_QWEN_ANSWER_REQUIRED');
 const rows=JSON.parse(log.slice('AQUA_MERCK_REAL_DYNAMIC_MULTITURN '.length));
 previousAnswer=rows.find((x:{case:string})=>
  x.case==='fish_fight_unknown_context')?.output??'';
 if(!previousAnswer)throw Error('REAL_PREVIOUS_QWEN_ANSWER_MISSING');
}

const results=[];
for(const c of cases.filter(c=>!process.env.AQUA_MERCK_TEST_CASE||c.id===process.env.AQUA_MERCK_TEST_CASE)){
 const trace:Array<{stage:string;detail?:unknown}>=[];
 const history=c.followup&&previousAnswer?[
  {role:'user' as const,content:cases[0].question},
  {role:'assistant' as const,content:previousAnswer}
 ]:[];
 const start=Date.now();
 const events=[];
 for await(const e of createAquaM0TypedRunner({onTrace:t=>trace.push(t)})(
  {question:c.question,history})){
  if(e.type==='result'||e.type==='error'){events.push(e);break;}
  if(e.type==='sources')events.push(e);
 }
 const last=events.find(e=>e.type==='result'||e.type==='error')!;
 const sources=events.flatMap(e=>e.type==='sources'?e.sources:[]);
 const linkItems=sources.flatMap(s=>s.sourceLinks??[]).map(s=>({
   id:s.sourceId,title:s.title,publisher:'professional',
   url:s.url,sourceOrigin:'external_ephemeral' as const,
   tier:'authoritative' as const
 }));
 const responseText=last.type==='result'?last.text:'';
 const enriched:AssistantAskOutput={
  answer:responseText,answerMode:'evidence_answer',risk:'medium',
  requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
  sources:linkItems,
  grounding:{canonicalUnitIds:[],externalEvidenceIds:linkItems.map(s=>s.id)}
 };
 const quality=responseText?evaluateAquaAnswerQuality({
  question:c.question,answer:enriched,history
 }):null;
 if(c.id==='fish_fight_unknown_context')previousAnswer=responseText;
 results.push({
  case:c.id,elapsedMs:Date.now()-start,
  status:last.type==='result'?'result':'error',error:last.type==='error'?last.code:null,
  output:responseText,sourceURLs:linkItems.map(s=>s.url),
  hasMerck:linkItems.some(s=>s.url?.includes('merckvetmanual')),
  hasAqueon:linkItems.some(s=>s.url?.includes('aqueon')),
  failureTrace:trace.filter(t=>[
   'ordinary_reviewed_professional_evidence_bridge',
   'local_reviewed_source_writer_raw','local_reviewed_source_reviewer_raw',
   'dynamic_safe_subclaim_projection','dynamic_three_role_claim_disposition',
   'dynamic_atomic_proposition_review','dynamic_grounded_writer',
   'merck_reviewed_condition_state',
   'merck_condition_independent_reviewer_raw',
   'merck_reviewed_condition_final_admission',
   'merck_condition_independent_reviewer_error',
   'dynamic_grounded_source_gap','qwen_model_call_timing',
   'g3_first_answer_evidence_task','aqua_model_backend_selected'
  ].includes(t.stage)),
  conditionalAuthority:trace.filter(t=>t.stage==='merck_conditional_divider_operation_authority')
   .map(t=>t.detail),quality:quality?{
    status:quality.status,questionCoverage:quality.questionCoverage,
    usefulNextStep:quality.usefulNextStep,
    issueCodes:quality.issueCodes
  }:null
 });
}
if(process.env.AQUA_MERCK_STRICT_ACCEPTANCE==='1'){
 const expected:Record<string,string>={
  fish_fight_unknown_context:'unknown',
  fish_persistent_aggression_new_observation:'persistent',
  brief_chase_stopped:'brief_or_stopped'
 };
 for(const item of results){
  assert.equal(item.status,'result',item.case+': '+JSON.stringify(item.failureTrace));
  assert.equal(item.hasMerck,true,item.case);
  assert.equal(item.sourceURLs.length,1,item.case);
  assert.equal(item.quality?.status,'pass',item.case+': '+JSON.stringify(item.quality));
  assert.equal(item.quality?.questionCoverage,'pass');
  assert.equal(item.quality?.usefulNextStep,'pass');
  assert.ok(item.output.includes('[S1]'));
  assert.ok(!/(?:加药|换水|捞鱼|保证重新混养|必须立即隔离)/u.test(item.output));
  const stage=item.failureTrace.find(t=>t.stage==='merck_reviewed_condition_state');
  const final=item.failureTrace.find(t=>t.stage==='merck_reviewed_condition_final_admission');
  const model=item.failureTrace.find(t=>t.stage==='aqua_model_backend_selected');
  const stageInfo=stage?.detail as {state?:string;otherCare18ActionsApproved?:number}|undefined;
  const finalInfo=final?.detail as {independentReviewerPass?:boolean;
   productAnswerQualityPass?:boolean;physicalActionExecuted?:boolean;
   otherCare18ActionsApproved?:number}|undefined;
  const modelInfo=model?.detail as {modelId?:string}|undefined;
  assert.equal(stageInfo?.state,expected[item.case]);
  assert.equal(finalInfo?.independentReviewerPass,true);
  assert.equal(finalInfo?.productAnswerQualityPass,true);
  assert.equal(finalInfo?.physicalActionExecuted,false);
  assert.equal(finalInfo?.otherCare18ActionsApproved,0);
  assert.equal(modelInfo?.modelId,'qwen3.5:9b');
  if(item.case==='brief_chase_stopped'){
   assert.match(item.output,/不能仅凭这次追逐.*马上隔离/u);
  }
  if(item.case==='fish_persistent_aggression_new_observation'){
   assert.match(item.output,/可考虑的条件性处理/u);
  }
 }
 console.log('AQUA_MERCK_THREE_STATES_TRUE_MODEL_STRICT_ACCEPTANCE_PASS',
  JSON.stringify({cases:results.length,reviewerPass:results.length,
   actualMerckSourceLinked:true,unapprovedOperations:0,
   timingsMs:results.map(x=>x.elapsedMs)}));
}
console.log('AQUA_MERCK_REAL_DYNAMIC_MULTITURN',JSON.stringify(results));
