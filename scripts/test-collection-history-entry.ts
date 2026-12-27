import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path: string) => readFileSync(resolve(path), 'utf8');
const app = read('src/App.tsx');
const hub = read('src/pages/CollectionHub.tsx');
const page = read('src/pages/CollectionHistory.tsx');
const speciesPage = read('src/pages/CollectionSpeciesHistory.tsx');

assert.match(app, /const loadCollectionHistory = \(\) => import\('\.\/pages\/CollectionHistory'\)/);
assert.match(app, /<Route path="\/collection\/history" element=\{page\(<CollectionHistory \/>, 'collection-history'\)\} \/>/);
assert.match(app, /<Route path="\/collection\/history\/species\/:speciesId" element=\{page\(<CollectionSpeciesHistory \/>, 'collection-species-history'\)\} \/>/);
assert.match(app, /path === '\/collection\/history'[\s\S]*?loadCollectionHistory/);
assert.match(hub, /data-collection-history-entry/);
assert.match(hub, /navigate\('\/collection\/history'\)/);
assert.match(hub, /taskRoutes\.collection\.speciesHistory\(fish\.id\)/, 'species footprint should open the personal species archive before the public encyclopedia');
assert.match(page, /taskRoutes\.collection\.speciesHistory\(cohort\.speciesId\)/, 'current cohort cards should open the same personal species archive');
assert.match(page, /loadCurrentKeepingHistory\(\)/);
assert.match(page, /history\.activeCohorts/);
assert.match(page, /speciesEverKeptIds/);
assert.match(page, /history\?\.events|history\.events/);
assert.match(page, /milestoneEventTypes/, 'history should separate long-term milestones from routine care logs');
assert.match(page, /historyView.*milestones/, 'history should default to milestone-first reading');
assert.match(page, /routineEventCount/, 'routine events must remain available without dominating the archive');
assert.match(page, /当前在养档案/, 'current livestock should be presented as an archive, not another aquarium dashboard');
assert.match(page, /已记录.*天/, 'current cohorts should expose recorded duration context');
assert.match(page, /event\.payload\.reviewOfDiagnosisId/, 'history UI must preserve review lineage from projected diagnosis events');
assert.match(page, /复查/, 'history UI must render a concise Chinese follow-up marker');
assert.match(page, /Follow-up/, 'history UI must render the English follow-up marker');
assert.match(speciesPage, /loadCurrentKeepingHistory\(\)/);
assert.match(speciesPage, /event\.speciesIds\.includes\(speciesId\)/, 'species archive must derive from existing history events');
assert.match(speciesPage, /activeCohorts\.filter\(cohort => cohort\.speciesId === speciesId\)/, 'species archive must derive current status from existing cohorts');
assert.match(speciesPage, /尚无履历|还没有这个物种的个人履历/, 'species archive must show an empty state instead of fabricating history');
assert.match(speciesPage, /taskRoutes\.encyclopedia\.species/, 'public species knowledge should remain a secondary navigation target');
assert.doesNotMatch(speciesPage, /localStorage\.|loadAppStateFromStorage/, 'species archive must respect the repository-backed history boundary');
assert.doesNotMatch(page, /loadAppStateFromStorage|getSpeciesFavoriteIds|getCareFavorites|localStorage\./);

console.log('collection history entry verified: repository-backed cohorts/events, visible review lineage, and no data-boundary bypass');
