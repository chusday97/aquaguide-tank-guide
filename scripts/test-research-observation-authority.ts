import assert from 'node:assert/strict';
import { getDisplayableResearchObservations, researchObservationSchema } from '../src/data/researchObservations';

const observation = {
  speciesId: 'sp_0470',
  observation: 'Observed interactions in a shoal',
  experimentalConditions: 'Sixteen fish in a research experiment',
  limitations: 'The sample size is not a husbandry minimum',
  sourceUrl: 'https://doi.org/10.5281/zenodo.17141691',
  sourceSha256: 'a'.repeat(64),
  attribution: 'Research authors',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  scientificReviewer: 'Scientific reviewer',
  rightsReviewer: 'Rights reviewer',
  status: 'reviewed' as const,
};
assert.equal(getDisplayableResearchObservations('sp_0470', [observation]).length, 1);
assert.equal(getDisplayableResearchObservations('sp_0471', [observation]).length, 0);
assert.equal(getDisplayableResearchObservations('sp_0470', [{ ...observation, status: 'draft' }]).length, 0);
assert.equal(getDisplayableResearchObservations('sp_0470', [{ ...observation, rightsReviewer: null }]).length, 0);
assert.equal(getDisplayableResearchObservations('sp_0470', [{ ...observation, scientificReviewer: null }]).length, 0);
assert.equal(researchObservationSchema.safeParse({ ...observation, sourceSha256: 'invalid' }).success, false);
assert.deepEqual(getDisplayableResearchObservations('sp_0470'), [], 'The private catalog draft must remain absent from public lookup');
assert.deepEqual(getDisplayableResearchObservations('sp_0470', [{
  ...observation,
  sourceUrl: 'javascript:alert(1)',
}]), []);
console.log('Research observation display admission passed');
