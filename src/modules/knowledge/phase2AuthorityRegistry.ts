import { phase2Batch01Authority } from './phase2Batch01Authority';
import { phase2Batch02Authority } from './phase2Batch02Authority';
import { phase2Batch03Authority } from './phase2Batch03Authority';
import { phase2Batch04Authority } from './phase2Batch04Authority';
import { phase2Batch05Authority } from './phase2Batch05Authority';
import { phase2Batch06Authority } from './phase2Batch06Authority';
import { phase2Batch07Authority } from './phase2Batch07Authority';
import { phase2Batch08Authority } from './phase2Batch08Authority';
import { phase2Batch09Authority } from './phase2Batch09Authority';
import { phase2Batch10Authority } from './phase2Batch10Authority';
import { phase2Batch11Authority } from './phase2Batch11Authority';
import { phase2Batch12Authority } from './phase2Batch12Authority';
import { phase2Batch13Authority } from './phase2Batch13Authority';
import { phase2Batch14Authority } from './phase2Batch14Authority';
import { phase2Batch15Authority } from './phase2Batch15Authority';
import { phase2Batch16Authority } from './phase2Batch16Authority';
import { phase2Batch17Authority } from './phase2Batch17Authority';
import { phase2Batch18Authority } from './phase2Batch18Authority';
import { phase2Batch19Authority } from './phase2Batch19Authority';
import { phase2Batch20Authority } from './phase2Batch20Authority';
import { phase2Batch21Authority } from './phase2Batch21Authority';
import { phase2Batch22Authority } from './phase2Batch22Authority';
import { phase2Batch23Authority } from './phase2Batch23Authority';
import { phase2Batch24Authority } from './phase2Batch24Authority';
import { phase2Batch25Authority } from './phase2Batch25Authority';
import { phase2Batch26Authority } from './phase2Batch26Authority';
import { phase2Batch27Authority } from './phase2Batch27Authority';
import { phase2Batch28Authority } from './phase2Batch28Authority';
import { phase2Batch29Authority } from './phase2Batch29Authority';
import { phase2Batch30Authority } from './phase2Batch30Authority';
import { phase2Batch31Authority } from './phase2Batch31Authority';
import { phase2Batch32Authority } from './phase2Batch32Authority';
import { phase2Batch33Authority } from './phase2Batch33Authority';
import { phase2Batch34Authority } from './phase2Batch34Authority';
import { phase2Batch35Authority } from './phase2Batch35Authority';
import { phase2Batch36Authority } from './phase2Batch36Authority';
import { phase2Batch37Authority } from './phase2Batch37Authority';
import { phase2Batch38Authority } from './phase2Batch38Authority';
import { phase2Batch39Authority } from './phase2Batch39Authority';
import { phase2Batch40Authority } from './phase2Batch40Authority';
import { phase2Batch41Authority } from './phase2Batch41Authority';
import { phase2Batch42Authority } from './phase2Batch42Authority';
import { phase2Batch43Authority } from './phase2Batch43Authority';
import { phase2Batch44Authority } from './phase2Batch44Authority';
import { phase2Batch45Authority } from './phase2Batch45Authority';
import { phase2Batch46Authority } from './phase2Batch46Authority';
import { phase2Batch47Authority } from './phase2Batch47Authority';
import { phase2Batch48Authority } from './phase2Batch48Authority';
import { phase2Batch49Authority } from './phase2Batch49Authority';
import { phase2Batch50Authority } from './phase2Batch50Authority';
import { phase2Batch51Authority } from './phase2Batch51Authority';
import { phase2Batch52Authority } from './phase2Batch52Authority';
import { phase2Batch53Authority } from './phase2Batch53Authority';
import { phase2Batch54Authority } from './phase2Batch54Authority';
import { phase2Batch55Authority } from './phase2Batch55Authority';
import { phase2Batch56Authority } from './phase2Batch56Authority';
import { phase2Batch57Authority } from './phase2Batch57Authority';
import { phase2Batch58Authority } from './phase2Batch58Authority';
import { phase2Batch59Authority } from './phase2Batch59Authority';
import { phase2Batch60Authority } from './phase2Batch60Authority';
import { phase2Batch61Authority } from './phase2Batch61Authority';
import { phase2Batch62Authority } from './phase2Batch62Authority';
import { phase2Batch63Authority } from './phase2Batch63Authority';
import { phase2Batch64Authority } from './phase2Batch64Authority';
import { phase2Batch65Authority } from './phase2Batch65Authority';
import { phase2Batch66Authority } from './phase2Batch66Authority';
import { phase2Batch67Authority } from './phase2Batch67Authority';
import { phase2Batch68Authority } from './phase2Batch68Authority';
import { phase2Batch69Authority } from './phase2Batch69Authority';
import { phase2Batch70Authority } from './phase2Batch70Authority';
import { phase2Batch71Authority } from './phase2Batch71Authority';
import { phase2Batch72Authority } from './phase2Batch72Authority';
import { phase2Batch73Authority } from './phase2Batch73Authority';
import { phase2Batch74Authority } from './phase2Batch74Authority';
import { phase2Batch75Authority } from './phase2Batch75Authority';
import { phase2Batch76Authority } from './phase2Batch76Authority';
import { phase2Batch77Authority } from './phase2Batch77Authority';
import { phase2Batch78Authority } from './phase2Batch78Authority';
import { phase2Batch79Authority } from './phase2Batch79Authority';
import { phase2Batch80Authority } from './phase2Batch80Authority';
import { phase2Batch81Authority } from './phase2Batch81Authority';
import { phase2Batch82Authority } from './phase2Batch82Authority';
import { phase2Batch83Authority } from './phase2Batch83Authority';
import { phase2Batch84Authority } from './phase2Batch84Authority';
import { phase2Batch85Authority } from './phase2Batch85Authority';
import { phase2Batch86Authority } from './phase2Batch86Authority';
import { phase2Batch87Authority } from './phase2Batch87Authority';
import { phase2Batch88Authority } from './phase2Batch88Authority';
import { phase2Batch89Authority } from './phase2Batch89Authority';
import { phase2Batch90Authority } from './phase2Batch90Authority';
import { phase2Batch91Authority } from './phase2Batch91Authority';
import { phase2Batch92Authority } from './phase2Batch92Authority';
import { phase2Batch93Authority } from './phase2Batch93Authority';
import { phase2Batch94Authority } from './phase2Batch94Authority';
import { phase2Batch95Authority } from './phase2Batch95Authority';
import { phase2Batch96Authority } from './phase2Batch96Authority';
import { phase2Batch97Authority } from './phase2Batch97Authority';
import { phase2Batch98Authority } from './phase2Batch98Authority';
import { phase2Batch99Authority } from './phase2Batch99Authority';
import { phase2Batch100Authority } from './phase2Batch100Authority';

