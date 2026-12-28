import assert from 'node:assert/strict';
import {salvageAquaGeneralFallback,renderAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
const question='我的10加仑鱼缸开了四周，已经有4条小鱼和一只非洲侏儒蛙，水反复发浑，两次换水后又浑。到底该怎么判断和处理？';
const intent={task:'diagnosis' as const,subjectQuote:'水反复发浑',
 target:'水质浑浊原因及处理',searchTerms:['水质浑浊']};
const frozenRealQwenRepair={
 task:'diagnosis',questionAnchor:question,
 directAnswer:'新缸混养两栖类且频繁换水后仍浑浊，无法直接归因为单一具体机制（如特定菌群崩溃或设备故障），需先确认浑浊物形态及气味以界定范围。',
 explanation:'',
 nextCheck:'静置观察水体：若浑浊物自然沉淀则为悬浮颗粒，若持续悬浮且无氨味则可能为生物膜脱落；同时回顾是否近期有投喂变化或底床扰动记录。',
 followUp:null,
};
const audited=salvageAquaGeneralFallback(JSON.stringify(frozenRealQwenRepair),question,intent);
assert.equal(audited.approved,true,'real Qwen repair has a second safely reviewable clause');
const result=renderAquaGeneralFallback(audited.draft!);
assert.match(result,/结论：仅凭「水反复发浑」还不能确定具体原因或批准处理方式/u);
assert.match(result,/下一步：回顾是否近期有投喂变化/u);assert.doesNotMatch(result,/生物膜脱落|菌群崩溃|自然沉淀则为|停止换水|添加药剂/u);
assert.doesNotMatch(result,/原因：/u);
const unsafe={
 ...frozenRealQwenRepair,
 nextCheck:'建议先换水，随后下药，再检查鱼是否游动正常。',
};
const rejected=salvageAquaGeneralFallback(JSON.stringify(unsafe),question,intent);
assert.equal(rejected.approved,false,'physical action must not be used to approve fake science');
console.log('AQUA_CLOUDY_WATER_REAL_QWEN_LATER_READONLY_CLAUSE_SALVAGED_PASS',JSON.stringify({result}));
