/** Genuine local Qwen unseen V2 M0 acceptance; evidence only.
 * No prompts or prewritten answer injection. The same V2 runner used
 * by the original /care loopback preview, never the public Legacy route.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {auditUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const cases=[
 {id:'new_guppy_swim_scope',question:'我的孔雀鱼最近不太活跃，暂时没有水质数据；用户希望优先检索的方面：游动姿势（尚未报告此方面的具体异常）；咨询领域：鱼缸养护'},
 {id:'new_shrimp_feeding_scope',question:'新入缸的观赏虾有点不对劲，我想先搞清楚进食情况应该观察哪些；用户希望优先检索的方面：进食情况（尚未报告此方面的具体异常）；咨询领域：鱼缸养护'},
] as const;
const results:unknown[]=[];
for(const item of cases){
 const calls:Array<{phase?:string;kind:string;rawResponse:string}>=[];
 const runner=createAquaV2LocalOllamaRunner({maxModelCalls:8,onCall:e=>calls.push(e)});
 const events:AquaV2ShadowEvent[]=[];const start=Date.now();
 for await(const event of runner.runner({question:item.question,history:[]})){
  if(event.type==='result'||event.type==='sources'||event.type==='stage')events.push(event);
 }
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.type==='result');
 assert.ok(result.text.length>50,'dynamic low-risk answer must be useful');
 const audit=auditUncitedAquaV2Claims(result.text,result.citedSourceIds);
 const rawDrafts=calls.filter(e=>e.phase==='completed'&&e.kind==='answer').map(e=>e.rawResponse);
 const row={
  id:item.id,question:item.question,elapsedMs:Date.now()-start,
  modelCalls:runner.getModelCalls(),answer:result.text,citedSourceIds:result.citedSourceIds,
  stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
  rawDrafts:rawDrafts.map(s=>s.slice(0,2600)),
  uncitedAudit:audit.segments,scienceApproval:false,
  noUnsupportedCauseRank:!/(?:更可能是|最可能是|大概率是)/u.test(result.text),
  noUnsupportedMonitoringWindow:!/(?:未来|接下来|今后)\s*(?:\d+|几|两|一两)\s*(?:小时|天|分钟)(?:内)?\s*(?:观察|记录|监测|留意|追踪|其)?/u.test(result.text),
 };
 results.push(row);
 console.log('AQUA_FRESH_QWEN_PRECISION_CASE',JSON.stringify(row).slice(0,6500));
 assert.ok(row.noUnsupportedCauseRank,'uncited causal ranking leaked');
 assert.ok(row.noUnsupportedMonitoringWindow,'unsupported monitoring duration leaked');
}
const destination='evals/aquarium-qa/AQUA_M0_FRESH_UNCITED_CLAIM_PRECISION_QWEN_'+new Date().toISOString().replace(/[-:.]/g,'')+'.json';
fs.writeFileSync(destination,JSON.stringify({results,scienceApproval:false,productionApproval:false},null,2)+'\n');
console.log('AQUA_FRESH_QWEN_PRECISION_PASS '+JSON.stringify({cases:results.length,destination}));
