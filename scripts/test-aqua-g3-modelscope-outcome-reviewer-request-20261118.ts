/** Guard the SECOND independent outcome Reviewer request shape for the
 * genuine ModelScope adapter (no network/no secret/no scientific signoff).
 * A reviewer must not silently become a plain unstructured Writer call. */
import assert from 'node:assert/strict';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
process.env.AQUA_MODELSCOPE_TOKEN='local_mock_no_real_auth';
let requestBody:Record<string,any>|null=null;
let isReviewer:boolean|undefined;
const expected={checks:[{index:0,sameObservableTarget:false,
 sameObservedProperty:false,directionAndTimeSupported:false,
 effectIsActuallyNew:true,sourceExplicitlyConnectsConditionAndEffect:false,
 uncertaintyPreserved:true,noNewCauseOrAction:true,
 sourceOutcomeQuote:'a leaf lost at the end of its stalk',
 userNewOutcomeQuote:'新叶直立'}]};
const out=await callAquaModelScope([
 {role:'system',content:'AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM'},
 {role:'user',content:JSON.stringify({candidates:[{index:0}]})}
 ],undefined,{
 fetcher:(async (_input,init)=>{
  requestBody=JSON.parse(String(init?.body));
  return new Response(JSON.stringify({
   choices:[{message:{content:JSON.stringify(expected)},finish_reason:'stop'}],
   usage:{prompt_tokens:12,completion_tokens:20}
  }),{status:200,headers:{'content-type':'application/json'}});
 }) as typeof fetch,
 onMetrics:m=>{isReviewer=m.independentReviewer;}
});
assert.equal(isReviewer,true,'second Reviewer must be classified independently');
assert.ok(requestBody);
assert.deepEqual((requestBody as any).response_format,{type:'json_object'},
 'response contract must be server-enforced structured JSON');
assert.equal((requestBody as any).chat_template_kwargs.enable_thinking,false,
 'existing bounded independent Reviewer config should apply');
assert.equal((requestBody as any).max_tokens,2100);
assert.deepEqual(JSON.parse(out),expected);
let invalidRejected=false;
try{
 await callAquaModelScope([
  {role:'system',content:'AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW AQUA_G3_REVIEW_USER_FOCUS_VERBATIM'},
  {role:'user',content:'{}'}
 ],undefined,{fetcher:(async()=>new Response(JSON.stringify({
  choices:[{message:{content:'Not a JSON document'},finish_reason:'stop'}]
 }),{status:200})) as typeof fetch});
}catch(error){invalidRejected=/AQUA_MODELSCOPE_INVALID_JSON/.test(String(error));}
assert.equal(invalidRejected,true,'a non-JSON second reviewer cannot enter real projection');
console.log('AQUA_G3_MODEL_SCOPE_SECOND_REVIEWER_JSON_BOUNDED_CLASSIFICATION_PASS');
