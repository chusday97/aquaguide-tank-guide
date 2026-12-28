import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence } from '../src/data/careEvidence';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

type ResearchPassage = {
  citationId: string;
  locator: string;
  supportScope: 'direct_core' | 'conditional' | 'contextual';
  supported: string;
  reviewGap: string;
  reviewStatus: 'UNVERIFIED_CANDIDATE';
  sourceExcerpt?: string;
};
type PassageResearch = {
  schemaVersion: 1;
  guideId: string;
  anchoredGuideTextSha256?: string;
  sourceCheckedOn?: string;
  sourceDocument?: {
    citationId: string;
    originalUrl: string;
    resolvedUrl: string;
    sourceContentSha256: string;
    documentTitle: string;
    page: number;
    approvalStatus: 'UNVERIFIED_CANDIDATE';
  };
  items: Array<{ actionId: string; actionText: string; passageCandidates: ResearchPassage[] }>;
};
const getResearchForGuide = (guideId: string): PassageResearch | null => {
  const path = resolve('evaluation/product', guideId + '-action-passage-candidates.v1.json');
  if (!existsSync(path)) return null;
  const data = JSON.parse(readFileSync(path, 'utf8')) as PassageResearch;
  if (data.schemaVersion !== 1 || data.guideId !== guideId || !Array.isArray(data.items)) {
    throw new Error('Invalid or mismatched Care passage research artifact: ' + path);
  }
  if (data.sourceDocument || data.anchoredGuideTextSha256) {
    const manifest = careGuideVersionManifest[guideId as keyof typeof careGuideVersionManifest];
    if (!manifest || data.anchoredGuideTextSha256 !== manifest.textSha256) {
      throw new Error('Care passage research guide version differs from current canonical text: ' + guideId);
    }
    const doc = data.sourceDocument;
    if (!doc || doc.approvalStatus !== 'UNVERIFIED_CANDIDATE'
      || !/^care_\d+$/.test(guideId) || !/^\w[\w-]+$/.test(doc.citationId)
      || !Number.isInteger(doc.page) || doc.page < 1 || !/^\d{4}-\d{2}-\d{2}$/.test(data.sourceCheckedOn || '')) {
      throw new Error('Malformed Care source passage document identity: ' + guideId);
    }
    const baselinePath = resolve('evaluation/product', 'care-source-watch-baseline-' + doc.citationId + '.v1.json');
    if (!existsSync(baselinePath)) throw new Error('Missing Care passage source baseline: ' + doc.citationId);
    const baseline = JSON.parse(readFileSync(baselinePath,'utf8')) as {
      schemaVersion: number;
      observation?: {sourceId: string; url: string; resolvedUrl?: string; status: string; contentSha256?: string};
    };
    const observed = baseline.observation;
    if (baseline.schemaVersion !== 1 || !observed || observed.status !== 'ok'
      || observed.sourceId !== doc.citationId || observed.url !== doc.originalUrl
      || observed.resolvedUrl !== doc.resolvedUrl
      || observed.contentSha256 !== doc.sourceContentSha256
      || !/^[a-f0-9]{64}$/.test(doc.sourceContentSha256)) {
      throw new Error('Care passage document baseline stale or URL mismatched: ' + doc.citationId);
    }
    if (data.items.some(row => row.passageCandidates.some(item =>
      item.citationId !== doc.citationId || !item.sourceExcerpt?.trim()
        || !item.locator.includes('p.' + doc.page)))) {
      throw new Error('Care passage source excerpt not anchored to the checked source/page: ' + guideId);
    }
  }
  return data;
};

