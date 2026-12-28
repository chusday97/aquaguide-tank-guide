import fs from 'node:fs/promises';
import path from 'node:path';
import { apiConfig } from '../apps/api/src/config';
import {
  computeVisionBenchmarkMetrics,
  validateVisionBenchmarkManifest,
  type VisionBenchmarkManifest,
  type VisionBenchmarkRunResult,
} from './vision-benchmark-contract';

const args = process.argv.slice(2);
const valueOf = (name: string) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};

const manifestPath = valueOf('--manifest') || 'evals/vision/benchmark.v1.json';
const apiBase = (valueOf('--api-base') || process.env.VISION_BENCHMARK_API_BASE || 'http://127.0.0.1:8787/api/v1').replace(/\/$/, '');
const outputPath = valueOf('--output') || 'evaluation/product/vision-benchmark.v1.json';

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')) as VisionBenchmarkManifest;
const validation = validateVisionBenchmarkManifest(manifest, { requireReady: true });
if (!validation.ok) {
  console.error('VISION_BENCHMARK_BLOCKED=MANIFEST_NOT_READY');
  for (const error of validation.errors) console.error(`- ${error}`);
  process.exit(2);
}

if (apiBase.includes('127.0.0.1') || apiBase.includes('localhost')) {
  if (!apiConfig.visionApiKey) {
    console.error('VISION_BENCHMARK_BLOCKED=VISION_KEY_MISSING');
    console.error('Set VISION_API_KEY or GLM_API_KEY before running the local benchmark API.');
    process.exit(3);
  }
}

const readImage = async (item: VisionBenchmarkManifest['cases'][number]) => {
  if (item.image.kind === 'local') {
    const absolute = path.resolve(item.image.uri);
    return {
      bytes: await fs.readFile(absolute),
      contentType: item.image.uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg',
    };
  }
  const response = await fetch(item.image.uri, { headers: { 'User-Agent': 'AquaGuide-Vision-Benchmark/1.0' } });
  if (!response.ok) throw new Error(`${item.id}: image download failed with HTTP ${response.status}`);
  return {
    bytes: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get('content-type')?.split(';')[0] || 'image/jpeg',
  };
};

const runResults: VisionBenchmarkRunResult[] = [];
for (const item of manifest.cases) {
  const { bytes, contentType } = await readImage(item);
  const started = Date.now();
  const response = await fetch(`${apiBase}/ai/species-recognition`, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'X-AquaGuide-Locale': 'zh-CN',
    },
    body: bytes,
  });
  const payload = await response.json().catch(() => null) as {
    data?: {
      status: VisionBenchmarkRunResult['status'];
      candidates: Array<{ catalogKey?: string }>;
      source: 'model' | 'fallback';
      failureReason?: string;
      modelName?: string;
    };
    error?: { code?: string; message?: string };
  } | null;
  if (!response.ok || !payload?.data) {
    throw new Error(`${item.id}: recognition API failed (${response.status}) ${payload?.error?.code || ''} ${payload?.error?.message || ''}`.trim());
  }
  runResults.push({
    caseId: item.id,
    status: payload.data.status,
    candidateCatalogKeys: payload.data.candidates.map(candidate => candidate.catalogKey).filter((key): key is string => Boolean(key)),
    source: payload.data.source,
    modelName: payload.data.modelName,
    failureReason: payload.data.failureReason,
    latencyMs: Date.now() - started,
  });
  console.log(`[${runResults.length}/${manifest.cases.length}] ${item.id}: ${payload.data.status} / ${payload.data.source}`);
}

const metrics = computeVisionBenchmarkMetrics(manifest, runResults);
const report = {
  version: 1,
  generatedAt: new Date().toISOString(),
  manifestPath,
  apiBase,
  providerPolicy: {
    primaryModel: apiConfig.visionModel,
    fallbackModel: apiConfig.visionFallbackModel,
  },
  metricDefinitions: {
    top1: 'identify cases whose first catalog candidate matches any accepted expected key',
    top3: 'identify cases whose first three catalog candidates contain any accepted expected key',
    refusalOrInsufficientRate: 'all completed cases returning unmatched, zero candidates, or a runtime failureReason',
    falseIdentificationRate: 'wrong Top-1 on identify cases plus any positive catalog candidate on refuse/insufficient/category-only cases, divided by all completed cases',
    fallbackUsageRate: 'completed cases whose runtime response source is fallback',
  },
  metrics,
  results: runResults,
};

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(report, null, 2) + '\n');
console.log(`VISION_BENCHMARK_REPORT=${outputPath}`);
console.log(JSON.stringify(metrics, null, 2));
