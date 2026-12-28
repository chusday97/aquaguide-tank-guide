import assert from 'node:assert/strict';
import {retrievePublicClinicalSymptomPassages as retrieve} from './aqua-rag-m0-public-clinical-symptom-retrieval';
import {findCheckedGeneralEnvironmentalFacts as checked} from './aqua-rag-m0-checked-general-facts';
const negated='鱼鳍夹紧不展开，但没有看到白点，怎么区分可能原因？';
const falseSources=retrieve(negated);
assert.equal(falseSources.length,0,
 'No verified snippet supports FIN CLAMPING merely because user negates WHITE SPOTS: '+JSON.stringify(falseSources.map(x=>x.id)));
for(const q of [
 '鱼鳍夹紧，未见白斑，没有红色出血点',
 '鱼鳍有点异常，但并无白点',
])assert.equal(retrieve(q).length,0,
 'Negated absence cannot promote disease source; body part alone is insufficient');
const positive='鱼鳍出现破损和血丝，破损范围还在扩大';
assert.ok(retrieve(positive).length>0,'Positive matching morphology should still retrieve public facts');
const whitePositive='鱼身有明显白色斑点，同时持续蹭缸';
assert.ok(retrieve(whitePositive).length>0,'Positively observed white signs still retrieve');
const intent=(q:string)=>({task:'diagnosis' as const,subjectQuote:q,target:q,searchTerms:[]});
assert.equal(checked(negated,intent(negated)).filter(x=>x.topic==='animal_visible_white_marks').length,0,
 'Original white-spot quote must not override explicit negative user observation');
const positiveWhite='鱼身出现明显白点，想区分它们可能是什么';
assert.ok(checked(positiveWhite,intent(positiveWhite)).some(x=>x.topic==='animal_visible_white_marks'),
 'Positively reported white marks should still retrieve original short quotes');
console.log('AQUA_G3_CLINICAL_SYMPTOM_NEGATION_AND_SPECIFICITY_PASS');
