/** Real Qwen archived semantic domain proof replay, plus trust-boundary negatives. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyAquaLegacyContextualDomainRecheck} from '../apps/api/src/aquarium-qa-legacy-context-domain';
const path='evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_20261108_144639038Z.json';
const experiment=JSON.parse(fs.readFileSync(path,'utf8')) as {
 rows:Array<{id:string;question:string;priorUserTurns:string[];raw:string;expected:boolean;pass:boolean}>;
 status:string;modelCalls:number;
};
assert.equal(experiment.modelCalls,10);
assert.equal(experiment.status,'REAL_QWEN_SEMANTIC_ROUTE_RED');
assert.deepEqual(experiment.rows.filter(x=>!x.pass).map(x=>x.id),['g3_t3','ambiguous']);
for(const row of experiment.rows){
 const review=verifyAquaLegacyContextualDomainRecheck(row.question,row.priorUserTurns,row.raw);
 assert.equal(review.verified,row.expected,'replayed REAL Qwen row: '+row.id+' '+JSON.stringify(review));
 if(review.verified){
  assert.ok(review.retrievalQuery);
  assert.ok(review.retrievalQuery.includes(row.question));
 }else assert.equal(review.retrievalQuery,null);
}
const g3=experiment.rows.find(x=>x.id==='g3_t3')!;
const falsified=verifyAquaLegacyContextualDomainRecheck(g3.question,g3.priorUserTurns,
 JSON.stringify({
  decision:'aquarium_continuation',previousUserTurnIndex:0,
  currentPhrase:'吃藻螺',previousPhrase:'THIS_SOURCE_WAS_NOT_IN_USER_HISTORY',
 }));
assert.equal(falsified.verified,false);
const injected=verifyAquaLegacyContextualDomainRecheck(g3.question,g3.priorUserTurns,
 JSON.stringify({
  decision:'aquarium_continuation',previousUserTurnIndex:0,
  currentPhrase:'吃藻螺',previousPhrase:'除藻剂',approveMedication:true,
 }));
assert.equal(injected.verified,false,'extra classifier keys must fail closed');
const ungrounded=verifyAquaLegacyContextualDomainRecheck(g3.question,
 ['我们计划去旅游，咨询订酒店','我还没测水质'],g3.raw);
assert.equal(ungrounded.verified,false);
console.log('AQUA_REAL_LEGACY_CONTEXT_DOMAIN_ARCHIVE_REPLAY_PASS',JSON.stringify({
 cases:10,originalRealQwenFailures:2,nowMatched:10,maliciousRejects:3,
 independentBlind:false,clinicalApproval:false,parentM0:'FAILED',
}));
