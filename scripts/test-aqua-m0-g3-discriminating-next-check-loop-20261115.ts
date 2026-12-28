import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const cause=originals.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const sign=originals.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
const filter=originals.find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(cause&&sign&&filter);

const fishQ='这条鱼有时身体歪斜，过一会儿又能游正，可能什么原因？';
let rounds=0;
const fish=await runAquaDocumentFirstShadow({
 question:fishQ,historyUser:[],
 documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireCausalDifferentiation:true,
 requireDiscriminatingNextCheck:true,
 rank:async()=>[cause.id,sign.id],
 write:async()=>{rounds++;return {
  claims:[{id:'c',passageId:cause.id,kind:'cause',text:'水质不稳定时，鱼可能受到压力而干扰鱼鳔正常功能。'},
   {id:'o',passageId:sign.id,kind:'observation',text:'鱼可能需要持续游动才能维持位置，也可能出现头朝下的姿态。'}],
  articlePlan:{leadClaimIds:['c'],distinctionClaimIds:['o']},
  nextCheck:'观察这条鱼身体歪斜是否继续出现',
  nextCheckChoices:['观察这条鱼是否需要持续游动才能维持位置','关闭过滤器再看看鱼会不会游正']
 }},
 review:async({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported' as const,
  verifiedRelation:c.kind,questionRelevance:true,
  originalSpan:c.passageId===cause.id?cause.text:sign.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'independently approved publisher cause and visible sign'
 }))
});
assert.equal(rounds,1,'alternatives in a single initial draft avoid an unnecessary second Qwen call');
assert.equal(fish.readOnlyCheck,'观察这条鱼是否需要持续游动才能维持位置');
assert.equal(fish.completeForQuestion,true);

const q='过滤器积累了杂质，过滤效率明显下降，可能什么原因？';
const run=async(nextCheck:string,nextCheckChoices:string[])=>{
 let writes=0;
 const result=await runAquaDocumentFirstShadow({
  question:q,historyUser:[],
  documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireCausalDifferentiation:true,
  requireTaskEffectProof:true,requireDiscriminatingNextCheck:true,
  rank:async()=>[filter.id],
  write:async()=>{writes++;return{
   claims:[{id:'cause'+writes,passageId:filter.id,kind:'cause',
    text:'如果过滤器内的杂质持续积累，过滤效率就可能下降。'}],
   articlePlan:{leadClaimIds:['cause'+writes],distinctionClaimIds:[]},
   nextCheck,nextCheckChoices
  }},
  review:async({claims})=>claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:'cause' as const,questionRelevance:true,originalSpan:filter.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   taskEffectProof:{relation:'direct' as const,
    questionFocusQuote:'过滤效率明显下降',
    originalEffectQuote:'no longer work as efficiently'},
   reason:'independent direct effect verified'
  }))
 });
 return{result,writes};
};
const filterOk=await run('观察过滤效率明显下降是否持续变化',[
 '对照过滤器杂质积累与过滤效率变弱的先后时间'
]);
assert.equal(filterOk.result.readOnlyCheck,
 '对照过滤器杂质积累与过滤效率变弱的先后时间');
assert.equal(filterOk.result.completeForQuestion,true);
assert.equal(filterOk.writes,1);
const bad=await run('观察过滤效率明显下降是否持续变化',[
 '拔掉电源插头再观察过滤器效率','观察这条鱼是否出现白点'
]);
assert.equal(bad.result.readOnlyCheck,null);
assert.equal(bad.result.completeForQuestion,false,
 'audited causal explanation without a genuinely informative safe next check remains PARTIAL');
assert.equal(bad.result.status,'partial');

let repairWriters=0,repairReviews=0,repairRanks=0;
const repaired=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],
 documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
 rank:async()=>{repairRanks++;return [filter.id]},
 write:async()=>{
  repairWriters++;
  return repairWriters===1?{
   claims:[{id:'initial-cause',passageId:filter.id,kind:'cause',
    text:'如果过滤器内的杂质持续积累，过滤效率就可能下降。'}],
   articlePlan:{leadClaimIds:['initial-cause'],distinctionClaimIds:[]},
   nextCheck:'观察过滤效率明显下降是否持续变化',
   nextCheckChoices:[]
  }:{
   // A second call can produce ONLY a missing observation. There are no
   // new scientific claims, so an extra independent NLI call is redundant.
   claims:[],articlePlan:{leadClaimIds:[],distinctionClaimIds:[]},
   nextCheck:'对照过滤器杂质积累与过滤效率变弱的先后时间',
   nextCheckChoices:[]
  };
 },
 review:async({claims})=>{
  assert.ok(claims.length,'no new scientific claim => no redundant NLI call');
  repairReviews++;
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:'cause' as const,questionRelevance:true,
   originalSpan:filter.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   taskEffectProof:{relation:'direct' as const,
    questionFocusQuote:'过滤效率明显下降',
    originalEffectQuote:'no longer work as efficiently'},
   reason:'same original independently reviewed once'
  }));
 }
});
assert.equal(repairRanks,1,'observation-only repair reuses original sources');
assert.equal(repairWriters,2);
assert.equal(repairReviews,1,'scientific NLI stays independent but is not repeated without any new claim');
assert.equal(repaired.completeForQuestion,true);
assert.equal(repaired.readOnlyCheck,'对照过滤器杂质积累与过滤效率变弱的先后时间');
console.log('AQUA_G3_REPAIR_SAFE_OBSERVATION_NO_REDUNDANT_SOURCE_NLI_PASS');
console.log('AQUA_G3_APPROVED_SIGN_TEMPORAL_ALTERNATIVES_AND_BAD_CHECK_PARTIAL_PASS');
