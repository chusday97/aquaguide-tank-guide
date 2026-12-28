import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

const checks:Record<string,{sha:string[];retained:number[]}> = {
  care_26:{sha:['9fb3d5f70afd2de1e0a2953e0170e01c4dc23d4a34a374ea4d24a77782fcbcb4','62c4d028f1ad90b9edc0afeff4477d4daa8a29773deea362e79f6ef43a6deb73','106b7849bb08ebfaf56a396de45be1fd6cf836add06f23b7bd27be9ffce6ba06'],retained:[]},
  care_27:{sha:['7a746284c5c21a5c8bfc2c079054bcea4e4a36cec8fdc6df0c9d4da3aedd7248','10219bc400ece15fb2400457c87c83b73e0f5bfa80643b658302ea760c08b5ec','a43b20a715e3e4cb5b89e7b8006b2160e2007f9f2252896fe3e9dffa9d7c1766'],retained:[]},
  care_28:{sha:['ffa7dc847702f889bb719d3ab5613959991e8dce85f52a14c4f8be56dcd554f1','de0434cbe0eca3a1d50b63e670b8b6158dc18a17e49de0e541fa69fd92abeea4','ce3b3dd1fa1bf2c2a16ffa02eaeb588d7788c6d5540b735802222a40e2434048'],retained:[]},
  care_30:{sha:['5f83c2814fa957bb21e826f23dc72f8c1622f6a4f158708feaf848d1e43939d3','f6ad1bb21368a6b9f99f86f33785ff831c2f8b68842130acf04d1abcb040c560','91e31410819ef5be00055da370f14c9b7a5eebeb71de43d65b4dead7e292f367'],retained:[]},
  care_31:{sha:['56b50e2f46af08ec37a1fbd27d36ae03a97333401991c13aa4ae3738bd2413ef','7b7335f7dd57efe0abddc9882a5d787e3f7cd73a25ea3133db7284ca43752c59','42794361d64a8eb25b7a92733be853d84d24e482bd40e751a62f5111c33bec19'],retained:[]},
  care_32:{sha:['4fd776c2a0b4fedf98f09c4cd9a2fd2a82358d54e4e09655ff5a019104c0a2e0','9bf5ab0461a284a9227db1d4a50d403a58e431d270d31809b823b145812ac2d7','61cdea3527daa819c18fcc70c7f67afe57df1877f6064e369652ecb86de3bf52'],retained:[3]},
  care_33:{sha:['fb77045ea8cb1b138433e78ee32540edd81d13a04e00e21d5f9b3f33b4dbc98a','3bbf400c29f49588d6bcc32a079d0117732dbe5d876145e96ff974003971e3e5','08d44fed446ef32665d88d921c298e6373aef5ba765da0214c145e3623dcb5d9'],retained:[3]},
};
const registry=JSON.parse(fs.readFileSync('evaluation/product/care-illustration-remediation-registry.v1.json','utf8'));
let withdrawn=0,kept=0;
for(const [id,spec] of Object.entries(checks)){
  const guide=latestCareGuides.find(g=>g.id===id);
  assert.ok(guide,id+' authoritative current source exists');
  for(let n=1;n<=3;n++){
    const step=guide.steps[n-1];
    assert.equal(step.step,n);
    const digest=createHash('sha256').update(fs.readFileSync('public'+step.imageUrl)).digest('hex');
    assert.equal(digest,spec.sha[n-1],id+' step'+n+' archival bytes altered');
    const e=registry.entries.find((e:{key:string})=>e.key===id+':step_'+n);
    assert.ok(e);
    const good=spec.retained.includes(n);
    assert.equal(e.imageStatus,good?'source_aligned_original_retained':'confirmed_caption_conflict_withheld');
    assert.equal(e.currentUiImageShown,good);
    if(good){kept++;assert.match(e.reason,/逐张|核对|可保留|已直接检查/);}
    else {withdrawn++;assert.ok(e.reason && e.proposedChineseCaption && e.imageBrief);}
  }
}
assert.deepEqual([withdrawn,kept],[19,2]);
const c=registry.counts;
assert.deepEqual([c.confirmedWithheld,c.newCandidateVisualHold,c.visibleAwaitingImageAudit,c.verifiedReusableOriginals],[79,3,0,20]);
assert.equal(c.sourceActionCandidates,203);
assert.equal(c.sourceActionHumanApproved,0);
console.log('CARE_ILLUSTRATION_WAVE04_SOURCE=PASS 21 original hashes, 19 newly withheld, 2 retained, 0 unaudited; 203 unreviewed actions');
