import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog';
import { getHouseholdCareGuide } from '../src/data/householdCareGuideCopy';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence } from '../src/data/careEvidence';

// Content-version manifest only. Never infer publication dates, source reviews,
// clinical approval, or mapping from the retired 41-topic catalog.
const sha = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const guideTextFingerprint = (guide: (typeof latestCareGuides)[number]) => {
  const copy = getHouseholdCareGuide(guide.id);
  if (!copy) throw new Error('Missing household Care copy: ' + guide.id);
  return sha({
    id: guide.id,
    category: guide.category, categoryEn: guide.categoryEn,
    title: copy.title, titleEn: copy.titleEn,
    cardExcerpt: copy.cardExcerpt, cardExcerptEn: copy.cardExcerptEn,
    summary: copy.summary, summaryEn: copy.summaryEn,
    avoid: copy.avoid, avoidEn: copy.avoidEn,
    observation: copy.observation, observationEn: copy.observationEn,
    steps: copy.steps.map(s => ({
      step: s.step, title: s.title, titleEn: s.titleEn,
      how: s.how, howEn: s.howEn, why: s.why, whyEn: s.whyEn,
    })),
  });
};
const path = 'src/data/careGuideVersionManifest.generated.ts';
const topicById = new Map(careTopicsData.map(topic => [topic.id, topic]));
const manifest = Object.fromEntries(latestCareGuides.map(guide => {
  const topic = topicById.get(guide.id);
  if (!topic) throw new Error('Missing current Care topic: ' + guide.id);
  const actions = getCareActionEvidence(topic).map(action => ({
    id: action.id, text: action.text,
    candidateSourceIds: action.citations.map(source => source.id),
    reviewStatus: action.reviewStatus,
    executionStatus: action.executionStatus,
  }));
  return [guide.id, {
    textSha256: guideTextFingerprint(guide),
    actionEvidenceSha256: sha(actions),
    stepCount: guide.steps.length,
    actionCount: actions.length,
    candidateSourceIds: [...new Set(actions.flatMap(action => action.candidateSourceIds))].sort(),
    sourceCatalog: 'householdCareGuideCopy',
    sourcePublishedAt: null,
    sourceReviewedAt: null,
    predecessorGuideId: null,
    reviewStatus: 'unverified',
  }];
}));
const output = [
  '// GENERATED: current 34-guide text fingerprints. NOT publication dates, medical approval or action review.',
  '// Run npm run build:care-guide-versions -- --check to detect drift; use --write only after content change is intentionally accepted.',
  '// Images are excluded because artwork replacement does not change the advice text.',
  '// Candidate source IDs and action-binding fingerprints are NOT approval; human action review remains separate.',
  'export const careGuideVersionManifest = ' + JSON.stringify(manifest, null, 2) + ' as const;',
  '',
].join('\n');

if (process.argv.includes('--write')) {
  fs.writeFileSync(path, output);
  console.log('Wrote canonical Care version fingerprints:', latestCareGuides.length);
} else {
  if (!fs.existsSync(path) || fs.readFileSync(path, 'utf8') !== output) {
    throw new Error('Care Guide content/source version drift: current text or candidate source binding differs from frozen manifest; inspect changes before --write.');
  }
  console.log('CARE_GUIDE_VERSION_MANIFEST=PASS', latestCareGuides.length, 'current guides, text fingerprint exact; no publication/clinical approval inferred');
}
