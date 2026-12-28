import assert from 'node:assert/strict';
import {auditDynamicGroundedDraft} from './aqua-rag-m0-dynamic-grounded-writer';
import {AQUA_G3_DYNAMIC_GROUNDED_PROMPT} from './aqua-rag-m0-dynamic-grounded-writer';
import {admitAquaSourceBoundReadOnlyCheck,normalizeAquaAtomicConditionalPunctuation} from './aqua-rag-m0-dynamic-grounded-writer';
import {parseAquaLocalSourceAtoms,aquaLocalSourceAtomSchema,projectAquaReviewedConditionCheck,prepareAquaLocalSourceAtomInput} from './aqua-rag-m0-dynamic-grounded-writer';
import {planAquaLocalSourceUnits,selectAquaReviewedObservationTask} from './aqua-rag-m0-dynamic-grounded-writer';
const alternativeQuote='Males and females may individually establish a breeding site before courtship, or they may form a pair and then obtain a breeding site together.';
const split=planAquaLocalSourceUnits([{id:'p',title:'Study',quote:alternativeQuote}]);
assert.equal(split.length,2);
assert.ok(split.every(s=>s.sourceId==='p'&&s.quote===alternativeQuote&&alternativeQuote.includes(s.focus!)));
assert.notEqual(split[0].id,split[1].id);
const focused=split.map(prepareAquaLocalSourceAtomInput);
assert.equal(focused[0].quote,split[0].focus);
assert.equal(focused[1].quote,split[1].focus);
assert.equal(focused[1].referent,'Males and females');
assert.ok(!JSON.stringify(focused[0]).includes(split[1].focus!));
assert.ok(!JSON.stringify(focused[1]).includes(split[0].focus!));
const branchOutput=JSON.stringify({claims:[{id:split[0].id,condition:'',fact:'雄鱼和雌鱼可能在求偶前各自建立繁殖地点。',observation:''},{id:split[1].id,condition:'',fact:'雄鱼和雌鱼可能先配对后共同建立繁殖地点。',observation:''}]});
assert.equal(parseAquaLocalSourceAtoms(branchOutput,split).size,2);
import {projectAquaReviewedAlternativeCheck,formatAquaReviewedAnswerBody} from './aqua-rag-m0-dynamic-grounded-writer';
const pairQuestion='九间菠萝鱼繁殖时，是先配对还是先选择繁殖地点？';
const approvedPair=[{id:split[0].id,claim:'雄鱼和雌鱼可能分别在求偶前建立繁殖地'},{id:split[1].id,claim:'它们可能先形成配偶对然后共同获得繁殖地'}];
assert.equal(projectAquaReviewedAlternativeCheck(pairQuestion,approvedPair),'观察雄鱼和雌鱼是否分别在求偶前建立繁殖地，记录它们是否先形成配偶对然后共同获得繁殖地');
assert.equal(projectAquaReviewedAlternativeCheck(pairQuestion,approvedPair.slice(0,1)),null);
assert.equal(projectAquaReviewedAlternativeCheck(pairQuestion,[approvedPair[0],{...approvedPair[1],id:'other::2'}]),null);
assert.equal(formatAquaReviewedAnswerBody('若鱼缸水呈现乳白色则可能发生细菌增殖 [S1]。\n另一条事实 [S2]。'),'若鱼缸水呈现乳白色，则可能发生细菌增殖 [S1]。\n\n另一条事实 [S2]。');
assert.equal(formatAquaReviewedAnswerBody('若水族箱过滤器未被清空则过滤效率会下降 [S1]。'),'若水族箱过滤器未被清空则过滤效率会下降 [S1]。');

const duplicateBranch='雄鱼和雌鱼可能分别在求偶前建立繁殖地';
const duplicateRaw=JSON.stringify({claims:[{id:split[0].id,condition:duplicateBranch,fact:duplicateBranch,observation:''}]});
assert.equal(parseAquaLocalSourceAtoms(duplicateRaw,split).get(split[0].id)?.claim,duplicateBranch);
const distinctRaw=JSON.stringify({claims:[{id:split[0].id,condition:'在求偶前',fact:duplicateBranch,observation:''}]});
assert.equal(parseAquaLocalSourceAtoms(distinctRaw,split).get(split[0].id)?.claim,'若在求偶前则'+duplicateBranch);


