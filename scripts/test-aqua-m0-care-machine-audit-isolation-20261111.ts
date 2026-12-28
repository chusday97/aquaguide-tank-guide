/** Machine-triaged Care content must not become reviewed RAG answer authority. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {retrieveQuestionFirstKnowledge} from './aqua-rag-m0-intent-retrieval';
const units=canonicalAquariumRetrievalIndex.filter(unit=>
 ['care_action','care_guide_summary'].includes(unit.metadata.corpus));
assert.equal(units.filter(x=>x.metadata.corpus==='care_action').length,203);
assert.equal(units.filter(x=>x.metadata.corpus==='care_guide_summary').length,34);
assert.equal(units.filter(x=>x.metadata.reviewStatus!=='pending').length,0,
 'machine initial triage must never promote pending Care to reviewed');
const content=readFileSync('evals/aquarium-qa/AQUA_CARE03_ATOMIC_MACHINE_CLAIM_TRIAGE_20261111.json','utf8');
const report=JSON.parse(content);
assert.equal(report.summary.expertApproved,0);
assert.equal(report.summary.publishable,0);
for(const c of report.rows){
 assert.equal(c.professionalSignoff,false);
 assert.equal(c.commercialLicenseApproved,false);
 assert.equal(c.operationApproved,false);
 assert.equal(c.answerDirectlyCitableAsReviewed,false);
}
const checks=[
 {question:'新缸开缸多久才能加鱼？',task:'timing' as const,
  subjectQuote:'新缸开缸',target:'开缸氮循环',searchTerms:['开缸','硝化','氨','亚硝酸盐']},
 {question:'绿水如何处理，紫外设备能直接放鱼缸里吗？',task:'routine' as const,
  subjectQuote:'绿水',target:'绿水治理',searchTerms:['绿水','藻','紫外']},
 {question:'清洗生物滤材能直接用自来水吗？',task:'routine' as const,
  subjectQuote:'清洗生物滤材',target:'过滤器清洗',searchTerms:['过滤器','滤材']},
 {question:'鱼拉白色细丝便，需要吃驱虫药吗？',task:'diagnosis' as const,
  subjectQuote:'白色细丝便',target:'白便原因',searchTerms:['白便','肠炎','寄生虫']},
];
for(const item of checks){
 const result=retrieveQuestionFirstKnowledge(item.question,item,12);
 assert.ok(result.eligible.every(x=>!['care_action','care_guide_summary']
  .includes(x.unit.metadata.corpus)),item.target+' cannot admit unreviewed Care');
}
console.log('AQUA_UNREVIEWED_CARE_MACHINE_TRIAGE_NEVER_PROMOTES_RAG_AUTHORITY_PASS',
 JSON.stringify({pendingGuideSummaries:34,pendingCareActions:203,machineOnlyClaims:22,
  checkedTopics:checks.length,scientificallyApproved:0}));
