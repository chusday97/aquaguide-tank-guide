import assert from 'node:assert/strict';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
import {AQUA_G3_MULTI_REVIEWED_RELATION_WRITER as writer,
 AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW as reviewer}
 from './aqua-g3-reviewed-multi-inference';
Object.assign(process.env,{
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_MODELSCOPE_TOKEN:'local-unit-mock-never-network',
 AQUA_MODELSCOPE_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AQUA_MODELSCOPE_BASE_URL:'https://api-inference.modelscope.cn/v1'
});
const requests:Array<Record<string,any>>=[];
const fake:typeof fetch=async(_url,init)=>{
 const body=JSON.parse(String(init?.body));
 requests.push(body);
 const isReviewer=String(body.messages?.[0]?.content).includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW');
 return new Response(JSON.stringify({choices:[{message:{
  content:JSON.stringify(isReviewer?{decisions:[]}:{claims:[]})
 },finish_reason:'stop'}],usage:{prompt_tokens:10,completion_tokens:8}}),
 {status:200,headers:{'content-type':'application/json'}});
};
const messages=(system:string)=>[{role:'system' as const,content:system},
 {role:'user' as const,content:JSON.stringify({facts:[],question:'non-real fixture'})}];
await callAquaModelScope(messages(writer),undefined,{fetcher:fake});
await callAquaModelScope(messages(reviewer),undefined,{fetcher:fake});
assert.equal(requests.length,2);
assert.deepEqual(requests.map(x=>x.response_format),[
 {type:'json_object'},{type:'json_object'}]);
assert.deepEqual(requests.map(x=>x.chat_template_kwargs.enable_thinking),[false,false]);
assert.deepEqual(requests.map(x=>x.max_tokens),[2800,2100]);
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='0';
await callAquaModelScope(messages(reviewer),undefined,{fetcher:fake});
assert.equal(requests[2].chat_template_kwargs.enable_thinking,true);
assert.equal(requests[2].max_tokens,4096);
console.log('AQUA_G3_MULTI_REVIEWED_MODELSCOPE_JSON_AND_BOUNDED_REVIEWER_CONTRACT_PASS');
