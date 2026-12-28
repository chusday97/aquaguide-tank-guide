import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts as find} from './aqua-rag-m0-checked-general-facts';
import {aquaObservedSourceAttributesCompatible} from './aqua-rag-m0-source-observation-compatibility';
const sourceGreen='整缸水呈绿色且浑浊，透过水体难以看清后方';
const sourceFilm='水本身清澈，绿色薄层主要附着在玻璃或缸内表面';
assert.equal(aquaObservedSourceAttributesCompatible(
 '鱼缸水突然浑浊发白，可能有哪些原因？',sourceGreen),false,
 'Current WHITE-water observation must not inherit a verified GREEN-water fact');
assert.equal(aquaObservedSourceAttributesCompatible(
 '鱼缸水呈绿色而且浑浊，应该观察什么？',sourceGreen),true);
assert.equal(aquaObservedSourceAttributesCompatible(
 '水本身清澈，但鱼缸玻璃附着绿色薄层，是什么情况？',sourceFilm),true);
assert.equal(aquaObservedSourceAttributesCompatible(
 '鱼缸水呈白色还是绿色，怎么区分？',sourceGreen),true);
assert.equal(aquaObservedSourceAttributesCompatible(
 '水体发黄浑浊，可能原因是什么？',sourceGreen),false);
for(const q of ['鱼缸水突然浑浊发白，可能有哪些原因？','水体发黄浑浊，可能原因是什么？']){
 const facts=find(q,{task:'cause',subjectQuote:q,target:q,searchTerms:[]});
 assert.ok(!facts.some(x=>x.id==='public:seachem:floating-green-water'),
  'The actual quote-backed retrieval must not return an incompatible color source');
}
const valid='鱼缸水变绿而浑浊，怎么区分？';
assert.ok(find(valid,{task:'cause',subjectQuote:valid,target:valid,searchTerms:[]})
 .some(x=>x.id==='public:seachem:floating-green-water'));
console.log('AQUA_G3_SOURCE_OBSERVABLE_ATTRIBUTE_CONFLICT_RED_GREEN_PASS');
