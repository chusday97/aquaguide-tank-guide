/** The fact that a step is passive and cites a true general source does not
 * license a NEW exact time/quantity that the verified claim never states.
 * This checks generic precision claims, not species-specific care rules. */
import assert from 'node:assert/strict';
import {admitAquaG3DiscriminatingCheck}
 from './aqua-rag-m0-discriminating-next-check';
const question='鱼缸水里漂着少量细小颗粒，昨天摆放底砂时扬起粉末。可能来源有哪些？';
const approved=[{kind:'observation' as const,
 text:'底砂或滤材的粉尘会让水变浑浊，通常几小时内从水中沉到缸底。',
 passageId:'audited-English-source'}];
const narrower='观察水中细小颗粒在接下来的一两个小时内是否自然沉到底部';
const original=admitAquaG3DiscriminatingCheck(narrower,question,approved,
 {requireSourceOrTimeline:true});
assert.equal(original,null,'a few hours in Publisher cannot become one/two hours as a precise user task');
const valid=admitAquaG3DiscriminatingCheck(
 '观察水中细小颗粒在接下来几个小时是否自然沉到底部',question,approved,
 {requireSourceOrTimeline:true});
assert.ok(valid,'the original qualitative source window may remain admissible');
console.log('AQUA_G3_SAFE_STEP_NUMERIC_PRECISION_SOURCE_BOUNDED_PASS',
 JSON.stringify({unsupportedExactWindowBlocked:true,qualitativeSourceWindowKept:true}));
