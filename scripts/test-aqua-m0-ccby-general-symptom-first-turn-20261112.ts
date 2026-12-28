import assert from 'node:assert/strict';
import {retrievePublicClinicalSymptomPassages,renderPublicClinicalSymptomResult} from './aqua-rag-m0-public-clinical-symptom-retrieval';
import {selectAquaSymptomResearch} from './aqua-rag-m0-symptom-research-selection';
import {discoverAquariumQaExternalUrls} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const cases=['鱼嘴红肿是什么情况？','鱼鳞一片片翘起来是什么情况','鱼腹侧有紫色斑块需要考虑哪些方向'];
for(const q of cases){
 const facts=retrievePublicClinicalSymptomPassages(q);
 assert.ok(facts.some(f=>f.id==='clinical:oa:fish-surface-stress'),q+' must have general CC BY evidence instead of waiting for another user turn');
 assert.ok(facts.every(f=>!f.actionPermission&&!f.expertSigned));
 const answer=renderPublicClinicalSymptomResult(q,facts);
 assert.ok(answer?.answer.includes('物理、化学或生物性压力'),q+' should explain bounded sourced possibilities');
 assert.match(answer!.answer,/\[S1\]/u);
 assert.match(answer!.answer,/下一步：/u);
 assert.doesNotMatch(answer!.answer,/已经患|确诊为|立即用药|下药|停泵|盐浴/u); assert.ok(answer!.sources.every(s=>s.url.startsWith('https://pmc.ncbi.nlm.nih.gov/articles/')));
}
const selected=selectAquaSymptomResearch({AQUA_M0_SYMPTOM_LOCAL_FREE_PILOT:'1'});
assert.ok(selected);
const urls=await discoverAquariumQaExternalUrls({
 query:'鱼嘴红肿是什么情况？',risk:'low',requiredTier:'trusted',maxResults:2,
},selected!.config,async()=>{throw Error('No direct network in candidate discovery')});
assert.ok(urls.candidates.length>=2);
assert.ok(urls.candidates.every(c=>!c.url.includes('merckvetmanual.com')&&!c.url.includes('PMC7110871')),
 'copyrighted source must not be included in automated commercial index');
assert.ok(urls.candidates.some(c=>c.url.includes('PMC9656208')));
assert.ok(urls.candidates.some(c=>c.url.includes('PMC12029747')));
for(const q of ['我家猫嘴红肿','游戏里的鱼鳞发紫','鱼缸水面冒气泡']){
 assert.equal(retrievePublicClinicalSymptomPassages(q).length,0,'source scope must remain fish-body symptoms');
}
console.log('AQUA_CC_BY_BODY_SYMPTOM_FIRST_TURN_PASS');
