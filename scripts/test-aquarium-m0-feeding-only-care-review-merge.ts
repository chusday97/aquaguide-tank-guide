import assert from 'node:assert/strict';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import {fishData} from '../src/data/fishData';
import {getPhase2Authority,getBestPhase2AuthorityField,phase2AuthorityBatchCount,phase2AuthorityBySpeciesId} from '../src/modules/knowledge/phase2AuthorityRegistry';

type Field='feeding'|'environment'|'care';
type Entry={batch:number;field:{status:string;citationIds:string[];factEvidence:string}};
const all=new Map<string,Entry[]>();
const rawMerged:Record<string,Record<string,unknown>>={};
for(let n=1;n<=phase2AuthorityBatchCount;n++){
 const suffix=String(n).padStart(2,'0');
 const module=await import('../src/modules/knowledge/phase2Batch'+suffix+'Authority');
 const batch=module['phase2Batch'+suffix+'Authority'] as Record<string,Record<string,any>>;
 assert.ok(batch,'missing batch '+suffix);
 for(const [speciesId,fields] of Object.entries(batch)){
  rawMerged[speciesId]={...rawMerged[speciesId],...fields};
  for(const name of ['feeding','environment','care'] as Field[]){
   if(!fields[name])continue;
   const k=speciesId+':'+name;
   all.set(k,[...(all.get(k)||[]),{batch:n,field:fields[name]}]);
  }
 }
}
let expectedCorrections=0;
for(const [key,history] of all){
 const [speciesId,field]=key.split(':') as [string,Field];
 const current=getPhase2Authority(speciesId)?.[field];
 const raw=rawMerged[speciesId][field] as Entry['field']|undefined;
 const expectedCorrection=field==='care'&&history.some(e=>
  e.batch>=50&&e.batch<=53&&e.field.status==='reviewed_unknown'
  &&/feeding|diet|food|喂食/i.test(e.field.factEvidence)
 )&&history.some(e=>e.batch<50&&e.field.status==='reviewed_supported');
 if(expectedCorrection){
  expectedCorrections++;
  const older=history.find(x=>x.batch<50&&x.field.status==='reviewed_supported');
  assert.ok(older,'missing earlier review');
  assert.ok(older.field.citationIds.length>0);
  assert.ok(older.field.citationIds.every(id=>getKnowledgeSource(id)?.reviewStatus==='reviewed'),
   'older citation not in reviewed source registry: '+key);
  assert.equal(getBestPhase2AuthorityField(speciesId,'care')?.status,'reviewed_supported');
  assert.equal(raw?.status,'reviewed_unknown','baseline last-write branch changed unexpectedly');
  assert.equal(current?.status,'reviewed_supported','feeding-only review must not revoke independent supported care: '+key);
  assert.deepEqual(current?.citationIds,older.field.citationIds,'must preserve original supported source IDs: '+key);
 }else{
  assert.deepEqual(current,raw,'unrelated phase2 field must preserve existing merge semantics: '+key);
 }
}
assert.equal(expectedCorrections,22,'the bounded correction may affect exactly the 22 verified conflicts');
assert.equal(phase2AuthorityBatchCount,100);
assert.equal(phase2AuthorityBySpeciesId['sp_0431']?.care?.status,'reviewed_supported');
// Cross-batch citation integrity for all 100 authority batches, not only the
// 58 entries pinned by the release-scope hash manifest. This checks registry
// connectivity and review status; it does NOT prove biological claim accuracy.
let totalFields=0, sourceReferences=0, supportedFields=0;
for (const [key, history] of all) {
  const [speciesId, field] = key.split(':') as [string, Field];
  const current = getPhase2Authority(speciesId)?.[field];
  assert.ok(current, 'merged field must exist: '+key);
  if (history.some(entry => entry.field.status === 'reviewed_supported')) {
    supportedFields++;
    assert.equal(current.status, 'reviewed_supported', 'later batch must not revoke approved fact: '+key);
  }
  for (const { field: fact } of history) {
    totalFields++;
    assert.ok(['reviewed_supported', 'reviewed_unknown'].includes(fact.status), 'invalid review label: '+key);
    assert.ok(fact.citationIds.length > 0, 'source IDs missing: '+key);
    assert.ok(fact.factEvidence.trim().length > 15, 'empty source scope: '+key);
    for (const id of fact.citationIds) {
      sourceReferences++;
      const source = getKnowledgeSource(id);
      assert.ok(source, 'unregistered Phase2 source: '+key+' / '+id);
      if (fact.status === 'reviewed_supported') {
        assert.equal(source.reviewStatus, 'reviewed', 'supported fact lacks reviewed source: '+key+' / '+id);
      }
    }
  }
}
const catalog = new Set(fishData.map(item => item.id));
assert.ok(Object.keys(phase2AuthorityBySpeciesId).every(id => catalog.has(id)), 'Phase2 species ID missing from canonical catalog');
const uncovered = fishData.filter(item => !phase2AuthorityBySpeciesId[item.id]);
assert.ok(uncovered.every(item => item.category === '硬景/底床'),
  'living species missing Phase2 authority; hardscape objects are not living species');
assert.ok(totalFields >= 1000 && supportedFields > 0 && sourceReferences > 0);
console.log('M0_PHASE2_ALL100_CITATION_INTEGRITY=PASS', JSON.stringify({batches:phase2AuthorityBatchCount,
  uniqueSpecies:Object.keys(phase2AuthorityBySpeciesId).length,uniqueSpeciesFields:all.size,
  historicalFieldOccurrences:totalFields,supportedMergedFields:supportedFields,
  checkedSourceReferences:sourceReferences,hardscapeOutsidePhase2:uncovered.length,scientificClaims:'NOT TESTED'}));
console.log('M0_PHASE2_FEEDING_ONLY_CARE_MERGE=PASS 22 historical supported care fields retained; 0 unrelated field changes; source IDs unchanged');
