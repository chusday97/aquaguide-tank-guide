import { fishData } from '../src/data/fishData';
import { visionBenchmarkSceneClasses, type VisionBenchmarkSceneClass } from './vision-benchmark-contract';

export type VisionSourcePoolCase = {
  id: string;
  catalogKey?: string | null;
  scientificName: string;
  candidateKind?: string;
  expectedBehaviorHint?: string;
  imageUrl: string;
  sourcePage: string;
  provider: string;
  license: string;
  attribution: string;
  observationId: string;
  photoId: string;
  reviewStatus: string;
  realPhoto: boolean;
  sceneClass: string | null;
  notes?: string;
};

export type VisionSourcePool = {
  version: number;
  generatedAt?: string;
  policy?: Record<string, unknown>;
  cases: VisionSourcePoolCase[];
};

type CatalogMappingCheck = 'pass' | 'not_applicable' | 'fail';

const allowedLicenses = new Set(['cc0', 'cc-by', 'cc-by-sa']);

const countBy = (cases: VisionSourcePoolCase[], read: (item: VisionSourcePoolCase) => string) => {
  const counts = new Map<string, number>();
  for (const item of cases) {
    const value = read(item);
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return counts;
};

export const buildVisionBenchmarkReviewQueue = (pool: VisionSourcePool) => {
  const catalogById = new Map(fishData.map(item => [item.id, item]));
  const idCounts = countBy(pool.cases, item => item.id);
  const photoCounts = countBy(pool.cases, item => item.photoId);
  const observationCounts = countBy(pool.cases, item => item.observationId);
  const imageCounts = countBy(pool.cases, item => item.imageUrl);

  const cases = pool.cases.map(item => {
    const catalogItem = item.catalogKey ? catalogById.get(item.catalogKey) : undefined;
    const catalogMapping: CatalogMappingCheck = item.catalogKey
      ? (catalogItem?.scientificName === item.scientificName ? 'pass' : 'fail')
      : (item.candidateKind === 'wrong_category' ? 'not_applicable' : 'fail');

    const autoChecks = {
      allowedLicense: allowedLicenses.has(item.license),
      attributionPresent: Boolean(item.attribution?.trim()),
      providerPresent: Boolean(item.provider?.trim()),
      sourcePageHttps: item.sourcePage?.startsWith('https://') === true,
      imageUrlHttps: item.imageUrl?.startsWith('https://') === true,
      realPhotoDeclared: item.realPhoto === true,
      sourcePoolStillPendingReview: item.reviewStatus === 'pending_review',
      uniqueCandidateId: idCounts.get(item.id) === 1,
      uniquePhotoId: photoCounts.get(item.photoId) === 1,
      uniqueObservationId: observationCounts.get(item.observationId) === 1,
      uniqueImageUrl: imageCounts.get(item.imageUrl) === 1,
      catalogMapping,
    };

    const autoPassed = Object.entries(autoChecks).every(([key, value]) => (
      key === 'catalogMapping' ? value !== 'fail' : value === true
    ));

    return {
      id: item.id,
      catalogKey: item.catalogKey ?? null,
      scientificName: item.scientificName,
      imageUrl: item.imageUrl,
      sourcePage: item.sourcePage,
      provider: item.provider,
      license: item.license,
      attribution: item.attribution,
      observationId: item.observationId,
      photoId: item.photoId,
      sourceHints: {
        candidateKind: item.candidateKind ?? null,
        expectedBehaviorHint: item.expectedBehaviorHint ?? null,
      },
      autoChecks,
      autoReviewStatus: autoPassed ? 'passed' : 'failed',
      manualReview: {
        subjectCorrect: null as boolean | null,
        sceneClass: null as VisionBenchmarkSceneClass | null,
        usableForBenchmark: null as boolean | null,
        reviewerNotes: null as string | null,
      },
      promotionStatus: 'pending_manual_review' as const,
    };
  });

  const autoChecksPassed = cases.filter(item => item.autoReviewStatus === 'passed').length;
  const sceneClassCoverage = Object.fromEntries(visionBenchmarkSceneClasses.map(sceneClass => [sceneClass, 0]));

  return {
    version: 1,
    sourcePoolVersion: pool.version,
    sourceGeneratedAt: pool.generatedAt ?? null,
    generatedFrom: 'evals/vision/source-pool.v1.json',
    policy: {
      purpose: 'Separate deterministic metadata checks from human visual review before benchmark promotion.',
      manualReviewRequired: ['subjectCorrect', 'sceneClass', 'usableForBenchmark'],
      approvalRule: 'No candidate is benchmark-approved by this queue. Human visual review is required before promotion.',
      sceneClassRule: 'Scene class must not be inferred from source metadata or Research Grade status.',
    },
    requiredSceneClasses: [...visionBenchmarkSceneClasses],
    summary: {
      total: cases.length,
      autoChecksPassed,
      autoChecksFailed: cases.length - autoChecksPassed,
      manualReviewRemaining: cases.length,
      approved: 0,
      sceneClassCoverage,
    },
    cases,
  };
};
