import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync('evaluation/product/targeted-field-projection-cohorts.v1.json','utf8'));

const slots = report.rows.flatMap((row: any) => row.fields
  .filter((field: any) => field.disposition === 'parent_field_authority_gap')
  .map((field: any) => ({
    speciesId: row.speciesId,
    name: row.name,
    canonicalScientificName: row.canonicalScientificName,
    relationship: row.canonicalRelationship,
    registry: row.canonicalRegistrySource,
    field: field.field,
  })));

const groups = new Map<string, any[]>();
for (const slot of slots) {
  const key = `${slot.canonicalScientificName}::${slot.field}`;
  const group = groups.get(key) ?? [];
  group.push(slot);
  groups.set(key, group);
}

const targets = [...groups.entries()].map(([key, items]) => ({
  key,
  canonicalScientificName: items[0].canonicalScientificName,
  field: items[0].field,
  slotCount: items.length,
  speciesIds: [...new Set(items.map(item => item.speciesId))],
  names: [...new Set(items.map(item => item.name))],
  relationships: [...new Set(items.map(item => item.relationship))].sort(),
  registries: [...new Set(items.map(item => item.registry))].sort(),
})).sort((a,b) => b.slotCount - a.slotCount || a.key.localeCompare(b.key));

const taxa = new Map<string, typeof targets>();
for (const target of targets) {
  const rows = taxa.get(target.canonicalScientificName) ?? [];
  rows.push(target);
  taxa.set(target.canonicalScientificName, rows);
}

const taxonSummary = [...taxa.entries()].map(([canonicalScientificName, rows]) => ({
  canonicalScientificName,
  fields: rows.map(row => row.field).sort(),
  effectiveTargetCount: rows.length,
  slotCount: rows.reduce((sum,row) => sum + row.slotCount, 0),
  affectedSpeciesIds: [...new Set(rows.flatMap(row => row.speciesIds))].sort(),
})).sort((a,b) => b.slotCount - a.slotCount || a.canonicalScientificName.localeCompare(b.canonicalScientificName));

const result = {
  version: 1,
  kind: 'targeted_parent_field_effective_targets',
  generatedAt: new Date().toISOString(),
  generatedFrom: 'evaluation/product/targeted-field-projection-cohorts.v1.json',
  policy: {
    unitOfWork: 'canonical_taxon_x_field',
    noAutomaticPromotion: true,
    researchParentOnceBeforeVariantReview: true,
    morphologySensitiveVariantFieldsRemainSeparate: true,
  },
  summary: {
    parentGapSlots: slots.length,
    effectiveParentFieldTargets: targets.length,
    uniqueCanonicalTaxa: taxonSummary.length,
    byField: Object.fromEntries(['environment','space','social'].map(field => [
      field,
      targets.filter(target => target.field === field).length,
    ])),
    multiObjectTargets: targets.filter(target => target.slotCount > 1).length,
  },
  taxonSummary,
  targets,
};

fs.writeFileSync('evaluation/product/targeted-parent-field-effective-targets.v1.json', JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result.summary,null,2));
