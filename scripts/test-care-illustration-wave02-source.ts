import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
const inspected=[
 ['care_19',1,'source_aligned_original_retained','9b83effe6223e323ef252f890c5fbd8c925c990c6e6be78ff08b5bf65caa2b56'],
 ['care_19',2,'confirmed_caption_conflict_withheld','9382f8b758d9831d6659a17cd7be8fbad85d99899fc6ee82a87e9acbfcf05bbe'],
 ['care_19',3,'source_aligned_original_retained','5f79660a8b8b1d703c51f260ef4ed8f4ac3fd14760fd13791824a0b04c3478df'],
 ['care_21',3,'source_aligned_original_retained','20cb794359b3a845a2172e577e97259d4b8c04e8ec8278e689eb84b47349d402'],
 ['care_25',2,'source_aligned_original_retained','8b738299def230c8ad24cbb7f01a73f64e1d0b4d618a00ee7416cce6720f44b9'],
] as const;
const registry=JSON.parse(fs.readFileSync('evaluation/product/care-illustration-remediation-registry.v1.json','utf8'));
for(const [id,n,state,sha] of inspected){
 const g=latestCareGuides.find(x=>x.id===id);assert.ok(g);
 const st=g.steps[n-1];assert.equal(st.step,n);
 assert.equal(createHash('sha256').update(fs.readFileSync('public'+st.imageUrl)).digest('hex'),sha);
 const e=registry.entries.find((x:{key:string})=>x.key===id+':step_'+n);assert.ok(e);
 assert.equal(e.imageStatus,state);
 assert.equal(e.currentUiImageShown,state==='source_aligned_original_retained');
}
assert.ok(registry.counts.confirmedWithheld>=42 && registry.counts.verifiedReusableOriginals>=18 && registry.counts.visibleAwaitingImageAudit<=39,'later waves may further shrink pending count');
assert.equal(registry.counts.sourceActionCandidates,203);
assert.equal(registry.counts.sourceActionHumanApproved,0);
console.log('CARE_ILLUSTRATION_WAVE02_SOURCE=PASS: 5 inspected, 1 withdrawn, 4 retained, originals pinned, 39 pending');
