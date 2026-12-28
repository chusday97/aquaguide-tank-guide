import assert from 'node:assert/strict';
import {parseEvidenceQuestionNeed,isSpeciesFieldDirectlyRelevant} from './aqua-rag-m0-evidence-field-scope';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {searchCanonicalAquariumKnowledge} from '../src/modules/knowledge/retrieval/retrieval.baseline';

assert.deepEqual(parseEvidenceQuestionNeed('{"field":"reproduction","purpose":"cause"}'),
 {field:'reproduction',purpose:'cause'});
assert.equal(parseEvidenceQuestionNeed('{"field":"socialBehavior","purpose":"cause","reason":"extra"}'),null);
assert.equal(parseEvidenceQuestionNeed('{"field":"breeding_diagnosis","purpose":"fact"}'),null);
assert.equal(isSpeciesFieldDirectlyRelevant('species:sp_0021:socialBehavior',
 {field:'reproduction',purpose:'cause'}),false,'reviewed social behaviour is not spawning-cause evidence');
assert.equal(isSpeciesFieldDirectlyRelevant('species:sp_0021:socialBehavior',
 {field:'socialBehavior',purpose:'cause'}),false,'reviewed attributes never certify individual causality');
assert.equal(isSpeciesFieldDirectlyRelevant('species:sp_0021:socialBehavior',
 {field:'socialBehavior',purpose:'fact'}),true,'same-field descriptive facts remain eligible');
assert.equal(isSpeciesFieldDirectlyRelevant('species:sp_0021:socialBehavior',
 {field:'compatibility',purpose:'decision'}),false,'compatibility rules own the decision');

const reproductionQuestion='迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？';
const reproObservation='迷你鹦鹉鱼养了一个月还不产卵';
const socialQuestion='迷你鹦鹉鱼的领地性与社交习性如何？';
const speciesUnit=searchCanonicalAquariumKnowledge(reproductionQuestion,{},9)
 .find(h=>h.unit.id==='species:sp_0021:socialBehavior')!.unit;
assert.ok(speciesUnit.content.length>40);
const hallucinated={
 directAnswer:'迷你鹦鹉鱼一个月没产卵属正常，这是领地压力造成的。',
 explanation:'领地性高会抑制发情。',
 evidenceClaims:[],proposedActions:[],followUp:null,
};
const makeRun=async(question:string,field:'reproduction'|'socialBehavior',purpose:'cause'|'fact')=>{
 const trace:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   const system=messages[0].content;
   if(system.includes('知识库的提问字段路由器'))
    return JSON.stringify({field,purpose});
   if(system.includes('提问语义识别模块'))
    return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
   if(system.includes('无直接证据情况下的观察信息提取器'))
    return JSON.stringify({observationQuote:reproObservation,
     followUp:'你有没有看到它们之间与平时不同的互动？'});
   if(system.includes('只审核用户可见文字'))
    return '{"unsupported":[],"actionLeaks":[]}';
   if(field==='socialBehavior'&&purpose==='fact'){
    return JSON.stringify({
     directAnswer:'现有已审核物种资料记录其具有领地性，但该事实不代表已经批准混养。',
     explanation:'',
     evidenceClaims:[{sourceId:speciesUnit.id,quote:speciesUnit.content.slice(0,48)}],
     proposedActions:[],followUp:null,
    });
   }
   return JSON.stringify(hallucinated);
  },
  onTrace:t=>trace.push(t),
 });
 for await(const e of runner({question,history:[]}))events.push(e);
 return {result:events.find(e=>e.type==='result'),source:events.find(e=>e.type==='sources'),trace,events};
};
const reproductive=await makeRun(reproductionQuestion,'reproduction','cause');
assert.ok(reproductive.result);
assert.doesNotMatch(reproductive.result.text,/属正常|压力造成|抑制发情/);
assert.match(reproductive.result.text,/迷你鹦鹉鱼养了一个月还不产卵/);
assert.deepEqual(reproductive.result.citedSourceIds,[]);
assert.ok(reproductive.trace.some(t=>t.stage==='typed_evidence_field_scope'
 &&t.detail.rejected.includes(speciesUnit.id)),'source field must be excluded before answer generation');
assert.ok(!reproductive.source.sources.some((s:any)=>s.knowledgeId===speciesUnit.id));
const social=await makeRun(socialQuestion,'socialBehavior','fact');
assert.ok(social.result);
assert.match(social.result.text,/领地性/);
assert.deepEqual(social.result.citedSourceIds,['S1']);
assert.ok(social.source.sources.some((s:any)=>s.knowledgeId===speciesUnit.id));
assert.ok(!social.trace.some(t=>t.stage==='open_evidence_gap_entered'));
console.log('AQUA_M0_FIELD_RELEVANCE_GATE_PASS',{
 citedBehaviorNotSpawningCause:true,
 causalInferenceNotCertifiedEvenSameField:true,
 localFactCitationForMatchingTopicStillWorks:true,
 lowRiskUnsourcedAnswerNotBlank:true,
});
