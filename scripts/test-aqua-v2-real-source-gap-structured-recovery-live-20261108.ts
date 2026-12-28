/** Archived third REAL Qwen attempt; quality boundary + exact returned answer.
 * This never treats plausible observation as independently scientific review.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseAquaV2StructuredAnswer} from '../apps/api/src/aquarium-qa-v2-structured-answer';
import {recoverAquaV2SourceGapStructuredAnswer}
 from '../apps/api/src/aquarium-qa-v2-source-gap-structured-recovery';
const prefix='evals/aquarium-qa/AQUA_M0_G3_T2_SOURCE_GAP_SAFE_RECOVERY_REAL_20261108_154028559Z';
const data=JSON.parse(fs.readFileSync(prefix+'.json','utf8')) as {
 status:string;calls:number;answer:string;question:string;history:Array<{role:string;content:string}>;
 events:Array<{type:string;text?:string;mode?:string;citedSourceIds?:string[]}>;
};
assert.equal(data.status,'STRUCTURED_LOCAL_REPLIED_CONTENT_HOLD');
assert.equal(data.calls,2);
const userContext=[...data.history.filter(h=>h.role==='user').map(h=>h.content),data.question].join('\n');
const traces=fs.readFileSync(prefix+'.trace.jsonl','utf8').split('\n').filter(Boolean)
 .map(s=>JSON.parse(s) as {kind:string;raw?:string;audit?:{accepted:boolean;citationPermissionsGranted:number}});
const drafts=traces.filter(t=>t.kind==='provider').map(t=>t.raw!);
assert.equal(drafts.length,2);
const initial=parseAquaV2StructuredAnswer(drafts[0]!,[],userContext,false);
const fixed=parseAquaV2StructuredAnswer(drafts[1]!,[],userContext,false);
assert.equal(initial.ok,false);
assert.equal(fixed.ok,false);
const source=traces.find(t=>t.kind==='recovery');
assert.ok(source?.audit?.accepted);
assert.equal(source.audit.citationPermissionsGranted,0);
assert.match(data.answer,/观察重点应放在藻类生长速度与光照时长的关系上/u);
assert.match(data.answer,/记录每日灯光开启时长/u);
assert.doesNotMatch(data.answer,/30分钟|24小时|8小时|换水50%|隔离治疗/u);
assert.doesNotMatch(data.answer,/资料确认|Aqua已审核|\[S\d+\]/u);
assert.doesNotMatch(data.answer,/可能性|营养过剩|硝酸盐偏高|多与局部/u);
const result=data.events.find(x=>x.type==='result');
assert.ok(result);
assert.deepEqual(result.citedSourceIds,[]);
assert.equal(result.text,data.answer);
const directSafe=recoverAquaV2SourceGapStructuredAnswer(drafts[1]!,userContext,false)
 ??recoverAquaV2SourceGapStructuredAnswer(drafts[0]!,userContext,false);
assert.ok(directSafe);
assert.equal(directSafe.recovered.sourceFacts.length,0);
assert.equal(directSafe.recovered.possibilities.length,0);
console.log('AQUA_M0_G3_T2_NEW_REAL_QWEN_SAFE_RECOVERY_EVIDENCE_PASS',JSON.stringify({
 realModelCalls:2,newModelCalls:0,reviewedCitations:0,
 safeObservationAnswer:true,scientificApproval:false,parentM0:'FAILED',
}));
