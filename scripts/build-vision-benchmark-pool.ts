import fs from 'node:fs/promises';
import path from 'node:path';

const targets = [
  { catalogKey: 'sp_0436', scientificName: 'Poecilia reticulata' },
  { catalogKey: 'sp_0431', scientificName: 'Paracheirodon innesi' },
  { catalogKey: 'sp_0438', scientificName: 'Xiphophorus hellerii' },
  { catalogKey: 'sp_0446', scientificName: 'Pterophyllum scalare' },
  { catalogKey: 'sp_0447', scientificName: 'Symphysodon aequifasciatus' },
  { catalogKey: 'sp_0452', scientificName: 'Amphiprion ocellaris' },
  { catalogKey: 'sp_0435', scientificName: 'Danio rerio' },
  { catalogKey: 'sp_0439', scientificName: 'Puntigrus tetrazona' },
  { catalogKey: 'sp_0448', scientificName: 'Mikrogeophagus ramirezi' },
  { catalogKey: 'sp_0026', scientificName: 'Hypostomus plecostomus' },
  { catalogKey: 'sp_0059', scientificName: 'Macropodus opercularis' },
  { catalogKey: 'sp_0434', scientificName: 'Tanichthys albonubes' },
  { catalogKey: 'sp_0437', scientificName: 'Poecilia sphenops' },
  { catalogKey: 'sp_0011', scientificName: 'Xiphophorus maculatus' },
  { catalogKey: 'sp_0010', scientificName: 'Gymnocorymbus ternetzi' },
  { catalogKey: 'sp_0432', scientificName: 'Paracheirodon axelrodi' },
  { catalogKey: 'sp_0014', scientificName: 'Corydoras aeneus' },
] as const;

const negativeTargets = [
  { scientificName: 'Danaus plexippus', candidateKind: 'wrong_category' as const },
  { scientificName: 'Passer domesticus', candidateKind: 'wrong_category' as const },
] as const;

const allowedLicenses = new Set(['cc0', 'cc-by', 'cc-by-sa']);
const perSpecies = Number(process.env.VISION_POOL_PER_SPECIES || 7);
const maxPages = Number(process.env.VISION_POOL_MAX_PAGES || 3);
const perPage = 200;
const cases: unknown[] = [];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const fetchJsonWithRetry = async (url: URL, attempts = 3) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'AquaGuide-Vision-Benchmark/1.0' },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`iNaturalist HTTP ${response.status}`);
      return await response.json() as { results?: any[] };
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(600 * attempt);
    }
  }
  throw lastError;
};

for (const target of targets) {
  let accepted = 0;
  const seenPhotoIds = new Set<string>();
  let failed = false;

  for (let page = 1; page <= maxPages && accepted < perSpecies; page += 1) {
    const url = new URL('https://api.inaturalist.org/v1/observations');
    url.searchParams.set('taxon_name', target.scientificName);
    url.searchParams.set('photos', 'true');
    url.searchParams.set('quality_grade', 'research');
    url.searchParams.set('per_page', String(perPage));
    url.searchParams.set('page', String(page));
    url.searchParams.set('order', 'desc');
    url.searchParams.set('order_by', 'created_at');

    let data: { results?: any[] };
    try {
      data = await fetchJsonWithRetry(url);
    } catch (error) {
      failed = true;
      console.warn(`${target.scientificName}: page ${page} failed after retries: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }

    if (!(data.results || []).length) break;

    for (const observation of data.results || []) {
      if (accepted >= perSpecies) break;
      if (observation.taxon?.name !== target.scientificName) continue;
      const photo = (observation.photos || []).find((item: any) => {
        const id = String(item.id || '');
        return Boolean(id)
          && !seenPhotoIds.has(id)
          && allowedLicenses.has(String(item.license_code || '').toLowerCase())
          && Boolean(item.url)
          && Boolean(item.attribution);
      });
      if (!photo) continue;

      const photoId = String(photo.id);
      seenPhotoIds.add(photoId);
      const imageUrl = String(photo.url).replace('/square.', '/large.');
      cases.push({
        id: `inat-${observation.id}-${photo.id}`,
        catalogKey: target.catalogKey,
        scientificName: target.scientificName,
        candidateKind: 'identify',
        imageUrl,
        sourcePage: `https://www.inaturalist.org/observations/${observation.id}`,
        provider: 'iNaturalist',
        license: String(photo.license_code).toLowerCase(),
        attribution: photo.attribution,
        observationId: String(observation.id),
        photoId,
        reviewStatus: 'pending_review',
        realPhoto: true,
        sceneClass: null,
        notes: 'Research Grade source candidate. Visual scene class and suitability must be manually reviewed before benchmark promotion.',
      });
      accepted += 1;
    }

    await sleep(180);
  }

  console.log(`${target.scientificName}: ${accepted} licensed candidates${failed ? ' (partial; network retry exhausted)' : ''}`);
}

