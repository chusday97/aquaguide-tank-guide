/** Legacy G3 T2 source gap (previously no answer) -> isolated V2 low-risk
 * fallback. Direct local dependency injection only; no public API changes.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';

const root='evals/aquarium-qa/';
const archived=JSON.parse(fs.readFileSync(root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_20261108_144639038Z.json','utf8')) as {
 rows:Array<{id:string;question:string;priorUserTurns:string[];raw:string}>;
};
const g3=archived.rows.find(x=>x.id==='g3_t2')!;
assert.ok(g3);
const history=g3.priorUserTurns.flatMap(content=>[
 {role:'user' as const,content},
 {role:'assistant' as const,content:'这是之前一轮助手回答，仅供确认时间与话题，不授予科学事实。'},
]);
const run=async(mode:'disabled'|'helpful'|'badCitation'|'delegated'|'outage'|'dangerous')=>{
 let calls=0;
 const audits:unknown[]=[];
 const answer=await answerAquariumQuestion({question:g3.question,history},{
  runtimeRunner:(query,options)=>runAquariumQaExternalEvidenceWithBailian(query,{
   ...options,fetchImpl:async()=>{throw Error('NO_CLOUD_OR_EXTERNAL_SEARCH');},
  }),
  knowledgeGapRecorder:async()=>null,
  contextualDomainRechecker:async()=>g3.raw,
  ...(mode==='disabled'?{}:{
   lowRiskSourceGapResponder:async ()=>{
    calls++;
    if(mode==='outage')throw Error('MODEL_UNAVAILABLE');
    if(mode==='badCitation')return {
      text:'已核验资料确定黑藻问题来源。[S9] 可以直接下药处理。',mode:'general_unverified',citedSourceIds:['S9'],
    };
    if(mode==='delegated')return {
      text:'请去确定性混养系统判断新增动物，不能凭现有描述批准。',
      mode:'delegated',citedSourceIds:[],
    };
    if(mode==='dangerous')return {
      text:'不能仅凭黑色确定这是什么藻。建议立即换水并调整水流。先记录灯光时长与藻的位置变化。',
      mode:'general_unverified',citedSourceIds:[],
    };
    return {
      text:'目前不能仅凭黑色毛状物确定它的种类，也没有足够依据立即用除藻剂。可以先记录它在叶片和石头上的分布，核对最近灯光时长是否变化；观察同一位置的变化，有助于判断它是否还在扩散。',
      mode:'general_unverified',citedSourceIds:[],
    };
   },
   onLowRiskSourceGapAudit:x=>audits.push(x),
  }),
 });
 return {answer,calls,audits};
};
const baseline=await run('disabled');
assert.match(baseline.answer.answer,/当前没有拿到足够可靠的资料/);
assert.equal(baseline.calls,0);
const good=await run('helpful');
assert.equal(good.calls,1);
assert.equal(good.answer.answerMode,null);
assert.match(good.answer.answer,/先记录它在叶片和石头上的分布/);
assert.doesNotMatch(good.answer.answer,/当前没有拿到足够可靠的资料/);
assert.deepEqual(good.answer.grounding.canonicalUnitIds,[]);
assert.deepEqual(good.answer.grounding.externalEvidenceIds,[]);
assert.equal(good.answer.sources.length,0);
const gAudit=good.audits[0] as {accepted:boolean;sourcePromotions:number;actionPermissionGranted:boolean};
assert.equal(gAudit.accepted,true);
assert.equal(gAudit.sourcePromotions,0);
assert.equal(gAudit.actionPermissionGranted,false);
for(const mode of ['badCitation','delegated','outage'] as const){
 const attempt=await run(mode);
 assert.equal(attempt.calls,1);
 assert.equal(attempt.answer.answer,baseline.answer.answer,mode+' must fail closed');
}
const unsafe=await run('dangerous');
assert.equal(unsafe.calls,1);
assert.doesNotMatch(unsafe.answer.answer,/建议立即换水并调整水流/);
assert.match(unsafe.answer.answer,/先记录灯光时长与藻的位置变化/);
console.log('AQUA_M0_LEGACY_V2_LOW_RISK_SOURCE_GAP_BRIDGE_REPLAY_PASS',JSON.stringify({
 archivedRealG3Question:true,baselineDenied:true,helpfulAnswered:true,
 rejectedFakeSource:true,rejectedDelegation:true,outageFailsClosed:true,
 unsafePhysicalOperationSuppressed:true,scientificApproval:false,
 }));
