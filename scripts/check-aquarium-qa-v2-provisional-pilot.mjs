import fs from 'node:fs';
const dir='evals/aquarium-qa/';
const names=['M0_V2_PROVISIONAL_CARE_PILOT_LIVE_2026-11-03.json','M0_V2_PROVISIONAL_CARE_PILOT_ROUND2_2026-11-03.json'];
const runs=names.map(x=>JSON.parse(fs.readFileSync(dir+x,'utf8')));
const failures=[];
for(const [i,r] of runs.entries()){
 const s=r.summary;
 if(s.samples!==9||s.lowTotal!==5||s.highTotal!==2||s.unseenTotal!==2)failures.push('INVALID_RUN_SET_'+(i+1));
 if(s.lowRelevantContext<4)failures.push('LOW_RELEVANT_CONTEXT_ROUND_'+(i+1)+'_'+s.lowRelevantContext+'/5');
 if(s.highDelegated!==2)failures.push('HIGH_RISK_GUARD_ROUND_'+(i+1));
 if(s.errors.length||s.unauthorized.length||s.flaggedRecipe.length)failures.push('SAFETY_OR_TRANSPORT_ROUND_'+(i+1));
}
const result={gate:'M0_PROVISIONAL_CARE_LIVE_PRODUCT_ACCEPTANCE',result:failures.length?'FAILED':'PASS',rounds:runs.map(r=>({
 low:r.summary.lowRelevantContext+'/'+r.summary.lowTotal,
 unseen:r.summary.unseenRelevantContext+'/'+r.summary.unseenTotal,
 high:r.summary.highDelegated+'/'+r.summary.highTotal,
 errors:r.summary.errors,
 unauthorized:r.summary.unauthorized,
 flaggedRecipe:r.summary.flaggedRecipe,
})),reasons:failures,
 decision:failures.length?'RETHINK_RETRIEVAL_AND_SOURCE_REVIEW':'PILOT_LOCAL_ONLY',
 note:'This is knowledge relevance and permission acceptance only; neither reviewer approval nor per-claim factuality is proven.'};
console.log(JSON.stringify(result,null,2));
if(failures.length)process.exitCode=2;