// A worksheet is derived from canonical Care actions and the existing human
// review registry. A pure projection permits a test-only synthetic signoff.
export const buildCareActionReviewQueueForGuide = (guide: (typeof careTopicsData)[number]) => {
  const actions = getCareActionEvidence(guide);
  const passageResearch = getResearchForGuide(guide.id);
  return {
    schemaVersion: 1,
    guideId: guide.id,
    title: guide.title,
    purpose: 'Human reviewer worksheet only. No content or citation is approved by this file.',
    sourceDossier: existsSync(resolve('evaluation/product', guide.id + '-action-evidence-review.v1.md'))
      ? 'evaluation/product/' + guide.id + '-action-evidence-review.v1.md'
      : null,
    totalActions: actions.length,
    reviewedActions: actions.filter(action => action.reviewStatus === 'reviewed').length,
    ...(passageResearch?.sourceDocument ? { researchSourceVersion: {
      citationId: passageResearch.sourceDocument.citationId,
      originalUrl: passageResearch.sourceDocument.originalUrl,
      resolvedUrl: passageResearch.sourceDocument.resolvedUrl,
      sourceContentSha256: passageResearch.sourceDocument.sourceContentSha256,
      page: passageResearch.sourceDocument.page,
      sourceCheckedOn: passageResearch.sourceCheckedOn,
      reviewerVerified: false as const,
    }} : {}),
    items: actions.map(action => {
      const review = careActionReviewRegistry[action.id];
      // A stale/invalid registry entry never counts as a current approval.
      const approvedCitationIds = action.reviewStatus === 'reviewed' && review
        ? [...review.citationIds]
        : [];
      const approvedPassageLocators = action.reviewStatus === 'reviewed' && review
        ? review.evidencePassageLocators.map(entry => ({ ...entry }))
        : [];
      const research = passageResearch?.items.find(item => item.actionId === action.id);
      const researchStatus = !research ? 'NO_PASSAGE_RESEARCH' : research.actionText !== action.text
        ? 'STALE_CANDIDATE_TEXT' : 'CURRENT_UNVERIFIED_CANDIDATES';
      // Research is never review authority. Reject candidate IDs missing from
      // this exact current action's explicit source binding.
      if (researchStatus === 'CURRENT_UNVERIFIED_CANDIDATES' && research?.passageCandidates.some(
        candidate => candidate.reviewStatus !== 'UNVERIFIED_CANDIDATE'
          || !action.citations.some(source => source.id === candidate.citationId),
      )) throw new Error('Invalid candidate-only Care source research for ' + action.id);
      const researchPassageCandidates = researchStatus === 'CURRENT_UNVERIFIED_CANDIDATES'
        ? research!.passageCandidates.map(item => {
          const source = action.citations.find(reference => reference.id === item.citationId);
          if (!source?.url) throw new Error('Missing bound Care source URL for ' + action.id + ': ' + item.citationId);
          return {
            ...item,
            sourceTitle: source.title,
            sourceUrl: source.url,
            documentReviewStatus: source.reviewStatus,
            actionLevelSupport: 'UNVERIFIED' as const,
          };
        }) : [];
      return {
        actionId: action.id,
        kind: action.kind,
        actionText: action.text,
        bindingStatus: action.bindingStatus,
        executionStatus: action.executionStatus,
        currentReviewStatus: action.reviewStatus,
        approvedCitationIds,
        approvedPassageLocators,
        researchStatus,
        researchPassageCandidates,
        sourceCandidates: action.citations.map(citation => ({
          id: citation.id,
          title: citation.title,
          publisher: citation.publisher,
          url: citation.url,
          documentReviewStatus: citation.reviewStatus,
          actionLevelSupport: approvedCitationIds.includes(citation.id) ? 'REVIEWED_FOR_ACTION' : 'UNVERIFIED',
        })),
        reviewerDecisionDraft: {
          reviewedText: null,
          reviewedBy: null,
          reviewedAt: null,
          citationIds: [],
          evidencePassageLocators: [],
          decision: action.reviewStatus === 'reviewed' ? 'ALREADY_REVIEWED' : 'PENDING_HUMAN_REVIEW',
        },
        existingApproval: review ? 'EXISTS_IN_CANONICAL_REGISTRY_CHECK_CURRENT_TEXT' : 'NONE',
      };
    }),
  };
};

// Direct CLI writes/checks only the derived worksheet; test imports do not write.
if (process.argv[1]?.endsWith('/build-care-action-review-queue.ts')) {
  const guideId = process.argv.find(arg => arg.startsWith('--guide='))?.slice('--guide='.length);
  const check = process.argv.includes('--check');
  if (!guideId || !/^care_\d+$/.test(guideId)) {
    throw new Error('Usage: npm run build:care-review-queue -- --guide=care_19 [--check]');
  }
  const guide = careTopicsData.find(topic => topic.id === guideId);
  if (!guide) throw new Error('Unknown canonical Care guide: ' + guideId);
  const pack = buildCareActionReviewQueueForGuide(guide);
  const outputPath = resolve('evaluation/product', guideId + '-action-review-queue.v1.json');
  const serialized = JSON.stringify(pack, null, 2) + '\n';
  if (check) {
    if (!existsSync(outputPath) || readFileSync(outputPath, 'utf8') !== serialized)
      throw new Error('Care human review queue stale or absent: ' + outputPath + '. Regenerate before review.');
    console.log('Care action review queue CURRENT: ' + guideId + ', ' + pack.totalActions + ' actions, ' + pack.reviewedActions + ' reviewed.');
  } else {
    mkdirSync(resolve('evaluation/product'), { recursive: true });
    writeFileSync(outputPath, serialized);
    console.log('Care action review worksheet generated: ' + outputPath + ' (' + pack.totalActions + ' actions; ' + pack.reviewedActions + ' reviewed). No approvals created.');
  }
}
