import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { evaluateSpeciesCombination } from '../src/services/compatibility/compatibility.service';
import { getCompatibilityScreenedAlternatives } from '../src/services/compatibility/compatibility-alternative-screening.service';

const source = JSON.parse(fs.readFileSync('evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json', 'utf8'));
const pairs = [...new Map([...source.firstCandidates, ...source.chosenPairs].map((pair: any) => [pair.pairKey, pair])).values()] as any[];
const results = pairs.map(pair => {
  const fish = pair.catalogIds.map((id: string) => fishData.find(item => item.id === id));
  if (fish.some((f: unknown) => !f)) throw new Error('Bad species identity: ' + pair.pairKey);
  const result = evaluateSpeciesCombination(fish);
  const ghRules = [...result.passedRules, ...result.warningRules, ...result.blockingRules].filter(rule => rule.code.startsWith('gh_range_'));
  return {
    pair: pair.pairKey, names: pair.names,
    totalStatus: result.status,
    checkedGhRelations: ghRules.length,
    ghResultCodes: [...new Set(ghRules.map(rule => rule.code))],
    primaryBlockingReasons: result.blockingRules.slice(0, 3).map(rule => rule.code),
    primaryWarnings: result.warningRules.slice(0, 3).map(rule => rule.code),
    missingScientificProofs: [...new Set(result.missingData.map(rule => rule.code))].slice(0, 6),
    authorizedCompatible: result.status === 'compatible',
    suggestedAlternativeCount: getCompatibilityScreenedAlternatives(fish, null, 3).length,
  };
});
const summary = {
  assessedPairs: results.length,
  statusCounts: results.reduce((acc: Record<string, number>, r) => {
    acc[r.totalStatus] = (acc[r.totalStatus] || 0) + 1; return acc;
  }, {}),
  ghRelationsPresent: results.filter(r => r.checkedGhRelations > 0).length,
  pairsWithAlternatives: results.filter(r => r.suggestedAlternativeCount > 0).length,
  greenPairCount: results.filter(r => r.authorizedCompatible).length,
  provenance: 'Aqua existing reviewed profiles + current deterministic runtime; no external fetch',
  noStockingAuthorityGranted: true,
};
assert.equal(summary.assessedPairs,16,'Frozen reviewed cohort must not silently change');
assert.equal(summary.ghRelationsPresent,16,'All reviewed environmental pairs must produce a GH evidence relation');
assert(summary.pairsWithAlternatives>=12,'Most reviewed low-risk cases need a useful exploratory alternative');
assert.equal(summary.greenPairCount,0,'Exploratory alternatives may never issue positive stocking authorization');
assert.equal(results.find(r=>r.pair==='sp_0053__sp_0469')?.suggestedAlternativeCount,0,
  'Existing pygmy Cory prey-vulnerability caution must not disappear for cosmetic coverage');
const path = 'evaluation/product/aqua-gh-user-combination-batch-20261121.json';
fs.writeFileSync(path, JSON.stringify({ summary, results }, null, 2) + '\n');
console.log('AQUA_GH_USER_COMBINATION_BATCH', JSON.stringify(summary));
for (const r of results) console.log('PAIR', JSON.stringify(r));
