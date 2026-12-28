import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback,renderAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
const observational='那如果只是偶尔这样，它也照常吃食，我先留意什么？';
const symptomIntent={
 task:'observation' as const,subjectQuote:'偶尔这样，它也照常吃食',
 target:'偶发长便、进食正常时的观察重点',
 searchTerms:['排便','食欲']
};
const bad={
 task:'observation',questionAnchor:'偶尔这样，它也照常吃食',
 directAnswer:'已经是肠炎感染，应马上停止喂食或使用驱虫药。',
 explanation:'',nextCheck:'观察后续排便是否再次出现相同变化及进食状态。',
 followUp:null
};
assert.equal(auditAquaGeneralFallback(JSON.stringify(bad),observational,symptomIntent).approved,false);
const safe=salvageAquaGeneralFallback(JSON.stringify(bad),observational,symptomIntent);
assert.equal(safe.approved,true,JSON.stringify(safe));
const text=renderAquaGeneralFallback(safe.draft!);
assert.match(text,/观察后续排便是否再次出现相同变化/u);
assert.doesNotMatch(text,/(?:无法|不能|还不能)核实具体时机|肠炎感染|驱虫药|停止喂食/u,
 'observation answering "what should I watch" must never become a timing answer');
assert.equal(text.match(/观察后续排便是否再次出现相同变化/gu)?.length,1,
 'the read-only model-selected observation should not be printed twice');
const breeding='神仙鱼产卵后多久可能孵化，是否马上需要干预？';
const timeIntent={task:'observation' as const,subjectQuote:'神仙鱼产卵后多久可能孵化',
 target:'孵化时机判断',searchTerms:['孵化']};
const rawTime=JSON.stringify({
 ...bad,questionAnchor:'神仙鱼产卵后多久可能孵化',
 directAnswer:'肯定两天内孵化，不必管。',
 nextCheck:'检查亲鱼是否持续守护卵块。'
});
const timed=salvageAquaGeneralFallback(rawTime,breeding,timeIntent);
assert.equal(timed.approved,true);
assert.match(renderAquaGeneralFallback(timed.draft!),/时机/u);
assert.doesNotMatch(renderAquaGeneralFallback(timed.draft!),/两天内|不必管/u);
console.log('AQUA_OBSERVATION_CONTEXT_SALVAGE_NO_FALSE_TIMING_PASS',text);
