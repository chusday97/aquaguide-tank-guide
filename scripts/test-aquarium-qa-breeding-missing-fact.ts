import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {composeSourceBoundBreedingInvestigation} from '../apps/api/src/aquarium-qa-breeding-investigation';

const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline external');}}),
 generator:async()=>{throw Error('offline model');},knowledgeGapRecorder:async()=>undefined,
});
const mini=[
 '迷你鹦鹉鱼不生娃',
 '迷你鹦鹉鱼为什么不繁殖',
 '迷你鹦鹉鱼一直不产卵怎么办',
 '迷你鹦鹉鱼配对后不下蛋',
];
for(const q of mini){
 const retrieval=runAquariumKeywordBaseline(q,8);
 assert.deepEqual(retrieval.route.filters.corpora,['species_fact'],q+' reproductive complaint must search species facts');
 assert.deepEqual(retrieval.route.filters.speciesIdsAny,['sp_0021'],q+' no unrelated variant evidence');
 assert.ok(retrieval.results.every(x=>x.unit.metadata.speciesIds?.includes('sp_0021')),q);
 const a=await ask(q);
 assert.equal(a.answerMode,null,q+' no reviewed reproduction facet means no full knowledge answer');
 assert.equal(a.mentionedSpeciesIds.includes('sp_0021'),true,q);
 assert.equal(a.requiresClarification,true,q);
 assert.ok(a.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'),q);
 assert.match(a.answer,/迷你鹦鹉鱼/u,q);
 assert.match(a.answer,/领地|护域|追逐|配对/u,q);
 assert.match(a.answer,/现有资料|未核验|尚未|不能确定/u,q);
 assert.match(a.answer,/下一步：/u,q);
 assert.match(a.answer,/追问：/u,q);
 assert.doesNotMatch(a.answer,/当前已审核的物种资料尚未覆盖你问的这项具体信息|不能根据无关字段推断答案/u,q);
 assert.doesNotMatch(a.answer,/一定是不育|肯定是公母配错|缺氧导致|水温升到|固定换水|立刻加盐|催产药|\b(?:territoriality|summary|mode)\b/u,q);
 // Source identity ≠ breeding authority. Only the vetted behavior is cited.
 assert.ok(a.sources.every(s=>s.sourceOrigin!=='external_ephemeral'),q);
}
const hasEggs=await ask('迷你鹦鹉鱼下了蛋但是没有小鱼');
assert.equal(hasEggs.requiresClarification,true);
assert.match(hasEggs.answer,/卵|鱼苗/u);
assert.doesNotMatch(hasEggs.answer,/没产卵|没下蛋/u);
// The answer asks ONE question. A short answer to it must work on the
// next turn instead of falling into out-of-domain or repeating the question.
const initial=await ask('迷你鹦鹉鱼不生娃');
for(const [reply,expects] of [
  ['没见过',/互相驱赶|固定区域/u],
  ['见过',/鱼卵.*消失|没有出现鱼苗/u],
] as const){
 const step=await answerAquariumQuestion({question:reply,history:[
   {role:'user',content:'迷你鹦鹉鱼不生娃'},
   {role:'assistant',content:initial.answer},
 ]},{
   runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline');}}),
   generator:async()=>{throw Error('model down');},knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(step.answerMode,null,reply+' stage clarification still lacks reviewed reproduction');
 assert.equal(step.requiresClarification,true,reply);
 assert.match(step.answer,expects,reply);
 assert.doesNotMatch(step.answer,/追问：你有见到过鱼卵吗/u,reply+' should advance the follow-up');
}
// No vetted original unit: no invented parent-species/morph facts.
assert.equal(composeSourceBoundBreedingInvestigation('迷你鹦鹉鱼不生娃',[]),null);
assert.equal(composeSourceBoundBreedingInvestigation('迷你鹦鹉鱼不生娃',[{
 id:'species:sp_0021:socialBehavior',content:'summary 伪造：百分百不孕',authorityUse:'direct_answer',
}]),null);
const morph=await ask('蓝宝鹦鹉鱼不生娃');
assert.equal(morph.requiresClarification,true);
assert.match(morph.answer,/蓝宝鹦鹉鱼/u);
assert.ok(morph.grounding.canonicalUnitIds.includes('species:sp_0147:socialBehavior'));
assert.doesNotMatch(morph.answer,/已经识别为迷你鹦鹉鱼/u);
const neon=await ask('红绿灯鱼怎么繁殖');
assert.match(neon.answer,/散|卵/u);
assert.ok(neon.grounding.canonicalUnitIds.includes('species:sp_0431:reproduction'));
const other=await ask('迷你鹦鹉鱼怎样分公母');
assert.doesNotMatch(other.answer,/繁殖失败|没产卵|为什么不繁殖/u);
const emergency=await ask('迷你鹦鹉鱼互相追咬受伤不生娃');
assert.equal(emergency.requiresClarification,false);
assert.doesNotMatch(emergency.answer,/追问：你观察到它们/u);
const compatible=await ask('迷你鹦鹉鱼和金鱼可以混养吗');
assert.ok(compatible.suggestedActions.some(s=>s.type==='open_compatibility'));
console.log('QA_BREEDING_MISSING_FACT=PASS mini-convict four phrasings, egg-loss and two-turn dialog, a distinct color morph, forged evidence, reviewed Species and safety controls');
