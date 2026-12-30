import { z } from 'zod';
import type { AssistantAskOutput } from '../../../src/modules/assistant/assistant.schema';

/**
 * Lightweight shared request/response contract for Aquarium QA endpoints.
 * Extracted from legacy aquarium-qa-answer-service.ts so the default streaming
 * backbone can be bundled without pulling in ~40 legacy v2/shadow modules.
 */
export const aquariumQaAskInputSchema = z.object({
  question: z.string().trim().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .max(12)
    .default([]),
  context: z
    .object({
      aquariumSummary: z.string().trim().max(1200).optional(),
      selectedSpeciesIds: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
    })
    .optional(),
});

export type AquariumQaAskInput = z.infer<typeof aquariumQaAskInputSchema>;

export type AquariumQaAskOutput = AssistantAskOutput;
