import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
const expected:Record<string,{retained:number[];withheld:number[];sha:string[]}>={
 care_08:{retained:[1,2],withheld:[],sha:['de8f8af7251ab8d6ce6df7fa18297af5863bce47673e0678f1bd0426b8f847ee','97292fc2864e24b76e20f2fd47e5da6aee21eb015c0806ee3c91cbfb3c6a7fa6']},
 care_09:{retained:[1,2],withheld:[3],sha:['137ac5ccea925d2e3c31bb0f2772c07b72d877e69dff90129fa11525b7d0fab4','1eb4af2ab22517807131879e1f5608a594b215ec76d6adf94d7d419f955c01b7','05be62f4bb5115ecf2ea856abc10aa4cdd7a14aff472bb262c90013734a30b18']},
 care_10:{retained:[],withheld:[1,2,3],sha:['3319bbfbdcecdde9681b895cd828a899132830e5ec1c61ee2037b49a0e8f9272','c18608fb919230406f688660d64d831839ceb6cab29c9d39cfdd70d31c4f8635','c5e00300a809632115502c7d68ddc3ace0591f6e50a3393662c8f4c09f9d932b']},
 care_11:{retained:[],withheld:[1,2,3],sha:['bdacd17eca86aec8a732a88b6ffddc56b643eac3c5f2dcadccb5a143bc389632','5ea0a0ff85c4a81e66f2c87efc3805604de9193b673911ec2652fdc695b5ef0e','d28ceda3622ab2f48c202ad98e1e1b59cb6bda138ae9a3153132526586d2c25d']},
 care_12:{retained:[],withheld:[1,2,3],sha:['c523656cc21b98448c1c11fa365ec6ac0e08056a2e71847faaa91a75c87b1f25','52b825726d79dd9c572098174a7c3848bac58e6216741a1ad9e30f908b144038','88c88a63e9330ba020553f4bce9c696ee18729adcf612db1f299319702940a89']}
};
const expectedStates:{[key:string]:string}={};
for(const [id,e] of Object.entries(expected)){
 const guide=latestCareGuides.find(g=>g.id===id);assert.ok(guide,'Guide must remain canonical');
 for(const n of [...e.retained,...e.withheld]){
  const step=guide.steps[n-1];assert.equal(step.step,n);
  const sha=createHash('sha256').update(fs.readFileSync('public'+step.imageUrl)).digest('hex');
  assert.equal(sha,e.sha[n-1],`original watercolor bytes changed ${id} step ${n}`);
  expectedStates[`${id}:step_${n}`]=e.withheld.includes(n)?'confirmed_caption_conflict_withheld':'source_aligned_original_retained';
 }
}
const registry=JSON.parse(fs.readFileSync('evaluation/product/care-illustration-remediation-registry.v1.json','utf8'));
for(const [key,state] of Object.entries(expectedStates)){
 const item=registry.entries.find((e:{key:string})=>e.key===key);assert.ok(item);assert.equal(item.imageStatus,state,'audited actual image vs registry '+key);
 assert.equal(item.currentUiImageShown,state==='source_aligned_original_retained');
}
assert.ok(registry.counts.confirmedWithheld>=41 && registry.counts.verifiedReusableOriginals>=14 && registry.counts.visibleAwaitingImageAudit<=44,'later visual audit waves may further reduce pending, never reverse this first wave');
assert.equal(registry.counts.sourceActionCandidates,203);
assert.equal(registry.counts.sourceActionHumanApproved,0);
console.log('CARE_ILLUSTRATION_WAVE01_SOURCE=PASS: immutable 14 original hashes, 10 held, 4 retained, 44 pending, 203 unsigned actions');
