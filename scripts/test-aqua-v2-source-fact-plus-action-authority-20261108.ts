/** Actual reviewed canonical species fact may coexist with a denied
 * operational plan. Verbatim archived Qwen output, no new model calls.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const data=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json','utf8'),
);
assert.equal(data.rows.length,3);
const question=data.rows[1].question;
const history=[
 {role:'user' as const,content:data.rows[0].question},
 {role:'assistant' as const,content:data.rows[0].answer},
];
let selected:string|null=null;
const events=[];
for await(const event of runAquaV2Shadow({question,history},{
 enableActionAuthorityPilot:true,
 assessEvidence:async(_q,candidates)=>{
  const chosen=candidates.find(x=>x.knowledgeId==='species:sp_0431:socialBehavior');
  assert.ok(chosen,'real canonical reviewed social behavior must be retrieved');
  selected=chosen.id;return [chosen.id];
 },
 verifyClaims:async(claims,sources)=>{
  const quote='建议至少 8–10 条成群饲养';
  const target=sources.find(s=>s.id===selected);
  assert.ok(target&&target.text.includes(quote));
  return claims.filter(c=>c.sourceId===selected&&c.text.includes('8–10'))
   .map(c=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,supported:true,quote}));
 },
 stream:async function*(){yield data.rows[1].answer;},
 classifyStockingIntent:async()=>JSON.stringify({operation:'add_livestock'}),
}))events.push(event);
const final=events.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.ok(selected&&final.citedSourceIds.includes(selected),
 'verified structured grouping fact must survive separately from action decision');
assert.match(final.text,/最低群体数为 \*\*8 条\*\*/u);
assert.match(final.text,/不建议直接增加鱼只/u);
assert.doesNotMatch(final.text,/再分次谨慎扩充|确认环境稳定后，再分次/u);
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
console.log('AQUA_REVIEWED_GROUP_FACT_WITH_SEPARATE_STOCKING_AUTHORITY_PASS',JSON.stringify({
 realArchivedTurns:1,citation:selected,domainPermission:false,modelCalls:0,scientificApproval:false,
}));
