import assert from 'node:assert/strict';
import type { Aquarium, DeceasedRecord } from '../src/types';
import { decrementSpeciesBatch } from '../src/services/aquarium/species-batches.service';
import { resolveCollectionMemorialSource, saveCollectionMemorialWithInventory } from '../src/services/collection/collection-memorial-command.service';
import type { AquaGuideRepository } from '../src/services/repository/aquaguide.repository';

const fishId = 'sp-qa-21';
const speciesRecord = (id: string, quantity: number, batches?: Array<{ id: string; quantity: number }>) => ({
  id, fishId, quantity, entryDate: '2026-08-02',
  batches: batches?.map(b => ({...b, entryDate: '2026-08-02', lifeStage: 'adult' as const, reproductiveState: 'normal' as const, stateUpdatedAt: '2026-09-01'})),
});
const aquarium = (id: string, quantity: number, batches?: Array<{ id: string; quantity: number }>): Aquarium =>
  ({id, name: id, fishes: [speciesRecord('fish-'+id, quantity,batches)]});
const input = (suffix = '1') => ({speciesCatalogKey:fishId,date:'2026-11-21',reason:'observed memorial',operationId:'op-'+suffix});

function fake(initial: Aquarium[], mode?: 'stale-readback'|'throws-readback') {
  let tanks: Aquarium[] = structuredClone(initial);
  let deaths: DeceasedRecord[]=[];
  let writes=0;
  let reads=0;
  const repo={
    async getAquariums() {
      reads++;
      if (mode==='throws-readback' && reads>1) throw new Error('readback unavailable');
      if (mode==='stale-readback' && reads>1) return structuredClone(initial);
      return structuredClone(tanks);
    },
    async getMemorials() {return structuredClone(deaths)},
    async saveMemorial(command: {speciesCatalogKey:string;date:string;reason?:string}) {
      writes++;
      const record={id:'mem-'+writes,fishId:command.speciesCatalogKey,date:command.date,reason:command.reason} as DeceasedRecord;
      deaths.push(record);
      return record;
    },
    async saveLivestockMemorial(command: {aquariumId:string;aquariumFishId:string;batchId:string;speciesCatalogKey:string;date:string;reason?:string;operationId:string}) {
      writes++;
      const a=tanks.find(x=>x.id===command.aquariumId)!;
      const old=a.fishes.find(x=>x.id===command.aquariumFishId)!;
      const next=decrementSpeciesBatch(old,command.batchId);
      a.fishes=next ? a.fishes.map(x=>x.id===old.id?next:x) : a.fishes.filter(x=>x.id!==old.id);
      const record={id:'mem-'+writes,fishId:command.speciesCatalogKey,date:command.date,reason:command.reason} as DeceasedRecord;
      deaths.push(record);
      return {record, aquarium:structuredClone(a)};
    },
  };
  return {repo:repo as unknown as Pick<AquaGuideRepository,'getAquariums'|'getMemorials'|'saveMemorial'|'saveLivestockMemorial'>,getWrites:()=>writes,getTanks:()=>tanks,getDeaths:()=>deaths};
}
async function run() {
  const results:string[]=[];
  const record=(label:string)=>{results.push(label);console.log('PASS',label)};
  {
    const f=fake([aquarium('a',2,[{id:'batch-1',quantity:2}])]);
    const x=await saveCollectionMemorialWithInventory(f.repo,input('single'));
    assert.deepEqual({kind:x.kind,verified:x.verified,before:x.quantityBefore,after:x.quantityAfter},{kind:'livestock',verified:true,before:2,after:1});
    assert.equal(f.getWrites(),1);
    assert.equal(f.getDeaths().length,1);
    record('owned-one-batch-one-memorial-and-exactly-one-decrement');
  }
  {
    const f=fake([aquarium('a',1,[{id:'batch-1',quantity:1}])]);
    const x=await saveCollectionMemorialWithInventory(f.repo,input('lastfish'));
    assert.equal(x.verified,true);assert.equal(x.quantityAfter,0);assert.equal(f.getTanks()[0].fishes.length,0);
    record('last-individual-removes-stock-row-but-preserves-memorial');
  }
  {
    const f=fake([]);
    const x=await saveCollectionMemorialWithInventory(f.repo,input('historical'));
    assert.equal(x.kind,'historical');assert.equal(x.verified,true);assert.equal(x.quantityAfter,0);
    assert.equal(f.getWrites(),1);
    record('historical-record-with-no-current-inventory');
  }
  {
    const f=fake([aquarium('a',1,[{id:'a1',quantity:1}]),aquarium('b',1,[{id:'b1',quantity:1}])]);
    await assert.rejects(saveCollectionMemorialWithInventory(f.repo,input('ambiguous-tank')),/多个鱼缸或多个批次/);
    assert.equal(f.getWrites(),0);
    record('two-tanks-fail-closed-before-any-write');
  }
  {
    const f=fake([aquarium('a',3,[{id:'a1',quantity:1},{id:'a2',quantity:2}])]);
    await assert.rejects(saveCollectionMemorialWithInventory(f.repo,input('ambiguous-batch')),/多个鱼缸或多个批次/);
    assert.equal(f.getWrites(),0);
    record('two-batches-fail-closed-before-any-write');
    const x=await saveCollectionMemorialWithInventory(f.repo,{...input('chosen'),batchId:'a2'});
    assert.equal(x.verified,true);assert.equal(x.quantityAfter,2);
    assert.equal(f.getTanks()[0].fishes[0].batches?.find(b=>b.id==='a1')?.quantity,1);
    assert.equal(f.getTanks()[0].fishes[0].batches?.find(b=>b.id==='a2')?.quantity,1);
    record('explicit-batch-decrement-only-selected-stock');
  }
  {
    const f=fake([aquarium('a',2,[{id:'a1',quantity:2}])]);
    await assert.rejects(saveCollectionMemorialWithInventory(f.repo,{...input('badbatch'),batchId:'invalid'}),/多个鱼缸或多个批次/);
    assert.equal(f.getWrites(),0);record('invalid-batch-refuses-unauthorized-decrement');
  }
  {
    const f=fake([aquarium('a',2,[{id:'a1',quantity:2}])],'throws-readback');
    const x=await saveCollectionMemorialWithInventory(f.repo,input('unknown'));
    assert.equal(x.verified,false);assert.equal(f.getWrites(),1);assert.equal(f.getDeaths().length,1);
    record('readback-failure-does-not-duplicate-write-or-falsely-report-pass');
  }
  {
    const f=fake([aquarium('a',2,[{id:'a1',quantity:2}])],'stale-readback');
    const x=await saveCollectionMemorialWithInventory(f.repo,input('stale'));
    assert.equal(x.verified,false);assert.equal(f.getWrites(),1);
    record('stale-readback-treated-as-unknown-not-success');
  }
  console.log(JSON.stringify({success:results.length,realApiWrites:0,realDbWrites:0}));
}
run().catch(e=>{console.error(e);process.exitCode=1});