const operationQuote='Aquarium filters collect debris much like a vacuum, and eventually they must be emptied out or else they no longer work as efficiently.';
const effect=planAquaLocalSourceUnits([{id:'f',title:'Filter',quote:operationQuote}]);
assert.equal(effect[0].intent,'maintenance_effect');
assert.equal(effect[0].quote,operationQuote);
const preparedEffect=prepareAquaLocalSourceAtomInput(effect[0]);
assert.equal(preparedEffect.quote,'they no longer work as efficiently.');
assert.equal(preparedEffect.event,'be emptied out');
assert.equal(preparedEffect.negativeCondition,true);
assert.ok(!JSON.stringify(preparedEffect).includes('must be emptied'));
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[{id:'f',condition:'过滤器必须清空',fact:'效率会下降',observation:''}]}),effect).size,0);
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[{id:'f',condition:'积累的杂质未被移除',fact:'过滤器的工作效率会下降',observation:''}]}),effect).size,1);
const positiveEvent=parseAquaLocalSourceAtoms(JSON.stringify({claims:[{id:'f',condition:'过滤器被清空后',fact:'过滤器的工作效率会下降',observation:''}]}),effect).get('f');
assert.equal(positiveEvent?.claim,'若过滤器未被清空则过滤器的工作效率会下降');
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[{id:'f',condition:'过滤器被清空后又开启',fact:'过滤效率下降',observation:''}]}),effect).size,0);
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
assert.equal(findUnauthorizedOpenTaskActions(positiveEvent!.claim).length,0);
assert.ok(findUnauthorizedOpenTaskActions(positiveEvent!.claim+'随后必须清空过滤器').length);


assert.equal(selectAquaReviewedObservationTask('必须清空过滤器','出水变慢怎么办',['过滤效率可能下降']),null);
assert.equal(selectAquaReviewedObservationTask('观察发现鱼鳍上有白点','鱼身上出现白点',['鱼体或鱼鳍可见白点']),null);
const atomSources=[{id:'original',quote:'If the water looks cloudy it may contain suspended particles.'}];
const atom={id:'original',condition:'水呈浑浊状',fact:'其中可能有悬浮颗粒',observation:'观察水中是否有可见颗粒'};
const atomParse=(row:unknown)=>parseAquaLocalSourceAtoms(JSON.stringify({claims:[row]}),atomSources);
assert.equal(atomParse(atom).get('original')?.claim,'若水呈浑浊状则其中可能有悬浮颗粒');
for(const bad of [{...atom,id:'invented'},{...atom,condition:''},{...atom,fact:'其中一定有悬浮颗粒'},{...atom,fact:'其中可能有颗粒，而且鱼是健康的'}])assert.equal(atomParse(bad).size,0);
assert.deepEqual(aquaLocalSourceAtomSchema(atomSources).properties.claims.items.properties.id.enum,['original']);
assert.equal(aquaLocalSourceAtomSchema(atomSources).properties.claims.items.properties.condition.minLength,2);
assert.equal(atomParse({...atom,condition:'water looks cloudy'}).size,0);
assert.equal(atomParse({...atom,fact:'it may contain suspended particles'}).size,0);
const mechanismAtom={id:'m1',quote:'these emersed-grown leaves will melt away to make room for new, submersed-grown (or underwater-grown) leaves that look smaller and healthier.',conditionalMechanism:true};
const mechanismRow={id:'m1',condition:'水草从水上栽培转为水下生长',fact:'新长出的水下叶片看起来更小',observation:''};
const parseMechanism=(row:unknown)=>parseAquaLocalSourceAtoms(JSON.stringify({claims:[row]}),[mechanismAtom]);
assert.equal(aquaLocalSourceAtomSchema([mechanismAtom]).properties.claims.items.properties.condition.minLength,2);
assert.equal(parseMechanism(mechanismRow).get('m1')?.claim,'若水草从水上栽培转为水下生长则新长出的水下叶片看起来更小');
for(const bad of [{...mechanismRow,condition:'这些水上生长的叶片',fact:'会融化消失以腾出空间给新叶'},{...mechanismRow,condition:''},{...mechanismRow,fact:'它们会变得更小'},{...mechanismRow,condition:mechanismRow.fact}])assert.equal(parseMechanism(bad).size,0);
console.log('L2_STANDALONE_CONDITION_WRITER_CONTRACT_PASS');
assert.equal(parseMechanism({...mechanismRow,condition:'水上生长的叶片',fact:'融化消失以让位于更小且更健康的水下生长叶片'}).size,0);
const compareAtom={id:'cmp',quote:'The author has also mentioned that smaller the gas bubble, the larger interfacial area per unit volume and so bubbles of smaller size (e.g., less than 5 mm diameter) are desirable.',conditionalMechanism:true};
const compareRow={id:'cmp',condition:'气泡尺寸较小',fact:'单位体积的气液接触面积较大',observation:''};
const parseCompare=(row:unknown)=>parseAquaLocalSourceAtoms(JSON.stringify({claims:[row]}),[compareAtom]);
assert.equal(parseCompare(compareRow).size,1);
assert.equal(parseCompare({...compareRow,condition:'气泡尺寸小于 5 mm'}).size,0);
assert.equal(parseCompare({...compareRow,condition:'气泡尺寸',fact:'单位体积的气液接触面积较大'}).size,0);
console.log('L2_EXAMPLE_NUMBER_AND_COMPLETE_CONDITION_WRITER_PASS');


