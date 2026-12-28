import assert from 'node:assert/strict';
import {projectAquaVerifiedQwenPrefixes} from './aqua-rag-m0-atomic-entailment';

// Projector regression only: simulated verdicts do not confer original-source
// authority. Production verdicts come from parseAquaAtomicReview.
const evidenceText='公开资料指出隔膜泵振动可能使泵体与柜体接触并发出声音';
const raw=(parts:string[])=>JSON.stringify({claims:[{
 factId:'source:demo',kind:'cause',text:parts.join('，')+'。'
}],nextCheck:''});
const verdict=(parts:{text:string;valid:boolean;sourceProven:boolean}[])=>({
 approvals:new Map(),reviewedParts:parts.length,
 rejectedParts:parts.filter(p=>!p.valid).length,
 verifiedParts:parts.map((p,i)=>({
  claimIndex:0,partIndex:i,text:p.text,valid:p.valid,sourceProven:p.sourceProven,
  quoteSpan:p.sourceProven?'Original original publisher causal excerpt.':'',
  scopeSpan:p.sourceProven?'隔膜泵振动可能使泵体与柜体接触并发出声音':''
 }))
});
const bad='某些设备的声音或许与未经核实的材料变化有关';
const source={text:evidenceText,valid:true,sourceProven:true};
const projected=projectAquaVerifiedQwenPrefixes(
 raw([bad,evidenceText]),verdict([{text:bad,valid:false,sourceProven:false},source]));
assert.ok(projected,'separately proven, standalone later source fact must survive an unrelated rejected leading clause');
assert.doesNotMatch(projected!.raw,/未经核实|材料变化/u);
for(const unsafeLeading of ['如果这台设备已经坏了','这台设备肯定故障','这条鱼已经死亡','但它不一定响','你观察到设备已经短路']){
 const rejected=projectAquaVerifiedQwenPrefixes(raw([unsafeLeading,evidenceText]),
  verdict([{text:unsafeLeading,valid:false,sourceProven:false},source]));
 assert.equal(rejected?.retainedClaims??0,0,
  'a dropped premise, negation or personal conclusion must not create an independently cited fact');
}
assert.equal(projected!.retainedClaims,1);
assert.equal(projected!.approvals.size,1,'projection must retain only the independently proven clause');
for(const dependent of ['因此这台气泵已经损坏','如果它碰到柜体','这就说明它已经故障']){
 const result=projectAquaVerifiedQwenPrefixes(raw([bad,dependent]),
  verdict([{text:bad,valid:false,sourceProven:false},
   {text:dependent,valid:true,sourceProven:true}]));
 assert.equal(result,null,'a context-dependent fragment is never salvaged even if a reviewer incorrectly labels it source-proven');
}
assert.equal(projectAquaVerifiedQwenPrefixes(
 raw([bad,evidenceText]),
 verdict([{text:bad,valid:false,sourceProven:false},
  {text:evidenceText,valid:true,sourceProven:false}])),null,
 'a valid USER-only or source-unproven clause cannot acquire a publisher citation');
console.log('AQUA_G3_INDEPENDENT_STANDALONE_CLAUSE_RECOVERY_PASS');
