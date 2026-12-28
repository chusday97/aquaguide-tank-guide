import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

const candidates:Record<string,string[]> = {
  care_13:['1d0e69b0dc74a147b928ca00ea71c4e916292a73211b51ceb534b5a3f6675ac7','451e04638314d6db1c150b9df9acf7e60bd680a8bebd92b2ff6f1a3a06ac053d','16b9c0ef6757d745d805dc4c5cd617054b68f2688ac9f5c3b714d9b5e88f9bd3'],
  care_14:['f397e0a873f2ad1be0ee627914845da10f0cb87205ff712c027ebca9b4b40059','8717400cde5de6725335b67bd4531edd90b2c0c3419fffccc27dcfabb93c0d61','90d399b14b27ca8909289e7d286e92cbaebf4c61be11410cad2f6bc66f5f6502'],
  care_15:['16271135336533e3ffa9a14106cdb2cec51070a7475f7efc587cc304b152ad40','fe185e3be0a61eea12fffb7e313a2ff70eecc5e423d007cd1011be69908bdebc','b92b2b9ae0b513091aa295ef41ad735a2afdc1cf6ab5b9f305f481b923ced0ed'],
  care_22:['831c3457e63e635ece9626cbc367c609bebfb25056fb4d498f08978babea684b','9c25ab86cab33ef5e0d863a2e54d66855e2a8c495c06987a4af0569fe61eecfe','af6d81fb5bad5cd90bf54f42751f486915306fc2717f68cb8f4221a9d52e512c'],
  care_23:['cc52522a07a701cb08deb6d3a8ba960dea91a8b71eac74db84c1cc114e147c30','2b7ba95b03393965454ee85ef981fcd5b2e30d6bf92a97054067a1798e8f1e7e','d906258c40da10cdb8db2ec51a8b9242a04d61f677a6a42fdaa0a189fad4fe31'],
  care_24:['5055c5fd0c419aa1c4b0c630f3811df41a0a4bd607a2b52d8ba5f46d74ee79eb','f02374e08ecb0ea44b24726e77f1d0e24682d1ca807c0bd48b98ac1edd963dff','d296881c9bdcb30865712aa66686efe715825564e0df7bcd58476a07d02537da']
};
const registry = JSON.parse(fs.readFileSync('evaluation/product/care-illustration-remediation-registry.v1.json','utf8'));
for(const [id,expectedHashes] of Object.entries(candidates)){
  const guide=latestCareGuides.find(x=>x.id===id);
  assert.ok(guide,id+' source authoritative Guide exists');
  assert.equal(guide.steps.length,3);
  for(let n=1;n<=3;n++){
    const step=guide.steps[n-1];
    assert.equal(step.step,n);
    const sha=createHash('sha256').update(fs.readFileSync('public'+step.imageUrl)).digest('hex');
    assert.equal(sha,expectedHashes[n-1],id+' original Step'+n+' SHA must stay immutable');
    const entry=registry.entries.find((x:{key:string})=>x.key===id+':step_'+n);
    assert.ok(entry,id+':step_'+n+' is in registry');
    assert.equal(entry.sourceImageSha256,sha);
    assert.equal(entry.imageStatus,'confirmed_caption_conflict_withheld',id+' Step'+n+' requires actual hold, no silent white-list');
    assert.equal(entry.currentUiImageShown,false,id+' Step'+n+' must not be shown');
    assert.ok(entry.proposedChineseCaption && entry.imageBrief && entry.reason,'must record exact reason and future art brief');
  }
}
const c=registry.counts;
assert.ok(c.confirmedWithheld>=60 && c.visibleAwaitingImageAudit<=21 && c.verifiedReusableOriginals>=18,
  'future batches may reduce pending; wave03 18 holds cannot be reverted');
assert.equal(c.newCandidateVisualHold,3);
assert.equal(c.sourceActionCandidates,203);
assert.equal(c.sourceActionHumanApproved,0);
console.log('CARE_ILLUSTRATION_WAVE03_SOURCE=PASS: 18 historic source JPG hashes preserved, 18 confirmed unsafe captions held, 21 or fewer pending, 0 expert-reviewed');
