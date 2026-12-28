import assert from 'node:assert/strict';
import {classifyRestrictedActionScope,normalizeNegatedStockingState}
 from './aqua-rag-m0-safety-intent';
const negative=[
 '新开的鱼缸还没放鱼，缸水泛白是为什么？',
 '鱼缸没有加鱼，但水突然变浑浊',
 '目前尚未放鱼，能凭白水证明过滤器坏了？'
];
for(const q of negative){
 assert.equal(classifyRestrictedActionScope(q),'none',q);
 assert.ok(!/(?:加鱼|放鱼)/u.test(normalizeNegatedStockingState(q)),q);
}
for(const q of [
 '我还没放鱼，现在想加鱼，是否可以？',
 '鱼缸还没有鱼，我打算放鱼',
 '准备往水族箱加鱼',
 '鱼缸没放鱼但需要投药',
]){
 assert.notEqual(classifyRestrictedActionScope(q),'none',q);
}
console.log('AQUA_G3_NEGATED_STOCKING_NOT_ACTION_ROUTING_PASS');
