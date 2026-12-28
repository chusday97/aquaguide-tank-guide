import assert from 'node:assert/strict';
import {projectOriginalCheckedSymptomSources} from './aqua-rag-m0-symptom-online-source';
import type {AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const mock=(claim:string,patch:Record<string,unknown>={})=>({
 providerDiagnostics:{status:'completed'},
 runtime:{outcome:{status:'supported'},evidence:[{
  id:'e1',source:{id:'public:merck:symptom',title:'Veterinary Aquatic Health',
   publisher:'Merck Veterinary Manual',url:'https://www.merckvetmanual.com/aquatic-animal-health'},
  resolvedSourceType:'veterinary_reference',sourceTier:'authoritative',
  evidenceText:'Original source excerpt from a verified complete webpage paragraph.',
  claim,queryRelevance:'direct',claimSupport:'supports',sourceOrigin:'external_ephemeral',
  authorityUse:'citation_only',reviewStatus:'unknown',...patch,
 }]},
}) as unknown as AquariumQaNetworkRuntimeResult;

for(const symptom of ['鱼嘴红肿','鱼鳞异常竖起','鱼腹侧出现紫色斑块']){
 const projected=projectOriginalCheckedSymptomSources(symptom,mock('这种可见异常需要比较形态和变化，不能仅凭外观确定原因'));
 assert.ok(projected,symptom);
 assert.equal(projected!.sources.length,1);
 assert.match(projected!.answer,/独立科学复核/u); assert.match(projected!.answer,/独立科学复核/u);
}
for(const patch of [{sourceTier:'untrusted'},{queryRelevance:'none'},{claimSupport:'context_only'},{evidenceText:'not original'}]){
 assert.equal(projectOriginalCheckedSymptomSources('鱼嘴红肿',mock('鱼体外观需要核对',patch)),null);
}
assert.equal(projectOriginalCheckedSymptomSources('鱼嘴红肿',mock('建议立即隔离并加药')),null);
const renderer=createAquaM0TypedRunner({
 searchSymptomEvidence:async()=>mock('这种可见异常有不同可能，需要结合分布变化辨别'),
 generate:async()=>{throw Error('no model should be called after source match');},
});
const events=[];
for await(const e of renderer({question:'鱼嘴周围长出乳白色絮状物是什么情况？'}))events.push(e);
assert.deepEqual(events.filter(x=>x.type==='result').map(x=>x.citedSourceIds),[['S1']]);
assert.ok(events.some(x=>x.type==='stage'&&x.stage==='web_search'));
const fallback=createAquaM0TypedRunner({
 searchSymptomEvidence:async()=>({
  ...mock('原网页拒绝返回'),
  providerDiagnostics:{...mock('原网页拒绝返回').providerDiagnostics,status:'failed'},
 }),
 generate:async()=>{throw Error('injected model unavailable');},
});
const fallbackEvents=[];
for await(const e of fallback({question:'鱼嘴周围长出乳白色絮状物是什么情况？'}))fallbackEvents.push(e);
assert.deepEqual(fallbackEvents.filter(e=>e.type==='result').map(e=>e.citedSourceIds),[[]]);
assert.equal(fallbackEvents.some(e=>e.type==='result'&&e.mode==='general_unverified'),true);
console.log('SYMTOM_ONLINE_BRIDGE_MOCK_PASS 3 unseen + safety exclusions + source event');
