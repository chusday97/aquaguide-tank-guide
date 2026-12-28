/** Contract & repository boundary test. No remote calls, no FishBase. */
import assert from 'node:assert/strict';
import {
  aquariumSpeciesCreateSchema, aquariumSpeciesBatchCreateSchema,
  aquariumSpeciesBatchUpdateSchema, aquariumSpeciesBatchSplitSchema,
  aquariumSpeciesBatchMergeSchema, lifeStageSchema,
} from '../packages/contracts/src/business';
import { fishData } from '../src/data/fishData';
import type { Aquarium, AquariumFish, LifeStage } from '../src/types';
import {
  createSpeciesBatch, appendSpeciesBatch, normalizeSpeciesBatches,
  splitSpeciesBatch, updateSpeciesBatch, summarizeSpeciesBatches,
  getSpeciesBatchContextLabel,
} from '../src/services/aquarium/species-batches.service';
import { normalizeSpeciesAdditionItems } from '../src/services/aquarium/species-addition.service';
import { recordExistingLivestock } from '../src/services/aquarium/livestock-recording.service';

const allowed:LifeStage[]=['unknown','fry','juvenile','subadult','adult'];
for (const stage of allowed){
  assert.equal(lifeStageSchema.parse(stage),stage);
  const create={quantity:2,entryDate:'2026-11-18',lifeStage:stage,reproductiveState:'unknown'};
  assert.equal(aquariumSpeciesBatchCreateSchema.parse(create).lifeStage,stage);
  assert.equal(aquariumSpeciesBatchUpdateSchema.parse({...create,version:1}).lifeStage,stage);
  assert.equal(aquariumSpeciesBatchSplitSchema.parse({...create,sourceVersion:1}).lifeStage,stage);
  assert.equal(aquariumSpeciesBatchMergeSchema.parse({
    sourceBatchId:'11111111-1111-4111-8111-111111111111',
    targetEntryDate:'2026-11-18',targetLifeStage:stage,
    targetReproductiveState:'unknown',targetVersion:1,sourceVersion:1,
  }).targetLifeStage,stage);
  assert.equal(aquariumSpeciesCreateSchema.parse({
    speciesCatalogKey:'sp_0436',quantity:2,entryDate:'2026-11-18',lifeStage:stage,
  }).lifeStage,stage);
}
for(const bad of ['hatched','baby','',null, 2]){
  assert.equal(lifeStageSchema.safeParse(bad).success,false,
    'no arbitrary/guessed life-stage outside API contract');
}
const record:AquariumFish={id:'record-guppy',fishId:'sp_0436',quantity:5,
  entryDate:'2026-01-01',
  batches:[createSpeciesBatch({id:'adult-guppy',quantity:5,
    entryDate:'2026-01-01',lifeStage:'adult'})]};
const fry=appendSpeciesBatch(record,{id:'fry-batch',quantity:2,
  entryDate:'2026-11-18',lifeStage:'fry'});
const split=splitSpeciesBatch(fry,'adult-guppy',{quantity:1,lifeStage:'subadult',
  reproductiveState:'unknown'});
const gotStages=normalizeSpeciesBatches(split).map(b=>b.lifeStage).sort();
assert.deepEqual(gotStages,['adult','fry','subadult']);
const summary=summarizeSpeciesBatches(split);
assert.equal(summary.fry,2);
assert.equal(summary.subadult,1);
assert.equal(summary.adult,4);
assert.match(getSpeciesBatchContextLabel(split,false),/鱼苗 2/);
assert.match(getSpeciesBatchContextLabel(split,false),/亚成体 1/);
const edited=updateSpeciesBatch(split,'fry-batch',{lifeStage:'juvenile'});
assert.equal(edited.batches?.find(b=>b.id==='fry-batch')?.lifeStage,'juvenile');
const restored:AquariumFish=JSON.parse(JSON.stringify(split));
assert.deepEqual(normalizeSpeciesBatches(restored).map(b=>b.lifeStage).sort(),gotStages);
const guppy=fishData.find(s=>s.id==='sp_0436');
assert.ok(guppy);
const normalized=normalizeSpeciesAdditionItems([{fishId:'sp_0436',quantity:1,lifeStage:'fry'}],fishData);
assert.equal(normalized[0].lifeStage,'fry');

const initial:Aquarium={id:'local-isolated-aquarium',name:'test aquarium',fishes:[record],
  waterType:'Freshwater',dimensions:{length:'90',width:'40',height:'40'}};
const requestStages:string[]=[];
const repository={addLivestock:async(input:{aquariumId:string;speciesCatalogKey:string;quantity:number;entryDate:string;lifeStage?:LifeStage;operationId:string})=>{
  requestStages.push(input.lifeStage||'unknown');
  assert.equal(input.aquariumId,initial.id);
  assert.equal(input.speciesCatalogKey,'sp_0436');
  const saved=appendSpeciesBatch(record,{id:'new-'+input.lifeStage,
    quantity:input.quantity,entryDate:input.entryDate,
    lifeStage:input.lifeStage});
  return {...initial,fishes:[saved]};
}};
for(const stage of ['fry','subadult'] as const){
 const actual=await recordExistingLivestock({repository,aquarium:initial,
  speciesCatalog:fishData,items:[{fishId:'sp_0436',quantity:1,lifeStage:stage}],
  operationId:'local-staged-'+stage} as any);
 assert.equal(actual.savedItems.length,1,stage);
 assert.equal(actual.failedItems.length,0,stage);
 assert.equal(actual.aquarium.fishes[0].batches?.at(-1)?.lifeStage,stage);
}
assert.deepEqual(requestStages,['fry','subadult']);
await assert.rejects(recordExistingLivestock({
 repository:{addLivestock:async()=>initial},
 aquarium:initial,speciesCatalog:fishData,
 items:[{fishId:'sp_0436',quantity:1,lifeStage:'fry'}],operationId:'negative-missing-stage'}),
 /没有保存成功/, 'never confirm save if batch stage was lost');
console.log('AQUA_LIFECYCLE_FIVE_STAGE_API_REPO_NEGATIVE_CONTRACT_PASS',JSON.stringify({
 stages:allowed,allCreateUpdateSplitMergeSchemas:true,
 historicalBatchPreserved:true,fryAndSubadultReadback:true,
 missingStageNotFalselyReported:true,apiRequestsCaptured:requestStages,
 databaseWrites:0
}));
