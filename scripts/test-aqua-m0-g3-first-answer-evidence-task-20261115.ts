/** No pre-written answer mapping: each fixture supplies independently
 * reviewed source claims to the actual document-loop implementation. The
 * classifying evidence is source identity, kind, exact English and task. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 type AquaDocumentClaim,type AquaDocumentDecision} from './aqua-rag-m0-document-first-shadow';
import {identifyAquaG3FirstAnswerIntent} from './aqua-rag-m0-first-answer-task-evidence';
import {admitAquaG3DiscriminatingCheck} from './aqua-rag-m0-discriminating-next-check';
const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const get=(documentId:string)=>{
 const original=originals.find(x=>x.documentId===documentId);
 assert.ok(original,'independent publisher excerpt must be in local audited corpus');
 return original;
};
const fish=get('original-atom:public:aqueon:fish-day-night-rest-cause');
const symptom=get('original-atom:public:aquariumcoop:new-plant-translucency');
const sign=get('original-atom:public:buceplant:newplant-translucent-melting-cause');
const filter=get('original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.equal(identifyAquaG3FirstAnswerIntent('新草叶片变透明，更可能和什么有关？'),'interpret_sign');
assert.equal(identifyAquaG3FirstAnswerIntent(
 '鱼缸气泵放在柜内，运行时晃动并撞击柜壁发出声音，有什么可能解释？'),
 'explain_why','general causal explanation questions must not be scored as unrelated OTHER');
async function exercise(test:{
 name:string;question:string;passages:typeof originals;claims:AquaDocumentClaim[];
 decisions:Array<{relation:'cause'|'observation'|'condition'|'none',status?:'supported'|'insufficient'}>;
 expected:'source_general_explanation'|'symptom_restatement'|
  'source_indicative_sign'|'source_supported_possible_cause'|'none';
 complete:boolean;canary?:boolean;
}){
 const sourceMap=new Map(test.passages.map(x=>[x.id,x]));
 let reviewCalls=0;
 const result=await runAquaDocumentFirstShadow({
  question:test.question,historyUser:[],
  documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireTaskEffectProof:false,
  requireCausalDifferentiation:false,
  requireEvidenceTaskRelation:test.canary!==false,
  rank:async()=>test.passages.map(x=>x.id),
  write:async()=>({claims:test.claims,articlePlan:{
   leadClaimIds:test.claims.filter(x=>x.kind==='cause').map(x=>x.id),
   distinctionClaimIds:test.claims.filter(x=>x.kind!=='cause').map(x=>x.id)}}),
  review:async args=>{
   reviewCalls++;
   return args.claims.map((claim)=>{
    const idx=test.claims.findIndex(c=>c.id===claim.id);
    const d=test.decisions[idx],p=sourceMap.get(claim.passageId)!;
    return{id:claim.id,passageId:claim.passageId,
     status:d?.status??'supported',verifiedRelation:d?.relation??'none',
     originalSpan:p.text,
     supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
     questionRelevance:true,reason:'independently source-checked mock scenario',
     taskEffectProof:{relation:'specific_function',questionFocusQuote:'',
      originalEffectQuote:p.text.slice(0,55)}
    } satisfies AquaDocumentDecision;
   });
  }
 });
 const relation=result.taskQuality?.roles.find(x=>x.addsExplanation)?.relation
  ??result.taskQuality?.roles[0]?.relation??'none';
 const projected=projectAquaG3DocumentResponse(result);
 console.log('AQUA_G3_FIRST_ANSWER_EVIDENCE_CASE',JSON.stringify({
  name:test.name,intent:result.taskQuality?.intent,level:result.taskQuality?.level,
  role:relation,complete:result.completeForQuestion,status:result.status,
  reviewedFacts:result.claims.length,rejected:result.rejected,
  projection:projected?.text.slice(0,270)??null,
  reviewCalls
 }));
 assert.equal(relation,test.expected,test.name+' source role');
 assert.equal(result.completeForQuestion,test.complete,test.name+' completeness');
 if(test.expected==='source_indicative_sign'){
  assert.ok(result.claims.some(c=>c.kind==='observation'
    &&c.passageId===sign.id),'sign is an observation, not a diagnosis/cause');
  assert.match(projected?.text??'',/提示性线索/u);
  assert.doesNotMatch(projected?.text??'',/已确诊|确认患病/u);
 }
 if(test.expected==='source_general_explanation'){
  assert.match(projected?.text??'',/一般规律/u);
 }
 if(test.expected==='symptom_restatement'&&test.canary!==false){
  assert.match(projected?.text??'',/尚未说明它的原因/u);
 }
 return result;
}
const fishQ='我发现鱼缸里的小鱼白天活动晚上休息，这是为什么？';
await exercise({name:'fish_general_pattern',question:fishQ,passages:[fish],
 claims:[{id:'f',passageId:fish.id,kind:'cause',
  text:'多数水族鱼是昼行性的，白天活动而夜间休息。'}],
 decisions:[{relation:'observation'}],expected:'source_general_explanation',
 complete:false});
const plantQ='刚入缸的新水草叶片逐渐发黄、变得半透明，这种变化更可能和什么有关？';
await exercise({name:'plant_symptom_echo',question:plantQ,passages:[symptom],
 claims:[{id:'echo',passageId:symptom.id,kind:'observation',
 text:'新购入的水草叶片出现发黄或半透明现象。'}],
 decisions:[{relation:'observation'}],expected:'symptom_restatement',
 complete:false});
await exercise({name:'plant_source_sign_not_cause',question:plantQ,passages:[sign,symptom],
 claims:[{id:'sign',passageId:sign.id,kind:'cause',
  text:'新水草发黄或半透明更可能是融叶（melting），而不是缺氮。'},
  {id:'echo',passageId:symptom.id,kind:'observation',
   text:'新购入的水草叶片出现发黄或半透明现象。'}],
 decisions:[{relation:'cause'},{relation:'observation'}],
 expected:'source_indicative_sign',complete:true});
await exercise({name:'filter_sourced_cause',question:
 '我的过滤器最近积了许多碎屑，过滤效率下降，是什么原因？',
 passages:[filter],claims:[{id:'c',passageId:filter.id,kind:'cause',
 text:'过滤器收集碎屑，如果不及时清理，工作效率就会下降。'}],
 decisions:[{relation:'cause'}],expected:'source_supported_possible_cause',
 complete:true});
await exercise({name:'unsupported_mechanism_rejected',question:plantQ,
 passages:[symptom],claims:[{id:'made-up',passageId:symptom.id,kind:'cause',
  text:'这说明水草受到严重真菌感染导致叶片透明。'}],
 decisions:[{relation:'none',status:'insufficient'}],
 expected:'none',complete:false});
// A read-only check cannot turn a new visual observation into a diagnosis:
 // source sign-of does not authorize "seeing X proves it is Y".
assert.equal(admitAquaG3DiscriminatingCheck(
 '观察叶片边缘是否变薄，如果出现就证实是融叶',
 plantQ,[{kind:'observation',text:'新水草叶片发黄可能提示融叶迹象',
  passageId:sign.id}]),null);

// A verified source about a GENERAL pattern may be a useful bounded answer,
// but chasing an unrelated "cause" on another retrieval cannot improve it.
// Keep source NLI and task-status partial; do not turn the generality into a diagnosis.
let generalRanks=0,generalWrites=0,generalReviews=0;
const general=await runAquaDocumentFirstShadow({
 question:fishQ,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
 requireEvidenceTaskRelation:true,
 rank:async()=>{generalRanks++;return [fish.id];},
 write:async()=>{generalWrites++;return{
  claims:[{id:'general-'+generalWrites,passageId:fish.id,
   kind:'observation' as const,
   text:'多数水族鱼为昼行性，白天活动而在夜间休息。'}],
  nextCheck:'观察鱼白天活动晚上休息的情况是否持续变化',
  nextCheckChoices:[],articlePlan:{leadClaimIds:[],distinctionClaimIds:[]}
 };},
 review:async({claims})=>{
  generalReviews++;
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:'observation' as const,originalSpan:fish.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   questionRelevance:true,reason:'audited general source statement'
  }));
 }
});
assert.equal(generalRanks,1,'no second irrelevant retrieval after source-reviewed general rule');
assert.equal(generalWrites,1,'no second expensive writer for incomplete but bounded general rule');
assert.equal(generalReviews,1,'first independent source review remains mandatory');
assert.equal(general.status,'partial');
assert.equal(general.taskQuality?.level,'bounded_explanation');
assert.equal(general.readOnlyCheck,null,'no unsupported discriminator injected to make task appear complete');
console.log('AQUA_G3_FIRST_ANSWER_SOURCE_TASK_RELATION_LOCAL_PASS');
