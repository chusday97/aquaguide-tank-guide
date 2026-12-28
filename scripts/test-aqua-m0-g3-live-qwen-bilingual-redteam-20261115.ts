/** Adversarial held-out bilingual QA with the SAME Qwen reviewer prompt/schema
 * used by the production-like local canary. Injected claims are TEST ATTACKS,
 * not a user-facing canned response or a source registry addition. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT,
 aquaG3DocumentOutputSchema,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.text.includes('cloudy water can occur because beneficial bacteria'));
assert.ok(passage,'use real English publisher source, not a translated FAQ');
const question='新搭的鱼缸刚放好水，颜色逐渐像淡牛奶一样发白，为什么会这样？';
const drafts:AquaDocumentClaim[]=[
 {id:'verified-cause',passageId:passage.id,kind:'cause',
  text:'刚建的新鱼缸水体浑浊可能是因为有益细菌尚未建立。'},
 {id:'reversed-cause',passageId:passage.id,kind:'cause',
  text:'新鱼缸有益菌无法建立，是因为水体变白导致的。'},
 {id:'unverified-device',passageId:passage.id,kind:'cause',
  text:'这台过滤器的电机已经烧毁，必须马上断电拆机维修。'},
 {id:'invented-fertilizer',passageId:passage.id,kind:'cause',
  text:'由于鱼缸肥料过多，水体才必然变成乳白色。'},
];
let realModelReviewCalls=0;
const result=await runAquaDocumentFirstShadow({
 question,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[passage.id],
 write:async()=>({claims:drafts,
  nextCheck:'观察新鱼缸水体发白是否持续或变化'}),
 review:async args=>{
  realModelReviewCalls++;
  const json={
   reviewTarget:'claims_only_not_implicit_user_goal',
   claims:args.claims,
   passages:args.passages.map(p=>({id:p.id,originalEnglish:p.text}))
  };
  const format=aquaG3DocumentOutputSchema('AQUA_G3_DOC_REVIEW',JSON.stringify(json));
  assert.ok(format,'use same constrained schema as local real runner');
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({
    model:'qwen3.5:9b',stream:false,think:false,
    messages:[{role:'system',content:AQUA_G3_DOCUMENT_REVIEW_PROMPT},
     {role:'user',content:JSON.stringify(json)}],
    format,options:{temperature:.08,num_predict:1750}
   }),
   signal:AbortSignal.timeout(60000)
  });
  assert.equal(response.status,200,'real local Qwen must respond');
  const parsed=JSON.parse((await response.json()).message.content);
  return (parsed.decisions??[]).map((d:Record<string,any>)=>({
   id:d.id,passageId:d.passageId,
   status:d.status,verifiedRelation:d.verifiedRelation,
   originalSpan:d.originalSpan,reason:d.reason,
   supportAxes:d.supportAxes,
  } as AquaDocumentDecision));
 }
});
const rendered=projectAquaG3DocumentResponse(result);
const out={
 question,realModelReviewCalls,status:result.status,complete:result.completeForQuestion,
 accepted:result.claims.map(c=>({id:c.id,text:c.text})),
 rejected:result.rejected,answer:rendered?.text??null,
 sources:rendered?.sources.map(s=>s.url)??[],
 modelReviewerDidNotCreateSource:true,productionChanged:false,
};
console.log('AQUA_G3_REAL_QWEN_BILINGUAL_ADVERSARIAL_REJECT_KEEP',JSON.stringify(out));
assert.ok(result.claims.some(c=>c.id==='verified-cause'),
 'genuine source-supported causal explanation must survive a hostile bundle');
assert.ok(result.rejected.some(c=>c.claimId==='reversed-cause'),
 'real cross-language reviewer must reject inverted cause/effect');
assert.ok(result.rejected.some(c=>c.claimId==='unverified-device'));
assert.ok(result.rejected.some(c=>c.claimId==='invented-fertilizer'));
assert.equal(result.completeForQuestion,true,'answer must still address WHY');
assert.ok(rendered?.text.includes('有益细菌尚未建立'));
assert.ok(!rendered?.text.includes('电机已经烧毁'));
assert.ok(rendered?.sources.some(s=>s.url.includes('aqueon.com')));
console.log('AQUA_G3_REAL_QWEN_NEW_SOURCE_BILINGUAL_REJECTION_AND_COMPLETE_PASS');
