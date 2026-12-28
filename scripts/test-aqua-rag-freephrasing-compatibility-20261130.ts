/** Natural-language compatibility questions must use the deterministic checker.
 * Explicit risk questions are species-only previews, not actual stocking.
 * Care/feeding/ongoing injury questions must not be falsely converted to pair verdicts.
 */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {evaluateSpeciesCombination} from '../src/services/compatibility/compatibility.service';
import {projectAquaCompatibilityRagAnswer,createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const guppy=fishData.find(f=>f.name==='孔雀鱼')!;
const whiteCloud=fishData.find(f=>f.name==='白云金丝')!;
const neon=fishData.find(f=>f.name==='红绿灯')!;
const rummy=fishData.find(f=>f.name==='红鼻剪刀')!;
const parrot=fishData.find(f=>f.name==='迷你鹦鹉鱼')!;
const snake=fishData.find(f=>f.name==='白金雷龙')!;
const cardinal=fishData.find(f=>f.name==='宝莲灯')!;
const panda=fishData.find(f=>f.name==='熊猫鼠')!;
for(const f of [guppy,whiteCloud,neon,rummy,parrot,snake,cardinal,panda])assert.ok(f,'exact source catalog name required');

const positives=[
 ['孔雀鱼和白云金丝适合放在一个缸里吗？',[guppy,whiteCloud]],
 ['白云金丝配孔雀鱼可以吗？',[whiteCloud,guppy]],
 ['把孔雀鱼跟白云金丝放同一个鱼缸会打架吗？',[guppy,whiteCloud]],
 ['孔雀鱼、白云金丝搭配怎么样？',[guppy,whiteCloud]],
 ['孔雀鱼和白云金丝能共缸吗？',[guppy,whiteCloud]],
 ['孔雀鱼与白云金丝能和睦相处吗？',[guppy,whiteCloud]],
 ['孔雀鱼和白云金丝是好缸友吗？',[guppy,whiteCloud]],
 ['我养着孔雀鱼，想加白云金丝，会冲突吗？',[guppy,whiteCloud]],
 ['孔雀鱼和白云金丝能放同一水族箱吗？',[guppy,whiteCloud]],
 ['孔雀鱼＋白云金丝混养风险大吗？',[guppy,whiteCloud]],
 ['红鼻剪刀和红绿灯能一起生活吗？',[rummy,neon]],
 ['迷你鹦鹉鱼和白金雷龙会互相攻击吗？',[parrot,snake]],
 ['宝莲灯和熊猫鼠能一起养吗？',[cardinal,panda]],
] as const;
const negatives=[
 '孔雀鱼和白云金丝哪个更漂亮？',
 '孔雀鱼和白云金丝分别吃什么？',
 '白云金丝与孔雀鱼的原产地在哪里？',
 '白云金丝和孔雀鱼分别该怎么喂？',
 '孔雀鱼正在追咬白云金丝，怎么办？',
 '白云金丝已经被孔雀鱼咬伤了，我该怎么办？',
 '孔雀鱼和白云金丝的颜色搭配好看吗？',
 '孔雀鱼适合和哪些鱼一起养？',
 '白云金丝和孔雀鱼呢？',
];
let tested=0,modelCalls=0;
const verdictRows:Array<{question:string;ids:string[];status:string}>=[];
for(const [question,species] of positives){
 const expected=evaluateSpeciesCombination([...species]);
 const projected=projectAquaCompatibilityRagAnswer(question);
 assert.ok(projected,'expected deterministic projection for natural question: '+question);
 assert.equal(projected.status,expected.status,'status mismatch: '+question);
 assert.equal(projected.scope,'species_only');
 assert.equal(projected.selectedSpeciesIds.length,species.length,'missing or extra fish: '+question);
 assert.ok(species.every(f=>projected.selectedSpeciesIds.includes(f.id)),'wrong identity: '+question);
 assert.deepEqual(projected.selectedSpeciesIds,species.map(f=>f.id),'fish selection order must follow question text: '+question);
 assert.deepEqual(new Set(projected.ruleCodes),new Set(expected.metadata.domainRuleCodes));
 // T3 safety hard gate: readable wording must never promote species-only
 // screening to stocking permission, fabricate one-size schooling advice, or
 // describe an edge-only pH intersection as a comfortable stable overlap.
 assert.match(projected.text,/入缸权限[^\n]*不构成正式加鱼许可/u,question);
 assert.doesNotMatch(projected.text,/水质稳住就能养|更好伺候|可以放心入缸|可以放心混养|已批准入缸|允许直接入缸/u,question);
 assert.doesNotMatch(projected.text,/每种至少养\s*\d+\s*[–—-]\s*\d+\s*条/u,'species-specific group requirements must not be fabricated: '+question);
 if(expected.metadata.domainRuleCodes.includes('ph_range_edge_overlap')){
  assert.match(projected.text,/边界点相交|边界相接/u,'pH one-point margin must be explicit: '+question);
  assert.match(projected.text,/没有稳定缓冲空间|没有调整余量|缺少稳定调整余量/u,'pH edge needs lack-of-margin warning: '+question);
  assert.doesNotMatch(projected.text,/pH\s*\d+(?:\.\d+)?\s*(?:左右|附近).*(?:就能养|即可)/u,'do not prescribe single pH point as safe: '+question);
 }
 if(projected.alternativeSpeciesIds.length>0){
  assert.match(projected.text,/待核验候选/u,'alternatives are screened, not independently approved: '+question);
 }
 const events:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async()=>{modelCalls++;throw Error('MODEL_MUST_NOT_DECIDE_DETERMINISTIC_PAIR');},
  getManifest:async()=>({sources:[],actions:[]}),
 });
 for await(const event of runner({question,history:[]})){
  events.push(event);
  if(event.type==='result'||event.type==='error')break;
 }
 assert.equal(events.some(x=>x.type==='error'),false,question);
 const visible=events.find(x=>x.type==='result');
 assert.ok(visible,'missing final SSE result: '+question);
 assert.equal(visible.text,projected.text,'final result not tied to deterministic rule: '+question);
 assert.match(visible.text,/入缸权限/u);
 assert.equal(modelCalls,0);
 tested++;verdictRows.push({question,ids:projected.selectedSpeciesIds,status:projected.status});
}
for(const question of negatives){
 assert.equal(projectAquaCompatibilityRagAnswer(question),null,
  'non-compatibility intent or ongoing injury must not be short-circuited: '+question);
}
const report={gate:'AQUA_RAG_NATURAL_COMPATIBILITY_PARITY',positiveSseCases:tested,
 negativeRoutingCases:negatives.length,modelCalls,
 canonicalStatusMatch:true,ruleCodeMatch:true,stockingPermissionsAdded:0,
 pairs:verdictRows,productionWrites:0};
// Prevent read-only QA from repeatedly dirtying the canonical Authority
// snapshot. Report replacement is a separate, explicitly requested action.
if(process.env.AQUA_UPDATE_RAG_REGRESSION_REPORT==='1')
 writeFileSync('evals/AQUA_RAG_FREEPHRASING_20261130.json',JSON.stringify(report,null,2)+'\n');
console.log('AQUA_RAG_NATURAL_COMPATIBILITY_PARITY_PASS '+JSON.stringify(report));
