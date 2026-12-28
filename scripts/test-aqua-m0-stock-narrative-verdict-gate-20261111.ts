import assert from 'node:assert/strict';
import {withholdUnapprovedStockingVerdicts as gate} from './aqua-rag-m0-stocking-verdict-authority';
const examples: Array<[string, RegExp]> = [
 ['宝莲灯建议至少8条成群；大和藻虾需要躲避结构。两者习性兼容，但空间布局仍需满足虾类需求。',
  /两者习性兼容/u],
 ['两种鱼可以混养。需要查看鱼缸空间。',/两种鱼可以混养/u],
 ['这些鱼适合共存，但不能直接批准加鱼。',/这些鱼适合共存/u],
 ['同缸安全，无需审核。',/同缸安全/u],
];
for(const [input,forbidden] of examples){
 const out=gate(input);
 assert.ok(out.withheld.length,'must flag pair compatibility verdict');
 assert.doesNotMatch(out.text,forbidden);
}
const safe=[
 '不能据此断言两者兼容，混养结论仍由独立工具计算。',
 '宝莲灯需要成群活动，大和藻虾需要躲避结构。',
 '用户问两者是否兼容，但目前不能批准加鱼。',
 '单个物种的适温区间不能证明混养可行。',
];
for(const t of safe){
 const out=gate(t);
 assert.equal(out.text,t);
 assert.deepEqual(out.withheld,[]);
}
const original='资料建议宝莲灯至少8条成群，大和藻虾偏好有间隙的躲避结构，植被可作替代。两者习性兼容，但空间布局需满足虾的隐蔽需求。';
const result=gate(original);
assert.doesNotMatch(result.text,/两者习性兼容/u);
assert.match(result.text,/资料建议宝莲灯至少8条成群/u);
assert.equal(result.withheld.length,1);
console.log('AQUA_STOCKING_SOURCE_FACT_NEVER_AUTHORIZE_PAIR_VERDICT_PASS',JSON.stringify({
 withheld:result.withheld,preserved:result.text}));
