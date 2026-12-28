import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

const question = '孔雀鱼最适宜的水温是多少？';
const badcase = await answerAquariumQuestion({ question }, {
  runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
  generator: async input => {
    assert.equal(input.answerMode, 'kb_answer');
    assert.ok(input.canonicalContext.some(unit => unit.id === 'species:sp_0436:environment'));
    assert.ok(input.canonicalContext.some(unit => /temperatureRangeC\.min 18 temperatureRangeC\.max 28/.test(unit.content)));
    return {
      conclusion: '孔雀鱼的水温范围是18°C至28°C。',
      reasons: ['知识库记录的水温范围是18–28°C。'],
      nextSteps: ['检查水温是否处于18–28°C。', '把水温设定到24–26°C更稳定。', '也可以固定在25°C。'],
    };
  },
});
assert.equal(badcase.answerMode, 'kb_answer');
assert.match(badcase.answer, /18.{0,5}28\s*°?C/iu);
assert.doesNotMatch(badcase.answer, /24\s*[-–至]\s*26/iu);
assert.doesNotMatch(badcase.answer, /25\s*°?C/iu);
assert.match(badcase.answer, /检查水温是否处于18/);
assert.ok(badcase.sources.length > 0);

const conclusionBadcase = await answerAquariumQuestion({ question }, {
  runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
  generator: async () => ({
    conclusion: '孔雀鱼最适合24–26°C。',
    reasons: ['目前可以确认的环境资料只有18–28°C。'],
    nextSteps: ['水温需要维持在25℃。'],
  }),
});
assert.equal(conclusionBadcase.answerMode, 'kb_answer');
assert.doesNotMatch(conclusionBadcase.answer, /24\s*[-–至]\s*26/iu);
assert.doesNotMatch(conclusionBadcase.answer, /25\s*℃/iu);
assert.match(conclusionBadcase.answer, /18/);
const midpointBadcase = await answerAquariumQuestion({ question }, {
  runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
  generator: async () => ({
    conclusion: '孔雀鱼的水温范围为18–28°C。',
    reasons: [],
    nextSteps: [
      '请将加热棒设置在该区间的中段，以维持稳定。',
      '对照已审核的18–28°C水温范围检查温度计。',
    ],
  }),
});
assert.doesNotMatch(midpointBadcase.answer, /区间的中段/);
assert.match(midpointBadcase.answer, /对照已审核的18/);

console.log('Aquarium Q&A numeric temperature grounding PASS: no narrower temperature/setpoint can be invented from a broader reviewed interval.');
