import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const docs=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const general=docs.find(p=>p.documentId==='publisher-capture:merck-water-quality-essential');
const signs=docs.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
const mechanism=docs.find(p=>p.documentId==='publisher-capture:merck-swim-buoyancy');
const specific=docs.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
assert.ok(general&&signs&&mechanism&&specific);
const q='我鱼缸里有条鱼偶尔歪着游，过会能游正，这是怎么回事？';
let ranked=0,written=0,reviewed=0;
const output=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
  rank:async args=>{
   ranked++;
   if(ranked===1)return [general.id,signs.id,mechanism.id];
   assert.ok(args.candidates.some(p=>p.id===specific.id),
    'second retrieval must be able to select more directly relevant publisher source');
   const grounded=(args as typeof args&{
    gapContext?:{missing:string;acceptedFacts:readonly {kind:string;text:string}[];
     rejectedReasons:readonly string[]}
   }).gapContext;
   assert.equal(grounded?.missing,'cause',
    'ranker needs to know WHICH missing fact to search for, not blindly repeat user keywords');
   assert.ok(grounded?.acceptedFacts.some(c=>c.kind==='observation'
    &&c.text.includes('浮力异常')),
    'ranker must bridge the verified symptom concept and missing causal source');
   assert.ok(grounded?.rejectedReasons.length,
    'ranker must be told why the broad environmental-disease claim was rejected');
   return [specific.id];
  },
 write:async args=>{
  written++;
  if(written===1) return {
   claims:[
    {id:'sign',kind:'observation',passageId:signs.id,
     text:'鱼可能出现侧翻、头朝下或异常上浮等浮力异常表现。'},
    {id:'broad-cause',kind:'cause',passageId:general.id,
     text:'较差水质可能导致环境诱发疾病。'}
   ],
   articlePlan:{leadClaimIds:['broad-cause'],distinctionClaimIds:['sign']},
   nextCheck:'观察这条鱼偶尔歪着游的频率'
  };
  assert.ok(args.passages.some(p=>p.id===specific.id),
   'second writer must use the newly retrieved verified original');
  assert.ok(args.previouslyApproved.some(c=>c.id==='sign'),
   'supported visual explanation must survive a rejected cause');
  return{claims:[{
    id:'bounded-cause',kind:'cause',passageId:specific.id,
    text:'水质不稳定时，鱼可能受到压力，并干扰鱼鳔正常工作。'
   }],articlePlan:{leadClaimIds:['bounded-cause'],distinctionClaimIds:[]},
   nextCheck:'观察这条鱼侧着游是否反复出现'};
 },
 review:async ({claims})=>{
  reviewed++;
  return claims.map(c=>{
   const broad=c.id==='broad-cause';
   return{id:c.id,passageId:c.passageId,
    status:broad?'insufficient' as const:'supported' as const,
    verifiedRelation:broad?'none' as const:c.kind,
    questionRelevance:!broad,
    originalSpan:broad?general.text:c.passageId===signs.id?signs.text:specific.text,
    supportAxes:{subject:!broad,condition:!broad,relation:!broad,conclusion:!broad},
    reason:broad?'Generic environmental disease does not address specific fish buoyancy':
     'Independently reviewed original evidence'};
  });
 }
});
const final=projectAquaG3DocumentResponse(output);
assert.equal(ranked,2,
 'a rejected general cause cannot be classified as an unclaimed usable passage');
assert.equal(written,2);
assert.equal(reviewed,2);
assert.equal(output.completeForQuestion,true);
assert.ok(final?.text.startsWith('直接回答：水质不稳定'));
assert.ok(final?.text.includes('怎么分辨：'));
assert.ok(final?.text.includes('异常上浮'));
assert.ok(final?.sources.some(s=>s.url.includes('petmd.com')));
assert.ok(final?.sources.some(s=>s.url.includes('vetofish.com')));
assert.doesNotMatch(final?.text??'',/较差水质可能导致环境诱发疾病/u,
 'independently rejected general claim must never re-enter the answer');
console.log('AQUA_G3_REJECTED_SOURCE_NOT_RETRIED_AND_RELEVANT_CAUSE_FOUND_PASS',
 JSON.stringify({ranked,written,reviewed,status:output.status,text:final?.text}));
