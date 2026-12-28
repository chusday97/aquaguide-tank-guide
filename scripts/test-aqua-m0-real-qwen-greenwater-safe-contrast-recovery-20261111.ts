import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback,renderAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
const q='鱼缸变绿',intent={task:'cause' as const,subjectQuote:q,
 target:'水体发绿原因',searchTerms:['绿水','藻类爆发','硝化系统崩溃','光照过强']};
const real=JSON.stringify({
 task:'cause',questionAnchor:q,
 directAnswer:'鱼缸水体发绿通常是由“绿水”爆发引起的，这是大量单细胞藻类（如衣藻）在光照充足、营养盐（氮磷）过剩且水流静止时快速繁殖的结果。这并非鱼类生病，而是水质环境变化导致的生态现象。',
 explanation:'',
 nextCheck:'观察水体颜色是否随时间加深或出现漂浮的藻类团块，以确认是否为典型的绿水爆发。',
 followUp:null,
});
assert.equal(auditAquaGeneralFallback(real,q,intent).approved,false);
const recovered=salvageAquaGeneralFallback(real,q,intent);
assert.equal(recovered.approved,true,JSON.stringify(recovered));
const result=renderAquaGeneralFallback(recovered.draft!);
assert.match(result,/水体颜色是否随时间加深.*漂浮.*团块/u);
assert.doesNotMatch(result,/仅凭「鱼缸变绿」还不能确定具体原因或批准处理方式|以确认是否为典型的绿水爆发/u);
assert.doesNotMatch(result,/衣藻|营养盐|氮磷|水流静止.*繁殖|导致的生态/u);
assert.equal(recovered.draft?.followUp,null);
console.log('AQUA_REAL_QWEN_GREENWATER_SAFE_CONTRAST_PASS',result);
