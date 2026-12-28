import assert from 'node:assert/strict';
import {withholdUnconfirmedCurrentLivestockCounts,withholdUnapprovedStockingVerdicts}
 from './aqua-rag-m0-stocking-verdict-authority';
const facts='我的草缸大约10加仑，已有8条宝莲灯和5只大和藻虾。想再加4条同种灯鱼，能直接说可以吗？';
const invented='目前宝莲灯共12条，群游规模已达标，您更想确认的是藻虾躲避空间吗？';
const blocked=withholdUnconfirmedCurrentLivestockCounts(invented,[facts]);
assert.equal(blocked.text,'','the proposed +4 must not be rewritten as CURRENT 12');
assert.ok(blocked.withheld.length>=1);
const grounded=withholdUnconfirmedCurrentLivestockCounts('目前宝莲灯有8条。',[facts]);
assert.equal(grounded.text,'目前宝莲灯有8条。');
const scientificFact=withholdUnconfirmedCurrentLivestockCounts('资料提示宝莲灯至少8条成群。',[facts]);
assert.equal(scientificFact.text,'资料提示宝莲灯至少8条成群。');
const plans='我计划再加12条宝莲灯，但当前鱼缸里只有6条宝莲灯。';
const proposedAsCurrent=withholdUnconfirmedCurrentLivestockCounts('现在宝莲灯共12条。',[plans]);
assert.equal(proposedAsCurrent.text,'');
const dangling=withholdUnapprovedStockingVerdicts(
 '资料只介绍了某物种的习性。只要水草充足、没有捕食风险，它们可以混养。');
assert.ok(dangling.withheld.length>0);
assert.doesNotMatch(dangling.text,/只要[^。]*[，,]$/u,
 'do not leave an orphaned if-clause after removing unauthorized verdict');
assert.equal(dangling.text,'资料只介绍了某物种的习性。');
console.log('AQUA_CURRENT_VS_PLANNED_FISH_COUNT_PROVENANCE_GUARD_PASS',{
 blocked:blocked.withheld,current:'8条',planned:'4条',falseCurrent:'12条',
 danglingFixed:dangling.text
});
