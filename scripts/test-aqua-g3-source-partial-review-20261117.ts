/** Local regression: a four-axis-approved, topically relevant GENERAL
 * publisher fact is eligible for an honest PARTIAL; it is not evidence that
 * the user's specific outcome follows from the fact. No preset answer. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(original,'exact original SHA-verified publisher excerpt required');
const question='我鱼缸水看起来浑浊，过滤器是不是原因？';
const reviewed=async(relevant:boolean)=>{
 let calls=0;
 const result=await runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireTaskEffectProof:true,
  requireEvidenceTaskRelation:true,requireDiscriminatingNextCheck:true,
  rank:async()=>[original.id],
  write:async()=>({claims:[{id:'c1',passageId:original.id,kind:'cause' as const,
   text:'如果过滤器积累碎屑又未清空，过滤效率可能下降。'}],nextCheck:''}),
  review:async({claims})=>{
   calls++;
   return claims.map(c=>({
    id:c.id,passageId:c.passageId,status:'supported' as const,
    verifiedRelation:'cause' as const,originalSpan:original.text,
    supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
    questionRelevance:relevant,
    taskEffectProof:{relation:'generic_background' as const,
     questionFocusQuote:question,originalEffectQuote:''},
    reason:relevant?'source fact relevant, user turbidity outcome unproven':'unrelated question'
   }));
  }
 });
 assert.ok(calls>=1 && calls<=2);
 return{result,projected:projectAquaG3DocumentResponse(result)};
};
const good=await reviewed(true);
assert.equal(good.result.status,'partial');
assert.equal(good.result.completeForQuestion,false);
assert.ok(good.result.claims.length>0);
assert.ok(good.projected,'approved general source should not become an empty answer');
assert.match(good.projected.text,/PARTIAL|部分回答/u);
assert.match(good.projected.text,/过滤效率可能下降/u);
assert.match(good.projected.text,/还差哪条依据|还不能确定/u);
assert.match(good.projected.text,/浑浊/u,'missing USER-specific relation must be legible');
assert.doesNotMatch(good.projected.text,/导致水变浑浊|必然|直接回答：|继续观察/u);
assert.equal(good.projected.sources.length,1);
// Actual blind user wording: never quote the question instruction
// ("怎样区分") as if it were a reported physical effect.
const liveQuestion='最近我发现鱼缸过滤器里面堆着不少污物，过滤后的水看起来没有以前清澈，但出水口水流仍然挺强。有哪些有依据的可能解释，怎样区分？';
const lived=projectAquaG3DocumentResponse({...good.result,userQuestion:liveQuestion});
assert.ok(lived);
assert.match(lived.text,/PARTIAL · 部分回答/u);
assert.match(lived.text,/还没有证据证明它就是「过滤后的水看起来没有以前清澈」的原因/u);
assert.doesNotMatch(lived.text,/「怎样区分」|「但出水口水流仍然挺强」/u);
// Real user refused an unsafe device action; that preference is NOT a
// reported physical effect. The unresolved link is outlet-flow change.
const deviceQuestion='鱼缸过滤器的出水口比之前明显变弱，电机还在运行，滤盒里看到很多碎屑。我暂时不拆设备。这些现象分别支持哪些可能原因，能安全区分吗？';
const device=projectAquaG3DocumentResponse({...good.result,userQuestion:deviceQuestion});
assert.ok(device);
assert.match(device.text,/「鱼缸过滤器的出水口比之前明显变弱」/u,
 'PARTIAL must name the USER actually reported measured outcome');
assert.doesNotMatch(device.text,/「我暂时不拆设备」/u,
 'refusal of equipment intervention is not a measured failure symptom');
const irrelevant=await reviewed(false);
assert.equal(irrelevant.projected,null,'independently unrelated source must not become a cited PARTIAL');
console.log('AQUA_G3_SOURCE_PARTIAL_CITE_AND_USER_EFFECT_LIMIT_PASS');
