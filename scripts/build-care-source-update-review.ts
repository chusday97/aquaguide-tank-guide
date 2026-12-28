import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { buildCareSourceUpdateReviewQueue, type CareSourceUpdateCandidate } from
  '../src/modules/knowledge/retrieval/care-source-update-review';

// Strictly local, explicit review-packet generator. The input is a separately
// prepared batch of potential canonical-action conflicts from server-fetched
// source candidates, with an exact Guide/action mapping. This CLI NEVER calls
// the model, fetches URLs, approves advice or touches the canonical catalog.
const fileArg = process.argv.find(arg => arg.startsWith('--input='))?.slice('--input='.length);
const safeFilename = fileArg && /^care-source-update-candidates(?:-[a-z0-9_-]+)?\.v1\.json$/.test(fileArg);
if (!safeFilename) {
  throw new Error('Usage: npm run build:care-source-update-review -- --input=care-source-update-candidates-<batch>.v1.json [--write]');
}
const base = resolve('evaluation/product');
const input = resolve(base, fileArg);
const output = resolve(base, fileArg.replace('candidates', 'review'));
if (!existsSync(input)) throw new Error('No real candidate batch exists: ' + input);
const externalEvidenceSchema = z.object({
  id: z.string().min(1).max(128),
  source: z.object({
    id: z.string().min(1).max(128),
    title: z.string().min(1).max(500),
    publisher: z.string().min(1).max(200),
    url: z.string().url().max(1500),
    publishedAt: z.string().optional(),
    publicationDateEvidence: z.literal('server_page_metadata').optional(),
  }),
  resolvedSourceType: z.string().min(1),
  sourceTier: z.enum(['authoritative', 'trusted', 'untrusted']),
  claim: z.string().min(1).max(2000),
  evidenceText: z.string().min(1).max(6000),
  queryRelevance: z.enum(['direct', 'partial', 'none']),
  claimSupport: z.enum(['supports', 'contradicts', 'context_only']),
  sourceOrigin: z.literal('external_ephemeral'),
  reviewStatus: z.literal('unknown'),
  authorityUse: z.literal('citation_only'),
});
const batchSchema = z.object({
  schemaVersion: z.literal(1),
  candidates: z.array(z.object({
    targetActionId: z.string().min(1).max(128),
    expectedGuideTextSha256: z.string().length(64),
    expectedActionText: z.string().min(1).max(4000),
    assessedRelationToAction: z.enum(['possible_conflict', 'supports', 'unassessed']),
    excerptVerification: z.enum(['server_fetched_exact_quote', 'unverified']),
    verifiedDocumentUrl: z.string().url().max(1500),
    evidence: externalEvidenceSchema,
  })).min(1).max(500),
});
const batch = batchSchema.parse(JSON.parse(readFileSync(input, 'utf8')));
const report = buildCareSourceUpdateReviewQueue(batch.candidates as CareSourceUpdateCandidate[]);
const serialized = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--write')) {
  writeFileSync(output, serialized, 'utf8');
  console.log('Wrote unapproved Care source-update review packet:', output, report.summary);
} else {
  if (!existsSync(output) || readFileSync(output, 'utf8') !== serialized) {
    throw new Error('Care source-update review packet missing or stale: ' + output + '; inspect candidates, then run --write.');
  }
  console.log('Care source-update review packet CURRENT:', output, report.summary);
}
