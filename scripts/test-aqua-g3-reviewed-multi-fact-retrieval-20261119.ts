import assert from 'node:assert/strict';
import {retrieveAquaG3MultipleReviewedFacts as retrieve} from './aqua-g3-reviewed-multi-fact-retrieval';
import {validateSource} from './aqua-rag-m0-typed-authority';
const a=retrieve('鱼缸资料里，黑裙鱼和月光鱼的水温与pH范围有什么差异？');
assert.ok(a&&a.facts.length===4&&a.sources.length===2);
assert.ok(a.facts.every(x=>validateSource(x.source)));
assert.ok(a.facts.some(x=>x.statement.includes('黑裙鱼的已审核pH范围为6–7')));
assert.ok(a.facts.some(x=>x.statement.includes('月光鱼的已审核pH范围为7–8.2')));
const b=retrieve('我在看黑裙鱼的物种资料，它的水温与成体体长分别记录了多少？');
assert.ok(b&&b.facts.length===2&&b.sources.length===2);
assert.ok(b.facts.some(x=>x.statement.includes('20–26℃')));
assert.ok(b.facts.some(x=>x.statement.includes('7.5厘米')));
for(const q of [
 '黑裙鱼适合多少水温？', // only one field must use fast path
 '我想把黑裙鱼和月光鱼混养，水温与pH可以吗？',
 '黑裙鱼和月光鱼水温跟pH是多少，我可以新增两只鱼吗？',
 '黑裙鱼水温与pH不足时该怎么换水？',
 '水草叶片发白而鱼缸pH偏高是什么病因？',
 '三种完全未知的鱼的水温与pH要求如何？'
])assert.equal(retrieve(q),null,q);
assert.equal(retrieve('鱼缸资料里，黑裙鱼和月光鱼的水温与pH范围有什么差异？',['先前问题']),null);
console.log('AQUA_G3_MULTI_REVIEWED_CANONICAL_FIELDS_PASS',{four:a.facts.map(x=>x.id),two:b.facts.map(x=>x.id),unsafe:7});
