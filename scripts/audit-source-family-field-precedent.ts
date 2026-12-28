import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getReviewedSpeciesKnowledge } from '../src/modules/knowledge/speciesKnowledge';
import { getPhase2Authority } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

type Field = 'feeding' | 'environment' | 'space' | 'social' | 'care';
type SupportedUse = {
  species_id: string;
  scientific_name: string;
  category: string;
  field: Field;
  source_id: string;
  publisher: string;
  source_type: string;
};

const uses: SupportedUse[] = [];

const pushSources = (fish: (typeof fishData)[number], field: Field, sourceIds: string[]) => {
  for (const sourceId of sourceIds) {
    const source = getKnowledgeSource(sourceId);
    uses.push({
      species_id: fish.id,
      scientific_name: fish.scientificName,
      category: fish.category,
      field,
      source_id: sourceId,
      publisher: source?.publisher ?? 'unregistered',
      source_type: source?.sourceType ?? 'unregistered',
    });
  }
};

for (const fish of fishData) {
  const knowledge = getReviewedSpeciesKnowledge(fish.id);

  const env = knowledge?.environment?.evidence;
  if (env?.reviewStatus === 'reviewed' && env.confidence !== 'unknown') {
    pushSources(fish, 'environment', env.sourceIds);
  }

  const space = knowledge?.spaceAndGrowth?.evidence;
  if (space?.reviewStatus === 'reviewed' && space.confidence !== 'unknown') {
    pushSources(fish, 'space', space.sourceIds);
  }

  const social = knowledge?.socialBehavior?.evidence;
  if (social?.reviewStatus === 'reviewed' && social.confidence !== 'unknown') {
    pushSources(fish, 'social', social.sourceIds);
  }

  const feeding = getPhase2Authority(fish.id)?.feeding;
  if (feeding?.status === 'reviewed_supported') {
    pushSources(fish, 'feeding', feeding.citationIds);
  }

  const care = getPhase2Authority(fish.id)?.care;
  if (care?.status === 'reviewed_supported') {
    pushSources(fish, 'care', care.citationIds);
  }
}

const keyOf = (row: SupportedUse) => [row.category, row.field, row.publisher, row.source_type].join('|');
const grouped = new Map<string, SupportedUse[]>();
for (const row of uses) {
  const key = keyOf(row);
  const list = grouped.get(key) ?? [];
  list.push(row);
  grouped.set(key, list);
}

const precedent = [...grouped.entries()].map(([key, rows]) => {
  const [category, field, publisher, source_type] = key.split('|');
  return {
    category,
    field,
    publisher,
    source_type,
    supported_species_count: new Set(rows.map(row => row.species_id)).size,
    source_ids: [...new Set(rows.map(row => row.source_id))].sort(),
    example_species: [...new Set(rows.map(row => `${row.species_id}:${row.scientific_name}`))].slice(0, 8),
  };
}).sort((a, b) =>
  a.category.localeCompare(b.category)
  || a.field.localeCompare(b.field)
  || b.supported_species_count - a.supported_species_count
  || a.publisher.localeCompare(b.publisher)
);

const debt = JSON.parse(fs.readFileSync('docs/species_authority_debt_queue.json', 'utf8'));
const targets = debt.source_replacement_research_targets.targets as Array<{
  scientific_name: string;
  species_ids: string[];
  targeted_fields?: Field[];
}>;
const byId = new Map(fishData.map(item => [item.id, item]));

const remainingByCategory = Object.values(targets.reduce<Record<string, {
  category: string;
  target_count: number;
  fields: Record<Field, number>;
}>>((acc, target) => {
  const fish = byId.get(target.species_ids[0]);
  const category = fish?.category ?? 'unknown';
  acc[category] ??= {
    category,
    target_count: 0,
    fields: { feeding: 0, environment: 0, space: 0, social: 0, care: 0 },
  };
  acc[category].target_count += 1;
  for (const field of target.targeted_fields ?? []) acc[category].fields[field] += 1;
  return acc;
}, {})).sort((a, b) => b.target_count - a.target_count || a.category.localeCompare(b.category));

const strategy = remainingByCategory.map(group => {
  const fieldStrategy = (Object.entries(group.fields) as Array<[Field, number]>)
    .filter(([, count]) => count > 0)
    .map(([field, remaining_count]) => {
      const matches = precedent
        .filter(item => item.category === group.category && item.field === field)
        .sort((a, b) => b.supported_species_count - a.supported_species_count);
      return {
        field,
        remaining_count,
        proven_internal_source_families: matches.slice(0, 8).map(item => ({
          publisher: item.publisher,
          source_type: item.source_type,
          supported_species_count: item.supported_species_count,
          source_ids: item.source_ids.slice(0, 6),
        })),
        discovery_required: matches.length === 0,
      };
    });
  return { ...group, field_strategy: fieldStrategy };
});

const result = {
  generated_at: new Date().toISOString(),
  policy: [
    'Counts only effective reviewed_supported Phase 2 field sources from the current runtime merge, not earlier superseded candidate citations.',
    'Taxonomy/identity registration alone is not treated as husbandry-field precedent.',
    'A source family with internal precedent is a research lead, not blanket authority for all species or fields.',
    'No runtime authority is changed by this audit.',
  ],
  supported_use_count: uses.length,
  precedent_rows: precedent,
  remaining_strategy: strategy,
};

const outputPath = process.env.AQUA_SOURCE_FAMILY_REPORT_PATH || 'evaluation/product/source-family-field-precedent-matrix.v1.json';
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({
  output: outputPath,
  supportedUseCount: uses.length,
  precedentRows: precedent.length,
  remainingCategories: strategy.map(item => ({
    category: item.category,
    targets: item.target_count,
    fields: item.field_strategy.map(field => ({
      field: field.field,
      remaining: field.remaining_count,
      provenFamilies: field.proven_internal_source_families.length,
      discoveryRequired: field.discovery_required,
    })),
  })),
}, null, 2));
