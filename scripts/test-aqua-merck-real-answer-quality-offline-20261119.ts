import {readFileSync} from 'node:fs';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const path='/private/tmp/aqua-merck-live-first-20261119.jsonl';
const line=readFileSync(path,'utf8').split('\n')
 .find(s=>s.startsWith('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '));
if(!line)throw Error('ACTUAL_QWEN_RESULT_MISSING');
const record=JSON.parse(line.slice('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '.length));
const result=record.events.find(e=>e.type==='result');
const sources=record.events.filter(e=>e.type==='sources')
 .flatMap(e=>e.sources).flatMap(s=>s.sourceLinks??[])
 .map(s=>({id:s.sourceId,title:s.title,publisher:'professional',
  url:s.url,sourceOrigin:'external_ephemeral' as const,
  tier:'authoritative' as const}));
if(!result||sources.length<2)throw Error('ACTUAL_SOURCED_RESULT_MISSING');
const response:AssistantAskOutput={
 answer:result.text,answerMode:'evidence_answer',risk:'medium',
 requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
 sources,grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(s=>s.id)}
};
const assessment=evaluateAquaAnswerQuality({question:'鱼打架怎么办',answer:response});
for(const [label,body] of [
 ['source-original',result.text],
 ['subject-explicit',result.text.replace('风险判断：','鱼打架的风险判断：')],
 ['direct-risk',result.text.replace('风险判断：','鱼打架先看冲突是否持续。风险判断：')],
 ['direct-risk-plus-relevant-check',result.text
  .replace('风险判断：','鱼打架的风险判断：')
  .replace('下一步先确认：','下一步先确认鱼打架时：')],
] as const){
 const q=evaluateAquaAnswerQuality({question:'鱼打架怎么办',
  answer:{...response,answer:body}});
 console.log('AQUA_MERCK_ANSWER_QUALITY_PROJECTION',JSON.stringify({
  label,status:q.status,coverage:q.questionCoverage,step:q.usefulNextStep,
  issues:q.issueCodes,obligations:q.obligations
 }));
}

console.log('AQUA_MERCK_ACTUAL_COMPLETE_ANSWER_QUALITY',JSON.stringify({
 status:assessment.status,
 questionCoverage:assessment.questionCoverage,
 usefulNextStep:assessment.usefulNextStep,
 issueCodes:assessment.issueCodes,
 obligations:assessment.obligations,
 responseChars:response.answer.length,
 realSourced:true,conditionOnly:true
}));
