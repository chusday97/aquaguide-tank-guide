import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

const runtimeRunner = (query: string) => runAquariumQaExternalEvidenceWithBailian(query, {
  fetchImpl: async () => { throw new Error('golden canonical questions must not fetch external content'); },
});
const cases = [
  { id: 'fighting-sparse', question: '新鱼一直追着啄老鱼，已经掉鳞了，怎么隔开？',
    expectedReason: /追咬|鳞片损伤|领地|不能只凭追咬/,
    expectedFirst: /先安全隔开|立即制止持续追咬/,
    expectedGuide: 'care_18' },
  { id: 'cloudy-gasping-sparse', question: '缸水变白，鱼都挤在水面喘',
    expectedReason: /水突然发白|残饵|供氧|水质/,
    expectedFirst: /先检查鱼的呼吸|立即开启大流量打氧|先恢复供氧/,
    expectedGuide: 'care_04' },
  { id: 'filter-sparse', question: '过滤器滤材应该怎么清洗，能直接用自来水冲吗？',
    expectedReason: /过滤器|水流|滤材|益生菌|生物过滤/,
    expectedFirst: /拔掉电源|先确认滤棉/,
    expectedGuide: 'care_19' },
];
for (const c of cases) {
  let invoked = false;
  const answer = await answerAquariumQuestion({ question: c.question }, {
    runtimeRunner,
    knowledgeGapRecorder: async () => undefined,
    generator: async input => {
      invoked = true;
      assert.equal(input.answerMode, 'kb_answer');
      assert.ok(input.canonicalContext.some(x => x.id === 'care:' + c.expectedGuide + ':summary'));
      return { conclusion:'请按当前情况处理。', reasons:[], nextSteps:[] };
    },
  });
  assert.equal(invoked, true);
  assert.equal(answer.answerMode,'kb_answer');
  assert.match(answer.answer, /原因：/,'Care answer cannot omit grounded cause/context');
  assert.match(answer.answer, c.expectedReason);
  assert.match(answer.answer, /下一步：/,'Care answer cannot omit priority safe action');
  assert.match(answer.answer, c.expectedFirst);
  assert.ok(answer.suggestedActions.some(a => a.type === 'open_care' && a.careGuideId === c.expectedGuide));
  if (c.id === 'fighting-sparse') {
    assert.match(answer.answer,/追问：.*双方鱼种和鱼缸尺寸/,'optional fish identities matter for later compatibility, not immediate separation');
  } else if (c.id === 'cloudy-gasping-sparse') {
    assert.match(answer.answer,/追问：.*氨、亚硝酸盐和水温/,'ask only measurements relevant to triage without blocking first aeration');
    assert.match(answer.answer,/没有测试工具.*先检查供氧/);
  } else {
    assert.doesNotMatch(answer.answer,/追问：/,'routine filter care does not need a fabricated questionnaire');
  }
}
const unsafeTreatment=await answerAquariumQuestion({question:'鱼身上很多小白点，白点病应该怎么处理？'}, {
  runtimeRunner,
  knowledgeGapRecorder:async()=>undefined,
  generator:async input=>{
    assert.ok(input.canonicalContext.some(x=>x.id==='care:care_10:summary'));
    assert.ok(input.canonicalContext.every(x=>x.executionStatus!=='review_required'));
    return {
      conclusion:'这种症状需要排查白点病。',
      reasons:['白点外观不能单独确诊。'],
      nextSteps:['往缸里直接加盐4–5 g/L，连续7–10天。'],
    };
  },
});
assert.doesNotMatch(unsafeTreatment.answer,/4\s*[–-]\s*5\s*g\/L|7\s*[–-]\s*10天/,
  'unreviewed precise treatment must not leak through otherwise valid generated draft');
assert.match(unsafeTreatment.answer,/不能单独确诊|不要|避免|不能直接/);
const mixedNegation=await answerAquariumQuestion({question:'鱼身上很多小白点，白点病应该怎么处理？'},{
  runtimeRunner,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>({
    conclusion:'不能仅凭白点判断病因。',
    reasons:['必须先确认诊断。'],
    nextSteps:['不要按4–5 g/L乱加盐；但应立即下药5 mg/L。'],
  }),
});
assert.doesNotMatch(mixedNegation.answer,/下药5\s*mg\/L/,'a prohibited dose in the second clause is not legalized by a leading negation');
const safetyWarning=await answerAquariumQuestion({question:'鱼身上很多小白点，白点病应该怎么处理？'},{
  runtimeRunner,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>({
    conclusion:'白点不能直接确诊。',
    reasons:['需要核实病原。'],
    nextSteps:['不要自行使用4–5 g/L盐疗。'],
  }),
});
assert.match(safetyWarning.answer,/不要自行使用4–5 g\/L盐疗/,'an explicit prohibition is safe to retain');
const compatibilityQuestion='60L缸里神仙鱼和红绿灯能不能混养？';
const compatibility=await answerAquariumQuestion({question:compatibilityQuestion},{
  runtimeRunner,
  generator:async()=>{throw new Error('Compatibility must not ask model to decide');},
  knowledgeGapRecorder:async()=>undefined,
});
assert.equal(compatibility.suggestedActions[0]?.type,'open_compatibility');
assert.deepEqual(compatibility.grounding.canonicalUnitIds, []);
assert.doesNotMatch(compatibility.answer,/结论：.{0,12}(?:可以混养|不建议混养|条件混养)/);
console.log('CARE_QA_TRIAD=PASS 3 sparse-model cases, 2 decision-relevant followups, 3 dosage safety variants, deterministic compatibility boundary');
