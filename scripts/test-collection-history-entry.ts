import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path: string) => readFileSync(resolve(path), 'utf8');
const app = read('src/App.tsx');
const hub = read('src/pages/CollectionHub.tsx');
const page = read('src/pages/CollectionHistory.tsx');

assert.match(app, /const loadCollectionHistory = \(\) => import\('\.\/pages\/CollectionHistory'\)/);
assert.match(app, /<Route path="\/collection\/history" element=\{page\(<CollectionHistory \/>, 'collection-history'\)\} \/>/);
assert.match(app, /path === '\/collection\/history'[\s\S]*?loadCollectionHistory/);
// History is now rendered inside the collection hub. The former URL redirects there.
assert.match(hub, /data-collection-shelf="history-timeline"/);
assert.match(hub, /loadCurrentCollectionOverview\(\)/);
assert.match(hub, /setActiveCohorts\(overview.history.activeCohorts/);
assert.match(hub, /setHistorySpeciesIds\(overview.history.speciesEverKeptIds\)/);
assert.match(hub, /setKeepingEvents\(overview.history.events/);
assert.match(hub, /timelineDays.map/);
assert.match(page, /<Navigate to="\/collection" replace/);
assert.doesNotMatch(hub, /loadAppStateFromStorage|getSpeciesFavoriteIds|getCareFavorites|localStorage\./);
// The live Hub data/route assertions above replace unreachable legacy page markup.
assert.match(hub, /setCurrentSpeciesIds\(overview.history.currentSpeciesIds\)/);
assert.doesNotMatch(page, /loadAppStateFromStorage|getSpeciesFavoriteIds|getCareFavorites|localStorage\./);

console.log('collection history entry verified: formal route and Hub entry render repository-backed current cohorts, ever-kept species and event timeline without bypassing the data boundary');
