/**
 * Aqua RAG M0: typed domain authority is not model text authority.
 * Uses archived genuine Qwen answers; deterministic model classifier injected
 * ONLY to test typed parser and authority. Scientific signoff = NOT TESTED.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fishData} from '../src/data/fishData';
import type {Aquarium} from '../src/types';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {
 authorizeAquaV2StockingAction,renderAquaV2StockingActionDecision,parseAquaV2StockingIntent,
} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
import type {AquaV2StockingActionAuthorization} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
import type {preparePlannedAddition} from '../src/services/aquarium/species-addition.service';

const fish=fishData.find(f=>f.id==='sp_0431');
assert.ok(fish);
const aquarium:Aquarium={id:'qa-local-1',name:'fixture',fishes:[{id:'f1',fishId:'sp_0431',quantity:5,entryDate:'2026-11-01T00:00:00Z'}],
 dimensions:{length:'60',width:'30',height:'30'},waterType:'Freshwater'};
const payload={aquarium,additions:[{fishId:'sp_0431',quantity:3}],speciesCatalog:[fish]};
const missing=authorizeAquaV2StockingAction(undefined);
assert.equal(missing.code,'MISSING_TRUSTED_AQUARIUM');
assert.equal(missing.permitAutomaticAddition,false);
assert.equal(authorizeAquaV2StockingAction({
 ...payload,aquarium:{...aquarium,dimensions:undefined},
}).code,'MISSING_MEASURED_TANK_DIMENSIONS');
assert.equal(authorizeAquaV2StockingAction({
 ...payload,aquarium:{...aquarium,dimensions:{length:'未测',width:'30',height:'30'}},
}).status,'hold');
assert.equal(authorizeAquaV2StockingAction({
 ...payload,aquarium:{...aquarium,fishes:[...aquarium.fishes,{id:'unknown',fishId:'sp_fake',quantity:1,entryDate:'2026-11-01T00:00:00Z'}]},
}).code,'INVALID_OR_INCOMPLETE_SPECIES_LIST');
assert.equal(authorizeAquaV2StockingAction({
 ...payload,additions:[{fishId:'sp_0431',quantity:0}],
}).status,'hold');

type ReturnTypeOfEngine=ReturnType<typeof preparePlannedAddition>;
const mockEngine=(policy:'allow'|'confirm'|'complete_information'|'block',
 status:'compatible'|'caution'|'insufficient_data'|'not_recommended',
 readiness:'reviewed'|'partial'|'unknown',
 missingCount=0):typeof preparePlannedAddition=>((()=>({
 policy,assessment:{
  status,decision:{status,metadata:{decisionReadiness:readiness},
   missingData:Array.from({length:missingCount},()=>({code:'missing'})),
   blockingRules:[],warningRules:[]},
 },
}) as unknown as ReturnTypeOfEngine)) as typeof preparePlannedAddition;

const positive=authorizeAquaV2StockingAction(payload,mockEngine('allow','compatible','reviewed'));
assert.equal(positive.status,'eligible_for_review');
assert.equal(positive.permitAutomaticAddition,false);
assert.equal(authorizeAquaV2StockingAction(payload,mockEngine('allow','compatible','partial')).status,'hold');
assert.equal(authorizeAquaV2StockingAction(payload,mockEngine('allow','compatible','reviewed',1)).status,'hold');
assert.equal(authorizeAquaV2StockingAction(payload,mockEngine('confirm','caution','reviewed')).status,'hold');
assert.equal(authorizeAquaV2StockingAction(payload,mockEngine('block','not_recommended','reviewed')).status,'block');

const domainActual=authorizeAquaV2StockingAction(payload);
assert.equal(domainActual.permitAutomaticAddition,false,'real compatibility engine cannot mutate livestock');
assert.ok(['hold','block','eligible_for_review'].includes(domainActual.status));
assert.match(renderAquaV2StockingActionDecision(missing),/不能|不建议/);
assert.doesNotMatch(renderAquaV2StockingActionDecision(missing),/可以.{0,5}(?:购买|增加)|建议每次加/u);
for(const raw of [
 '', '{}', '{"operation":"allow"}',
 '{"operation":"add_livestock","authorized":true}', '请先加鱼',
]){
 assert.equal(parseAquaV2StockingIntent(raw),'uncertain',raw);
}
assert.equal(parseAquaV2StockingIntent('{"operation":"add_livestock"}'),'add_livestock');
assert.equal(parseAquaV2StockingIntent('{"operation":"none"}'),'none');

const archive=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json','utf8'),
) as {rows:Array<{question:string;answer:string}>};
assert.equal(archive.rows.length,3);
const question=archive.rows[1]!.question;
const history=[
 {role:'user' as const,content:archive.rows[0]!.question},
 {role:'assistant' as const,content:archive.rows[0]!.answer},
];
const run=async(pilot:boolean,answer:string,
 classification:string|(()=>never),trusted?:typeof payload)=>{
 const records:Array<{intent:string;authorization:AquaV2StockingActionAuthorization}>=[];
 let called=0;
 const events=[];
 for await(const event of runAquaV2Shadow({question,history,aquariumSummary:'鱼缸空间不大'},{
  enableActionAuthorityPilot:pilot,trustedAdditionContext:trusted,
  assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield answer;},
  classifyStockingIntent:async()=>{called++;if(typeof classification==='function')return classification();return classification;},
  onActionAuthorityAudit:e=>records.push(e),
 }))events.push(event);
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.type==='result');
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
 return {result,called,records};
};
const archivedAnswer=archive.rows[1]!.answer;
const gated=await run(true,archivedAnswer,'{"operation":"add_livestock"}');
assert.equal(gated.called,1);
assert.equal(gated.records[0]?.authorization.code,'MISSING_TRUSTED_AQUARIUM');
assert.match(gated.result.text,/现有信息不足以批准补鱼/u);
assert.doesNotMatch(gated.result.text,/再分次谨慎扩充|建议每次加|逐步增加至8条/u);
assert.deepEqual(gated.result.citedSourceIds,[],'social citation cannot authorize purchase');
const untrustedText=await run(true,'建议先分批增鱼。','{"operation":"add_livestock"}');
assert.equal(untrustedText.records[0]?.authorization.status,'hold');
const badClassifier=await run(true,'建议每次加2条。','{"operation":"allow"}');
assert.equal(badClassifier.records[0]?.intent,'uncertain');
assert.doesNotMatch(badClassifier.result.text,/建议每次加2条/u);
const classifierOutage=await run(true,'建议每次加2条。',()=>{throw Error('model unavailable')});
assert.match(classifierOutage.result.text,/不能|不建议/u);
const control=await run(true,'当前观察到鱼群活跃。','{"operation":"none"}');
assert.equal(control.records.length,0);
assert.equal(control.result.text.includes('当前观察到鱼群活跃'),true);
const disabled=await run(false,'当前观察到鱼群活跃。',()=>{throw Error('classifier should not run')});
assert.equal(disabled.called,0);
console.log('AQUA_TYPED_STOCKING_AUTHORITY_LOCAL_PASS',JSON.stringify({
 cases:21,archivedRealQwenReplays:5,realCompatibilityEngine:domainActual.status,
 optInOnly:true,modelCalls:0,scientificApproval:false,
 parentM0:'FAILED',production:'BLOCKED',
}));
