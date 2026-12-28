import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

// Exploratory probes: written after the 27-query local audit, not human gold.
// Exercise real answer service and injected model outage, not just formatting helper.
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('no network');}}),
 generator:async()=>{throw Error('model offline');},knowledgeGapRecorder:async()=>undefined,
});
const probes=[
 {q:'孔雀鱼成年能长到多大',e:/6\s*(?:cm|厘米)/u,not:/参考水体不小于|缸长不小于/u,kind:'spaceAndGrowth'},
 {q:'神仙鱼成体能长多大',e:/15\s*(?:cm|厘米)/u,not:/参考水体不小于|缸长不小于/u,kind:'spaceAndGrowth'},
 {q:'孔雀鱼长大有多长',e:/6\s*(?:cm|厘米)/u,not:/参考水体不小于/u,kind:'spaceAndGrowth'},
 {q:'神仙鱼酸碱度大概多少',e:/6\s*[–~-]\s*8/u,kind:'environment'},
 {q:'神仙鱼的ph范围是多少',e:/6\s*[–~-]\s*8/u,kind:'environment'},
 {q:'孔雀鱼水质硬度有什么要求',e:/9\s*[–~-]\s*19/u,kind:'environment'},
 {q:'孔雀鱼是淡水还是半咸水',e:/淡水.{0,12}半咸|半咸.{0,12}淡水/u,kind:'environment'},
 {q:'神仙鱼对水质要求是什么',e:/24\s*[–~-]\s*30|6\s*[–~-]\s*8/u,not:/长途.*过水|运输袋|隔离缸/u,kind:'environment'},
 {q:'孔雀鱼能单养吗',e:/温和|群|追逐/u,not:/肯定可以单养|绝对不能单养/u,kind:'socialBehavior'},
 {q:'孔雀鱼有什么社交习性',e:/温和|追逐/u,kind:'socialBehavior'},
 {q:'孔雀鱼怎么繁殖',e:/内受精|产仔/u,kind:'reproduction'},
 {q:'孔雀鱼怀孕多久产仔',e:/4\s*[–~-]\s*6\s*周|28\s*[–~-]\s*42\s*天/u,kind:'reproduction'},
 {q:'孔雀鱼雄鱼有啥特点',e:/交接器|公鱼/u,kind:'sexIdentification'},
] as const;
let pass=0;for(const item of probes){const x=await ask(item.q);assert.equal(x.answerMode,'kb_answer',item.q);
 assert.ok(x.grounding.canonicalUnitIds.some(id=>id.endsWith(':'+item.kind)),item.q+' retrieval must have source fact');
 assert.match(x.answer,item.e,item.q);if('not'in item&&item.not)assert.doesNotMatch(x.answer,item.not,item.q);
 assert.doesNotMatch(x.answer,/\b(?:title|summary|points|temperatureRangeC|phRange|hardnessDgh|waterTypes|waterType|territoriality|predationRisk|fertilization|gestationOrIncubation|adultLengthCm|spaceNotes|mode)\b/u,item.q+' raw retrieval tokens');
 pass++;
}
// Missing topic-specific Species authority must not hallucinate reproductive
// technique, diet or a sourced numeric guideline from unrelated source units.
for(const [q,disallowed] of [
 ['神仙鱼怎么繁殖',/繁殖期公鱼生殖乳突通常更小.*原因：/u],
 ['红绿灯鱼吃什么',/waterType|temperatureRangeC|饲料量\s*\d|每次喂\s*\d/u],
] as const){const x=await ask(q);assert.doesNotMatch(x.answer,disallowed,q);
 assert.doesNotMatch(x.answer,/\b(?:title|summary|points|waterType|temperatureRangeC|mode|adultLengthCm)\b/u,q);
 assert.match(x.answer,/缺少|没有足够|未覆盖|不足|尚未/u,q+' honest absence of relevant source');pass++;}
// Do not destroy successful, source-referenced spatial or care fallback.
for(const [q,needed] of [
 ['神仙鱼成体需要多大的缸',/200\s*L|100\s*cm/u],
 ['过滤器滤材应该怎么清洗，能直接用自来水冲吗',/原缸|旧水|自来水/u],
] as const){const x=await ask(q);assert.match(x.answer,needed);pass++;}
console.log('QA_SPECIES_INTENTED_FALLBACK=PASS '+pass+' real service offline model-outage exploratory cases, no raw keys or false claims');
