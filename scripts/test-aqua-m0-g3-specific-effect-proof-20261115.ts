import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 verifyAquaSpecificEffectProof,type AquaOriginalPassage}
 from './aqua-rag-m0-document-first-shadow';const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const broad=passages.find(x=>x.documentId==='publisher-capture:merck-water-quality-essential');
const specific=passages.find(x=>x.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const sign=passages.find(x=>x.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(broad&&specific&&sign);
const q='我的观赏鱼有时身体倾斜，往下游有点费劲，为什么会出现这种情况？';
const run=async(cause:AquaOriginalPassage,
 relation:'direct'|'specific_function'|'generic_background',
 effectQuote:string)=>{
 const output=await runAquaDocumentFirstShadow({
  question:q,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
  requireCausalDifferentiation:true,requireTaskEffectProof:true,
  rank:async()=>[cause.id,sign.id],
  write:async()=>({claims:[
   {id:'cause',passageId:cause.id,kind:'cause',
    text:cause.documentId===broad.id.split('#')[0]
     ?'水质差会导致环境性疾病。'
     :'水质不稳定可能使鱼受到应激，并干扰鱼鳔的正常功能。'},
   {id:'sign',passageId:sign.id,kind:'observation',
    text:'鱼可能出现侧翻、下沉、头朝下等不同浮力姿态。'}
  ],nextCheck:'观察这条鱼下潜是否费劲',
   articlePlan:{leadClaimIds:['cause'],distinctionClaimIds:['sign']}}),
  review:async ({claims})=>claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:c.kind,questionRelevance:true,
   originalSpan:c.passageId===cause.id?cause.text:sign.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   taskEffectProof:c.kind==='cause'
    ?{relation,questionFocusQuote:'身体倾斜',originalEffectQuote:effectQuote}:undefined,
   reason:'Authentic publisher claim but source cause may address only a different effect'
  }))
 } as Parameters<typeof runAquaDocumentFirstShadow>[0]&{requireTaskEffectProof:true});
 return output;
};
const broadOnly=await run(broad,'generic_background','environmentally induced diseases');
assert.equal(broadOnly.claims.some(c=>c.kind==='cause'),true,
 'source-supported background remains valid science; do not falsify the NLI');
assert.equal(broadOnly.completeForQuestion,false,
 'water quality causing GENERIC disease is not a demonstrated cause of tilting or weak downward swimming');
assert.doesNotMatch(projectAquaG3DocumentResponse(broadOnly)?.text??'',
 /水质差会导致环境性疾病/u,
 'valid but unfocused background fact cannot masquerade as direct causal answer');
console.log('AQUA_G3_MERCK_GENERIC_CAUSE_NOT_COMPLETE_USER_TARGET_PASS');

const spoofed=await run(broad,'specific_function','swim bladder functions');
assert.equal(spoofed.completeForQuestion,false,
 'even a positive model self-label is insufficient if original effect quote is absent from exact signed source');
console.log('AQUA_G3_FAKE_ORIGINAL_EFFECT_QUOTE_CANNOT_GRANT_CAUSE_PASS');

const direct=await run(specific,'specific_function','swim bladder');
assert.equal(direct.completeForQuestion,true,
 'when independently approved publisher explains observed functional subsystem, causal answer remains available');
assert.ok(projectAquaG3DocumentResponse(direct)?.text.includes('鱼鳔'));
assert.ok(projectAquaG3DocumentResponse(direct)?.text.includes('怎么分辨'));
console.log('AQUA_G3_PETMD_SPECIFIC_FUNCTION_CAUSE_PRESERVED_PASS');
const filter=passages.find(x=>
 x.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(filter);
const userFilterQuestion='过滤器里积攒了杂质，过滤效率下降是什么原因？';
const decision={
 id:'filter-consequence',passageId:filter.id,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:filter.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'independent task effect and direct causal quote',
 taskEffectProof:{relation:'direct' as const,questionFocusQuote:'过滤效率下降',
  originalEffectQuote:'collect debris much like a vacuum... they no longer work as efficiently'}
};
assert.equal(verifyAquaSpecificEffectProof(decision,filter,userFilterQuestion,[]),false,
 'ellipses are not original contiguous quotes: cannot accept a stitched fragment');
assert.equal(verifyAquaSpecificEffectProof({
 ...decision,taskEffectProof:{...decision.taskEffectProof,
  originalEffectQuote:'no longer work as efficiently'}
},filter,userFilterQuestion,[],'过滤器里积攒杂质时，过滤效率可能下降'),true,
 'exact original consequence short span supports a specific task-effect candidate');
assert.equal(verifyAquaSpecificEffectProof({
 ...decision,taskEffectProof:{...decision.taskEffectProof,
  relation:'generic_background',originalEffectQuote:'no longer work as efficiently'}
},filter,userFilterQuestion,[]),false,
 'general science must not borrow the valid effect-quote proof');
console.log('AQUA_G3_FILTER_EFFECT_QUOTE_MUST_BE_CONTIGUOUS_PASS');

const cabinet=passages.find(p=>
 p.documentId==='original-atom:public:jbl:airpump-external-vibration-cause');
assert.ok(cabinet,'independently recorded JBL original required');
const cabinetUser='鱼缸气泵放在柜内时会轻微晃动，偶尔碰到柜壁发出敲击声';
const cabinetQ=cabinetUser+'，有什么可能解释？';
const cabinetReview={
 id:'cabinet',passageId:cabinet.id,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:cabinet.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'independently validated literal publisher cause and direct user effect',
 taskEffectProof:{relation:'direct' as const,
  questionFocusQuote:cabinetUser,
  originalEffectQuote:'bang against the cabinet or other objects'}
};
assert.equal(verifyAquaSpecificEffectProof(cabinetReview,cabinet,cabinetQ,[],
 '气泵产生的振动可能导致其移动并撞击柜壁或其他物体。'),true,
 'independent JBL effect/condition proof must survive 碰到 vs 撞击 without special synonyms');
assert.equal(verifyAquaSpecificEffectProof(cabinetReview,cabinet,cabinetQ,[],
 '气泵可能引起其他问题。'),false,
 'a mere one-object match without the effect cannot claim direct causation');
console.log('AQUA_G3_JBL_PUBLISHER_CONDITION_EFFECT_GENERIC_ANCHOR_PROOF_PASS');


