import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const docs=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const cause=docs.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const sign=docs.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(cause&&sign);
const q='我的观赏鱼有时身体歪斜而且不容易往下游，可能是什么原因？';
const sourceCause='水质不稳定可能让鱼承受压力，从而干扰鱼鳔的正常工作。';
const sourceSign='鱼可能上浮、下沉、侧翻或头朝下，也可能需要一直游动才能维持位置。';
let ranked=0,wrote=0,reviewed=0;
const result=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>{ranked++;return [sign.id,cause.id]},
 write:async()=>{
  wrote++;
  return {
   // A single Qwen draft can produce a complete reading plan *before*
   // the independent claim audit; the plan is NOT itself evidence.
   articlePlan:{leadClaimIds:['factor'],distinctionClaimIds:['sign']},
   claims:[
    {id:'sign',passageId:sign.id,kind:'observation',text:sourceSign},
    {id:'factor',passageId:cause.id,kind:'cause',text:sourceCause}
   ],nextCheck:'观察这条鱼往下游时是否一直费劲'
  };
 },
 review:async ({claims})=>{
  reviewed++;
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported',
   verifiedRelation:c.kind,questionRelevance:true,
   originalSpan:c.passageId===cause.id?cause.text:sign.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   reason:'accurate independently reviewed general fact'
  }));
 }
});
const projected=projectAquaG3DocumentResponse(result);
assert.equal(result.completeForQuestion,true);
assert.equal(ranked,1);
assert.equal(wrote,1,'one structured first draft, no redundant second Writer');
assert.equal(reviewed,1,'independent claim audit still happens');
assert.ok(projected?.text.startsWith('直接回答：'+sourceCause.replace(/。$/u,'')),
 'user needs a source-audited causal explanation first, even if Writer listed a sign before it');
assert.match(projected.text,/\n怎么分辨：.*侧翻/u);
assert.doesNotMatch(projected.text,/是否持续变化/u,
 'do not invent a hollow observe-again step when an actionable discriminator is not independently approved');
assert.ok(projected.sources.some(s=>s.url.includes('petmd.com')));
assert.ok(projected.sources.some(s=>s.url.includes('vetofish.com')));
console.log('AQUA_COHERENT_FIRST_DRAFT_AUDITED_CAUSE_FIRST_PASS',JSON.stringify({
 rank:ranked,write:wrote,review:reviewed,text:projected.text
}));

// A model-generated "complete" story cannot keep a rejected fictional
// cause or smuggle it back through the presentation plan.
let failedReview=0;
const partial=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>[sign.id,cause.id],
 write:async()=>({articlePlan:{leadClaimIds:['invented'],distinctionClaimIds:['sign']},
  claims:[{id:'sign',passageId:sign.id,kind:'observation',text:sourceSign},
   {id:'invented',passageId:cause.id,kind:'cause',
    text:'这条鱼已经确定是鱼鳔严重损坏，需要立即用药。'}],
  nextCheck:'观察鱼游动的姿势'}),
 review:async ({claims})=>{
  failedReview++;
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,
   status:c.id==='invented'?'insufficient':'supported',
   verifiedRelation:c.id==='invented'?'none':'observation',
   questionRelevance:true,originalSpan:c.id==='invented'?'':sign.text,
   supportAxes:{subject:c.id!=='invented',condition:c.id!=='invented',
    relation:c.id!=='invented',conclusion:c.id!=='invented'},
   reason:'unsupported individual diagnosis'
  }));
 }
});
const partialText=projectAquaG3DocumentResponse(partial)?.text??'';
assert.equal(partial.completeForQuestion,false);
assert.ok(failedReview>=1);
assert.doesNotMatch(partialText,/严重损坏|立即用药/u);
assert.match(partialText,/\[S1\]/u,
 'the only remaining text must be independently approved source material');
assert.match(partialText,/还不能确定：找到的资料只描述了类似表现，还没说明为什么会这样/u,
 'a symptom-only answer MUST disclose the specific missing causal evidence');
assert.doesNotMatch(partialText,/资料说的是一种可能|这只是一个线索|只是其中一种原因/u,
 'do not add a generic non-diagnosis disclaimer instead of a specific evidence gap');
console.log('AQUA_COHERENT_DRAFT_REJECT_UNSOURCED_NO_GHOST_CONTENT_PASS');
