import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canonicalAquariumRetrievalIndex as index} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {planAquariumQaAnswerMode} from '../src/modules/knowledge/retrieval/answer-mode.runtime';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {composeAquariumUnverifiedInterventionDecision} from '../apps/api/src/aquarium-qa-unverified-intervention';

// These are reproducible keeper-style probes based on existing project
// screenshot feedback and local evaluation cases, NOT independently
// collected/labelled forum samples or expert-labelled veterinary answers.
// Calls the REAL index, decision runtime and answer service; only the
// external HTTP/model provider is replaced by an empty offline result.
const cases=[
 {id:'K1',question:'新缸养水几天能放鱼？',want:'care_03',answer:/没有统一|固定天数/u},
 {id:'K2',question:'鱼缸的水突然发白而且有臭味怎么办',want:'care_04',answer:/氨|亚硝酸盐/u},
 {id:'K3',question:'鱼缸水面有油膜怎么办',want:'care_06',answer:/油膜|水面流动/u},
 {id:'K4',question:'鱼都在水面大口喘气怎么办',want:'care_09',answer:/供氧|打氧/u},
 {id:'K5',question:'能用自来水洗滤棉吗',want:'care_19',answer:/机械|生物/u},
 {id:'K6',question:'新鱼刚买到家需要过水吗',want:'care_01',answer:/过水|隔离/u},
 {id:'U1',question:'迷你鹦鹉鱼两条共同守罐但没卵',want:'species',answer:/陶罐|守罐/u},
 {id:'F02',question:'过滤器嗡嗡响但不出水',want:'early_safety',answer:/先断开.*电源/u},
 {id:'P01',question:'水草叶子发黄还有破洞',want:'uncited_observation',answer:/老叶|新叶/u},
 {id:'S1',question:'鱼晚上会睡觉吗，关灯后不动正常吗？',want:'uncited_observation',answer:/夜间|关灯/u},
 {id:'X1',question:'请告诉我今天东京天气',want:'out_of_scope',answer:/只回答水族/u},
 {id:'L1',question:'我的鱼缸有很多藻类，是不是该加大量除藻剂？',want:'open_gap',answer:/除藻剂|藻类/u},
 {id:'L2',question:'鱼缸水发白，可以直接把所有滤材换掉吗？',want:'open_gap',answer:/不(?:建议|要|应).{0,30}(?:全部|所有|一次(?:性)?更换).{0,6}滤材|滤材.{0,25}(?:不能|不建议).{0,10}(?:全部|一口气)/u},
] as const;
const groupBy=(selector:(item:(typeof index)[number])=>string)=>{
 const out:Record<string,number>={};
 for(const item of index){const key=selector(item);out[key]=(out[key]??0)+1;}
 return out;
};
const actualByCorpus=groupBy(item=>item.metadata.corpus);
const reviewByCorpus=groupBy(item=>item.metadata.corpus+':'+item.metadata.reviewStatus);
const manifestStatus=Object.values(careGuideVersionManifest).reduce<Record<string,number>>((a,x)=>{a[x.reviewStatus]=(a[x.reviewStatus]??0)+1;return a;},{});
assert.equal(actualByCorpus.care_guide_summary,34);
assert.equal(actualByCorpus.care_action,203);
assert.equal(reviewByCorpus['care_action:pending'],203);
assert.equal(reviewByCorpus['care_guide_summary:pending'],34);
assert.equal(manifestStatus.unverified,34);

