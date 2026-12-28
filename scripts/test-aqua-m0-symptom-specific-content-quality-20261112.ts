import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
const tests=[
 {question:'鱼嘴红肿是什么情况？',pattern:/鱼嘴|嘴部|口部|口周|嘴巴|唇|颌/},
 {question:'鱼鳞一片片翘起来是什么情况',pattern:/鳞片.{0,7}(?:竖|翘)|(?:竖|翘).{0,7}鳞|鱼鳞/},
 {question:'鱼腹侧有紫色斑块需要考虑哪些方向',pattern:/斑块|斑片|变色|点状红斑/},
];
for(const {question,pattern} of tests){
 const runner=createAquaM0TypedRunner({generate:async()=>{throw Error('NO_MODEL_WHEN_SOURCES_EXIST')}});
 const events:any[]=[];
 for await(const e of runner({question,history:[]})){events.push(e);if(e.type==='result'||e.type==='error')break}
 const final=events.find(e=>e.type==='result');
 assert.ok(final,question);
 assert.equal(final.mode,'retrieved_context_plus_general',question);
 const sourceEvent=events.find(e=>e.type==='sources');
 const adapted=convertAquaV2FinalForCareQaPreview(question,final,sourceEvent?.sources??[]);
 const qa=evaluateAquaAnswerQuality({question,answer:adapted,history:[]});
 assert.match(final.text,pattern,question);
 assert.equal(qa.questionCoverage,'pass',JSON.stringify({question,issues:qa.issueCodes,obligations:qa.obligations}));
 assert.equal(qa.usefulNextStep,'pass',JSON.stringify({question,issues:qa.issueCodes}));
 assert.equal(qa.status,'pass',JSON.stringify({question,issues:qa.issueCodes,score:qa}));
 console.log('AQUA_SYMPTOM_SPECIFIC_CONTENT_QUALITY_PASS',JSON.stringify({question,firstLine:final.text.split('\n')[0],issues:qa.issueCodes}));
}
