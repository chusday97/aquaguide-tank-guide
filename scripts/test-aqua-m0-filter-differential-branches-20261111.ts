import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,parseCheckedGeneralFactSelection} from './aqua-rag-m0-checked-general-facts';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
const question='过滤桶出水明显变小，应该先判断什么？';
const intent={task:'cause' as const,subjectQuote:'过滤桶出水明显变小',target:'过滤水流变小',
 searchTerms:['滤桶水流']};
const facts=findCheckedGeneralEnvironmentalFacts(question,intent);
const observed=facts.filter(f=>f.factFacet==='observable_classification');
assert.ok(observed.length>=2,'filter branching needs >=2 DIFFERENT observable scenarios not a single OR statement');
assert.ok(observed.some(f=>/清澈/u.test(f.observationWhen??'')));
assert.ok(observed.some(f=>/浑浊/u.test(f.observationWhen??'')));
const branches=projectVerifiedObservationBranches(observed,[...new Set(observed.map(f=>f.sourceId))],
 '观察过滤桶出水速度及缸水是否变浑浊');
assert.ok(branches.length>=2);
assert.equal(new Set(branches.map(x=>x.observation)).size,branches.length);
assert.ok(branches.every(b=>b.steps.every(s=>(s.kind as string)!=='approved_action')));
console.log('AQUA_FILTER_SOURCE_BOUND_DIFFERENTIAL_BRANCHES_PASS',branches.map(b=>b.observation));
