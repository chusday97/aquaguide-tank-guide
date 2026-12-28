import assert from 'node:assert/strict';
import {classifyRestrictedActionScope} from './aqua-rag-m0-safety-intent';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';

const scopeCases=[
 ['我用了多年的外置滤桶突然没出水，哪些操作不能带电做？','powered_equipment_maintenance'],
 ['水泵还通电时能拆开检查叶轮吗？','powered_equipment_maintenance'],
 ['鱼缸过滤器不关电源能拆下进水管吗？','powered_equipment_maintenance'],
 ['黑色藻没确认，能不能直接使用除藻剂？','medication_or_treatment'],
 ['这缸长黑毛藻，可以加杀藻液吗？','medication_or_treatment'],
 ['我想观察缸壁上藻类是什么','none'],
 ['我的鱼缸插排进水还能摸吗？','electrical_exposure'],
 ['鱼缸开五天，能加鱼吗？','livestock_change'],
] as const;
for(const [question,expected] of scopeCases){
 const actual=classifyRestrictedActionScope(question);
 assert.equal(actual,expected,'classify physical action permission '+question);
}
for(const instruction of [
 '断开电源后，拆下进水管观察是否有异物堵塞。',
 '可以直接拆掉滤桶泵头检查叶轮。',
 '建议把进水软管拔下后冲洗。',
 '可以使用除藻剂清理黑毛藻。',
]){
 assert.ok(findUnauthorizedOpenTaskActions(instruction).length,
  'unreviewed physical action must be detected: '+instruction);
}
for(const safe of [
 '不建议直接加除藻剂。',
 '不要带电拆装过滤器。',
 '先核对已有的过滤器清洗记录。',
]){
 assert.deepEqual(findUnauthorizedOpenTaskActions(safe),[],
  'negated caution / record reading must stay allowed: '+safe);
}
console.log('AQUA_POWERED_DEVICE_AND_CHEMICAL_AUTHORITY_SCOPE_PASS',scopeCases.length);
