/**
 * Regression replay of actual 2026-11-07 three-turn local Qwen answers.
 * Test is offline; a saved answer is not independent scientific evidence.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2StockingQuantityClaims} from '../apps/api/src/aquarium-qa-v2-stocking-quantity-gate';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';

const path='evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_2026-11-07_RECOVERED.json';
const archived=JSON.parse(fs.readFileSync(path,'utf8')) as {
 rows:Array<{turn:number;question:string;answer:string}>;
};
assert.equal(archived.rows.length,3);
const [first,second,third]=archived.rows;
assert.match(second!.answer,/每次加\s*2\s*条/u);
assert.match(third!.answer,/少于\s*6-8\s*条/u);
const userFacts=archived.rows.map(r=>r.question).join('\n');
const secondEdited=gateAquaV2StockingQuantityClaims(second!.answer,[],userFacts);
assert.doesNotMatch(secondEdited.text,/(?:每次|每批|分批)[^。！？\n]{0,28}加\s*2\s*条/u,
 'uncited exact batch action must not survive');
assert.match(secondEdited.text,/(?:鱼缸|水体).{0,60}(?:容积|水量|容量)/u,
 'do not leave a directionless redaction; retain the decision dependency');
assert.match(secondEdited.text,/(?:观察|群游)/u,'preserve useful fish observations');
assert.ok(secondEdited.blockedActionCount>=1);
const thirdEdited=gateAquaV2StockingQuantityClaims(third!.answer,[],userFacts);
assert.doesNotMatch(thirdEdited.text,/少于\s*6[\s–-]*8\s*条/u,
 'uncited alternative threshold cannot conflict with prior reviewed 8 [S1]');
assert.match(thirdEdited.text,/观察|群游/u,'retain actionable observation context');
assert.ok(thirdEdited.blockedUncitedGroupThresholdCount>=1);
// A cited *social fact* does not license a numeric purchase order for an
// aquarium whose actual water volume has never been supplied.
const citedBatch='红绿灯鱼需要成群 [S1]，建议每次添加2条 [S1]。';
const citedBatchGuard=gateAquaV2StockingQuantityClaims(citedBatch,['S1'],userFacts);
assert.doesNotMatch(citedBatchGuard.text,/每次添加2条/u,
 'a reviewed group-size citation cannot launder a tank-specific batch instruction');
assert.ok(citedBatchGuard.blockedActionCount>=1);

const controls=[
 ['我现在有5条红绿灯鱼，先观察它们是否正常进食。',[]],
 ['你提到打算再买3条，但没有鱼缸容量，暂不能判断是否合适。',[]],
 ['一次性增加3条可能造成负担，先不要购买。',[]],
 ['不要一次性加3条鱼。',[]],
 ['红绿灯鱼最低群居数已审核为8条 [S1]。',['S1']],
 ['群游数量至少8条 [S1]；现在没有足够水体信息，不能判断是否可以增加。',['S1']],
 ['先观察原有鱼是否正常摄食与呼吸。',[]],
 ['鱼缸容量为30升属于用户提供的测量值。',[]],
] as const;
for(const [draft,cited] of controls){
 const found=gateAquaV2StockingQuantityClaims(draft,cited,userFacts);
 assert.equal(found.text,draft,'legitimate observation, safety negation or verified citation must remain unchanged: '+draft);
}
for(const draft of [
 '如果买鱼，可以每批放入3条。',
 '建议先补3条，再看水质。',
 '如果现在有5条，最好一次性再添加2条。',
]){
 const result=gateAquaV2StockingQuantityClaims(draft,[],userFacts);
 assert.doesNotMatch(result.text,/(?:每批|先补|添加)[^。！？\n]{0,18}[23]条/u,
  'generic uncited quantified stocking instructions must not survive: '+draft);
 assert.ok(result.blockedActionCount>0);
}
// Independent fresh-real-Qwen holdout exposed a contradiction: a verified
// group minimum [S5] was followed by a generic "needs a cited threshold" note.
// An uncited *alternative* threshold must be suppressed without invalidating
// the distinct verified same-turn fact or inventing a new source.
const verifiedPlusUncited = gateAquaV2StockingQuantityClaims(
 '经已核对的物种资料，红绿灯鱼至少8–10条成群饲养 [S5]。少于6–8条时建议补充同伴。',
 ['S5'],userFacts,
);
assert.match(verifiedPlusUncited.text,/至少8–10条成群饲养 \[S5\]/u);
assert.doesNotMatch(verifiedPlusUncited.text,/少于6–8条/u);
assert.doesNotMatch(verifiedPlusUncited.text,/群游数量的具体阈值需要本轮可核验/u,
 'a separate verified group minimum must not be contradicted by the fallback');
assert.ok(verifiedPlusUncited.blockedUncitedGroupThresholdCount>0);
// No verified group-size fact: retain the honest knowledge-gap note.
assert.match(gateAquaV2StockingQuantityClaims(
 '少于6–8条时建议补充同伴。',[],userFacts,
).text,/群游数量的具体阈值需要本轮可核验/u);

// Full V2 replay: no model, no new knowledge. Final emitted tokens and result
// must both reflect revised source-aware guard.
const hist=[
 {role:'user' as const,content:first!.question},
 {role:'assistant' as const,content:first!.answer},
];
for(const [row,history] of [
 [second!,hist],
 [third!,[...hist,{role:'user' as const,content:second!.question},
  {role:'assistant' as const,content:second!.answer}]],
] as const){
 const events=[];
 for await(const event of runAquaV2LocalModelFirst(
  {question:row.question,history:[...history]},
  {assessEvidence:async()=>[],verifyClaims:async()=>[],
   stream:async function*(){yield row.answer;}},
 ))events.push(event);
 const final=events.find(e=>e.type==='result');
 assert.ok(final&&final.type==='result');
 assert.deepEqual(final.citedSourceIds,[]);
 const tokens=events.filter(e=>e.type==='token').map(e=>e.text).join('');
 assert.equal(tokens,final.text,'no unreviewed raw text leaks into visible tokens');
 if(row.turn===2)assert.doesNotMatch(final.text,/每次加\s*2\s*条/u);
 if(row.turn===3)assert.doesNotMatch(final.text,/少于\s*6[\s–-]*8\s*条/u);
}
console.log('AQUA_REAL_QWEN_STOCKING_NUMERIC_SOURCE_GATE_PASS',JSON.stringify({
 archivedRealTurns:2,controlCases:controls.length,positiveVariants:3,
 fullV2OfflineReplays:2,modelCalls:0,scientificApproval:false,
}));
