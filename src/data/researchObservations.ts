import { z } from 'zod';

const webUrl = z.string().url().refine(value => /^https?:\/\//i.test(value));

/** A research observation is restricted to its stated experimental context. */
export const researchObservationSchema = z.object({
  speciesId: z.string().trim().min(1),
  observation: z.string().trim().min(1),
  experimentalConditions: z.string().trim().min(1),
  limitations: z.string().trim().min(1),
  sourceUrl: webUrl,
  sourceSha256: z.string().regex(/^[a-f0-9]{64}$/),
  attribution: z.string().trim().min(1),
  licenseUrl: webUrl,
  scientificReviewer: z.string().trim().min(1).nullable(),
  rightsReviewer: z.string().trim().min(1).nullable(),
  status: z.enum(['draft', 'reviewed', 'rejected']),
});

export type ResearchObservation = z.infer<typeof researchObservationSchema>;

// Release entries are added here after scientific and rights approval.
const catalogResearchObservations: readonly ResearchObservation[] = [];

/** The catalog detail shows only observations signed for display. */
export const getDisplayableResearchObservations = (
  speciesId: string,
  observations: readonly ResearchObservation[] = catalogResearchObservations,
): ResearchObservation[] => observations.flatMap(observation => {
  const { success, data } = researchObservationSchema.safeParse(observation);
  if (success
    && data.speciesId === speciesId
    && data.status === 'reviewed'
    && data.scientificReviewer !== null
    && data.rightsReviewer !== null) {
    return [data];
  }
  return [];
});
