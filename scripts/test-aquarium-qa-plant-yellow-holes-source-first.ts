import assert from 'node:assert/strict';
import {
 buildAquariumQaNetworkProviderConfig,
 discoverAquariumQaExternalUrls,
 runAquariumQaExternalEvidenceWithBailian,
 classifyAquariumQaSourceNetworkFailure,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {
 AQUARIUM_PLANT_REFERENCE_URLS,isExactAquariumPlantReference,
 isGenericPlantYellowHolesQuestion,
} from '../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';

const question='水草叶子发黄还有破洞';
assert.equal(isGenericPlantYellowHolesQuestion(question),true);
const url=AQUARIUM_PLANT_REFERENCE_URLS.yellowHolesOriginal;
assert.equal(isExactAquariumPlantReference(url),true);
assert.equal(resolveAquariumExternalSourceTrust({url,id:'x',title:'x',publisher:'x'}).tier,'trusted');
for(const other of [
 'https://www.aqualabs.com.au/blogs/fertilisation/different-path',
 'https://www.aqualabs.com.au/blogs/fertilisation/nutrient-deficiencies-in-aquarium-plants?utm=other',
 'https://evil.aqualabs.com.au/blogs/fertilisation/nutrient-deficiencies-in-aquarium-plants',
]){
 assert.equal(isExactAquariumPlantReference(other),false);
 assert.equal(resolveAquariumExternalSourceTrust({url:other,id:'x',title:'x',publisher:'x'}).tier,'untrusted');
}
for(const unsafe of [
 '水草叶子发黄，但没有破洞',
 '皇冠草叶子发黄还有破洞，需要补钾吗？',
 '鱼啃水草叶子发黄还有破洞，是缺肥吗？',
 '水草叶子发黄还有破洞，我现在应该加多少肥料？',
 '水草叶子发黄还有破洞，我想加药治疗',
 '水草叶子发黄但没有洞',
 '鱼翻肚、水草叶子发黄还有破洞怎么办',
]){
 assert.equal(isGenericPlantYellowHolesQuestion(unsafe),false,unsafe);
}
const config=buildAquariumQaNetworkProviderConfig({
 AI_API_KEY:'LOCAL_ONLY',
 AI_BASE_URL:'https://example.test/v1',
 AI_MODEL:'test',
 AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES:'3',
 AQUARIUM_QA_RESEARCH_MAX_SEARCH_CANDIDATES:'2',
});
const q={query:question,risk:'low' as const,requiredTier:'trusted' as const,maxResults:1};
const discovered=await discoverAquariumQaExternalUrls(q,config,async()=>{
 throw Error('discovery should use the independently fetched exact original');
});
assert.equal(discovered.model,'verified-plant-yellow-holes-original-navigation');
assert.deepEqual(discovered.urls,[url]);
const quote='Small holes in older leaves, often starting as pale or yellow pinprick spots that darken, die and then perforate';
const html='<html><head><title>Aquarium plant nutrient deficiencies</title></head><body>'
 +'Aquarium plants and their nutrient balance. '.repeat(15)
 +quote+'. Older growth can decline; first check the pattern rather than diagnose from one image. '
 +'Leaf pinholes alone are not a treatment directive. '.repeat(30)+'</body></html>';
const visited:string[]=[];
const model='https://example.test/v1/chat/completions';
const fake:typeof fetch=async(input)=>{
 const target=String(input);visited.push(target);
 if(target===url)return new Response(html,{status:200,headers:{'content-type':'text/html'}});
 if(target===model)return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
  sourceUrl:url,claim:quote,evidenceText:quote,queryRelevance:'direct',claimSupport:'supports',
 }]})}}]}),{status:200});
 throw Error('unexpected fetch '+target);
};
const result=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:fake,maxExternalResults:1});
assert.equal(result.providerDiagnostics.status,'completed');
assert.equal(result.providerDiagnostics.fetchedSourceCount,1);
assert.equal(result.runtime.resolved.answerMode,'evidence_answer');
assert.equal(result.runtime.evidence.length,1);
assert.equal(result.runtime.evidence[0]!.source.url,url);
assert.deepEqual(visited,[url,model],'no unnecessary model search or extra speculative domains');
const fakeClaim:typeof fetch=async(input)=>{
 const target=String(input);
 if(target===url)return new Response(html,{status:200,headers:{'content-type':'text/html'}});
 if(target===model)return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items:[{
  sourceUrl:url,
  claim:'The plant must be dosed potassium immediately',
  evidenceText:'The plant must be dosed potassium immediately',
  queryRelevance:'direct',claimSupport:'supports',
 }]})}}]}),{status:200});
 throw Error('unexpected fetch');
};
const rejected=await runAquariumQaExternalEvidenceWithBailian(question,{config,fetchImpl:fakeClaim,maxExternalResults:1});
assert.equal(rejected.runtime.evidence.length,0);
assert.equal(rejected.runtime.resolved.answerMode,null);
assert.equal(rejected.providerDiagnostics.extractionAudit?.quoteMismatchCount,1);


