import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {aquaM2ReviewerResponseSchema,validateAquaM2ReviewerSourceResponse as validate} from
  './aqua-m2-independent-reviewer-contract';

const receipt=JSON.parse(readFileSync(
  'evaluation/product/aqua-m2-independent-review-receipts/26485a67f14e3173b87e01dc3b5be19d06317006e3bc684f442f1ccb9e9ff8a8.json','utf8'));
const sourceRows=JSON.parse(readFileSync(
  'evaluation/product/aqua-m2-noncommercial-bmelf2-ollama-verified-sources-20261129.json','utf8'));
const raw=JSON.parse(receipt.rawModelResponse);
const source=sourceRows.find((row:any)=>row.speciesId==='sp_0134');
assert.ok(source && raw.taskId===source.taskId);
assert.equal(raw.sourceSupport,'insufficient');
assert.equal(raw.canPublishField,undefined);
assert.equal(raw.canPublishPositivePair,undefined);
assert.equal(receipt.result,null);
assert.equal(receipt.status,'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY');
assert.throws(()=>validate(raw,source.taskId,source.originalPassage),
  /AQUA_M2_REVIEWER_SOURCE_CONTRACT_FAILED/);
console.log('ORIGINAL_MISSING_PUBLISH_FIELDS_STILL_REJECTED_NO_RETRY_PASS');
assert.ok(aquaM2ReviewerResponseSchema.required.includes('canPublishField'));
assert.ok(aquaM2ReviewerResponseSchema.required.includes('canPublishPositivePair'));
assert.deepEqual(aquaM2ReviewerResponseSchema.properties.canPublishField.enum,[false]);
assert.deepEqual(aquaM2ReviewerResponseSchema.properties.canPublishPositivePair.enum,[false]);
assert.equal(aquaM2ReviewerResponseSchema.additionalProperties,false);
const repairedForTestOnly={...raw,canPublishField:false,canPublishPositivePair:false};
const val=validate(repairedForTestOnly,source.taskId,source.originalPassage);
assert.equal(val.sourceSupport,'insufficient');
assert.equal(val.canPublishField,false);
assert.equal(val.canPublishPositivePair,false);
assert.notEqual(repairedForTestOnly.sourceVerbatimSpan,source.originalPassage);
console.log('WHITESPACE_ONLY_NORMALIZATION_WITH_MANDATORY_DENIAL_FLAGS_PASS');
const badCases=[
 ['missing_field_false',{...repairedForTestOnly,canPublishField:undefined}],
 ['publish_field_true',{...repairedForTestOnly,canPublishField:true}],
 ['publish_pair_true',{...repairedForTestOnly,canPublishPositivePair:true}],
 ['wrong_species_task',{...repairedForTestOnly,taskId:'forged-task'}],
 ['false_quote_number',{...repairedForTestOnly,sourceVerbatimSpan:raw.sourceVerbatimSpan.replace('5 or more','6 or more')}],
 ['false_quote_unit',{...repairedForTestOnly,sourceVerbatimSpan:raw.sourceVerbatimSpan.replace('60 cm','60 m')}],
 ['malformed_support',{...repairedForTestOnly,sourceSupport:'highly_supported'}],
 ['missing_boolean',{...repairedForTestOnly,subjectSupported:null}],
 ['invalid_caveat',{...repairedForTestOnly,caveats:[1,2]}],
 ['extra_permissions',{...repairedForTestOnly,mayApprove:true}],
];
for(const [label,value] of badCases){
 assert.throws(()=>validate(value,source.taskId,source.originalPassage),
  /AQUA_M2_REVIEWER_SOURCE_CONTRACT_FAILED/,label);
 console.log('SOURCE_REVIEWER_SCHEMA_NEGATIVE_PASS',label);
}
assert.throws(()=>validate({...repairedForTestOnly,sourceVerbatimSpan:'investigate'},
  source.taskId,'Original says invest- igate'),/AQUA_M2_REVIEWER_SOURCE_CONTRACT_FAILED/);
console.log('HYPHEN_REMOVAL_NOT_TREATED_AS_WHITESPACE_PASS');
const ledger=JSON.parse(readFileSync('evaluation/product/aqua-m2-independent-field-review-attempts.json','utf8'));
const requests=ledger.entries.filter((x:any)=>x.taskId.startsWith('aqua-m2-noncommercial-bmelf1998:'));
assert.equal(requests.length,1);
assert.equal(requests[0].retryAllowed,false);
assert.equal(requests[0].status,'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY');
console.log('AQUA_M2_REVIEWER_LOCAL_SCHEMA_QA_PASS',JSON.stringify({
  previousModelCalls:1,safeOfflineQuoteTest:true,requiredDenyFields:2,maliciousOutputsRejected:11,
  actualReceiptsStillInvalid:1,newCalls:0,fieldApprovals:0,pairRules:0}));
