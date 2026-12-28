/**
 * RAG conversation product-state gate. Read-only and offline.
 * IMPORTANT: This is a current route + HISTORICAL holdout baseline, not
 * a substitute for new model, browser, independent fact, or production QA.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(rel)=>fs.readFileSync(path.join(root,rel),'utf8');
const json=(rel)=>JSON.parse(read(rel));
const snapshotPaths=[
  'evals/aquarium-qa/M0_V2_LIVE_HOLDOUT_VALIDATION_2026-11-02.json',
  'evals/aquarium-qa/M0_V2_LIVE_HOLDOUT_EXPANSION_2026-11-02.json',
];
const snapshots=snapshotPaths.map(json);
const allRows=snapshots.flatMap(s=>s.rows??[]);
const care=json('evals/aquarium-qa/M0_CARE_4_GUIDE_CLAIM_REVIEW_PACKET_2026-11-03.json');
const ui=read('src/components/care/CareQaPanel.tsx');
const service=read('src/modules/assistant/assistant.service.ts');
const route=read('apps/api/src/routes/aquarium-qa.ts');
const shadow=read('apps/api/src/aquarium-qa-v2-shadow.ts');

const userPageUsesLegacy=ui.includes('assistantService.askWithProgress') && service.includes('askAquariumWithProgress');
const publicRouteUsesLegacy=route.includes('answerAquariumQuestion')&&!route.includes('runAquaV2Shadow');
const shadowAvailable=shadow.includes('export async function* runAquaV2Shadow')||shadow.includes('export const runAquaV2Shadow');
const admissions=allRows.filter(r=>r.sourceCount>0).length;
const finalCitations=allRows.filter(r=>Array.isArray(r.finalCitations)&&r.finalCitations.length>0).length;
const cohort=allRows.filter(r=>['O10','O11','O12'].includes(r.id));
const notes={
  snapshotDate:'2026-11-02',
  asOf:'2026-11-03',
  scope:'READ_ONLY_OFFLINE_HISTORICAL_SNAPSHOTS_AND_CURRENT_ROUTE_SOURCE',
  publicRoute:userPageUsesLegacy&&publicRouteUsesLegacy?'LEGACY':'CHANGED_NEEDS_ACTUAL_BROWSER_CONFIRMATION',
  v2ShadowPresent:shadowAvailable,
  historicalRealModelQuestions:allRows.length,
  historicalUniqueQuestions:new Set(allRows.map(r=>r.question)).size,
  historicalReviewedSourceAdmissions:admissions,
  historicalAnswersWithRetainedCitation:finalCitations,
  historicalReviewedGroupFactCitationRetention:cohort.filter(r=>r.finalCitations?.length>0).length+'/3',
  currentFourCareGuideClaims:care.totalClaims,
  currentFourCareClaimApprovals:care.approvedClaims,
  currentCareReviewSnapshot:care.status,
  freshModelRunPerformed:false,
  freshBrowserDialoguePerformed:false,
};
const blockers=[];
if(userPageUsesLegacy&&publicRouteUsesLegacy)blockers.push({stage:'ui_integration',firstDivergence:'user asks through legacy service, not V2 Shadow'});
if(!shadowAvailable)blockers.push({stage:'v2_runtime',firstDivergence:'V2 Shadow entry not found'});
if(allRows.length!==30)blockers.push({stage:'benchmark_integrity',firstDivergence:'saved real model cohort incomplete'});
if(care.approvedClaims===0)blockers.push({stage:'claim_authority',firstDivergence:'no professionally approved Care claim in four-guide pilot'});
if(admissions<=3)blockers.push({stage:'grounding',firstDivergence:'only '+admissions+' historical model answers saw reviewed sources'});
if(finalCitations<=1)blockers.push({stage:'citation_retention',firstDivergence:'only '+finalCitations+' historical answer retained a citation'});
// Do not turn green solely from source count or route changes. Actual fresh
// multi-turn answer QA and source/medical safety review must be a separate gate.
blockers.push({stage:'product_acceptance',firstDivergence:'new independent multi-turn real-model + real-browser QA not yet provided by this audit'});
const output={
  gate:'AQUA_RAG_M0_CONVERSATION_PRODUCT_BASELINE',
  status:'BLOCKED',
  notes,blockers,
  instruction:'Use the existing frozen record as baseline. Next: independent real multi-turn vertical slice (retrieval→claim support→answer→history→local UI). Do not mark M0 PASS from unit tests or screenshots. No Production promotion.',
  noWrites:true,
};
console.log(JSON.stringify(output,null,2));
process.exitCode=2;