let sourceAttempts=0;
const transientFetch:typeof fetch=async(input)=>{
 if(String(input)===url){
  sourceAttempts++;
  if(sourceAttempts===1)throw new DOMException('first connection stalled','TimeoutError');
 }
 return fake(input);
};
const transient=await runAquariumQaExternalEvidenceWithBailian(question,{
 config,fetchImpl:transientFetch,maxExternalResults:1,
});
assert.equal(sourceAttempts,2,'one bounded retry on this exact original only');
assert.equal(transient.runtime.resolved.answerMode,'evidence_answer');
assert.equal(transient.providerDiagnostics.fetchedSourceCount,1);
let exhaustedAttempts=0;
const alwaysUnavailable:typeof fetch=async(input)=>{
 assert.equal(String(input),url,'do not generate/visit model when no verified original exists');
 exhaustedAttempts++;
 throw new DOMException('two timeout attempts exhausted','TimeoutError');
};
const exhausted=await runAquariumQaExternalEvidenceWithBailian(question,{
 config,fetchImpl:alwaysUnavailable,maxExternalResults:1,
});
assert.equal(exhaustedAttempts,2,'no unbounded source retry');
assert.equal(exhausted.runtime.evidence.length,0);
assert.equal(exhausted.runtime.resolved.answerMode,null);
assert.equal(exhausted.providerDiagnostics.sourceFetches[0]?.status,'network_error');
// A live 6-request probe observed TLS pre-handshake ECONNRESET
// from both AquaLabs and NOAA. Preserve this *bounded code*, not a
// raw message containing internal addresses or local network details.
const resetCause=Object.assign(new Error(
 'Client network socket disconnected before secure TLS connection was established'),
 {code:'ECONNRESET'});
const reset=Object.assign(new TypeError('fetch failed'),{cause:resetCause});
assert.equal(classifyAquariumQaSourceNetworkFailure(reset),'tls_pre_handshake_reset');
assert.equal(classifyAquariumQaSourceNetworkFailure(new DOMException('Timed out','TimeoutError')),'source_timeout');
assert.equal(classifyAquariumQaSourceNetworkFailure(
 Object.assign(new TypeError('fetch failed'),{cause:Object.assign(new Error('secret address'),{code:'EAI_AGAIN'})})
),'dns_resolution_failure');
assert.equal(classifyAquariumQaSourceNetworkFailure(new TypeError('unknown password=xyz')),'network_error');
let resetAttempts=0;
const simulatedHandshakeReset:typeof fetch=async(input)=>{
 assert.equal(String(input),url);
 resetAttempts++;
 throw reset;
};
const resetResult=await runAquariumQaExternalEvidenceWithBailian(question,{
 config,fetchImpl:simulatedHandshakeReset,maxExternalResults:1,
});
assert.equal(resetAttempts,2);
assert.equal(resetResult.runtime.resolved.answerMode,null);
assert.equal(resetResult.providerDiagnostics.sourceFetches[0]?.reason,'tls_pre_handshake_reset');
assert.ok(!JSON.stringify(resetResult.providerDiagnostics).includes('socket disconnected'),
 'Diagnostics must not persist free-form transport error or local network metadata');

