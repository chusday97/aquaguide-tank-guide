import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expectedSources: Record<string, string[]> = {
  sp_0452: ['fishbase-amphiprion-ocellaris-diet'],
  sp_0450: ['batch17-fishbase-andinoacara-pulcher'],
  sp_0441: ['batch25-fishbase-gyrinocheilus-aymonieri'],
  sp_0469: ['seriouslyfish-hyphessobrycon-amandae'],
  sp_0449: ['seriouslyfish-labidochromis-caeruleus'],
  sp_0448: ['seriouslyfish-mikrogeophagus-ramirezi'],
  sp_0453: ['batch26-fishbase-pterois-volitans'],
  sp_0440: ['seriouslyfish-sahyadria-denisonii'],
  sp_0038: ['doi-opsariichthys-bidens-ontogeny-diet'],
  sp_0130: ['doi-opsariichthys-bidens-ontogeny-diet'],
};

assert.ok(phase2AuthorityBatchCount >= 66);
for (const [id, sourceIds] of Object.entries(expectedSources)) {
  const authority = getPhase2Authority(id);
  assert.equal(authority?.feeding?.status, 'reviewed_supported', id + ' feeding authority must be reviewed');
  assert.equal(authority?.care?.status, 'reviewed_unknown', id + ' empirical schedule/portion fields must remain unreviewed');
  for (const sourceId of sourceIds) {
    const source = getKnowledgeSource(sourceId);
    assert.ok(source, 'missing source ' + sourceId);
    assert.equal(source!.reviewStatus, 'reviewed');
  }
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish?.feedingProfile?.sourceUrl && !fish.feedingProfile.sourceUrl.includes('google.com/search'), id + ' must leave Google-search source debt');
  assert.equal(fish?.feedingProfile?.needsReview, true, id + ' must keep unsupported empirical subfields marked for review');
}

assert.equal(fishData.find(x => x.id === 'sp_0450')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0441')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0469')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0449')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0448')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0453')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0440')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0038')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0130')?.feedingProfile?.dietType, 'Carnivore');

const bidensSources = new Set([
  ...(getPhase2Authority('sp_0038')?.feeding?.citationIds ?? []),
  ...(getPhase2Authority('sp_0130')?.feeding?.citationIds ?? []),
]);
assert.deepEqual([...bidensSources], ['doi-opsariichthys-bidens-ontogeny-diet'], 'duplicate exact-identity catalog objects must share one research source without implicit runtime inheritance');

console.log('knowledge completion batch 66 feeding authority PASS: 9 unique identities / 10 catalog objects upgraded with field-scoped evidence');
