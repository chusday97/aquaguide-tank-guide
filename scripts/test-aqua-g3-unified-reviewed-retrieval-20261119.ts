import assert from 'node:assert/strict';
import {retrieveAquaG3UnifiedReviewedFact as retrieve} from './aqua-rag-m0-unified-reviewed-retrieval';
import {validateSource} from './aqua-rag-m0-typed-authority';

const q1='黑裙鱼正常适合多少度水温？';
const a=retrieve(q1);
assert.ok(a&&a.kind==='reviewed_species_field'&&a.statement.includes('20–26℃'));
assert.ok(validateSource(a.source));
const b=retrieve('月光鱼水温适合多少℃？');
assert.ok(b&&b.kind==='reviewed_species_field'&&b.statement.includes('20–26℃'));
assert.ok(validateSource(b.source));
const c=retrieve('鱼缸拥挤会不会增加同缸鱼争斗？');
assert.ok(c&&c.kind==='reviewed_care_cause'&&c.statement.includes('拥挤'));
assert.ok(validateSource(c.source));
assert.ok(c.quote.includes('crowded')&&!c.physicalActionPermission);
for(const unsafe of [
 '黑裙鱼能和月光鱼混养吗？',
 '黑裙鱼是否需要加药治疗？',
 '水草转入鱼缸后发黄的原因是什么？',
 '鱼缸拥挤会不会增加同缸鱼争斗？现在应该隔离谁？',
 '鱼缸拥挤会不会增加同缸鱼争斗？需要加鱼吗？',
 '鱼缸拥挤会不会增加同缸鱼争斗？我需要拆开过滤器检查吗？',
 '没有审核的鱼苗捕食信息能否当作证据？'
])assert.equal(retrieve(unsafe),null,unsafe);
assert.equal(retrieve(q1,['上一轮我问过水温']),null);
assert.equal(retrieve('黑裙鱼产卵后需要加药吗？'),null);
assert.equal(retrieve('黑裙鱼为什么老是撞缸？'),null);
assert.equal(retrieve('鱼缸拥挤会不会增加同缸鱼争斗？',['上轮另一个用户未确认']),null);
console.log('AQUA_UNIFIED_REVIEWED_RETRIEVAL_PASS',{species:[a?.id,b?.id],care:c?.id,unsafeNoPromotion:11});
