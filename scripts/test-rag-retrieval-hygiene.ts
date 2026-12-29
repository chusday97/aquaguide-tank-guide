import assert from 'node:assert/strict';
import {
  buildKnowledgeContext,
  buildRetrievalQuery,
  isInAquariumDomain,
} from '../apps/api/src/aquarium-qa-stream-backbone';
import { runAquariumKeywordBaseline } from '../src/modules/knowledge/retrieval/retrieval.baseline';

const makeInput = (question: string, selectedSpeciesIds: string[] = []) => ({
  question,
  history: [],
  context: { selectedSpeciesIds },
});

// 1. Natural aquarium queries omitting "鱼缸" MUST stay in-domain & recall real KB guides
for (const q of ['水突然发白浑浊怎么办', '过滤不出水怎么办', '绿水怎么处理']) {
  const input = makeInput(q);
  assert.equal(isInAquariumDomain(input), true, `"${q}" must be accepted as in-domain`);
  const query = buildRetrievalQuery(input);
  const baseline = runAquariumKeywordBaseline(query, 8);
  const kb = buildKnowledgeContext(baseline.results, baseline.route.speciesIds);
  assert.ok(kb.canonicalUnitIds.length > 0, `"${q}" must retrieve at least 1 canonical KB unit`);
}

// 2. Truly out-of-scope queries must still be rejected
for (const q of ['今天北京天气怎么样', '帮我写一段 Python 冒泡排序']) {
  assert.equal(isInAquariumDomain(makeInput(q)), false, `"${q}" must stay out_of_scope`);
}

// 3. Low-score noise (score < 8) must NOT leak into temperature cooling queries or bind care_18
{
  const input = makeInput('怎么安全把大鱼缸从 26°C 缓调到 22°C？');
  const baseline = runAquariumKeywordBaseline(buildRetrievalQuery(input), 8);
  const kb = buildKnowledgeContext(baseline.results, baseline.route.speciesIds);
  assert.equal(kb.topCareGuideId, undefined, 'Temperature query must not bind unrelated care_18 guide');
  assert.ok(
    !kb.canonicalUnitIds.some((id) => id.includes('care_18') || id.includes('sp_0334')),
    `Low-score noise leaked into temp query: ${kb.canonicalUnitIds.join(', ')}`,
  );
}

// 4. Compatibility pair units MUST require BOTH species in mentionedSpeciesIds (no one-sided pollution)
{
  const input = makeInput('红绿灯和白子孔雀能混养吗', ['sp_0431', 'sp_0246']);
  const baseline = runAquariumKeywordBaseline(buildRetrievalQuery(input), 8);
  const mentioned = [...new Set([...baseline.route.speciesIds, 'sp_0431', 'sp_0246'])];
  const kb = buildKnowledgeContext(baseline.results, mentioned);
  assert.ok(
    !kb.canonicalUnitIds.some((id) => id.includes('sp_0224') || id.includes('sp_0432')),
    `Unrelated pair species leaked into compatibility query: ${kb.canonicalUnitIds.join(', ')}`,
  );
}

console.log('✅ test-rag-retrieval-hygiene: all 4 retrieval hygiene checks passed.');