assert.equal(projectAquaReviewedConditionCheck('若关闭过滤器后水流变弱则可能与供氧有关','鱼缸水流变弱'),null);
const waterQuestion='新鱼缸运行了一周，水突然变成乳白色但没有臭味，怎样分辨是悬浮颗粒还是微生物造成的浑浊？';
const waterGround=waterQuestion+' 水体呈乳白色且几乎没有可见颗粒时可能与细菌增殖有关';
assert.equal(projectAquaReviewedConditionCheck('若观察鱼缸水在白色杯中呈现稀释牛奶状且几乎无可见颗粒则可能正在经历细菌爆发',waterQuestion),'观察鱼缸水是否呈现稀释牛奶状，记录是否有可见颗粒');
assert.equal(projectAquaReviewedConditionCheck('若观察白色杯子中的鱼缸水则外观像稀释牛奶且几乎看不到可见颗粒时可能涉及细菌爆发',waterQuestion),'观察鱼缸水外观是否像稀释牛奶，记录是否有可见颗粒');
const complexOriginal={id:'plant',title:'Plants',quote:'Most of these plants are grown emersed at the plant farms, so when you bring them into your aquarium, their original leaves may melt away since the plants must grow new leaves adapted to being underwater.'};
const reduced=prepareAquaLocalSourceAtomInput(complexOriginal);
assert.equal(reduced.scope,'Most of these plants are grown emersed at the plant farms');
assert.equal(reduced.terms?.[0]?.en,'emersed');
assert.ok(reduced.terms?.[0]?.zh.includes('水上生长'));
assert.equal(prepareAquaLocalSourceAtomInput({id:'other',quote:'Diaphragm pumps for air generation can often cause a din.',title:'JBL'}).terms?.[0]?.en,'diaphragm pump');
assert.equal(prepareAquaLocalSourceAtomInput({id:'other',quote:'The tank is quiet.',title:'Unrelated'}).terms,undefined);

assert.equal(prepareAquaLocalSourceAtomInput({...complexOriginal,quote:'Before we begin, remember that '+complexOriginal.quote}).scope,reduced.scope);
assert.equal(projectAquaReviewedConditionCheck('若观察鱼缸水在白色杯中呈现的样子且看起来像稀释的牛奶且几乎看不到可见颗粒则可能正在经历细菌爆发',waterQuestion),'观察鱼缸水是否看起来像稀释的牛奶，记录是否有可见颗粒');

assert.equal(reduced.quote,'when you bring them into your aquarium, their original leaves may melt away');
assert.ok(complexOriginal.quote.includes(reduced.scope!)&&complexOriginal.quote.includes(reduced.quote));
assert.ok(aquaLocalSourceAtomSchema([reduced]).properties.claims.items.required.includes('scopeZh'));
const scopedAtom={id:'plant',condition:'移入水族箱时',fact:'原始叶片可能融化',observation:'',scopeZh:'这些植物大多在苗圃水上栽培'};
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[scopedAtom]}),[complexOriginal]).get('plant')?.claim,'若这些植物大多在苗圃水上栽培且移入水族箱时则原始叶片可能融化');
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[{...scopedAtom,scopeZh:''}]}),[complexOriginal]).size,0);
assert.equal(parseAquaLocalSourceAtoms(JSON.stringify({claims:[{...scopedAtom,scopeZh:'大多数这些植物为陆生植物'}]}),[complexOriginal]).size,0);

assert.equal(atomParse({...atom,fact:'若水中存在可见颗粒，则可能含有悬浮颗粒'}).get('original')?.claim,'若水呈浑浊状且水中存在可见颗粒则可能含有悬浮颗粒');

