import fs from 'node:fs/promises';
import path from 'node:path';
import { buildVisionBenchmarkReviewQueue, type VisionSourcePool } from './vision-benchmark-review-queue';

const sourcePath = 'evals/vision/source-pool.v1.json';
const outputPath = 'evals/vision/review-queue.v1.json';

const pool = JSON.parse(await fs.readFile(sourcePath, 'utf8')) as VisionSourcePool;
const queue = buildVisionBenchmarkReviewQueue(pool);

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(queue, null, 2) + '\n');

console.log(
  `VISION_REVIEW_QUEUE=${outputPath} total=${queue.summary.total} auto_pass=${queue.summary.autoChecksPassed} manual_remaining=${queue.summary.manualReviewRemaining} approved=${queue.summary.approved}`,
);

if (queue.summary.autoChecksFailed > 0) {
  process.exitCode = 1;
}