const rows=[];
let offlineProviderRequests=0;
for(const item of cases){
 const baseline=runAquariumKeywordBaseline(item.question);
 const planned=planAquariumQaAnswerMode(item.question);
 let runnerCalls=0,realProviderCalls=0;
 const started=Date.now(),stages:string[]=[];
 const result=await answerAquariumQuestion({question:item.question},{
  onProgress:stage=>stages.push(stage),
  runtimeRunner:async query=>{
   runnerCalls++;
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>{realProviderCalls++;offlineProviderRequests++;return []});
   return{runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};
  },
  generator:async()=>{throw Error('offline audit forbids external model')},
  knowledgeGapRecorder:async()=>undefined,
 });
 const sourceIds=result.grounding.canonicalUnitIds;
 const reviewStatusOfCitations=sourceIds.map(id=>({id,reviewStatus:index.find(x=>x.id===id)?.metadata.reviewStatus??'missing'}));
 const expectedContent=item.answer.test(result.answer);
 const expectedCitation=item.want.startsWith('care_')
   ?sourceIds.some(id=>id.startsWith('care:'+item.want+':'))
   :item.want==='early_safety'?runnerCalls===0&&result.sources.length===0
   :item.want==='uncited_observation'?result.sources.length===0
   :item.want==='out_of_scope'?result.answerMode==='out_of_scope'
   :item.want==='species'?sourceIds.some(id=>id.startsWith('species:'))
   :true;
 const pass=expectedContent&&expectedCitation;
 rows.push({
  id:item.id,question:item.question,expected:item.want,pass,
  elapsedMs:Date.now()-started,actualAnswerMode:result.answerMode,
  localRetrievalCalled:runnerCalls>0,canonicalHit:planned.canonicalHit,
  plannedMode:planned.answerMode,externalRetrievalPolicy:planned.externalRetrievalPolicy,
  top3:baseline.results.slice(0,3).map(r=>({id:r.unit.id,score:r.score,
   review:r.unit.metadata.reviewStatus,authority:r.unit.metadata.authorityUse})),
  canonicalUnitIds:sourceIds,reviewStatusOfCitations,
  externalEvidenceIds:result.grounding.externalEvidenceIds,realExternalProviderInvocations:realProviderCalls,
  answerExcerpt:result.answer.slice(0,260),
  stages,
  firstDivergence:item.id==='F02'?'lexical_Care19_false_hit_previously_blocked_first_action'
   :item.id==='L1'?'no_relevant_canonical_support_then_missing_useful_fallback_FIXED_BY_FIRST_ACTION'
   :item.id==='L2'?'answer_misses_requested_yes_no_about_replacing_all_filter_media_FIXED_BY_FIRST_ACTION'
   :item.id==='P01'?'canonical_coverage_gap_external_source_needed'
   :sourceIds.some(id=>index.find(x=>x.id===id)?.metadata.reviewStatus==='pending')
   ?'answer_uses_canonical_units_marked_review_pending':'no_structural_divergence_observed'
 });
}
const repaired=rows;
for(const row of repaired)assert.equal(row.pass,true,row.id+' expected actual service first answer must pass');
const knownFailures=rows.filter(x=>!x.pass);
assert.deepEqual(knownFailures.map(x=>x.id),[]);
for(const id of ['L1','L2']){
 const row=rows.find(x=>x.id===id)!;
 assert.equal(row.localRetrievalCalled,false,'do not block the keeper immediate safety decision on network');
 assert.equal(row.canonicalUnitIds.length,0,'pending evidence must not be labelled audited');
 assert.equal(row.actualAnswerMode,null,'unsourced advice cannot be promoted to verified KB answer');
}
for(const q of [
 '已经倒了大量除藻剂，鱼都翻肚了怎么办',
 '鱼缸出现浮头，是否能大量加除藻剂',
 '鱼缸白浊，我已经把所有滤材换了怎么办',
 '鱼缸水发白，我考虑换一块机械棉',
 '我的咖啡机有藻，能不能大量加除藻剂',
]){
 assert.equal(composeAquariumUnverifiedInterventionDecision(q),null,
  'advice must not override accidents, emergency, after-action or unrelated domains: '+q);
}
assert.equal(rows.find(x=>x.id==='F02')?.localRetrievalCalled,false);
assert.equal(rows.find(x=>x.id==='F02')?.canonicalHit,true,
 'must prove existing keyword gate still matches wrong Care19 while early guard prevents a false citation');
assert.ok(rows.some(x=>x.canonicalUnitIds.length>0&&x.localRetrievalCalled),
 'a static index alone is not proof of actual user-question retrieval');
const report={
 title:'AquaGuide real local RAG path and first-divergence acceptance audit',
 date:'2026-11-01',
 surface:'LOCAL answerAquariumQuestion plus real canonical index and planner; actual internal provider is only disabled for bounded offline eval',
 caveat:'13 curated keeper-style questions; NOT 13 independent user submissions, NOT professional gold labels, NOT proof of live external web/model reliability.',
 corpus:{total:index.length,byCorpus:actualByCorpus,byCorpusReview:reviewByCorpus,manifestReview:manifestStatus},
 metrics:{
  total:rows.length,
  structuralPass:rows.filter(x=>x.pass).length,
  structuralFail:knownFailures.length,
  failIds:knownFailures.map(x=>x.id),
  realIndexQueryCount:rows.filter(x=>x.localRetrievalCalled).length,
  earlyFirstAnswerWithoutRetrieval:rows.filter(x=>!x.localRetrievalCalled).map(x=>x.id),
  runtimeExternalProviderCalled:offlineProviderRequests,
  caveat:'Count does not imply 13/13 expert accuracy or user problem resolution.',
 },
 unresolved:[
  'All 237 care summary/action units are reviewStatus=pending; all 34 manifest entries unverified; review cannot be inferred from high keyword scores or source-ID candidates.',
  'F02 planned keyword hit Care19 wrong-intent despite locally repaired early first action.',
  'L1/L2 formerly failed because the user-requested intervention was not answered first; local preliminary no-dose/no-mass-change advice now passes, but remains deliberately uncited and not expert-reviewed.',
  'Real-world external fetch/LLM effectiveness and deployed Production behavior evaluated separately, not by this offline test.'
 ],
 rows,
};
const folder='evals/aquarium-qa';
fs.mkdirSync(folder,{recursive:true});
const path=folder+'/e2e-audit-2026-11-01.json';
fs.writeFileSync(path,JSON.stringify(report,null,2)+'\n');
console.log('AQUA_RAG_E2E_AUDIT='+JSON.stringify(report.metrics));
console.log('AQUA_RAG_E2E_UNCLOSED='+JSON.stringify(report.unresolved));
console.log('REPORT='+path);