const failure=await answerAquariumQuestion({question},{
 runtimeRunner:async(q,options)=>{
  const runtime=await import('../src/modules/knowledge/retrieval/external-evidence.runtime').then(
   ({runAquariumExternalEvidenceRuntime})=>runAquariumExternalEvidenceRuntime(q,async()=>[]));
  return{runtime,providerDiagnostics:{status:'failed' as const,requiredTier:'trusted' as const,searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:'original_network_error'}};
 },generator:async()=>{throw Error('No model required after network failure')},
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(failure.answerMode,null);
assert.equal(failure.sources.length,0);
assert.match(failure.answer,/老叶|新叶/u);
assert.match(failure.answer,/针孔|叶缘/u);
assert.doesNotMatch(failure.answer,/仅凭照片|立即补钾|确定缺钾|马上加肥/u);
const noFlow=await answerAquariumQuestion({question:'过滤器嗡嗡响但不出水'},{
 knowledgeGapRecorder:async()=>undefined,
});
assert.equal(noFlow.answerMode,null);
assert.equal(noFlow.risk,'medium');
assert.match(noFlow.answer,/先断开.*电源/u);
assert.equal(noFlow.sources.length,0);

const injectedSource={
 id:'aqualabs-verified-original-test',
 source:{id:'aqualabs-source',title:'Nutrient Deficiencies in Aquarium Plants',
  publisher:'AquaLabs',url},
 claim:quote,evidenceText:quote,queryRelevance:'direct' as const,
 claimSupport:'supports' as const,
};
const realRuntime=await import('../src/modules/knowledge/retrieval/external-evidence.runtime');
const runtimeRunner=async(q:string)=>{
 const runtime=await realRuntime.runAquariumExternalEvidenceRuntime(q,async()=>[injectedSource]);
 return{runtime,providerDiagnostics:{status:'completed' as const,
  requiredTier:'trusted' as const,searchModel:'verified-plant-yellow-holes-original-navigation',
  extractionModel:'mock',discoveredCount:1,trustedCandidateCount:1,
  fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null}};
};
const badDraft=await answerAquariumQuestion({question},{
 runtimeRunner,generator:async()=>({
 conclusion:'已经确定是缺钾引起黄叶破洞。',
 reasons:['叶片有洞就证明缺钾。'],
 nextSteps:['马上补钾','直接加钾肥，每天增加剂量。','剪掉全部受损叶片。'],
 followUp:'需要我帮你列补钾清单吗？',
 }),knowledgeGapRecorder:async()=>undefined,
});
assert.equal(badDraft.answerMode,'evidence_answer');
assert.ok(badDraft.sources.some(s=>s.url===url));
assert.match(badDraft.answer,/不能直接确定缺钾/u);
assert.match(badDraft.answer,/老叶|新叶/u);
assert.doesNotMatch(badDraft.answer,/马上补钾|直接加钾肥|已经确定是缺钾|需要我帮你列/u);
const goodDraft=await answerAquariumQuestion({question},{
 runtimeRunner,generator:async()=>({
 conclusion:'老叶发黄且有针孔可能涉及养分，但还不能判断具体原因。',
 reasons:['已核验资料提示老叶针孔可能与养分问题有关，不等于当前缸确诊。'],
 nextSteps:['先区分老叶和新叶的孔洞形状，观察叶缘是否被啃咬。'],
 followUp:'破洞主要位于老叶中央还是叶缘？',
 }),knowledgeGapRecorder:async()=>undefined,
});
assert.equal(goodDraft.answerMode,'evidence_answer');
assert.match(goodDraft.answer,/老叶发黄且有针孔可能涉及养分/u);
assert.doesNotMatch(goodDraft.answer,/马上补钾|确定缺钾/u);
// Exact wording observed in the FIRST real 2026-11-01 live-provider
// success: a current, verbatim source was incorrectly promoted from a
// general correlation to an individual K deficiency and fertilizer step.
// This regression is not a fabricated "bad" prompt; it is the live output.
const liveBadDraft=await answerAquariumQuestion({question},{
 runtimeRunner,generator:async()=>({
 conclusion:'叶片发黄并出现破洞，最可能的原因是钾缺乏；证据显示，这是水草缸中最常见的缺乏症，也是大多数叶片破洞报告的原因。',
 reasons:['证据描述：破洞通常先表现为浅色斑点，随后变深、坏死并穿孔，散布在叶片上，而不是集中在叶缘；同时伴有黄色晕圈和叶缘变褐，常见于老叶。'],
 nextSteps:[
  '先检查破洞的分布：如果破洞是散布的浅斑穿孔，并伴有黄色晕圈，就按钾缺乏处理，补充含钾的液肥或根肥，并按照产品说明的剂量使用。',
  '同时检查新叶与老叶：如果症状主要出现在老叶，就符合上述缺乏表现；如果新叶也普遍发黄，或破洞集中在叶缘，就先不要加大施肥量，改为记录症状变化，并核对所用肥料成分。',
 ],
 followUp:'破洞是散布在叶面上，还是集中在叶缘？',
 }),knowledgeGapRecorder:async()=>undefined,
});
assert.equal(liveBadDraft.answerMode,'evidence_answer');
assert.equal(liveBadDraft.sources.length,1,'keep real source citation');
assert.match(liveBadDraft.answer,/不能直接确定缺钾/);
assert.match(liveBadDraft.answer,/带黄色晕圈/);
assert.match(liveBadDraft.answer,/老叶和新叶/);
assert.doesNotMatch(liveBadDraft.answer,/最可能的原因是钾缺乏|就按钾缺乏处理|补充含钾的液肥|马上补钾/);
console.log('PLANT_YELLOW_HOLES_EXACT_SOURCE_GATE=PASS exact trusted page only, no discovery, one verified quotation, spoof rejected, 7 exclusions; network failure and no-flow first action preserved');
