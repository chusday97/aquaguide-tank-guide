import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import{evaluateAquaAnswerQuality,extractQuestionObligations}from './aqua-rag-m0-universal-answer-quality';
const rows=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_20261112_UNSEEN_REAL_FOUR_UNIVERSAL_QA_GATE.json','utf8')).cases as any[];
const kinds=(id:string)=>extractQuestionObligations(rows.find(x=>x.id===id).question).map(x=>x.kind);
assert.ok(kinds('aqua-blind26-04').includes('timing')&&kinds('aqua-blind26-04').includes('decision'),
 'when user asks incubation time AND whether to intervene, both must be graded');
assert.ok(kinds('aqua-blind26-06').includes('decision'),'can I diagnose/dose? is an action decision, not just a fact');
assert.ok(kinds('aqua-blind26-12').includes('decision'),'do I transfer now? is an action decision');
assert.ok(kinds('aqua-blind26-03').includes('decision'),'can fish tolerate lights off overnight? is a safety decision');
for(const row of rows){
 const sources=Array.from({length:row.sources||0},(_,i)=>({
  id:'source'+i,title:'original source',publisher:'source',
  url:'https://example.org/source/'+i,sourceOrigin:'external_ephemeral' as const,
  tier:'authoritative' as const,
 }));
 const answer=assistantAskOutputSchema.parse({answer:row.answer??'',answerMode:sources.length?'evidence_answer':null,risk:'low',
  requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],sources,
  grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(x=>x.id)}});
 const audit=evaluateAquaAnswerQuality({question:row.question,answer});
 assert.notEqual(audit.status,'pass',
  'none of 4 human-reviewed incomplete REAL answers should receive product PASS: '+row.id);
 console.log('AQUA_BLIND4_REAL_RESPONSE_QA_CAUGHT',JSON.stringify({
  id:row.id,status:audit.status,coverage:audit.questionCoverage,
  explanation:audit.boundedExplanation,obligations:audit.obligations,
  issueCodes:audit.issueCodes}));
}
