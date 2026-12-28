/** Read-only snapshot of CURRENT Aqua reviewed fish GH, for batch source differencing. */
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';

const currentCore = buildCompatibilityCoreFieldCoverage();
const coreById = new Map(currentCore.rows.map(row=>[row.speciesId,row]));
const coreNames = currentCore.summary.coreFields;

const rows = fishData.filter(f => getLifeType(f) === 'fish').map(f => {
  const environment = getReviewedSpeciesKnowledgeForFish(f)?.environment;
  const present = Boolean(
    environment?.hardnessDgh &&
    environment.evidence?.reviewStatus === 'reviewed' &&
    (environment.evidence.sourceIds?.length ?? 0) > 0
  );
  const core = coreById.get(f.id);
  if (!core) throw new Error('Missing current reviewed core record: '+f.id);
  const coreFieldStatuses = Object.fromEntries(coreNames.map(key=>[key,core.fields[key].status]));
  return { id: f.id, scientificName: f.scientificName, coreFieldStatuses,
    reviewedGH: present, reviewedSourceIds: present ? environment?.evidence?.sourceIds ?? [] : [],
  };
});
if(rows.length!==308) throw new Error('Aqua fish roster drift: manual source audit needed');
if(!process.argv.includes('--json')) {
  console.log('AQUA_308_REVIEWED_GH', JSON.stringify({
    total: rows.length, reviewed: rows.filter(x=>x.reviewedGH).length,
    missing: rows.filter(x=>!x.reviewedGH).length,
  }));
} else {
  process.stdout.write(JSON.stringify({ schemaVersion:1, fishCount:rows.length, coreFields:coreNames, rows })+'\n');
}
