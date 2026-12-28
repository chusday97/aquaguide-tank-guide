import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,salvageAquaGeneralFallback,renderAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';

const intent=(task:'cause'|'diagnosis'|'equipment',subjectQuote:string)=>({
 task,subjectQuote,target:subjectQuote+'现象的区分',searchTerms:['观察区分'],
});
const raw=(task:string,questionAnchor:string,directAnswer:string,nextCheck:string|null,explanation='',followUp:string|null=null)=>
 JSON.stringify({task,questionAnchor,directAnswer,explanation,nextCheck,followUp});
const question='鱼缸变绿';
// A real 3135 Qwen draft from the 2026-11-11 execution trace, not a canned answer.
const real=raw('cause',question,
 '鱼缸变绿通常是因为藻类大量繁殖。最常见的是绿藻，由光照过强或时间过长引起；也可能是蓝绿藻（实为细菌），常因水质富营养化、硝酸盐或磷酸盐过高导致。需结合具体环境判断。',
 '观察水体颜色是否均匀呈绿色，还是出现丝状或点状附着物，以区分是浮游绿藻还是附着性藻类。',
 '', '您最近是否增加了光照时长或添加了新肥料？');
assert.equal(auditAquaGeneralFallback(real,question,intent('cause',question)).approved,false);
const recovered=salvageAquaGeneralFallback(real,question,intent('cause',question));
assert.equal(recovered.approved,true,'A safe observable category contrast from a real draft must survive');
const text=renderAquaGeneralFallback(recovered.draft!);
assert.match(text,/水体颜色.*附着物|悬浮.*附着/u);
assert.doesNotMatch(text,/仅凭「鱼缸变绿」还不能确定具体原因或批准处理方式/u);
assert.doesNotMatch(text,/蓝绿藻（实为细菌）|硝酸盐|磷酸盐|富营养化|时间过长引起/u);
assert.equal(text.includes('来源：[S1]'),false);
const empty=raw('cause',question,'仅凭「鱼缸变绿」还不能确定具体原因或批准处理方式。','检查鱼缸光照时长及是否有明显的水流死角。');
assert.equal(auditAquaGeneralFallback(empty,question,intent('cause',question)).approved,false);
assert.equal(salvageAquaGeneralFallback(empty,question,intent('cause',question)).approved,false,
 'Reject a caveat plus a generic check; do not disguise it as successful response');

const plants='水草叶片出现黄斑怎么区分';
const plantsRaw=raw('cause',plants,'水草黄斑肯定是缺肥导致的。',
 '观察黄斑是集中在新叶还是老叶，还是仅分布在被遮挡的叶片。');
const plantRes=salvageAquaGeneralFallback(plantsRaw,plants,intent('cause',plants));
assert.equal(plantRes.approved,true);
assert.match(renderAquaGeneralFallback(plantRes.draft!),/新叶.*老叶/u);
assert.doesNotMatch(renderAquaGeneralFallback(plantRes.draft!),/肯定是缺肥/u);

// A real 3135 output that mislabeled lighting/feeding HISTORY as visible
// green-water alternatives; semantic relevance must not pass on 'or' alone.
const offTopic=raw('cause',question,'鱼缸变绿通常由藻类繁殖引起。',
 '观察鱼缸光照时长与强度，并观察是否有新添加的肥料或鱼食残渣未清理。');
const offTopicProjection=salvageAquaGeneralFallback(offTopic,question,intent('cause',question));
assert.equal(offTopicProjection.approved,false,
 'environmental log checks are not a visible color/appearance contrast');

const unsafe='孔雀鱼身上有白点怎么办';
const unsafeRaw=raw('diagnosis',unsafe,'肯定是白点病，立即下药治疗。',
 '观察白点的分布位置，记录是否继续扩散。');
const clinical=salvageAquaGeneralFallback(unsafeRaw,unsafe,intent('diagnosis',unsafe),{forceClinicalProjection:true});
assert.doesNotMatch(JSON.stringify(clinical.draft??''),/肯定是白点病|立即下药|建议投药/u);
assert.notEqual(clinical.draft?.task,'cause');
console.log('AQUA_LOW_RISK_CONTRAST_CLAIM_SCOPED_TEST_PASS',text);
