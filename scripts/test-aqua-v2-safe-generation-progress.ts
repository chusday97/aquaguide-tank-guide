/**
 * Aqua M0 local-only progress regression. Stream content is intentionally
 * synthetic; no actual model/web call, no public route, no scientific PASS.
 */
import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';

const safeChunk='如果只是短时悬浮的颗粒，可以观察出水附近是否同时变化；不能只凭白浊确认原因。';
const rawDraft=Array(24).fill(safeChunk).join('');
const events=[];
let generatorCalls=0;
for await(const event of runAquaV2LocalModelFirst({question:'为什么鱼缸里的水突然发白？'},{
  assessEvidence:async()=>[],
  stream:async function*(){
    generatorCalls++;
    for(let offset=0;offset<rawDraft.length;offset+=57){
      yield rawDraft.slice(offset,offset+57);
    }
  },
  verifyClaims:async()=>[],
}))events.push(event);
assert.equal(generatorCalls,1,'ordinary question must invoke a generator exactly once');
const progress=events.filter(event=>event.type==='stage'&&event.stage==='generating'
  &&typeof event.detail==='string'&&event.detail.includes('仍待来源与安全核验'));assert.ok(progress.length>=2 && progress.length<=6,
 'long draft must emit bounded real receipt progress while being buffered');
assert.ok(progress.every(event=>!event.detail?.includes(safeChunk)),
 'progress metadata must never disclose unverified draft content');
const reviewIndex=events.findIndex(event=>event.type==='stage'&&event.stage==='reviewing_response');
assert.ok(reviewIndex>=0,'must complete review before displaying the first answer token');
assert.equal(events.slice(0,reviewIndex).filter(e=>e.type==='token').length,0,
 'upstream unverified model tokens must not leak before the safety gate');
const final=events.find(event=>event.type==='result');
assert.ok(final&&final.type==='result');
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text,
 'user-visible tokens must exactly match the final post-gate answer');
assert.equal(events.filter(e=>e.type==='error').length,0);
console.log('AQUA_V2_GENERATION_PROGRESS_WITHOUT_RAW_TOKEN_LEAK_LOCAL_PASS',
 JSON.stringify({receiptUpdates:progress.length,visibleAfterReview:true,realModelCalls:0}));
