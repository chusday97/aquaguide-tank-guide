/** Three groups, nine turns, 27 genuine model-dependent outputs, but NOT
 * independent science or authentic 12-forum original-source blind approval.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root='evals/aquarium-qa/';
const dossier=JSON.parse(fs.readFileSync(root+'AQUA_M0_THREE_GROUP_REAL_QWEN_SOURCE_SCOPE_20261108.json','utf8'));
assert.equal(dossier.totalGroups,3);
assert.equal(dossier.totalAnswers,27);
assert.equal(dossier.formalBlindQualified,0);
assert.equal(dossier.independentHumanReview,false);
assert.equal(dossier.scientificSignoff,false);
assert.equal(dossier.publicResearchSources.length,5);
const all=[];
const samples=new Set<string>();
for(const group of dossier.allGroups){
 const file=JSON.parse(fs.readFileSync(root+group.file,'utf8'));
 assert.equal(file.rows.length,9,group.groupId);
 assert.equal(file.modelId??file.model,'qwen3.5:9b');
 samples.add(file.samplingSha256);
 const seen=new Set<string>();
 for(const row of file.rows){
  assert.equal(row.groupId,group.groupId);
  assert.equal(typeof row.finalAnswer,'string');
  assert.ok(row.finalAnswer.length>=35);
  const key=row.turn+':'+row.arm;
  assert.ok(!seen.has(key));
  seen.add(key);
  assert.ok((row.historyBefore??row.historyLength)===(row.turn-1)*2,
   'expected history 0,2,4: '+group.groupId+' '+key);
  assert.equal(row.samplingSha256,file.samplingSha256);
  all.push(row);
 }
 assert.equal(seen.size,9);
 if(group.groupId!=='g1'){
  assert.equal(file.actualModelCalls,8);
  assert.equal(file.status,'EXPLORATORY_THREE_ARM_THREE_TURNS_COMPLETE_CONTENT_HOLD');
 }
}
assert.equal(samples.size,1,'must use exactly same model sampler across three groups');
assert.equal(all.length,27);
assert.equal(dossier.newModelCallsThisTurn,16);
for(const issue of dossier.issues){
 const row=all.find(x=>x.groupId===issue.groupId&&x.turn===issue.turn&&x.arm===issue.arm);
 assert.ok(row,issue.id);
 assert.ok(row.finalAnswer.includes(issue.quote),'hard evidence mismatch '+issue.id);
 assert.equal(issue.scientificReviewed,false);
 assert.ok(['P0','P1'].includes(issue.severity));
}
console.log('AQUA_THREE_GROUP_REAL_QWEN_SOURCE_SCOPE_INTEGRITY_PASS',JSON.stringify({
 groups:3,turns:9,answers:27,newModelCalls:16,
 failuresPinned:dossier.issues.length,correctClinicalClaims:0,
 independentSourceBlindQualified:0,scientificReview:false,parentM0:'FAILED',production:'BLOCKED'
}));
