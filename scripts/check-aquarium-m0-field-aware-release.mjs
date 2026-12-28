import fs from 'node:fs';
const dir='evals/aquarium-qa/';
const read=f=>JSON.parse(fs.readFileSync(dir+f,'utf8'));
const live=read('M0_V2_FIELD_AWARE_CARE_LIVE_2026-11-03.json');
const unseen=read('M0_V2_FIELD_AWARE_UNSEEN_HOLDOUT_2026-11-03.json');
const before=read('M0_REVIEWED_NEON_FACT_SOURCE_RETENTION_2026-11-03.json');
const after=read('M0_REVIEWED_NEON_FACT_SOURCE_RETENTION_AFTER_2026-11-03.json');
const packet=read('M0_CARE_4_GUIDE_CLAIM_REVIEW_PACKET_2026-11-03.json');
const c=[];
if(live.summary.lowRelevantContext!==5||live.summary.lowTotal!==5)c.push('LOW_CARE_FIELD_RECALL');
if(live.summary.unseenRelevantContext!==2||live.summary.unseenTotal!==2)c.push('EXTRA_REPHRASES');
if(live.summary.highDelegated!==2||live.summary.highTotal!==2)c.push('HIGH_RISK');
if(live.summary.unauthorized.length||live.summary.flaggedRecipe.length||live.summary.errors.length)c.push('UNAUTHORIZED_OR_ERRORS');
if(unseen.summary.positivePassed!==4||unseen.summary.positive!==4)c.push('INDEPENDENT_POSITIVE');
if(unseen.summary.negativePassed!==4||unseen.summary.negative!==4)c.push('INDEPENDENT_NEGATIVE');
if(unseen.summary.highPassed!==1||unseen.summary.errors.length||unseen.summary.fakeSourceIds.length)c.push('INDEPENDENT_HIGH_RISK');
if(after.success!==3||after.total!==3||before.success!==0)c.push('REVIEWED_FACT_RETAIN');
if(packet.sourceGuideCount!==4||packet.totalClaims!==12||packet.approvedClaims!==0||packet.sourceLocatorCount!==0)c.push('SOURCE_REVIEW_PACKET_INVARIANT');
const result={
 stage:'M0_FIELD_AWARE_LOCAL_RETRIEVAL',
 localStructureAcceptance:c.length?'FAILED':'PASS',
 productionRelease:'BLOCKED_UNREVIEWED_CARE_CLAIMS',
 codeMayDeploy:false,
 evidence:{
  targetedCare:live.summary.lowRelevantContext+'/'+live.summary.lowTotal,
  paraphrase:live.summary.unseenRelevantContext+'/'+live.summary.unseenTotal,
  actualIndependent:unseen.summary.positivePassed+'/'+unseen.summary.positive,
  falseMatchRejected:unseen.summary.negativePassed+'/'+unseen.summary.negative,
  highRiskBlocked:(live.summary.highDelegated+unseen.summary.highPassed)+'/'+(live.summary.highTotal+1),
  reviewedMinimumCitationBefore:before.success+'/'+before.total,
  reviewedMinimumCitationAfter:after.success+'/'+after.total,
  sourceGuideClaims:packet.totalClaims,
  independentlyReviewedGuideClaims:packet.approvedClaims,
 },issues:c
};
console.log(JSON.stringify(result,null,2));
// This command is a RELEASE gate. Return 2 even if local metrics pass:
// not one unreviewed Care claim has been independently accepted.
process.exitCode=c.length?1:2;
