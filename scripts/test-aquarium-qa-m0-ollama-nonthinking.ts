import assert from 'node:assert/strict';
import {
  buildAquariumQaNetworkProviderConfig,
  runAquariumQaExternalEvidenceWithBailian,
  FISH_SLEEP_SOURCE_NAVIGATION_URLS,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const config=buildAquariumQaNetworkProviderConfig({
  AQUARIUM_QA_RESEARCH_AI_API_KEY:'TEST_LOCAL_ONLY',
  AQUARIUM_QA_RESEARCH_AI_BASE_URL:'http://127.0.0.1:11434/v1',
  AQUARIUM_QA_RESEARCH_AI_MODEL:'qwen3.5:9b',
});
const url=config.baseUrl+'/chat/completions';
const quote='Fish may reduce their activity and metabolism while remaining alert to danger.';
// Exercise the real failure shape: a large original page shell before main.
const html='<html><head><title>Do fish sleep?</title></head><body><nav>'+('Menu '.repeat(62000))+'</nav><main><p>While most fish rest by reducing their activity and metabolism. Fish sleep is different from that of land mammals. '+(quote+' ').repeat(8)+'</p></main></body></html>';
assert.ok(html.indexOf('<main>')>250000);
let seenReasoningEffort:unknown=null;
const visited:string[]=[];
const fake:typeof fetch=async(input,init)=>{
  const target=String(input);visited.push(target);
  if(target===FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa)
    return new Response(html,{status:200,headers:{'content-type':'text/html'}});
  if(target===url){
    const body=JSON.parse(String(init?.body||'{}')) as Record<string,unknown>;
    seenReasoningEffort=body.reasoning_effort;
    const messages=body.messages as Array<{role:string;content:string}>;
    const input=JSON.parse(messages.at(-1)!.content);
    assert.ok(input.passages.length<=3);
    const passage=input.passages.find((p:{text:string})=>p.text===quote);
    assert.ok(passage,'literal original must be present among ranked passages');
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[
      {passageId:passage.id,queryRelevance:'direct',claimSupport:'supports'},
      {passageId:'D999P999',queryRelevance:'direct',claimSupport:'supports'}
    ]})}}]}),{status:200,headers:{'content-type':'application/json'}});
  }
  throw Error('Unexpected model search or source request');
};
const result=await runAquariumQaExternalEvidenceWithBailian(
  '鱼晚上睡觉吗，关灯后不动正常吗？',
  {config,fetchImpl:fake,maxExternalResults:2},
);
assert.deepEqual(visited,[FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,url]);
assert.equal(seenReasoningEffort,'none','Ollama v1 Qwen3.5 requires reasoning_effort:none; Alibaba enable_thinking:false is not sufficient');
assert.equal(result.providerDiagnostics.status,'completed');
assert.equal(result.providerDiagnostics.extractedItemCount,1);
assert.equal(result.providerDiagnostics.extractionAudit?.unknownSourceCount,1);
assert.equal(result.providerDiagnostics.extractionAudit?.quoteMismatchCount,0);
assert.equal(result.runtime.resolved.answerMode,'evidence_answer');
assert.equal(result.runtime.evidence[0]?.evidenceText,quote);
console.log('M0_12_LOCAL_OLLAMA_OUTPUT_PROTOCOL=PASS only local Qwen v1 non-thinking flag; exact NOAA quote and no new source authority');
