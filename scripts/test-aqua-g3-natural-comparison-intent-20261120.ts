/** Pure task-parsing regression only. Neither scientific evidence nor stocking authority. */
import assert from 'node:assert/strict';
import {aquaG3AsksAlternativeContrast,extractAquaG3ComparedSides} from './aqua-rag-m0-discriminating-next-check';
import {identifyAquaG3FirstAnswerIntent} from './aqua-rag-m0-first-answer-task-evidence';
const positive=[
 ['细屑和细菌性浑浊分别要看哪些依据，不能凭颜色就下结论吧？','细屑','细菌性浑浊'],
 ['转水适应与缺肥分别找哪些证据？','转水适应','缺肥'],
 ['过滤粉尘和微生物白浊分别核对哪些条件？','过滤粉尘','微生物白浊'],
 ['细菌性白浊和悬浮细屑如何区分？','细菌性白浊','悬浮细屑']
] as const;
for(const [q,a,b] of positive){
 assert.equal(aquaG3AsksAlternativeContrast(q),true,'pair comparison intent required');
 assert.deepEqual(extractAquaG3ComparedSides(q),[a,b],'verbatim pair extraction');
 assert.equal(identifyAquaG3FirstAnswerIntent(q),'distinguish','not generic other');
}
const negative=[
 '鱼和虾最近都很活跃，应该检查什么？',
 '我有鱼和虾，但鱼缸里有白雾，我应该检查什么？',
 '我想养鱼和虾，请直接告诉我可以入缸吗？'
];
for(const q of negative){
 assert.equal(aquaG3AsksAlternativeContrast(q),false);
 assert.equal(extractAquaG3ComparedSides(q),null);
}
console.log('AQUA_G3_NATURAL_COMPARISON_INTENT_PASS',JSON.stringify({positive:positive.length,negative:negative.length,scientificApprovalGranted:false,operationPermissionGranted:false}));