const guarded={id:'guard',title:'Source',quote:'The leaves may change because conditions differ only when temperature is stable.'};
assert.equal(prepareAquaLocalSourceAtomInput(guarded).quote,guarded.quote);
assert.ok(admitAquaSourceBoundReadOnlyCheck('观察乳白色水体中是否有可见颗粒',waterQuestion,waterGround));
assert.equal(admitAquaSourceBoundReadOnlyCheck('关闭过滤器后观察水体的变化',waterQuestion,waterGround),null);
assert.equal(admitAquaSourceBoundReadOnlyCheck('观察金鱼的鳃部是否红肿',waterQuestion,waterGround),null);
assert.equal(normalizeAquaAtomicConditionalPunctuation('若水体呈乳白色且没有可见颗粒，则可能与细菌增殖有关。'),'若水体呈乳白色且没有可见颗粒则可能与细菌增殖有关。');
assert.equal(normalizeAquaAtomicConditionalPunctuation('若水体呈乳白色，则可能与细菌增殖有关，而且必须停泵。'),'若水体呈乳白色，则可能与细菌增殖有关，而且必须停泵。');
assert.equal(normalizeAquaAtomicConditionalPunctuation('水体浑浊，鱼也健康。'),'水体浑浊，鱼也健康。');
assert.equal(normalizeAquaAtomicConditionalPunctuation('若水体呈乳白色且几乎无可见颗粒，可能与细菌增殖有关。'),'若水体呈乳白色且几乎无可见颗粒则可能与细菌增殖有关。');


const question='鱼缸气泵偶尔有嗡嗡声，气泡量没变化，可能是什么原因？';
const facts=[{id:'jbl-air-noise',sourceId:'jbl',sourceTitle:'JBL',sourceUrl:'https://www.jbl.de/a',
 publisher:'JBL',quote:'their vibrations cause them to move around a bit and then bang against the cabinet or other objects.',
 visibleWhen:'气泵外壳接触柜体或其他物体并有噪声',boundedZh:'隔膜式气泵振动可能使泵体碰到柜体或其他物体，因接触而产生噪声',
 facet:'cause' as const,sourceRelationApproved:true}];
assert.ok(!AQUA_G3_DYNAMIC_GROUNDED_PROMPT.includes('statementZh'));
assert.ok(!AQUA_G3_DYNAMIC_GROUNDED_PROMPT.includes('原样摘取'));
const good=JSON.stringify({claims:[{factId:'jbl-air-noise',kind:'cause',
 text:'如果气泵振动时接触到柜体，噪声可能与这种碰撞有关，不能确定内部零件有问题'}],
 nextCheck:'观察气泵外壳与柜体是否存在可见接触'});
const a=auditDynamicGroundedDraft(good,question,[],facts);
assert.ok(a,JSON.stringify(a));
assert.match(a!.text,/气泵振动/u);
assert.match(a!.text,/\[S1\]/u);
assert.doesNotMatch(a!.text,/statementZh|阅读原文直接拼接/u);
for(const bad of [
 {claims:[{factId:'fake',kind:'cause',text:'如果气泵振动接触柜体，可能因此产生噪声'}],nextCheck:'观察气泵外壳是否接触柜体'},
 {claims:[{factId:'jbl-air-noise',kind:'cause',text:'气泵内部轴承已经损坏，需要立即拆机修复'}],nextCheck:'观察气泵外壳是否接触柜体'},
 {claims:[{factId:'jbl-air-noise',kind:'cause',text:'如果气泵振动碰撞柜体，可能引起噪声'}],nextCheck:'立即切断电源并拆开气泵维修'},
])assert.equal(auditDynamicGroundedDraft(JSON.stringify(bad),question,[],facts),null);
const o={...facts[0],facet:'observable' as const,sourceRelationApproved:false};
assert.equal(auditDynamicGroundedDraft(good,question,[],[o]),null);
const causeLaunderedAsObservation=JSON.stringify({claims:[{factId:'jbl-air-noise',kind:'observation',
 text:'气泵振动时会产生噪声，因为内部轴承已经损坏'}],nextCheck:'观察气泵外壳是否接触柜体'});
assert.equal(auditDynamicGroundedDraft(causeLaunderedAsObservation,question,[],facts),null,
 'an observational claim must not smuggle an unsupported causal mechanism');
console.log('AQUA_G3_DYNAMIC_GENERATION_SOURCE_SCOPE_UNIT_PASS');
