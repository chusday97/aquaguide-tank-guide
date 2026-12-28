/** One low-cost, key-redacted BaiLian deployed Kimi-K3 connectivity probe.
 * This is not Aqua RAG acceptance; no user/source data is sent. */
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
if(!process.env.AI_API_KEY && !process.env.AQUARIUM_QA_RESEARCH_AI_API_KEY)
 process.loadEnvFile('.env.local');
const c=buildAquariumQaNetworkProviderConfig();
if(!c.apiKey||!c.baseUrl||!new URL(c.baseUrl).hostname.endsWith('.maas.aliyuncs.com'))
 throw Error('BAILIAN_CONFIGURATION_UNAVAILABLE');
const started=Date.now();
try{
 const r=await fetch(c.baseUrl+'/chat/completions',{
  method:'POST',
  headers:{authorization:'Bearer '+c.apiKey,'content-type':'application/json'},
  body:JSON.stringify({
   model:'kimi-k3',stream:false,max_tokens:2400,
   response_format:{type:'json_object'},
   messages:[{role:'system',content:'仅返回有效 JSON 对象。'},
    {role:'user',content:'在一个JSON对象中返回字段ok，值必须为true。'}]
  }),signal:AbortSignal.timeout(70000)
 });
 const p=await r.json() as {model?:string;choices?:Array<{
  message?:{content?:string|null;reasoning_content?:string|null}}>;
  error?:{code?:string};usage?:{prompt_tokens?:number;completion_tokens?:number;total_tokens?:number}};
 const content=p.choices?.[0]?.message?.content??'';
 let parsed=false;
 try{const x=JSON.parse(content);parsed=x?.ok===true;}catch{}
 const result={
  provider:'aliyun_bailian',requestedModel:'kimi-k3',returnedModel:p.model??null,
  httpStatus:r.status,errorCode:p.error?.code??null,
  responseHasContent:content.length>0,validAnswerJson:parsed,
  reasoningPresent:Boolean(p.choices?.[0]?.message?.reasoning_content),
  promptTokens:p.usage?.prompt_tokens??null,
  completionTokens:p.usage?.completion_tokens??null,
  elapsedMs:Date.now()-started
 };
 console.log('AQUA_BAILIAN_KIMI_K3_CONNECTIVITY',JSON.stringify(result));
 if(!r.ok||!parsed)process.exitCode=2;
}catch(e){
 console.log('AQUA_BAILIAN_KIMI_K3_CONNECTIVITY',JSON.stringify({
  provider:'aliyun_bailian',requestedModel:'kimi-k3',
  errorType:e instanceof Error?e.name:'unknown',elapsedMs:Date.now()-started
 }));
 process.exitCode=3;
}
