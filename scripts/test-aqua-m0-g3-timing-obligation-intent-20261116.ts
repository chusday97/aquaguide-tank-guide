/** Source-task intent vs incidental elapsed-time context.
 * A TIME obligation must be asked, not inferred from incidental "几天".
 * This is task classification only, not a relaxation of answer quality or
 * evidence review.
 */
import assert from 'node:assert/strict';
import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
const kind=(q:string)=>extractQuestionObligations(q)[0]?.kind;
assert.equal(kind('水草刚栽进鱼缸几天，部分叶面开始变淡、微微透光，这种变化可能提示什么？'),'fact',
 'incidental time in description must not create a deadline question');
assert.equal(kind('气泵才用了几天，运行时却有异响，这可能说明什么？'),'fact',
 'background equipment age is not user-requested time to resolution');
assert.equal(kind('水草刚栽入鱼缸后还要几天才能适应？'),'timing',
 'actual requested duration must still require a time-grounded answer');
assert.equal(kind('新鱼入缸几天能恢复正常活动？'),'timing',
 'genuine time questions remain subject to existing time quality checks');
assert.equal(kind('过滤器运行了三天后噪声明显变大，可能是什么原因？'),'cause',
 'explicit cause takes priority over elapsed time context');
console.log('AQUA_G3_TIMING_OBLIGATION_ONLY_WHEN_ACTUALLY_ASKED_PASS');
