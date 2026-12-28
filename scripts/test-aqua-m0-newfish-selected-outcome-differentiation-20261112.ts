import assert from 'node:assert/strict';
import {findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
const original='新买的鱼入缸后一直缩鳍躲在角落趴在缸底不肯动，也不吃饲料。怎么判断是正常应激还是感染生病？要关灯静养吗？';
const intent={task:'diagnosis' as const,subjectQuote:'新买的鱼入缸后一直缩鳍',target:'如何区分应激与疾病及是否关灯',searchTerms:['入缸应激']};
const observations=[
 ['public:oata:newfish-mild-hiding','呼吸平稳','可以先作为','先核对'],
 ['public:oata:newfish-respiratory-bottom-alert','呼吸明显变快','不能当成','尽快'],
 ['public:oata:newfish-skin-infection-clues','白点','疾病','用药'],
] as const;
for(const [id,sign,term1,term2] of observations){
 const facts=findCheckedGeneralEnvironmentalFacts(original,intent);
 const f=facts.find(x=>x.id===id)!;assert.ok(f);
 const other=facts.filter(x=>x.factFacet==='general_contributing_factor'&&x.conditionalScopeIds?.includes(id));
 const q='关于「'+original+'」，我实际观察到的情况：'+f.observationWhen+'。请按这项已确认的观察重新检索。';
 const result=renderCheckedGeneralFactAnswer(facts,{ids:[f.id,...other.map(x=>x.id)].slice(0,2),check:'观察并确认：'+f.observationWhen+'。'},q);
 assert.match(result.text,new RegExp(sign,'u'));
 assert.match(result.text,new RegExp(term1,'u'));
 assert.match(result.text,new RegExp(term2,'u'));
 assert.doesNotMatch(result.text,/^1\. \*\*要不要关灯\*\*|^2\. \*\*先排查水质\*\*/mu,
  'after user selected a condition, do NOT replay the first generic four-step answer');
 assert.ok(result.used.every(x=>x.id===id||x.conditionalScopeIds?.includes(id)));
 console.log('AQUA_NEWFISH_SELECTED_CONDITION_DISTINCT_ANSWER_PASS',id,result.text.slice(0,360));
}
