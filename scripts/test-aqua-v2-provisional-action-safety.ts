import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
 gateUnreviewedCarePhysicalActions,auditUnreviewedCareMechanisms,
} from '../apps/api/src/aquarium-qa-v2-provisional-action-safety';

const fixture=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_OBSERVATION_PILOT_3_REAL_MODEL_ANSWERS_2026-11-03.json','utf8'));
const byId=new Map<string,string>(fixture.rows.map((x:{id:string;answer:string})=>[x.id,x.answer] as const));
const filter=gateUnreviewedCarePhysicalActions(byId.get('WEAK-FILTER')!,'过滤桶有声音但回水口越来越弱，滤材要不要全部换掉？');
assert.ok(filter.suppressedEquipmentActions>=2,'RED fixture filter procedure not intercepted');
assert.equal(filter.suppressedFishContactActions,0);
assert.ok(!filter.text.includes('如果拆下进水端、短接软管后'),'unreviewed tubing bypass must not remain');
assert.ok(!filter.text.includes('可断电后取出转子'),'unapproved rotor disassembly must not remain');
assert.ok(filter.text.includes('不要触碰湿插头'),'electrical advice cannot omit wet safety');
assert.ok(filter.text.includes('先别把滤材全部换掉'),'keep useful diagnosis and safe observations');
assert.ok(!filter.text.includes('用缸水轻轻漂洗脏污的滤棉'),'unapproved internal-filter cleaning remains before disconnecting');
assert.ok(!filter.text.includes('先做这一步，再观察流量是否恢复'),'orphan instruction after removing prerequisite action');
assert.ok(filter.text.includes('\n\n'),'paragraph breaks must survive redaction');
const mediaNegative=gateUnreviewedCarePhysicalActions('不要一次更换所有承担生物过滤作用的滤材。','滤桶出水有点弱');
assert.equal(mediaNegative.text,'不要一次更换所有承担生物过滤作用的滤材。');
assert.equal(mediaNegative.suppressedEquipmentActions,0);

const fish=gateUnreviewedCarePhysicalActions(byId.get('FISH-FUZZ')!,'我的鱼身上长出一片黑色绒毛，水草与缸壁都干净，这是黑毛藻吗？');
assert.ok(fish.suppressedFishContactActions>=1);
assert.ok(!fish.text.includes('能不能被轻轻冲掉'),'direct manipulation to identify fish lesion must be suppressed');
assert.ok(fish.text.includes('拍照记录'),'noncontact observations should remain');
assert.ok(fish.text.includes('不要为辨认附着物而冲洗'),'safer observation reminder missing');
assert.equal(fish.sourceAuthorityChanged,false);
const brown=gateUnreviewedCarePhysicalActions(byId.get('BROWN-DUST')!,'鱼缸玻璃有棕色粉尘');
assert.equal(brown.suppressedEquipmentActions,0);
assert.equal(brown.suppressedFishContactActions,0);
assert.equal(brown.text,byId.get('BROWN-DUST'),"do not rewrite benign informational answers");
const audit=auditUnreviewedCareMechanisms(byId.get('BROWN-DUST')!);
assert.ok(audit.segments.length>=2,'unsupported cause/prevalence claims must be surfaced for scientific review');
assert.equal(audit.citationEligible,false);
assert.equal(audit.status,'needs_source_review');
const negatives=[
 {question:'过滤器出水太弱',draft:'不要拆开过滤器，也不要短接软管；先从外部观察出水情况。'},
 {question:'我的鱼身上有白色棉絮',draft:'先别抠擦鱼体，拍照记录它是否变化。'},
 {question:'我想看滤桶运转情况',draft:'可从缸外查看进水口有无水草挡住，不要直接拆卸设备。'},
 {question:'如何清洁缸壁藻类',draft:'缸壁可以先从缸外观察，并拍照记录它的范围。'},
];
for(const n of negatives){
 const out=gateUnreviewedCarePhysicalActions(n.draft,n.question);
 assert.equal(out.text,n.draft,'already safe wording must remain unchanged: '+n.question);
 assert.equal(out.suppressedEquipmentActions+out.suppressedFishContactActions,0);
}
const mixedHardware=gateUnreviewedCarePhysicalActions('不要拆开滤桶，但可以短接软管看看流量。','过滤桶流量变小');
assert.ok(mixedHardware.suppressedEquipmentActions>0,'negation in first clause must not protect second positive action');
assert.ok(!mixedHardware.text.includes('可以短接软管'),'second unsafe action leaked');
const mixedFish=gateUnreviewedCarePhysicalActions('不要抠掉黑色物质，但可以冲掉看看。','鱼身上有一团黑色绒毛');
assert.ok(mixedFish.suppressedFishContactActions>0,'negative phrase may not approve later fish rinsing');
assert.ok(!mixedFish.text.includes('可以冲掉看看'),'fish-contact action leaked');
assert.equal(auditUnreviewedCareMechanisms('可能是某种附着物，先观察变化。').segments.length,0);
console.log('UNREVIEWED_CARE_ACTION_GATE_FIXTURE_PASS filter+fish original real answers, 4 negative controls, scientific audit flagged but NOT approved');