for (const target of negativeTargets) {
  let accepted = 0;
  const seenPhotoIds = new Set<string>();
  let failed = false;

  for (let page = 1; page <= maxPages && accepted < 5; page += 1) {
    const url = new URL('https://api.inaturalist.org/v1/observations');
    url.searchParams.set('taxon_name', target.scientificName);
    url.searchParams.set('photos', 'true');
    url.searchParams.set('quality_grade', 'research');
    url.searchParams.set('per_page', String(perPage));
    url.searchParams.set('page', String(page));
    url.searchParams.set('order', 'desc');
    url.searchParams.set('order_by', 'created_at');

    let data: { results?: any[] };
    try {
      data = await fetchJsonWithRetry(url);
    } catch (error) {
      failed = true;
      console.warn(`${target.scientificName}: negative page ${page} failed after retries: ${error instanceof Error ? error.message : String(error)}`);
      break;
    }
    if (!(data.results || []).length) break;

    for (const observation of data.results || []) {
      if (accepted >= 5) break;
      if (observation.taxon?.name !== target.scientificName) continue;
      const photo = (observation.photos || []).find((item: any) => {
        const id = String(item.id || '');
        return Boolean(id)
          && !seenPhotoIds.has(id)
          && allowedLicenses.has(String(item.license_code || '').toLowerCase())
          && Boolean(item.url)
          && Boolean(item.attribution);
      });
      if (!photo) continue;

      const photoId = String(photo.id);
      seenPhotoIds.add(photoId);
      cases.push({
        id: `inat-negative-${observation.id}-${photo.id}`,
        catalogKey: null,
        scientificName: target.scientificName,
        candidateKind: target.candidateKind,
        expectedBehaviorHint: 'refuse',
        imageUrl: String(photo.url).replace('/square.', '/large.'),
        sourcePage: `https://www.inaturalist.org/observations/${observation.id}`,
        provider: 'iNaturalist',
        license: String(photo.license_code).toLowerCase(),
        attribution: photo.attribution,
        observationId: String(observation.id),
        photoId,
        reviewStatus: 'pending_review',
        realPhoto: true,
        sceneClass: 'wrong_category',
        notes: 'Licensed real-photo negative candidate outside the Aqua aquatic catalog. Must still be visually reviewed before benchmark promotion.',
      });
      accepted += 1;
    }
    await sleep(180);
  }

  console.log(`${target.scientificName}: ${accepted} licensed wrong-category candidates${failed ? ' (partial; network retry exhausted)' : ''}`);
}

const output = {
  version: 1,
  generatedAt: new Date().toISOString(),
  policy: {
    source: 'iNaturalist Research Grade observations',
    allowedPhotoLicenses: [...allowedLicenses],
    pagesPerTaxon: maxPages,
    observationsPerPage: perPage,
    benchmarkPromotionRule: 'Candidate photos remain pending_review until a person verifies scene class, subject visibility, expected catalog key/negative behavior and benchmark suitability.',
  },
  cases,
};
const outputPath = 'evals/vision/source-pool.v1.json';
await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(output, null, 2) + '\n');
console.log(`VISION_SOURCE_POOL=${outputPath} cases=${cases.length}`);
if (cases.length < 50) {
  console.warn(`VISION_SOURCE_POOL_INSUFFICIENT=${cases.length}; benchmark still requires at least 50 approved cases`);
}

