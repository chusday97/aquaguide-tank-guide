/**
 * Local-only, LLM-first Aqua V2 execution contract. NEVER mount on public routes.
 * High-risk delegation, retrieval authority and citation safety remain V2-owned.
 */
import {runAquaV2Shadow} from './aquarium-qa-v2-shadow';
import type {AquaV2ShadowInput} from './aquarium-qa-v2-shadow';
type Dependencies=NonNullable<Parameters<typeof runAquaV2Shadow>[1]>;
export const runAquaV2LocalModelFirst=(input:AquaV2ShadowInput,deps:Dependencies={})=>
  runAquaV2Shadow(input,{
    ...deps,
    enableLlmWithSourceBoundBreeding:true,
    enableStructuredAnswerContract:false,
    enableExternalSearch:process.env.AQUA_DISABLE_EXTERNAL_SEARCH!=='1',
    enableUnreviewedCarePilot:false,
    enableSemanticObservationPilot:false,
  });