export type Phase2AuthorityField = {
  status: 'reviewed_supported' | 'reviewed_unknown';
  citationIds: string[];
  factEvidence: string;
  /** Normative reviewed maintenance interval only. Never derive this value from factEvidence prose. */
  waterChangeCycleDays?: number;
};

export type Phase2AuthorityRecord = Partial<Record<'feeding' | 'environment' | 'care', Phase2AuthorityField>>;

const phase2AuthorityBatches: Record<string, Phase2AuthorityRecord>[] = [
  phase2Batch01Authority, phase2Batch02Authority, phase2Batch03Authority, phase2Batch04Authority,
  phase2Batch05Authority, phase2Batch06Authority, phase2Batch07Authority, phase2Batch08Authority,
  phase2Batch09Authority, phase2Batch10Authority, phase2Batch11Authority, phase2Batch12Authority,
  phase2Batch13Authority, phase2Batch14Authority, phase2Batch15Authority, phase2Batch16Authority,
  phase2Batch17Authority, phase2Batch18Authority, phase2Batch19Authority, phase2Batch20Authority,
  phase2Batch21Authority, phase2Batch22Authority, phase2Batch23Authority, phase2Batch24Authority,
  phase2Batch25Authority, phase2Batch26Authority, phase2Batch27Authority, phase2Batch28Authority,
  phase2Batch29Authority, phase2Batch30Authority, phase2Batch31Authority, phase2Batch32Authority,
  phase2Batch33Authority, phase2Batch34Authority, phase2Batch35Authority, phase2Batch36Authority,
  phase2Batch37Authority, phase2Batch38Authority, phase2Batch39Authority, phase2Batch40Authority,
  phase2Batch41Authority, phase2Batch42Authority, phase2Batch43Authority, phase2Batch44Authority,
  phase2Batch45Authority, phase2Batch46Authority, phase2Batch47Authority, phase2Batch48Authority,
  phase2Batch49Authority, phase2Batch50Authority, phase2Batch51Authority, phase2Batch52Authority, phase2Batch53Authority, phase2Batch54Authority, phase2Batch55Authority, phase2Batch56Authority, phase2Batch57Authority, phase2Batch58Authority, phase2Batch59Authority, phase2Batch60Authority, phase2Batch61Authority, phase2Batch62Authority, phase2Batch63Authority, phase2Batch64Authority, phase2Batch65Authority, phase2Batch66Authority, phase2Batch67Authority, phase2Batch68Authority, phase2Batch69Authority, phase2Batch70Authority, phase2Batch71Authority, phase2Batch72Authority, phase2Batch73Authority, phase2Batch74Authority, phase2Batch75Authority, phase2Batch76Authority, phase2Batch77Authority, phase2Batch78Authority, phase2Batch79Authority, phase2Batch80Authority, phase2Batch81Authority, phase2Batch82Authority, phase2Batch83Authority, phase2Batch84Authority, phase2Batch85Authority, phase2Batch86Authority, phase2Batch87Authority, phase2Batch88Authority, phase2Batch89Authority, phase2Batch90Authority, phase2Batch91Authority, phase2Batch92Authority, phase2Batch93Authority, phase2Batch94Authority, phase2Batch95Authority, phase2Batch96Authority, phase2Batch97Authority, phase2Batch98Authority, phase2Batch99Authority, phase2Batch100Authority,
];

