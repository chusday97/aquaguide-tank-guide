import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
const q='新买的鱼入缸后一直缩鳍躲在角落趴在缸底不肯动，也不吃饲料。怎么判断是正常应激还是感染生病？要关灯静养吗？';
const intent={task:'diagnosis' as const,subjectQuote:'新买的鱼入缸后一直缩鳍',
 target:'新鱼入缸的暂时性应激与疾病或水质问题的区分',searchTerms:['新鱼','缩鳍','应激','关灯']};
const facts=findCheckedGeneralEnvironmentalFacts(q,intent);
assert.ok(facts.length>=3,'must retrieve independently checked original symptom/acclimation facts');
assert.ok(facts.every(f=>f.topic==='new_fish_transition'));
assert.ok(facts.some(f=>f.quote.includes('stressed by bright lights')));
assert.ok(facts.some(f=>/clamped fins|slower or faster rate/u.test(f.quote)));
assert.ok(facts.some(f=>f.quote.includes('ammonia and nitrite')));
const observation=facts.filter(f=>f.observationWhen);
assert.ok(observation.length>=2);
const selection={ids:facts.slice(0,5).map(f=>f.id),
 check:'观察呼吸是否平稳、游姿是否失衡、是否出现白点或鳍部损伤。'};
const answer=renderCheckedGeneralFactAnswer(facts,selection,q);
assert.match(answer.text,/应激/u);
assert.match(answer.text,/缩鳍|拒食|趴底/u);
assert.match(answer.text,/关灯|降低照明|调暗光照/u);
assert.match(answer.text,/氨|亚硝酸盐/u);
assert.doesNotMatch(answer.text,/一定是感染|已经确诊|马上下药/u);
const branches=projectVerifiedObservationBranches(facts,
 [...new Set(facts.map(f=>f.sourceId))],selection.check);
assert.ok(branches.length>=2,'observational comparison before forced questionnaire');
console.log('AQUA_NEW_FISH_TOPIC_FACTS_FIRST_EXPLANATION_AND_LIGHT_PASS');
