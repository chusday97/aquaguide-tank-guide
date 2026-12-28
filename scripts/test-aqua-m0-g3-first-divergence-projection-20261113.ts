import assert from 'node:assert/strict';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
import {assessAquaQuestionAnswerFocus as focus} from './aqua-rag-m0-answer-focus';
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const plantQuestion='水草叶尖有点透明，叶柄还是完整的，可能有哪些原因？';
const plantIntent={task:'cause' as const,subjectQuote:plantQuestion,
 target:'叶尖透明与叶柄正常的差异',searchTerms:['水草叶尖透明']};
const plantRealRaw=JSON.stringify({
 questionAnchor:'水草叶尖有点透明，叶柄还是完整的',
 directAnswer:'叶尖透明但叶柄完好，多与光照过强导致局部灼伤、二氧化碳不足或根系供能不稳有关。需区分是持续扩大还是仅边缘褪色，避免误判为病害。',
 possibilities:[
  {situation:'透明区域是否随时间向叶片中部扩展？',
   possibility:'若持续扩展可能指向光照胁迫或营养失衡；若静止则多为物理损伤恢复期。',
   whatToCheck:'观察未来24小时透明区边界变化速度及新叶生长状态。'},
  {situation:'叶片其他部位是否有斑点或腐烂？',
   possibility:'孤立透明通常非病原感染；若伴发黑斑或软腐则需排查水质波动或真菌风险。',
   whatToCheck:'检查同株其他叶片及水体中是否有悬浮物或异味。'},
 ],nextCheck:'观察24小时内透明区域是否扩大，并对比新叶与老叶状态。',
 followUp:null,
});
const real=JSON.parse(plantRealRaw);
assert.equal(focus(plantQuestion,real.directAnswer).status,'review');
assert.equal(classifyAquaClaimEvidence({
 claim:real.possibilities[1].possibility,question:plantQuestion,
}).tier,'restricted_claim',
 'an unverified infection exclusion cannot become an allowed possibility');
const bad=evaluateSinglepassSourceGap(plantRealRaw,plantQuestion,plantIntent,
 {enforcePostProjectionFocus:true});
assert.equal(bad.accepted,false,'real observed overclaim must not reach user');
assert.ok(['no_safe_useful_material','projection_lost_question_focus'].includes(bad.reason),
 'negative result must give a concrete first divergence');
const equipmentQuestion='过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？';
const eqIntent={task:'cause' as const,subjectQuote:equipmentQuestion,
 target:'过滤桶持续嗡嗡声',searchTerms:['过滤桶异响']};
const eqRaw=JSON.stringify({
 questionAnchor:'过滤桶持续有轻微嗡嗡声',
 directAnswer:'过滤桶持续嗡嗡声肯定是内部电机损坏，应该马上换泵。',
 possibilities:[{situation:'如果过滤桶出水流量明显减小',
  possibility:'尚未确认的滤材阻力变化方向',
  whatToCheck:'观察出水流量是否变小并记录变化时间'}],
 nextCheck:'记录出水流量是否持续减小',followUp:null,
});
const old=evaluateSinglepassSourceGap(eqRaw,equipmentQuestion,eqIntent);
const locked=evaluateSinglepassSourceGap(eqRaw,equipmentQuestion,eqIntent,
 {enforcePostProjectionFocus:true});
assert.equal(old.accepted,true,'test must prove old projection had a false accept');
assert.equal(locked.accepted,false,'post-projection focus must reject drift');
assert.equal(locked.reason,'projection_lost_question_focus',
 'failure must identify projection as the first divergence');
const goodRaw=JSON.stringify({
 questionAnchor:'过滤桶持续有轻微嗡嗡声',
 directAnswer:'过滤桶持续发出嗡嗡声，可能与运行时的外部振动有关，但现在不能判断内部故障。',
 possibilities:[{situation:'如果嗡嗡声随水流自然波动而改变',
  possibility:'设备工作时的可见振动与声音变化这一待核实方向',
  whatToCheck:'观察过滤桶外部的响声是否跟随出水变化'}],
 nextCheck:'观察过滤桶在不动设备时响声的持续变化',followUp:null,
});
const good=evaluateSinglepassSourceGap(goodRaw,equipmentQuestion,eqIntent,
 {enforcePostProjectionFocus:true});
assert.equal(good.accepted,true,'safe focused hypotheses must survive');
assert.ok(good.answer?.includes('嗡嗡声'));
assert.ok(!good.answer?.includes('电机损坏'));
assert.equal(focus(equipmentQuestion,good.answer??'').status,'pass');
const originalIntentPilot=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const originalFocusPilot=process.env.AQUA_M0_QUESTION_FOCUS_PILOT;
const originalSourcePilot=process.env.AQUA_M0_FOCUS_COVERAGE_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
try{
 let rejectedCalls=0;const trace:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async()=>{
   rejectedCalls++;return plantRealRaw;
  },onTrace:x=>trace.push(x),
 });
 let ended:any=null;
 for await(const e of runner({question:plantQuestion,history:[]})){
  if(e.type==='result'||e.type==='error'){ended=e;break}
 }
 assert.equal(rejectedCalls,1,'source gap must NOT repeat model generation');
 assert.equal(ended?.type,'error');
 assert.equal(ended?.code,'answer_source_gap_rejected');
 assert.ok(trace.some(x=>x.stage==='source_gap_content_rejected'));
 assert.equal(trace.some(x=>x.stage==='direct_model_fallback_raw'),false,
  'do not expose source-gap raw question/claims through legacy fallback trace');
 const safeRunner=createAquaM0TypedRunner({generate:async()=>goodRaw});
 let safeResult:any=null;
 for await(const e of safeRunner({question:equipmentQuestion,history:[]})){
  if(e.type==='result'||e.type==='error'){safeResult=e;break}
 }
 assert.equal(safeResult?.type,'result');
 assert.equal(safeResult.mode,'general_unverified');
 assert.match(safeResult.text,/嗡嗡声/u);
}finally{
 if(originalIntentPilot===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=originalIntentPilot;
 if(originalFocusPilot===undefined)delete process.env.AQUA_M0_QUESTION_FOCUS_PILOT;
 else process.env.AQUA_M0_QUESTION_FOCUS_PILOT=originalFocusPilot;
 if(originalSourcePilot===undefined)delete process.env.AQUA_M0_FOCUS_COVERAGE_PILOT;
 else process.env.AQUA_M0_FOCUS_COVERAGE_PILOT=originalSourcePilot;
}
console.log('AQUA_G3_REAL_RAW_VS_SAFE_PROJECTION_RED_GREEN',JSON.stringify({
 realOriginalFocus:focus(plantQuestion,real.directAnswer).status,
 plantRejection:bad.reason,equipmentLegacyAccepted:old.accepted,
 equipmentPilotRejection:locked.reason,safeFocusedAccepted:good.accepted,
}));
