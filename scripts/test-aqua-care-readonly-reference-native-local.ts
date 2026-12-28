import assert from 'node:assert/strict';
import {getAquaCareReadOnlyReference,selectAquaCareReadOnlyGuide} from '../src/modules/assistant/care-readonly-reference';
import {isAquaCareReferenceApiLocal,isOrdinaryWaterChangeQuestion,answerAquariumWithCareReferenceLocal} from '../apps/api/src/routes/aquarium-qa';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareReferences} from '../src/data/careEvidence';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';

const priorEnv=process.env.NODE_ENV;
const priorFlag=process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY;
try{
 process.env.NODE_ENV='production';
 process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY='1';
 assert.equal(isAquaCareReferenceApiLocal(),false,'production must be disabled even with opt-in');
 process.env.NODE_ENV='development';
 process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY='0';
 assert.equal(isAquaCareReferenceApiLocal(),false,'development without flag must be disabled');
 process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY='1';
 assert.equal(isAquaCareReferenceApiLocal(),true,'explicit dev opt-in');

 const guides=[
  {id:'care_10',question:'孔雀鱼身上出现白点蹭缸可以用药吗？',text:'白点外观不能单独确诊',source:'uf-ifas-ich-white-spot'},
  {id:'care_13',question:'鱼鳞片外立像松果，腹部鼓胀怎么办？',text:'不能仅凭外观认定',source:'merck-fish-disorders'},
  {id:'care_21',question:'孔雀鱼日常换水比例怎么定？',text:'氯胺',source:'rspca-au-fish-water-quality'},
 ] as const;
 for(const guide of guides){
  assert.equal(selectAquaCareReadOnlyGuide(guide.question),guide.id);
  const reference=getAquaCareReadOnlyReference(guide.id);
  assert.ok(reference,guide.id+' must have version-pinned local reference');
  assert.equal(reference.sourceId,guide.source);
  assert.match(reference.sourceUrl,/^https:\/\//u);
  assert.match(reference.text,new RegExp(guide.text,'u'));
  assert.match(reference.text,/尚未逐段核验/u);
  assert.match(reference.text,/不批准加药/u);
 }
  assert.equal(getAquaCareReadOnlyReference('care_99'),null);
  const care21=careTopicsData.find(t=>t.id==='care_21');
  assert.ok(care21,'Care21 must exist in canonical Guide catalog');
  const care21Source=getCareReferences(care21).find(s=>s.id==='rspca-au-fish-water-quality');
  assert.ok(care21Source,'Care21 must now be bound to the existing exact RSPCA source');
  assert.equal(care21Source.author,'Dr Rob Jones (The Aquarium Vet)');
  assert.equal(care21Source.lastUpdated,'2024-05-01');
  assert.equal(care21Source.license,'CC BY-NC-ND 4.0');
  assert.match(care21Source.licenseUrl??'',/creativecommons\.org/u);
  assert.equal(careGuideVersionManifest.care_21.reviewStatus,'unverified');
  const actions=getCareActionEvidence(care21);
  for(const id of ['care_21:immediate:1','care_21:immediate:2','care_21:immediate:3',
   'care_21:avoid:1','care_21:avoid:2','care_21:next:1']){
   const action=actions.find(a=>a.id===id);
   assert.ok(action,id);
   assert.ok(action.citations.some(s=>s.id===care21Source.id),id+' must bind direct candidate');
   assert.notEqual(action.reviewStatus,'reviewed',id+' cannot be approved by source registration');
  }
  assert.equal(actions.find(a=>a.id==='care_21:avoid:3')?.citations.some(s=>s.id===care21Source.id),false,
   'ammonia poisoning emergency exception is NOT supported by this everyday water-change source');
 assert.equal(selectAquaCareReadOnlyGuide('鱼缸加热棒漏电了可以换水吗？'),null);
 assert.equal(isOrdinaryWaterChangeQuestion('没测氨和亚硝酸盐，也不知道缸容，平时每周必须换水1/3吗？'),true);
 for(const emergency of [
  '鱼突然浮头急促呼吸，每周的换水比例是多少？',
  '我测到氨0.5 mg/L，应该换水多少？',
  '水质恶化有鱼死亡，应该立刻换水多少？',
  '加热棒漏电，现在怎么换水？',
 ]){
  assert.equal(isOrdinaryWaterChangeQuestion(emergency),false,emergency);
 }

 const text='孔雀鱼缸还不知道缸容、氨和亚硝酸盐，每周必须换水1/3吗？';
 const received=await answerAquariumWithCareReferenceLocal({question:text,history:[]});
 assert.equal(received.qualityGate?.status,'review');
 assert.equal(received.answerMode,null);
 assert.equal(received.sources.length,0,'candidate source not promoted into approved evidence');
 assert.deepEqual(received.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 assert.match(received.answer,/RSPCA Australia/u);
  assert.match(received.answer,/已登记为 Care21/u);
  assert.match(received.answer,/CC BY-NC-ND 4\.0/u);
 assert.match(received.answer,/不批准加药/u);
 assert.deepEqual(received.suggestedActions.filter(a=>a.type==='open_care').map(a=>a.careGuideId),['care_21']);
  const measured=await answerAquariumWithCareReferenceLocal({
   question:'我已经测到氨0.5 mg/L，现在换水多少才合适？',history:[],
  });
  assert.doesNotMatch(measured.answer,/站内养护参考/u,
   'an actual elevated ammonia reading must bypass both the early and late Care21 projections');
  const electric=await answerAquariumWithCareReferenceLocal({
   question:'加热棒漏电了，能不能马上换水？',history:[],
  });
  assert.equal(electric.answerMode,'safe_guidance');
  assert.doesNotMatch(electric.answer,/站内养护参考/u);
  console.log('AQUA_T3_NATIVE_CARE_REFERENCE_BOUNDARY_PASS',JSON.stringify({guides:3,safetyNegativeCases:6,originalSourceFingerprintsBound:true,manualCandidateNotPromoted:true,productionFlagOff:true,developmentOptInRequired:true}));
}finally{
 if(priorEnv===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=priorEnv;
 if(priorFlag===undefined)delete process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY;else process.env.AQUA_CARE_READONLY_REFERENCE_API_LOCAL_CANARY=priorFlag;
}
