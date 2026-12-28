import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const summary=(id:string)=>{
  const item=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
  assert.ok(item && item.metadata.authorityUse==='direct_answer', 'authorized current Guide evidence '+id);
  return item.content;
};
assert.match(summary('care:care_09:summary'),/呼吸急促|先改善供氧/);
assert.match(summary('care:care_18:summary'),/持续追咬|需要干预/);

const ask=(question:string,context='')=>answerAquariumQuestion({question,context:{aquariumSummary:context,selectedSpeciesIds:[]}});

const gasping=await ask('鱼不游了，呼吸好快，怎么办');
assert.equal(gasping.answerMode,'safe_guidance');
assert.equal(gasping.risk,'high','rapid breathing requires urgent triage even with no fish species');
assert.match(gasping.answer.split('下一步：')[1].split('\n•')[1]??'',/供氧|增氧|气泵/,
  'first safe action must address aeration before collecting data');
assert.notEqual(gasping.clarification?.id,'breathing','do not re-ask how breathing is after user said it is rapid');
assert.doesNotMatch(gasping.answer,/只凭呼吸.*确定病因|确定是缺氧/);

const gaspingSynonym=await ask('我的鱼呼吸很急促，不吃东西');
assert.equal(gaspingSynonym.risk,'high');
assert.notEqual(gaspingSynonym.clarification?.id,'breathing');

const bullying=await ask('一条孔雀鱼竖着游，另外两条老欺负它');
assert.equal(bullying.risk,'high');
assert.match(bullying.answer.split('下一步：')[1].split('\n•')[1]??'',/隔开|隔板|分开/,
  'continuing aggression with abnormal swimming should be stopped before a generic water test');
assert.match(bullying.answer,/不能|排查|确认|观察/);
assert.doesNotMatch(bullying.answer,/肯定在争地盘|一定是领地/);

const chemistry=await ask('刚开缸不久鱼一条条死掉，测试氨氮有一点点');
assert.equal(chemistry.risk,'high');
assert.match(chemistry.answer,/氨.{0,26}(?:检出|非零|复核)|(?:复核|核验).{0,35}氨/,
  'qualitative detected ammonia must change advice, not disappear in generic response');
assert.match(chemistry.answer.split('下一步：')[1].split('\n•')[1]??'',/水质|氨|过滤|供氧|增氧/);
assert.doesNotMatch(chemistry.answer,/氨氮(?:一定|肯定)导致|氨氮为\s*[\d.]+/);
assert.match(chemistry.answer.split('原因：')[1].split('下一步：')[0],/接连死亡|水质|氮循环/,
  'the explanation itself must address the reported new-tank mortality and nitrogen signal');
const unknownDeaths=await ask('刚开新鱼缸，这几天鱼一条条死去');
assert.match(unknownDeaths.answer.split('原因：')[1].split('下一步：')[0],/接连死亡|水质|供氧/,
  'repeated unexplained deaths need case-specific explanation, not generic reduced activity');

const negated=await ask('鱼不吃东西，但不是呼吸快，没有喘气');
assert.equal(negated.answerMode,'safe_guidance');
assert.notEqual(negated.risk,'high','negated respiratory distress must not create false urgency');
assert.doesNotMatch(negated.answer.split('下一步：')[1].split('\n•')[1]??'',/先改善供氧/,
  'negated breathing cannot trigger the urgent aeration action');

const normal=await ask('孔雀鱼头变大，不活跃','呼吸情况：呼吸正常');
assert.notEqual(normal.clarification?.id,'breathing','normal breathing should not be treated as unknown');
assert.doesNotMatch(normal.answer,/现在严重缺氧|肯定缺氧/);

const unknown=await ask('孔雀鱼头变大，不活跃','呼吸情况：不清楚');
assert.notEqual(unknown.clarification?.id,'breathing','unknown breathing not repeated');
assert.doesNotMatch(unknown.answer,/确定是缺氧|肯定感染/);

console.log('TRIAGE_PRIORITY=PASS 8 anchored/no-fabricated-diagnosis actual service scenarios');
