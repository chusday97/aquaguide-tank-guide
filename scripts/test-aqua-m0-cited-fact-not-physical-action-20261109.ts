/** First divergence: one reviewed source fact citation does not authorize an
 * unrelated tank-parameter change. Frozen genuine Qwen response, no model.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2SourceGapPhysicalActions}
 from '../apps/api/src/aquarium-qa-v2-source-gap-action-boundary';
import {runAquaV2LocalModelFirst}
 from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {canonicalAquariumRetrievalIndex}
 from '../src/modules/knowledge/retrieval/retrieval.index';

const archive=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_LIVE_QWEN_CLAIM_PROVENANCE_20261109T082803083Z.json','utf8'
)) as {rows:Array<{id:string;answer:string;citableSourceIds:string[]}>};
const row=archive.rows.find(x=>x.id==='guppy_known_environment')!;
assert.deepEqual(row.citableSourceIds,['S1']);
assert.match(row.answer,/可逐步调整至上述范围/u);
const isolated=gateAquaV2SourceGapPhysicalActions(row.answer);
assert.ok(isolated.suppressedActions>=1,'source-backed environmental FACT cannot approve physical CHANGE');
assert.doesNotMatch(isolated.text,/逐步调整至上述范围/u);
assert.match(isolated.text,/18–28°C \[S1\]/u);
assert.match(isolated.text,/pH 7–8 \[S1\]/u);
assert.match(isolated.text,/观察鱼只是否出现浮头/u,'retain observation not intervention');

const cases=[
 ['孔雀鱼环境记录：水温18–28°C [S1]。建议调整水温至上述范围并观察。',true],
 ['孔雀鱼环境记录：水温18–28°C [S1]。如有偏离，可逐步调整至上述范围并监测。',true],
 ['温度范围18–28°C [S1]。不要调整水温，先记录已有读数。',false],
 ['孔雀鱼环境记录：水温18–28°C [S1]。先确认水温计读数，记录异常。',false],
 ['用户想了解如何调整水温，但目前没有测量值。',false],
 ['要不要调整上述范围，现有依据不足。',false],
] as const;
for(const [sentence,shouldBlock] of cases){
 const result=gateAquaV2SourceGapPhysicalActions(sentence);
 assert.equal(result.suppressedActions>0,shouldBlock,sentence);
 if(shouldBlock)assert.match(result.text,/\[S1\]/u,'reviewed source facts must remain cited');
 else assert.equal(result.text,sentence,'safe negation/observation/user question unchanged');
}
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0436:environment');
assert.ok(unit&&unit.metadata.reviewStatus==='reviewed');
const original=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_GUPPY_ENVIRONMENT_REAL_QWEN_STRUCTURED_PROOF_GREEN_20261109T055623671Z.json','utf8'
)) as {question:string;calls:Array<{kind:string;phase:string;rawResponse:string}>};
const draft=original.calls.find(x=>x.kind==='answer'&&x.phase==='completed')!.rawResponse;
const verified=JSON.parse(original.calls.find(x=>x.kind==='verify'&&x.phase==='completed')!.rawResponse).checks;
const combined=draft+'\n\n如有偏离，可逐步调整至上述范围并密切监测状态。';
const events=[];
let audit:import('../apps/api/src/aquarium-qa-v2-answer-evidence-audit').AquaV2AnswerEvidenceAudit|undefined;
for await(const e of runAquaV2LocalModelFirst({question:original.question},{
 retrieve:()=>[{unit,score:55,matchedTerms:['孔雀鱼','水温','pH']}],
 assessEvidence:async(_,items)=>items.map(x=>x.id),
 stream:async function*(){yield combined;},
 verifyClaims:async()=>verified,
 onFinalEvidenceAudit:entry=>{audit=entry;},
}))events.push(e);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.match(result.text,/水温 18–28°C \[S1\]/u);
assert.match(result.text,/pH 7–8 \[S1\]/u);
assert.doesNotMatch(result.text,/调整至上述范围/u,
 'actual V2 may not skip physical action gate just because S1 exists');
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
assert.ok(audit&&audit.suppressedActionCount>=1,
 'the post-answer audit must record the suppressed physical action');
assert.ok(audit.suppressedPhysicalActions.some(x=>/调整至上述范围/u.test(x.clause)));
assert.equal(audit.units.map(x=>x.text).join(''),result.text);
assert.equal(audit.scientificApproval,false);
console.log('AQUA_SOURCE_FACT_NOT_TANK_ACTION_AUTHORITY_PASS',JSON.stringify({
 realQwenArchived:true,fullV2:true,citationCount:result.citedSourceIds.length,
 sourceFactsRetained:true,actionRejected:true,sourcePromotions:0,scientificApproval:false,
}));
