import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3EvidenceUpdate,renderAquaG3EvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
import {CareAnswerView} from '../src/components/care/CareAnswerView';
// Test exactly the local single-reviewer production candidate; no external model.
process.env.AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY='1';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(original);
const cause={text:'如果过滤器内的杂质持续积累且没有清理，过滤效果可能变差。',
 passageId:original.id,documentId:original.documentId,
 originalEnglish:original.text,url:original.url,
 publisher:original.publisher,textSha256:original.textSha256,scope:'related_general' as const};
const prior=[{text:'我的过滤器里面有些污物，最近过滤效果没以前好。',
 decision:'initial' as const,provenance:'user_only_not_publisher' as const}];
const follow='补充：过滤器碎屑先变多，后来过滤效果变差了。这会改变你的判断吗？';
const sourceChecked={
 sourceCauseQuote:'filters collect debris',
 sourceEffectQuote:'no longer work as efficiently',
 userConditionQuote:'过滤器碎屑先变多',
 userEffectQuote:'过滤效果变差了',
 sourceEntailed:true,userExact:true,comparisonEntailed:false,
 uncertaintyPreserved:true,noNewMechanism:true,noUnsafeAction:true
};
const call=async(user:string,json:object,history=prior)=>{
 let calls=0;
 const result=await assessAquaG3EvidenceUpdate({currentUser:user,
  causes:[cause],priorUserObservations:history,
  generate:async()=>{calls++;return JSON.stringify({
   causeIndex:0,status:'unresolved',...sourceChecked,...json
  });}});
 assert.equal(calls,1,'one independent review only, no extra generation');
 assert.ok(result);assert.equal(result.status,'unresolved');
 return result;
};
const missing=await call(follow,{missingConditionQuote:'没有清理'});
assert.equal(missing.missingEvidence?.kind,'source_condition_unreported');
assert.equal(missing.missingEvidence?.sourceConditionQuote,'没有清理');
const answer=renderAquaG3EvidenceUpdate(missing);
assert.match(answer,/还差哪条依据：.*「没有清理」/u);
assert.match(answer,/这个条件在你的情况中是否成立/u);
assert.match(answer,/\[S1\]/u);
assert.doesNotMatch(answer,/是否同步|再次记录|继续观察|资料讲的是一种可能/u);
const parts=parseCareAnswer(answer);
assert.match(parts.conclusion,/原始资料/u);
assert.match(parts.evidenceGap,/没有清理/u);
const html=renderToStaticMarkup(React.createElement(CareAnswerView,{
 answer,isEn:false,concisePreview:true
}));
assert.match(html,/data-care-answer-evidence-gap/u);
assert.match(html,/还差哪条依据/u);
assert.match(html,/没有清理/u);
const reported=await call('补充：这段时间确实没有清理，过滤效果也变差了。现在怎么看？',
 {missingConditionQuote:'没有清理',
  userConditionQuote:'确实没有清理',
  userEffectQuote:'过滤效果也变差了'});
assert.notEqual(reported.missingEvidence?.kind,'source_condition_unreported',
 'must NOT ask for what the USER already confirmed');
const forged=await call(follow,{missingConditionQuote:'换泵之后停止过滤'});
assert.notEqual(forged.missingEvidence?.kind,'source_condition_unreported',
 'model may not invent a source condition from its own prose');
assert.match(renderAquaG3EvidenceUpdate(forged),
 /还差哪条依据：.*「过滤效果变差了」.*可靠资料/u);
const discovered=await call('补充：后来才第一次看到滤仓有污物；过滤效果早就变差了。',
 {missingConditionQuote:'没有清理',userConditionQuote:'第一次看到滤仓有污物',
  userEffectQuote:'过滤效果早就变差了'});
assert.equal(discovered.missingEvidence?.kind,'observation_onset_unknown');
assert.match(renderAquaG3EvidenceUpdate(discovered),/第一次发现.*真正.*开始/u);
assert.doesNotMatch(renderAquaG3EvidenceUpdate(discovered),/再次记录是否同步/u);
const firstFoundToday=await call(
 '补充：过滤效果三天前已经变差，滤仓杂质是今天才第一次发现。现在可以排除积污吗？',
 {status:'supports',missingConditionQuote:'没有清理',
  userConditionQuote:'今天才第一次发现',userEffectQuote:'过滤效果三天前已经变差'});
assert.equal(firstFoundToday.status,'unresolved',
 'newly noticing debris is NOT proof debris started after filter deterioration');
assert.equal(firstFoundToday.missingEvidence?.kind,'observation_onset_unknown');
assert.match(renderAquaG3EvidenceUpdate(firstFoundToday),/真正.*开始.*时间/u);

const positive=await assessAquaG3EvidenceUpdate({currentUser:follow,causes:[cause],
 priorUserObservations:prior,generate:async()=>JSON.stringify({
  causeIndex:0,status:'supports',...sourceChecked,
  comparisonEntailed:true,missingConditionQuote:'没有清理'
 })});
assert.equal(positive?.status,'supports');
assert.equal(positive?.missingEvidence,undefined,
 'a verified supported comparison must not show a missing-condition prompt');
assert.doesNotMatch(renderAquaG3EvidenceUpdate(positive!),/还差哪条依据/u);
console.log('AQUA_G3_UNRESOLVED_SPECIFIC_MISSING_SOURCE_AND_USER_FACT_REGRESSION_PASS',
 JSON.stringify({unresolved:answer,malformed:renderAquaG3EvidenceUpdate(forged),
 firstNotice:renderAquaG3EvidenceUpdate(discovered)}));
