import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {validateSource} from './aqua-rag-m0-typed-authority';
import {
 M0_BREEDING_READINGS,retrieveM0BreedingReadings,
 parseBreedingReadingSelection,renderBreedingReadingAnswer,
} from './aqua-rag-m0-breeding-readings';

const q='迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？';
const need={field:'reproduction' as const,purpose:'cause' as const};
const selected=retrieveM0BreedingReadings(need,q);
assert.equal(selected.length,2);
assert.ok(selected.every(r=>validateSource(r.source)));
assert.equal(retrieveM0BreedingReadings({field:'socialBehavior',purpose:'fact'},q).length,0);
assert.deepEqual(retrieveM0BreedingReadings(need,'孔雀鱼不产卵').map(r=>r.source.id),
 ['m0_merck_fish_breeding_general_2026']);
for(const r of M0_BREEDING_READINGS){
 for(const f of r.facts)assert.ok(r.source.excerpt.includes(f.quote),f.id);
}
const facts=selected.flatMap(r=>r.facts);
const good={
 observationQuote:'迷你鹦鹉鱼养了一个月还不产卵',
 factIds:['mini_maturity_prerequisite','mini_natural_pairing'],
 observationId:'mini_observe_pairing',
 followUp:'这两条鱼最近有没有表现出稳定的配对互动？',
};
const parsed=parseBreedingReadingSelection(JSON.stringify(good),q,facts);
assert.ok(parsed);
const answer=renderBreedingReadingAnswer(parsed,selected);
assert.ok(answer);
assert.deepEqual(answer.citedSourceIds,['S1']);
assert.match(answer.text,/性成熟/);
assert.match(answer.text,/自然配对/);
assert.doesNotMatch(answer.text,/调高水温|自行加药|按固定比例换水|已确诊/);
assert.equal(parseBreedingReadingSelection(JSON.stringify({
 ...good,observationQuote:'鱼已经配对且成熟',
}),q,facts),null,'model cannot invent user observation');
assert.equal(parseBreedingReadingSelection(JSON.stringify({
 ...good,factIds:['not_a_source_fact'],
}),q,facts),null,'model cannot invent fact ID');
assert.equal(parseBreedingReadingSelection(JSON.stringify({
 ...good,factIds:['mini_observe_pairing'],
}),q,facts),null,'a reading-only observation may not be upgraded into fact');
assert.equal(parseBreedingReadingSelection(JSON.stringify({
 ...good,observationId:'mini_maturity_prerequisite',
}),q,facts),null,'knowledge statement may not become action');
assert.equal(parseBreedingReadingSelection(JSON.stringify({
 ...good,followUp:'你要不要先加药？还是调高水温？',
}),q,facts),null,'multi-part question is rejected');

const mockRun=async(question:string,chosen:{
 observationQuote:string;factIds:string[];observationId:string|null;followUp:string|null;
},field:'reproduction'|'socialBehavior'='reproduction')=>{
 const traces:any[]=[],events:any[]=[];
 const runner=createAquaM0TypedRunner({
  onTrace:t=>traces.push(t),
  generate:async messages=>{
   const system=messages[0].content;
   if(system.includes('知识库的提问字段路由器'))
    return JSON.stringify({field,purpose:'cause'});
   if(system.includes('来源事实检索器'))return JSON.stringify(chosen);
   if(system.includes('提问语义识别模块'))
    return '{"mode":"not_an_evidence_question","observationQuote":null,"conclusionQuote":null}';
   if(system.includes('无直接证据情况下的观察信息提取器'))
    return JSON.stringify({observationQuote:question.slice(0,15),followUp:null});
   return JSON.stringify({directAnswer:'这一定是水温过低造成不产卵，快点加热。',
    explanation:'',evidenceClaims:[],proposedActions:[],followUp:null});
  },
 });
 for await(const e of runner({question,history:[]}))events.push(e);
 return{result:events.find(e=>e.type==='result'),source:events.find(e=>e.type==='sources'),traces,events};
};
const local=await mockRun(q,good);
assert.ok(local.result);
assert.match(local.result.text,/性成熟/);
assert.doesNotMatch(local.result.text,/水温过低造成|快点加热/);
assert.deepEqual(local.result.citedSourceIds,['S1']);
assert.ok(local.source.sources.some((s:any)=>s.sourceOrigin==='external_ephemeral'
 &&s.sourceLinks?.some((l:any)=>l.url.includes('yc6318.cn'))));
const other=await mockRun('孔雀鱼不繁殖，先核对什么？',{
 observationQuote:'孔雀鱼不繁殖',
 factIds:['general_breeding_environment'],observationId:'general_observe_conditions',
 followUp:'鱼目前的水温和饲料条件是否稳定？',
});
assert.ok(other.result);
assert.match(other.result.text,/兽医手册/);
assert.doesNotMatch(other.result.text,/迷你鹦鹉鱼/);
assert.deepEqual(other.result.citedSourceIds,['S1']);
assert.ok(other.source.sources.every((s:any)=>s.sourceLinks?.every((l:any)=>!l.url.includes('yc6318.cn'))));
console.log('AQUA_M0_BREEDING_READING_GATE_PASS',{
 sourceLinksPinned:true,exactQuotes:true,modelSelectsFactsNotAction:true,
 miniAndGeneralSeparated:true,genuineKnowledgeNotPrescribedQandA:true,
 noFakeCitationOrTreatment:true,
});
