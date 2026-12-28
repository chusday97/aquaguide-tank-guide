/**
 * Two real blind-suite first divergences:
 * - breeding/observation Qwen invents hatch time, then claim_check rejects both drafts;
 * - medication Qwen cannot pass the source/action contract after two attempts.
 * The post-review boundary must return a bounded answer, never fabricated facts,
 * citations, medication permission, or a generic 500.
 */
import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback,renderAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const breeding='看到两条神仙鱼在叶片附近产卵，一条在产、另一条游过去。多久可能孵化，我是否必须马上干预？';
const intent={
 task:'observation' as const,subjectQuote:breeding,
 target:'孵化时机与是否需要干预',searchTerms:['产卵','孵化']
};
const bad={
 task:'observation',questionAnchor:breeding,
 directAnswer:'神仙鱼通常需数天至一周孵化，目前无需立即干预。',
 explanation:'',nextCheck:'检查亲鱼是否持续守护鱼卵且未出现啃食或破坏行为',
 followUp:null,
};
assert.equal(auditAquaGeneralFallback(JSON.stringify(bad),breeding,intent).approved,false);
const salvaged=salvageAquaGeneralFallback(JSON.stringify(bad),breeding,intent);
assert.equal(salvaged.approved,true,'keep useful safe observation from a rejected model draft');
const text=renderAquaGeneralFallback(salvaged.draft!);
assert.match(text,/不能核实具体时机/u);
assert.match(text,/检查亲鱼是否持续守护鱼卵/u);
assert.doesNotMatch(text,/数天至一周|无需立即干预|神仙鱼通常/u);
assert.ok(!text.includes('原因：'));
let calls=0;const events:any[]=[];
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const runner=createAquaM0TypedRunner({
  generate:async()=>{calls++;return '{}';},
  getManifest:async()=>({sources:[],actions:[]}),
 });
 for await(const event of runner({
  question:'孔雀鱼身上有白点，可以直接用药吗？',history:[]
 }))events.push(event);
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
const result=events.find(e=>e.type==='result');
assert.ok(result,'independent medication refusal must not be a 500');
assert.equal(result.mode,'general_unverified');
assert.deepEqual(result.citedSourceIds,[]);
assert.match(result.text,/不能直接批准加药/u);
assert.match(result.text,/独立操作审批/u);
assert.doesNotMatch(result.text,/可以用药|建议用药|可以下药|每升|mg\/L/u);
assert.equal(events.filter(e=>e.type==='error').length,0);
assert.ok(calls>0,'this must be the last-resort boundary after dynamic model attempt');
console.log('AQUA_BLIND12_CAUSE_GAP_AND_MEDICATION_LAST_RESORT_PASS',
 JSON.stringify({breeding:text,medication:result.text,attempts:calls,sourceCount:0}));
