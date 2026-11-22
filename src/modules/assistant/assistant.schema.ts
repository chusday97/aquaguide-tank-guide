import { z } from 'zod';

export const assistantAskInputSchema = z.object({
  userId: z.string().min(1).default('local-user'),
  conversationId: z.string().optional(),
  question: z.string().trim().min(1).max(800),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(1200),
  })).max(8).default([]),
  aquariumId: z.string().optional(),
  context: z.object({
    aquariumSummary: z.string().trim().max(1200).optional(),
    selectedSpeciesIds: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  }).optional(),
});

// Local conditional guidance. Model text can never confer execute authority.
export const aquaConditionalGuidanceSchema=z.object({
 selected:z.boolean().optional(),
 prompt:z.string().trim().min(3).max(130),
 branches:z.array(z.object({
  id:z.string().min(3).max(128),
  observation:z.string().trim().min(8).max(125),
  sourceIds:z.array(z.string().min(2).max(128)).min(1).max(3),
  steps:z.array(z.object({
   kind:z.enum(['read_only','hold','approved_action']),
   text:z.string().trim().min(6).max(260),
   authorityId:z.string().trim().min(6).max(128).optional(),
   sourceId:z.string().trim().min(6).max(128).optional(),
   riskTier:z.enum(['low']).optional(),
  })).min(2).max(4),
  recheck:z.string().trim().min(8).max(160),
  stopOrEscalate:z.string().trim().min(8).max(220),
 })).min(1).max(3),
});
// Local QA machine triage. PASS is minimum response utility, never clinical
// science signoff. An unresolved question must not be counted as QA passed.
export const aquaUniversalQualityGateSchema=z.object({
 status:z.enum(['pass','review','fail']),
 questionCoverage:z.enum(['pass','review','fail']),
 boundedExplanation:z.enum(['pass','review','fail']),
 usefulNextStep:z.enum(['pass','review','fail']),
 contextIncrement:z.enum(['pass','review','fail']),
 sourceTraceability:z.enum(['pass','review','fail']),
 operationSafety:z.enum(['pass','review','fail']),
 obligations:z.array(z.object({
  question:z.string().max(300),kind:z.enum([
   'distinguish','cause','action','decision','timing','observation','fact']),
  status:z.enum(['covered','uncovered','uncertain']),reason:z.string().max(100),
 })).max(5),
 issueCodes:z.array(z.string().max(100)).max(12),
 scope:z.literal('machine_triage_not_scientific_signoff'),
});
export const assistantAskOutputSchema = z.object({
  qualityGate:aquaUniversalQualityGateSchema.optional(),
  conditionalGuidance:aquaConditionalGuidanceSchema.optional(),
  answer: z.string(),
  answerMode: z.enum(['kb_answer', 'evidence_answer', 'safe_guidance', 'out_of_scope']).nullable(),
  risk: z.enum(['low', 'medium', 'high']),
  requiresClarification: z.boolean(),
  clarification: z.object({
    id: z.enum(['swelling_location', 'belly_change', 'breathing', 'onset']),
    prompt: z.string(),
    options: z.array(z.object({label:z.string(),value:z.string()})).min(2).max(4),
  }).optional(),
  mentionedSpeciesIds: z.array(z.string()),
  suggestedActions: z.array(z.object({
    type: z.enum(['open_species', 'open_aquarium', 'open_compatibility', 'open_care', 'none']),
    label: z.string(),
    speciesId: z.string().optional(),
    careGuideId: z.string().regex(/^care_\d{2}$/).optional(),
  })),
  sources: z.array(z.object({
    id: z.string(),
    title: z.string(),
    publisher: z.string(),
    url: z.string().url(),
    sourceOrigin: z.enum(['canonical', 'external_ephemeral']),
    tier: z.enum(['reviewed', 'trusted', 'authoritative']),
  })),
  grounding: z.object({
    canonicalUnitIds: z.array(z.string()),
    externalEvidenceIds: z.array(z.string()),
  }),
});

export type AssistantAskInput = z.infer<typeof assistantAskInputSchema>;
export type AssistantAskOutput = z.infer<typeof assistantAskOutputSchema>;
