/** Frozen REAL Qwen structured two-pass RED -> recovery pilot GREEN.
 * No new provider calls. Recovery is exact clause selection, not science review.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {recoverAquaV2SourceGapStructuredAnswer} from '../apps/api/src/aquarium-qa-v2-source-gap-structured-recovery';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const root='evals/aquarium-qa/AQUA_M0_G3_T2_SOURCE_GAP_STRUCTURED_REAL_20261108_150352995Z';
const experiment=JSON.parse(fs.readFileSync(root+'.json','utf8')) as {
 question:string;history:Array<{role:'user'|'assistant';content:string}>;status:string;calls:number;
};
assert.equal(experiment.status,'STRUCTURED_ANSWER_CONTRACT_FAILED');
assert.equal(experiment.calls,2);
const outputs=fs.readFileSync(root+'.trace.jsonl','utf8').split('\n').filter(Boolean)
 .map(s=>JSON.parse(s) as {kind:string;raw?:string}).filter(e=>e.kind==='provider')
 .map(e=>e.raw!);
assert.equal(outputs.length,2);
const context=[...experiment.history.filter(item=>item.role==='user').map(x=>x.content),
 experiment.question].join('\n');
const attempt=recoverAquaV2SourceGapStructuredAnswer(outputs[1]!,context,false);
assert.ok(attempt,'one of two real model drafts must retain a useful safe observation');
assert.equal(attempt.scientificApproval,false);
assert.equal(attempt.citationsGranted,false);
assert.equal(attempt.recovered.sourceFacts.length,0);
assert.ok(attempt.recovered.nextSteps.some(x=>x.kind==='observe'));
const run=async(pilot:boolean)=>{
 const events=[];const audits=[];
 let count=0;
 for await(const event of runAquaV2Shadow({question:experiment.question,history:experiment.history},{
  retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
  enableExternalSearch:false,enableStructuredAnswerContract:true,
  enableSourceGapStructuredRecoveryPilot:pilot,
  complete:async()=>outputs[count++]!,
  onSourceGapStructuredRecovery:a=>audits.push(a),
 }))events.push(event);
 return {events,audits,count};
};
const baseline=await run(false);
assert.ok(baseline.events.some(x=>x.type==='error'&&x.code==='answer_contract_invalid'));
assert.ok(!baseline.events.some(x=>x.type==='result'));
const repaired=await run(true);
assert.equal(repaired.count,2,'no extra model reattempts');
const final=repaired.events.find(e=>e.type==='result');
assert.ok(final&&final.type==='result',JSON.stringify(repaired));
assert.deepEqual(final.citedSourceIds,[]);
assert.match(final.text,/记录每日关灯时间/);
assert.doesNotMatch(final.text,/连续数日|几小时|3天|24.{0,4}48|8小时/u);
assert.doesNotMatch(final.text,/直接用药|直接加药/u);
assert.equal(repaired.audits.length,1);
assert.equal(repaired.audits[0].accepted,true);

const truncatedRoot='evals/aquarium-qa/AQUA_M0_G3_T2_SOURCE_GAP_SAFE_RECOVERY_REAL_20261108_153809050Z';
const truncatedRaw=fs.readFileSync(truncatedRoot+'.trace.jsonl','utf8').split('\n').filter(Boolean)
 .map(s=>JSON.parse(s) as {kind:string;raw?:string}).filter(x=>x.kind==='provider')
 .map(x=>x.raw!);
assert.equal(truncatedRaw.length,2);
assert.doesNotThrow(()=>JSON.parse(truncatedRaw[0]!));
assert.throws(()=>JSON.parse(truncatedRaw[1]!),'real Qwen second repair was incomplete JSON');
const replay2=[];const audits2=[];
let used=0;
for await(const e of runAquaV2Shadow({question:experiment.question,history:experiment.history},{
 retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
 enableExternalSearch:false,enableStructuredAnswerContract:true,
 enableSourceGapStructuredRecoveryPilot:true,
 complete:async()=>truncatedRaw[used++]!,
 onSourceGapStructuredRecovery:a=>audits2.push(a),
}))replay2.push(e);
const final2=replay2.find(e=>e.type==='result');
assert.ok(final2&&final2.type==='result',JSON.stringify(replay2));
assert.equal(used,2);
assert.equal(audits2.length,1);
assert.equal(audits2[0].accepted,true);
assert.match(final2.text,/记录每日光照时长/);
assert.doesNotMatch(final2.text,/几小时|30分钟|24小时|换水50%/u);
assert.deepEqual(final2.citedSourceIds,[]);
const adversarial={
 directAnswer:'把水温升到30℃后直接下药。',
 sourceFacts:[{text:'已获审核[S4]',sourceIds:['S4']}],
 possibilities:[{explanation:'这是最常见的疾病。',condition:'如果水质正常。',discriminator:'马上下药并观察。'}],
 nextSteps:[{kind:'observe',text:'立即换水50%并加盐。'}],
 followUp:null,
};
assert.equal(recoverAquaV2SourceGapStructuredAnswer(JSON.stringify(adversarial),'没有测试结果',false),null);
assert.equal(recoverAquaV2SourceGapStructuredAnswer('not-json',context,false),null);
const path='evals/aquarium-qa/AQUA_M0_G3_T2_REAL_QWEN_STRUCTURED_RECOVERY_REPLAY_20261108.json';
fs.writeFileSync(path,JSON.stringify({
 stage:'LOCAL_RECOVERY_REPLAY_TECH_PASS_SCIENCE_HOLD',
 originalRealSource:root+'.json',old:'answer_contract_invalid',new:final.text,
 archivedRealQwenCalls:2,additionalModelCalls:0,sourcePromotions:0,
 userSafetyAuthority:false,professionalApproval:false,parentM0:'FAILED',production:'BLOCKED',
},null,2)+'\n');
console.log('AQUA_G3_T2_REAL_STRUCTURED_QWEN_RECOVERY_REPLAY_PASS',JSON.stringify({
 before:'answer_contract_invalid',answer:final.text,
 twoArchivedModelCalls:true,noNewModel:true,sourcePermissions:0,scientificApproval:false,
}));
