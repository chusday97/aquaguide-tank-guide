/** Local-only, opt-in, no-bill research lane for new Aqua symptoms.
 * Reuses the existing original-document and verbatim evidence gates.
 * This selects a local *candidate-finding/extraction* model, NOT an
 * evidence authority. Failed/irrelevant citations remain inadmissible.
 */
import {buildAquariumQaNetworkProviderConfig,type AquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
export type AquaSymptomResearchSelection=Readonly<{
 mode:'local_free_pilot'|'explicit_remote_pilot';
 config:AquariumQaNetworkProviderConfig;budgetMs:number;
}>;
export const selectAquaSymptomResearch=(env:NodeJS.ProcessEnv=process.env):AquaSymptomResearchSelection|null=>{
 if(env.AQUA_M0_SYMPTOM_WEB_PILOT==='0')return null;
 // Explicit local, no-bill research must never silently inherit remote credentials.
 if(env.AQUA_M0_SYMPTOM_WEB_PILOT==='1'
  &&env.AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT!=='1'
  &&env.AQUARIUM_QA_RESEARCH_AI_API_KEY
  &&env.AQUARIUM_QA_RESEARCH_AI_BASE_URL
  &&env.AQUARIUM_QA_RESEARCH_AI_MODEL){
  const config=buildAquariumQaNetworkProviderConfig(env);
  return{mode:'explicit_remote_pilot',config:{
   ...config,maxSearchCandidates:4,maxFetchedSources:2,
   searchTimeoutMs:6500,fetchTimeoutMs:6000,timeoutMs:8000,
  },budgetMs:16000};
 }
 // Local model, but candidate discovery uses external public websites.
 // Require an explicit local pilot flag; no automatic opt-in from credentials.
 if(env.AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT!=='1')return null;
 const config: AquariumQaNetworkProviderConfig={
  ...buildAquariumQaNetworkProviderConfig({
   AQUARIUM_QA_RESEARCH_AI_BASE_URL:'http://127.0.0.1:11434/v1',
   AQUARIUM_QA_RESEARCH_AI_API_KEY:'local-only-not-a-remote-secret',
   AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.5:9b',
  }),
  apiKey:'local-only-not-a-remote-secret',
  baseUrl:'http://127.0.0.1:11434/v1',
  model:'qwen3.5:9b',fallbackModels:[],
  timeoutMs:14000,searchTimeoutMs:6500,fetchTimeoutMs:6500,
  maxSearchCandidates:4,maxFetchedSources:2,maxSourceChars:5500,searchStrategy:'turbo',
 };
 return{mode:'local_free_pilot',config,budgetMs:18000};
};
