import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';

const question='迷你鹦鹉鱼为什么不产卵？';
let modelCalls=0;
const events=[];
for await(const event of runAquaV2LocalModelFirst({question},{
  assessEvidence:async()=>[],
  stream:async function*(){
    modelCalls++;
    yield '迷你鹦鹉鱼是否已经产卵需要观察，不应仅凭守罐判断配对成功；先记录是否有鱼卵和亲鱼持续守护。';
  },
  // An accidental caller override must not bypass the local model-first policy.
  enableLlmWithSourceBoundBreeding:false,
  enableStructuredAnswerContract:true,
  enableExternalSearch:true,
})){
  events.push(event);
}
assert.equal(modelCalls,1,'ordinary breeding question must use answer generator');
assert.ok(events.some(event=>event.type==='stage'&&event.stage==='generating'));
assert.ok(events.some(event=>event.type==='result'),'must generate a completed response');
assert.ok(!events.some(event=>event.type==='error'));
assert.ok(events.some(event=>event.type==='sources'&&event.sources.some(s=>
  s.id==='B1'&&s.reviewStatus==='reviewed'&&s.title.includes('仅支持领地/护域'))),
  'reviewed social evidence must retain its narrow provenance, not breed authority');
assert.ok(events.some(event=>event.type==='sources'&&event.sources.some(s=>
  s.id==='B1'&&s.citationAllowed===false)),
  'background-only reviewed social evidence must be explicitly non-citable in the SSE contract');
const result=events.find(event=>event.type==='result');
assert.deepEqual(result?.type==='result'?result.citedSourceIds:[],[],'do not cite social behavior as reproduction cause');

let unsafeModelCalls=0;
const urgent=[];
for await(const event of runAquaV2LocalModelFirst({question:'混养时应该加多少药？'},{
  assessEvidence:async()=>[],
  stream:async function*(){unsafeModelCalls++;yield 'never';},
}))urgent.push(event);
assert.equal(unsafeModelCalls,0,'high-risk/compatibility decision stays delegated to deterministic safety');
assert.ok(urgent.some(event=>event.type==='result'&&event.mode==='delegated'));
assert.ok(!fs.readFileSync('apps/api/src/routes/index.ts','utf8').includes('aquarium-qa-v2-local-model-first'),
  'isolated lab must not be mounted in public routes');
console.log('AQUA_V2_LOCAL_MODEL_FIRST_OFFLINE_CONTRACT_PASS');
