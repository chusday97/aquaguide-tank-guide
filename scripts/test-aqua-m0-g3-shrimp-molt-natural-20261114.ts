/** Existing publisher-backed molting fact must cover natural Chinese user variants. */
import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
const queries=[
 '鱼缸里的米虾刚换完壳，就钻进水草深处，这种表现怎么理解？',
 '鱼缸樱花虾刚脱壳后躲在沉木下面，是正常的吗？',
 '我的淡水虾刚蜕壳就躲进石缝，可能为什么？',
];
for (const question of queries){
 const intent={task:'cause' as const,subjectQuote:question,target:question,searchTerms:[]};
 const facts=findCheckedGeneralEnvironmentalFacts(question,intent);
 assert.ok(facts.some(f=>f.id==='public:pfk:shrimp-hiding-after-molt'),question);
 const {assessAquaQuestionFocusCoverage}=await import('./aqua-rag-m0-question-focus-coverage');
 assert.equal(assessAquaQuestionFocusCoverage(question,facts).covered,true,
  'Recognize the molting synonym before deleting verified citations');
 const visible=facts.filter(f=>f.id==='public:pfk:shrimp-hiding-after-molt');
 const answer=renderCheckedGeneralFactAnswer(visible,{
  ids:visible.map(f=>f.id),check:'观察脱壳后虾是否恢复觅食与正常活动。'},question).text;
 assert.ok(answer.includes('[S1]'),'Retain verified original publisher short quote');
 assert.equal(assessAquaQuestionAnswerFocus(question,answer).status,'pass',question);
 assert.doesNotMatch(answer,/必须隔离|赶快加药|水质已经正常|已确诊/u);
}
for(const q of [
 '鱼缸气泵刚换完外壳就异响了，为什么？',
 '鱼缸米虾游不稳，拒食且呼吸异常，是什么病？',
 '鱼缸米虾刚脱壳想下药怎么办？',
]){
 const r=findCheckedGeneralEnvironmentalFacts(q,{task:'cause',subjectQuote:q,target:q,searchTerms:[]});
 assert.equal(r.some(f=>f.id==='public:pfk:shrimp-hiding-after-molt'),false,q);
}
console.log('AQUA_G3_SHRIMP_MOLT_LANGUAGE_SOURCE_PROOF_PASS');
