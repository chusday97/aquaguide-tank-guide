import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const audit = JSON.parse(fs.readFileSync('evaluation/product/coral-wave-c-taxonomy-audit.v1.json','utf8'));
assert.equal(audit.targets.length, 17);

const expected: Record<string,string> = {
  sp_0318:'Plerogyra sinuosa',
  sp_0319:'Euphyllia glabrescens',
  sp_0321:'Briareum violaceum',
  sp_0322:'Fimbriaphyllia divisa',
  sp_0323:'Catalaphyllia jardinei',
  sp_0325:'Radianthus crispa',
  sp_0334:'Stichodactyla gigantea',
  sp_0333:'Stichodactyla haddoni',
  sp_0195:'Astropecten polyacanthus',
  sp_0192:'Entacmaea quadricolor',
  sp_0328:'Fromia milleporella',
  sp_0369:'Micromussa lordhowensis',
  sp_0194:'Protula bispiralis',
  sp_0193:'Stichodactyla haddoni',
  sp_0326:'Trachyphyllia geoffroyi',
  sp_0336:'Tubastraea coccinea',
  sp_0331:'Tubastraea faulkneri',
};
for (const [id,name] of Object.entries(expected)) {
  assert.equal(fishData.find(item=>item.id===id)?.scientificName, name, id + ' must use accepted/scoped scientific identity');
}
assert.equal(fishData.find(item=>item.id==='sp_0333')?.name, '蓝地毯海葵', 'trade color stays in common name');
for (const stale of ['Pachyclavularia violacea','Heteractis crispa','Stichodactyla haddoni Blue','Euphyllia divisas']) {
  assert.equal(fishData.some(item=>item.scientificName===stale), false, 'stale Wave C scientific label remains: '+stale);
}
assert.match(getKnowledgeSource('batch23-worms-pachyclavularia-violacea')?.title ?? '', /Briareum violaceum/);
assert.match(getKnowledgeSource('batch23-worms-heteractis-crispa')?.title ?? '', /Radianthus crispa/);
assert.match(getKnowledgeSource('batch24-worms-stichodactyla-haddoni-blue')?.title ?? '', /trade color/i);
console.log('Coral Wave C taxonomy normalization PASS: 17 real queue targets audited; 4 normalized identities remain taxonomy-only until husbandry evidence is added');
