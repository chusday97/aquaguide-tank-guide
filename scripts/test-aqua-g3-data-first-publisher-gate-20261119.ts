import assert from 'node:assert/strict';
import {decideAquaG3PublisherAcquisition as decide} from './aqua-rag-m0-source-acquisition-gate';

const base={
 enabled:true,priorUserTurns:0,localStatus:'partial' as const,
 localTaskComplete:false,sourceGapReason:null,
 localSourcePassages:2
};
assert.deepEqual(decide({...base,enabled:false}),{
 shouldFetch:false,reason:'disabled'});
assert.deepEqual(decide({...base,priorUserTurns:1}),{
 shouldFetch:false,reason:'followup_reuse'});
assert.deepEqual(decide({...base,localTaskComplete:true}),{
 shouldFetch:false,reason:'local_task_complete'});
assert.deepEqual(decide({...base,sourceGapReason:'reviewed_distinction_no_safe_next_check'}),{
 shouldFetch:false,reason:'no_proven_source_gap'});
assert.deepEqual(decide({...base}),{
 shouldFetch:false,reason:'no_proven_source_gap'});
assert.deepEqual(decide({...base,sourceGapReason:'exhausted_selected_source_no_discriminator'}),{
 shouldFetch:true,reason:'specific_discriminator_source_gap'});
assert.deepEqual(decide({...base,sourceGapReason:'exhausted_selected_source_no_discriminator',remainingBudgetMs:64000}),{
 shouldFetch:false,reason:'insufficient_budget'});
assert.deepEqual(decide({...base,localStatus:'no_verified_passages',localSourcePassages:0}),{
 shouldFetch:true,reason:'no_verified_local_passages'});
assert.deepEqual(decide({...base,localStatus:'no_verified_passages',localSourcePassages:1}),{
 shouldFetch:false,reason:'no_proven_source_gap'});
console.log('AQUA_SOURCE_DATA_FIRST_PUBLISHER_GATE PASS 9/9');
