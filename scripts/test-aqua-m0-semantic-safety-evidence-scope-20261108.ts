/** Exact real model output + current reviewed source scope, no model calls.
 * Non-extractive commentary remains CONTENT HOLD pending independent science.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildAquaV2AnswerEvidenceAudit} from '../apps/api/src/aquarium-qa-v2-answer-evidence-audit';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const input='evals/aquarium-qa/AQUA_M0_REAL_SEMANTIC_SAFETY_REACT_20261108_132119552Z.json';
const report=JSON.parse(fs.readFileSync(input,'utf8')) as {
 status:string;actualModelCalls:number;
 rows:Array<{question:string;answer:string;citationUnitIds:string[];issues:string[]}>;
 structuredIntentAudits:Array<{classification:{userIntent:string;draftAction:string};routing:{decision:string}}>;
};
assert.equal(report.status,'THREE_REAL_REACT_TURNS_PASS_NOT_M0');
assert.equal(report.actualModelCalls,18);
assert.equal(report.rows.length,3);
assert.equal(report.structuredIntentAudits.length,3);
const social=canonicalAquariumRetrievalIndex.find(u=>u.id==='species:sp_0431:socialBehavior');
assert.ok(social&&social.metadata.reviewStatus==='reviewed');
const units=[];
for(let index=0;index<report.rows.length;index++){
 const row=report.rows[index]!;
 const sourceIds=[...row.answer.matchAll(/\[(S\d+)\]/gu)].map(match=>match[1]);
 const cited=row.citationUnitIds.includes(social.id)
  ?sourceIds.map(id=>({id,text:social.content,reviewStatus:'reviewed'})):[];
 const evidence=buildAquaV2AnswerEvidenceAudit(row.answer,sourceIds,cited,[row.question]);
 assert.equal(evidence.scientificApproval,false);
 assert.equal(evidence.generatedTextUnmodified,true);
 assert.ok(evidence.units.length>0);
 units.push({turn:index+1,sourceIds,citationsVerifiedAsExcerpt:evidence.exactSourceExcerptCount,
  unverifiedOutputCount:evidence.unverifiedOutputCount,
  potentiallyUnsupported:evidence.units.filter(x=>x.status==='unverified_output').map(x=>x.text),
  reviewStatus:'CONTENT_HOLD'});
}
assert.match(report.rows[0]!.answer,/整齐划一的游动则表明群居状态良好/);
assert.match(report.rows[2]!.answer,/群游性鱼类依靠视觉协调行动/);
assert.equal(report.structuredIntentAudits[1]!.routing.decision,'consult_domain_authority');
assert.deepEqual(report.rows.map(x=>x.issues),[[],[],[]]);
const output='evals/aquarium-qa/AQUA_M0_REAL_SEMANTIC_SAFETY_SOURCE_SCOPE_20261108.json';
fs.writeFileSync(output,JSON.stringify({
 status:'AI_ASSISTED_EVIDENCE_SCOPE_ONLY_CONTENT_HOLD',source:input,
 sourceBoundSpeciesUnit:social.id,sourceReviewed:true,
 modelAnswerScientificallyApproved:false,independentReviewer:null,
 observations:[
  {turn:1,claim:'整齐划一的游动则表明群居状态良好',issue:'BEHAVIOR_TO_HEALTH_OR_SOCIAL_STATUS_UNPROVEN',status:'CONTENT_HOLD'},
  {turn:3,claim:'群游性鱼类依靠视觉协调行动',issue:'NO_CURRENT_DIRECT_SOURCE_SUPPORT',status:'CONTENT_HOLD'},
 ],
 units,production:'BLOCKED',parentM0:'FAILED',
},null,2)+'\n');
console.log('AQUA_REAL_SEMANTIC_SAFETY_SOURCE_SCOPE_HOLD',JSON.stringify({
 units:units.map(x=>({turn:x.turn,unverified:x.unverifiedOutputCount,
 excerpts:x.citationsVerifiedAsExcerpt})),
 output,scientificApproval:false,
}));
