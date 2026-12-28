import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {authorizeLowRiskCareAction} from './aqua-rag-m0-low-risk-care-authority';
const q='我新买的水草叶片有小螺和卵团，怎么处理？';
const intent={task:'routine' as const,subjectQuote:'新买的水草叶片有小螺和卵团',
 target:'新水草螺卵检查',searchTerms:['水草带螺','卵团']};
const facts=findCheckedGeneralEnvironmentalFacts(q,intent);
assert.ok(facts.length>=2,'new plant hitchhiker observational facts should be source bound');
const visible=facts.find(f=>f.id==='public:aquariumcoop:newplant-visible-snails-eggs');
assert.ok(visible?.observationWhen?.includes('能看到'));
const action=authorizeLowRiskCareAction({fact:visible!,confirmed:true,
 question:'关于「'+q+'」，我实际观察到的情况：'+visible!.observationWhen,
 admittedFactSourceIds:facts.map(f=>f.sourceId)});
assert.equal(action?.id,'care02:manual-hitchhiker-removal');
assert.match(action!.text,/手工|手动/u);
assert.match(action!.text,/还没入主缸|主缸外/u);
assert.doesNotMatch(action!.text,/化学浸泡|加药/u);
assert.deepEqual(findCheckedGeneralEnvironmentalFacts('我想给水草用消毒药浴',intent),[]);
console.log('AQUA_CARE02_SOURCE_BOUND_NEW_PLANT_VISIBLE_PEST_MANUAL_STEP_PASS');
