import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
const data=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_20261112_SYMPTOM_FIRST_DIVERGENCE_TRACE.json','utf8'));
for(const row of data.rows){
 const raw=row.raw[0].detail.raw;
 const result=evaluateSinglepassSourceGap(raw,row.question,{
  task:'diagnosis',subjectQuote:row.question,
  target:'可观察差异',searchTerms:['visible animal signs'],
 },{symptomTriage:true});
 assert.equal(result.accepted,true,row.question+JSON.stringify(result));
 assert.ok(result.selectedPossibilities>=2);
 assert.match(result.answer||'',/下一步：/u);
 assert.match(result.answer||'',/可能性（仅观察区分，非确诊）/u);
 assert.doesNotMatch(result.answer||'',/寄生虫感染|小瓜虫|细菌感染|氨氮等水质|非传染性病原|确诊为|轻轻擦除|在数小时内/u,
  'do not upgrade unverified model causes into the user-visible answer');
 const presentation=parseCareAnswer(result.answer!);
 assert.ok(presentation.possibilities.length>=2,'conditions must be visible as separate sections');
 assert.ok(!presentation.permissionNote,'no orange treatment block when user asks observations only');
 console.log('AQUA_REAL_QWEN_INVALID_CLINICAL_CAUSE_PROJECTED_TO_READONLY',JSON.stringify({
  question:row.question,count:result.selectedPossibilities,answer:result.answer,
 }).slice(0,1800));
}
