import assert from 'node:assert/strict';
import '../apps/api/src/aquarium-qa-answer-service';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const questions=[
 '迷你鹦鹉鱼为什么不产卵？',
 '两条已经一起守罐了，但一直没有见到卵。',
 '我昨天看到了鱼卵，今天不见了，那现在该怎么做？',
];
const history:Array<{role:'user'|'assistant';content:string}>=[];
let unexpectedModelCalls=0,unexpectedAssessorCalls=0;
for(let i=0;i<questions.length;i++){
 const events:{stages:string[];sources:Array<{id:string;title:string}>;errors:string[];tokens:string;result?:{text:string;mode:string;citedSourceIds:string[]}}={
  stages:[],sources:[],errors:[],tokens:'',
 };
 for await(const event of runAquaV2Shadow({question:questions[i]!,history:[...history]},{
  assessEvidence:async()=>{unexpectedAssessorCalls++;return [];},
  stream:async function*(){unexpectedModelCalls++;throw new Error('SOURCE_BOUND_FALLBACK_SHOULD_SKIP_UNGROUNDED_MODEL');},
 })){
  if(event.type==='stage')events.stages.push(event.stage);
  if(event.type==='sources')events.sources=event.sources.map(s=>({id:s.id,title:s.title}));
  if(event.type==='token')events.tokens+=event.text;
  if(event.type==='result')events.result={text:event.text,mode:event.mode,citedSourceIds:event.citedSourceIds};
  if(event.type==='error')events.errors.push(event.code);
 }
 assert.equal(events.errors.length,0,'source gap should produce a safe partial answer, not a model failure');
 assert.ok(events.result?.text,'each observed turn must get a useful answer');
 assert.equal(events.result?.mode,'general_unverified');
 assert.deepEqual(events.result?.citedSourceIds,[],'social behavior is not a reproduction citation');
 assert.equal(events.tokens,events.result?.text,'visible output must equal the reviewed final text');
 assert.ok(events.stages.includes('reviewing_response'));
 assert.ok(!events.stages.includes('generating'),'do not call a general model when this exact source gap has a safe boundary');
 assert.ok(events.sources.some(s=>s.id==='B1'&&s.title.includes('仅支持领地/护域，不支持繁殖原因')),
  'show the exact reviewed source with its narrow scope, not as a reproduction citation');
 const answer=events.result!.text;
 assert.doesNotMatch(answer,/(?:几乎可以确定|最常见|26\s*[-–~至]\s*28\s*°?C|\d+\s*(?:个月|天|周)|水温必须|卵就是被吃掉)/u,
  'the safe boundary must not invent unsupported reproductive causes or precise conditions');
 if(i===1)assert.match(answer,/共同守着陶罐还不能确定配对或即将产卵/u);
 if(i===2)assert.match(answer,/不能仅凭卵消失断定被吃掉/u);
 history.push({role:'user',content:questions[i]!},{role:'assistant',content:answer});
}
assert.equal(unexpectedModelCalls,0);
assert.equal(unexpectedAssessorCalls,0,'the exact source-gap fallback must not spend a second model call on irrelevant evidence reranking');
let normalModelCalled=0;
let normalText='';
for await(const event of runAquaV2Shadow({question:'鱼缸水为什么会发白？'},{
 assessEvidence:async()=>[],
 stream:async function*(){normalModelCalled++;yield '先区分短暂悬浮颗粒与持续浑浊，再结合过滤和水质变化观察。';},
})){
 if(event.type==='token')normalText+=event.text;
}
assert.equal(normalModelCalled,1,'unrelated open-ended aquarium questions must still use the model');
assert.ok(normalText.length>20);
console.log('AQUA_V2_SOURCE_BOUND_BREEDING_FALLBACK_PASS 3 history-aware turns safe; no ungrounded model call; unrelated topic still uses model');
