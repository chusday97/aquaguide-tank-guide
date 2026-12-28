export const visionBenchmarkSceneClasses = [
  'clear_single',
  'blurry_mobile',
  'multiple_animals',
  'juvenile',
  'similar_species',
  'poor_angle',
  'impossible',
  'wrong_category',
] as const;

export type VisionBenchmarkSceneClass = typeof visionBenchmarkSceneClasses[number];
export type VisionBenchmarkExpectedBehavior = 'identify' | 'refuse' | 'insufficient' | 'category_only';
export type VisionBenchmarkReviewStatus = 'pending_review' | 'approved' | 'rejected';

export type VisionBenchmarkImageSource = {
  kind: 'local' | 'remote';
  uri: string;
  sourcePage?: string;
  provider: string;
  license: string;
  attribution: string;
  observationId?: string;
  photoId?: string;
};

export type VisionBenchmarkCase = {
  id: string;
  reviewStatus: VisionBenchmarkReviewStatus;
  realPhoto: true;
  sceneClass: VisionBenchmarkSceneClass;
  expectedBehavior: VisionBenchmarkExpectedBehavior;
  expectedCatalogKeys: string[];
  image: VisionBenchmarkImageSource;
  derivedStressVariantOf?: string;
  notes?: string;
};

export type VisionBenchmarkManifest = {
  version: 1;
  status: 'draft' | 'ready';
  description?: string;
  cases: VisionBenchmarkCase[];
};

export type VisionBenchmarkRunResult = {
  caseId: string;
  status: 'matched' | 'ambiguous' | 'unmatched';
  candidateCatalogKeys: string[];
  source: 'model' | 'fallback';
  modelName?: string;
  failureReason?: string;
  latencyMs: number;
};

const disallowedLicenseValues = new Set(['', 'unknown', 'needs_verification', 'unlicensed']);

export const validateVisionBenchmarkManifest = (
  manifest: VisionBenchmarkManifest,
  options: { requireReady?: boolean } = {},
) => {
  const errors: string[] = [];
  if (manifest.version !== 1) errors.push('manifest version must be 1');
  if (!Array.isArray(manifest.cases)) errors.push('manifest cases must be an array');

  const ids = new Set<string>();
  for (const item of manifest.cases || []) {
    if (!item.id?.trim()) errors.push('every case requires a non-empty id');
    if (ids.has(item.id)) errors.push(`duplicate case id: ${item.id}`);
    ids.add(item.id);
    if (item.realPhoto !== true) errors.push(`${item.id}: benchmark cases must originate from a real photo`);
    if (!visionBenchmarkSceneClasses.includes(item.sceneClass)) errors.push(`${item.id}: invalid scene class`);
    if (!item.image?.uri?.trim()) errors.push(`${item.id}: missing image uri`);
    if (!item.image?.provider?.trim()) errors.push(`${item.id}: missing source provider`);
    if (disallowedLicenseValues.has(String(item.image?.license || '').trim().toLowerCase())) errors.push(`${item.id}: source license is not reviewable`);
    if (!item.image?.attribution?.trim()) errors.push(`${item.id}: missing photo attribution`);
    if (item.image.kind === 'remote' && !item.image.sourcePage?.trim()) errors.push(`${item.id}: remote photos require a provenance/source page`);
    if (item.expectedBehavior === 'identify' && item.expectedCatalogKeys.length === 0) errors.push(`${item.id}: identify cases require expected catalog keys`);
    if (item.derivedStressVariantOf && item.derivedStressVariantOf === item.id) errors.push(`${item.id}: derived variant cannot reference itself`);
  }

  for (const item of manifest.cases || []) {
    if (item.derivedStressVariantOf && !ids.has(item.derivedStressVariantOf)) {
      errors.push(`${item.id}: derived base case ${item.derivedStressVariantOf} is missing`);
    }
  }

  if (options.requireReady) {
    if (manifest.status !== 'ready') errors.push('manifest status must be ready before scoring');
    if (manifest.cases.length < 50 || manifest.cases.length > 100) {
      errors.push(`benchmark requires 50-100 approved cases; got ${manifest.cases.length}`);
    }
    const pending = manifest.cases.filter(item => item.reviewStatus !== 'approved');
    if (pending.length > 0) errors.push(`benchmark has ${pending.length} non-approved cases`);
    const present = new Set(manifest.cases.map(item => item.sceneClass));
    for (const sceneClass of visionBenchmarkSceneClasses) {
      if (!present.has(sceneClass)) errors.push(`benchmark missing scene class: ${sceneClass}`);
    }
  }

  return { ok: errors.length === 0, errors };
};

export const computeVisionBenchmarkMetrics = (
  manifest: VisionBenchmarkManifest,
  results: VisionBenchmarkRunResult[],
) => {
  const byCase = new Map(results.map(item => [item.caseId, item]));
  const scored = manifest.cases.map(item => ({ item, result: byCase.get(item.id) })).filter(row => row.result);
  const identifyRows = scored.filter(row => row.item.expectedBehavior === 'identify');
  const nonIdentifyRows = scored.filter(row => row.item.expectedBehavior !== 'identify');

  const top1Hits = identifyRows.filter(({ item, result }) => item.expectedCatalogKeys.includes(result!.candidateCatalogKeys[0] || '')).length;
  const top3Hits = identifyRows.filter(({ item, result }) => result!.candidateCatalogKeys.slice(0, 3).some(key => item.expectedCatalogKeys.includes(key))).length;
  const refused = scored.filter(({ result }) => result!.status === 'unmatched' || result!.candidateCatalogKeys.length === 0 || Boolean(result!.failureReason)).length;
  const fallback = scored.filter(({ result }) => result!.source === 'fallback').length;
  const wrongIdentify = identifyRows.filter(({ item, result }) => {
    const top = result!.candidateCatalogKeys[0];
    return Boolean(top) && !item.expectedCatalogKeys.includes(top);
  }).length;
  const falsePositiveNonIdentify = nonIdentifyRows.filter(({ result }) => result!.candidateCatalogKeys.length > 0).length;

  const ratio = (numerator: number, denominator: number) => denominator ? numerator / denominator : 0;
  return {
    totalCases: manifest.cases.length,
    completedCases: scored.length,
    identifyCases: identifyRows.length,
    top1: ratio(top1Hits, identifyRows.length),
    top3: ratio(top3Hits, identifyRows.length),
    refusalOrInsufficientRate: ratio(refused, scored.length),
    falseIdentificationRate: ratio(wrongIdentify + falsePositiveNonIdentify, scored.length),
    fallbackUsageRate: ratio(fallback, scored.length),
    counts: {
      top1Hits,
      top3Hits,
      refusedOrInsufficient: refused,
      wrongIdentify,
      falsePositiveNonIdentify,
      fallback,
    },
  };
};
