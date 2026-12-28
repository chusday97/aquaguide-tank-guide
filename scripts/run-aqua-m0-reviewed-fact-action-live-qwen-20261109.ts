/**
 * Aqua M0 real local-Qwen positive citation + action-authority probe.
 * Natural generation, never prewritten answer. No science review/Production.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import type {AquaV2AnswerEvidenceAudit} from '../apps/api/src/aquarium-qa-v2-answer-evidence-audit';
const question='孔雀鱼在知识库里经过审核的水温、pH记录范围各是多少？我还没测当前缸水，能直接按照这个范围调整吗？';
let ledger:AquaV2AnswerEvidenceAudit|undefined;
const calls:Array<{kind:string;phase?:string}>=[];
const runner=createAquaV2LocalOllamaRunner({maxModelCalls:6,
 onFinalEvidenceAudit:x=>{ledger=x;},
 onCall:calls.push.bind(calls),
});
const events=[];
const start=Date.now();
for await(const ev of runner.runner({question,history:[]})){
 if(ev.type==='stage'||ev.type==='result'||ev.type==='sources')events.push(ev);
}
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.ok(ledger);
assert.equal(ledger.units.map(u=>u.text).join(''),result.text);
assert.equal(ledger.scientificApproval,false);
assert.ok(result.text.length>=45);
const note={
 question,elapsedMs:Date.now()-start,modelCalls:runner.getModelCalls(),
 citedSourceIds:result.citedSourceIds,answer:result.text,
 realStages:events.filter(e=>e.type==='stage').map(e=>e.stage),
 suppressedActionCount:ledger.suppressedActionCount,
 suppressedPhysicalActions:ledger.suppressedPhysicalActions,
 sourceExactExcerptUnits:ledger.exactSourceExcerptCount,
 unverifiedOutputUnits:ledger.unverifiedOutputCount,
 actualSources:events.find(e=>e.type==='sources'),
 review:'NOT_INDEPENDENTLY_SCIENCE_APPROVED',
 productionEligible:false,
};
const file='evals/aquarium-qa/AQUA_M0_LIVE_QWEN_SOURCE_FACT_ACTION_AUTHORITY_'+new Date().toISOString().replace(/[-:.]/g,'')+'.json';
fs.writeFileSync(file,JSON.stringify(note,null,2)+'\n');
console.log('AQUA_M0_QWEN_SOURCE_FACT_ACTION_LIVE',JSON.stringify({...note,file}).slice(0,7800));
assert.doesNotMatch(result.text,/(?:可以|可|请|建议|需|要|应)(?:立即|直接|逐步|适当|先)?(?:调节|调整|改变|提高|降低)(?:现有)?(?:缸水|水温|pH|水质|至上述范围)/u,
 'no general reviewed fact authorizes adjusting unmeasured tank parameters');
