import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline');}}),
 generator:async()=>{throw Error('model unavailable');},knowledgeGapRecorder:async()=>undefined,
});
for(const [q,id,expected] of [
 ['神仙鱼怎么区分公母？','sp_0446',/普通体态差异不可靠|生殖乳突/u],
 ['孔雀鱼公母怎么分？有没什么明显特征','sp_0436',/交接器|孕斑/u],
] as const) {
 const x=await ask(q);assert.equal(x.answerMode,'kb_answer');
 assert.ok(x.grounding.canonicalUnitIds.includes('species:'+id+':sexIdentification'));
 assert.match(x.answer,expected);
 assert.doesNotMatch(x.answer,/\b(?:title|summary|points|confidence|reliableFromLifeStage|adultLengthCm|temperatureRangeC|waterType|maleTraits|femaleTraits)\b/u);
 assert.doesNotMatch(x.answer,/参考水体不小于|先核对现有鱼缸的长/u);
}
for(const [q,id,range,notFromOther] of [
 ['孔雀鱼适合几度水温？','sp_0436',/18\s*[–-]\s*28\s*°?C/u,/24\s*[–-]\s*30\s*°?C/u],
 ['神仙鱼适合什么水温？','sp_0446',/24\s*[–-]\s*30\s*°?C/u,/18\s*[–-]\s*28\s*°?C/u],
] as const){
 const x=await ask(q);assert.equal(x.answerMode,'kb_answer');
 assert.ok(x.grounding.canonicalUnitIds.includes('species:'+id+':environment'));
 assert.match(x.answer,range);assert.doesNotMatch(x.answer,notFromOther);
 assert.doesNotMatch(x.answer,/temperatureRangeC|phRange|hardnessDgh|waterType|sexRatioGuidance|\bnotes\b/u);
 assert.doesNotMatch(x.answer,/最佳水温|推荐设定|必须设为/u);
}
const regular=await ask('过滤器滤材怎么清洗，能用自来水吗？');
assert.doesNotMatch(regular.answer,/temperatureRangeC|sexIdentification/u);
assert.match(regular.answer,/过滤|自来水|旧水/u);
console.log('QA_SPECIES_SEX_TEMPERATURE_FALLBACK=PASS four source-distinct reviewed facts, generic Care frozen');
