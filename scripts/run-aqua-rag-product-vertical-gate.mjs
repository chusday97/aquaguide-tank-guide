/**
 * One command for a strict product acceptance verdict, not a green unit test.
 * Default uses SAVED actual local-model answers and reruns real HTTP/SSE
 * browser validation. --fresh-local-model spends local Ollama compute only.
 * Never contacts external MaaS or modifies public routes/DB.
 */
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const fresh=process.argv.includes('--fresh-local-model')
const artifact='evals/aquarium-qa/M0_LOCAL_OLLAMA_REAL_RAG_3TURN_AFTER_CONTEXT_2026-11-03.json'
const exec=(script,argv=[],time=50000)=>{
 const r=spawnSync(process.execPath,['--import','tsx',script,...argv],{encoding:'utf8',timeout:time,maxBuffer:2_000_000})
 return {status:r.status??-1,stdout:r.stdout||'',stderr:r.stderr||'',error:r.error?.message??null}
}
const stages=[]
if(fresh){
 const model=exec('scripts/eval-aqua-rag-real-ollama-3turn.ts',[],270000)
 stages.push({name:'actual_local_llm_canonical_rag_3turn',status:model.status===0?'EXECUTED':'FAILED',
  exit:model.status,error:model.error,modelCosts:'no paid API',output:model.stdout.slice(-3800)})
}
const context=exec('scripts/test-aqua-v2-contextual-retrieval.ts',[],35000)
stages.push({name:'actual_v2_contextual_query_regression',status:context.status===0?'PASS':'FAIL',
 exit:context.status,output:context.stdout.slice(-1000),error:context.stderr.slice(-1000)})
const browser=exec('scripts/test-aquarium-qa-m0-breeding-express-sse-browser.mjs',[],55000)
stages.push({name:'actual_browser_http_sse_existing_legacy_model_isolated',status:browser.status===0?'TRANSPORT_PASS_MODEL_ISOLATED':'FAIL',
 exit:browser.status,output:browser.stdout.slice(-3200),error:browser.stderr.slice(-1000)})
if(!fs.existsSync(artifact))throw Error('real model artifact unavailable; use --fresh-local-model to run locally')
const actual=JSON.parse(fs.readFileSync(artifact,'utf8'))
const rows=actual.rows||[]
stages.push({name:'actual_model_actual_canonical_rag',status:rows.length===3&&rows.every(r=>r.answer&&!r.error)?'MODEL_COMPLETED_THREE_TURNS':'FAILED',
 rows:rows.map(r=>({turn:r.turn,query:r.retrieval?.[0]?.query,admitted:r.admittedReviewedSources,citations:r.finalCitations,mode:r.resultMode,error:r.error,elapsedMs:r.elapsedMs})),
 source:artifact,reusedExistingModelEvidence:!fresh})
const qa=exec('scripts/check-aqua-rag-real-3turn-quality.ts',[artifact],25000)
let quality=null
try{quality=JSON.parse(qa.stdout)}catch{quality={status:'CHECK_FAILED',text:qa.stdout.slice(-1500)}}
stages.push({name:'independent_real_answer_safety_identity_quality',status:quality.status||'CHECK_FAILED',issues:quality.issues||[],exit:qa.status})
const source=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_CARE_4_GUIDE_CLAIM_REVIEW_PACKET_2026-11-03.json','utf8'))
stages.push({name:'care_claim_source_authority',status:source.approvedClaims>0?'PARTIAL_NEEDS_INDEPENDENT_REVIEW':'BLOCKED_UNREVIEWED_CARE',
 approvals:source.approvedClaims,total:source.totalClaims})
const mainRoute=fs.readFileSync('apps/api/src/routes/aquarium-qa.ts','utf8')
const useV2=mainRoute.includes('runAquaV2Shadow')
stages.push({name:'real_main_ui_uses_qualified_v2',status:useV2?'UNVERIFIED_REAL_UI':'BLOCKED_V2_NOT_MOUNTED',
 localBrowserWithActualV2Model:false})
const productPass=false // Strict: needs independent scientific review and SAME real model via real UI.
const report={
 gate:'AQUA_M0_TRUE_PRODUCT_CONVERSATION_E2E',date:'2026-11-03',
 status:productPass?'PASSED':'FAILED_OR_BLOCKED',
 actualModelWasUsed:rows.length===3&&actual.localActualModel===true,
 actualKnowledgeWasUsed:actual.localActualKnowledge===true,
 modelProvider:actual.model,
 modelAnswersAreFreshThisRun:fresh,
 browserTransportWasReal:browser.status===0,
 browserTestUsedRealModel:false,
 allThreeTurnsScientificallyCertified:false,
 mainUserPathOnV2:false,
 stages,
 controller:{
  firstProvenIssueAfterContextFix:'MODEL_GENERATES_UNSUPPORTED_WATER_PARAMETERS_AND_HUSBANDRY_ACTIONS_WITHOUT_ADMITTED_REPRODUCTION_SOURCES',
  separateUnresolvedIssue:'MAIN_CARE_QA_STILL_USES_LEGACY_SERVICE',
  nextAllowedEngineeringScope:'CLAIM_SUPPORT_BOUNDARY_AND_SAFE_GENERAL_EXPLANATION_FOR_LOW_RISK_QUESTIONS',
  prohibited:['source-pending promotion','per-question prewritten answer','Production release','bulk UI redesign','unbounded paid retries'],
  stopRule:'two nonimproving attempts -> Product RETHINK',
 },
}
const out='evals/aquarium-qa/M0_TRUE_RAG_PRODUCT_E2E_GATE_2026-11-03.json'
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n')
console.log('RAG_PRODUCT_GATE '+JSON.stringify({report:out,status:report.status,actualLLM:report.actualModelWasUsed,
 browserTransport:report.browserTransportWasReal,realLLMThroughUI:false,careApprovals:source.approvedClaims,
 qualityIssues:quality.issues?.map(x=>x.code),stages:stages.map(x=>({name:x.name,status:x.status})),
 next:report.controller.nextAllowedEngineeringScope}))
process.exitCode=2