export const getBestPhase2AuthorityField = (speciesId: string, field: keyof Phase2AuthorityRecord): Phase2AuthorityField | undefined => {
  const candidates = phase2AuthorityBatches
    .map(batch => batch[speciesId]?.[field])
    .filter((candidate): candidate is Phase2AuthorityField => Boolean(candidate));
  return candidates.find(candidate => candidate.status === 'reviewed_supported') ?? candidates[0];
};

export const getReviewedWaterChangeCycleDays = (speciesId: string): number | undefined => {
  const candidate = phase2AuthorityBatches
    .map(batch => batch[speciesId]?.care)
    .find(field => field?.status === 'reviewed_supported'
      && typeof field.waterChangeCycleDays === 'number'
      && Number.isFinite(field.waterChangeCycleDays)
      && field.waterChangeCycleDays > 0);
  return candidate?.waterChangeCycleDays;
};

export const phase2AuthorityBatchCount = phase2AuthorityBatches.length;

export const phase2AuthorityBySpeciesId = phase2AuthorityBatches.reduce<Record<string, Phase2AuthorityRecord>>((records, batch, batchIndex) => {
  for (const [speciesId, authority] of Object.entries(batch)) {
    const previous = records[speciesId];
    // Batches 50–53 were scoped to feeding review. Their care=unknown notes
    // explicitly say that feeding evidence alone cannot establish a whole
    // care card; they do not revoke a separately reviewed earlier care field.
    // Protect only that verified collision class, not general source priority.
    const feedingOnlyUnknownCare = batchIndex >= 49 && batchIndex <= 52
      && authority.care?.status === 'reviewed_unknown'
      && /feeding|diet|food|喂食/i.test(authority.care.factEvidence);
    // An intermediate batch may also have care=unknown (e.g. Batch 40).
    // Use the first independently supported field from BEFORE the feeding
    // batch, not the previous aggregate field, which may already be unknown.
    const priorReviewedCare = feedingOnlyUnknownCare
      ? phase2AuthorityBatches.slice(0, batchIndex)
          .map(earlier => earlier[speciesId]?.care)
          .find(care => care?.status === 'reviewed_supported' && care.citationIds.length > 0)
      : undefined;
    records[speciesId] = {
      ...previous,
      ...authority,
      ...(priorReviewedCare ? { care: priorReviewedCare } : {}),
    };
  }
  return records;
}, {});

export const getPhase2Authority = (speciesId: string) => phase2AuthorityBySpeciesId[speciesId];
