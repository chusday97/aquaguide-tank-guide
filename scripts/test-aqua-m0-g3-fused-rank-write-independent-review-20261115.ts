/** Local fused rank+Writer pilot: one draft request plus a DIFFERENT
 * independent source entailment request. Test fixtures ONLY; no canned
 * answers are shipped to production or included in runtime.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,aquaG3DocumentOutputSchema,
 runAquaG3DocumentFirst,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const previous=process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY;
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
const corpus=buildAquaG3DocumentCorpus();
const all=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const cause=all.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const sign=all.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(cause&&sign);
const question='我缸里有条鱼间歇歪着游，后来又能保持平衡，可能是什么原因？';
const causeClaim={id:'a',kind:'cause' as const,passageId:cause.id,
 text:'水质不稳定时，鱼可能承受压力并干扰鱼鳔正常工作。'};
const signClaim={id:'b',kind:'observation' as const,passageId:sign.id,
 text:'鱼可能出现上浮、下沉、侧翻或头朝下等浮力异常表现。'};
try{
 let calls=0,reviewCalls=0;
 const run=async(rejectCause=false)=>{
  calls=0;reviewCalls=0;
  const result=await runAquaG3DocumentFirst({
   question,historyUser:[],corpus,generate:async messages=>{
    calls++;
    const stage=messages[0]?.content??'';
    const payload=JSON.parse(messages[1]?.content??'{}');
    if(stage.includes('AQUA_G3_DOC_FUSED')){
     const causeAlias=payload.candidates.find((p:{id:string;originalEnglish:string})=>
      p.originalEnglish===cause.text)?.id;
     const signAlias=payload.candidates.find((p:{id:string;originalEnglish:string})=>
      p.originalEnglish===sign.text)?.id;
     if(!causeAlias){
      // After independent rejection, the same source cannot masquerade
      // as a newly fetched trusted fact. Returning no new ids stays partial.
      assert.equal(rejectCause,true);
      return JSON.stringify({ids:[],claims:[],
       articlePlan:{leadClaimIds:[],distinctionClaimIds:[]},nextCheck:''});
     }
     assert.ok(signAlias,'review must use a publisher passage alias');
     const schema=aquaG3DocumentOutputSchema(stage,messages[1]?.content??'');
     assert.ok(schema&&JSON.stringify(schema).includes('articlePlan'));
     return JSON.stringify({ids:[causeAlias,signAlias],
      claims:[{...signClaim,passageId:signAlias},rejectCause?{...causeClaim,
       passageId:causeAlias,text:'这条鱼确定是鱼鳔坏了，马上要给药。'}
       :{...causeClaim,passageId:causeAlias}],
      articlePlan:{leadClaimIds:['a'],distinctionClaimIds:['b']},
      nextCheck:'观察鱼歪着游是否反复出现'});
    }
    assert.ok(stage.includes('AQUA_G3_DOC_REVIEW'),
     'first success may only call the separate independent auditor, not a rank or second Writer');
    reviewCalls++;
    return JSON.stringify({decisions:payload.claims.map((c:typeof causeClaim)=>({
     id:c.id,passageId:c.passageId,
     status:c.id==='a'&&rejectCause?'insufficient':'supported',
     verifiedRelation:c.id==='a'?'cause':'observation',
     originalSpan:c.passageId===cause.id?cause.text:sign.text,
     supportAxes:{subject:!(c.id==='a'&&rejectCause),
      condition:!(c.id==='a'&&rejectCause),
      relation:!(c.id==='a'&&rejectCause),
      conclusion:!(c.id==='a'&&rejectCause)},
     questionRelevance:true,reason:'Independent original quote review'}
    ))});
   }});
  return{result,projected:projectAquaG3DocumentResponse(result)};
 };
 const good=await run();
 assert.equal(calls,2,'fused local path uses one selection+writing model call and one reviewer');
 assert.equal(reviewCalls,1,'reviewer is NEVER eliminated by optimization');
 assert.equal(good.result.status,'complete');
 assert.ok(good.projected?.text.startsWith('直接回答：水质不稳定'));
 assert.ok(good.projected?.text.includes('怎么分辨：'));
 assert.ok(good.projected?.sources.some(s=>s.url.includes('petmd.com')));
 assert.ok(good.projected?.sources.some(s=>s.url.includes('vetofish.com')));
 console.log('AQUA_G3_FUSED_FIRST_TURN_TWO_CALLS_INDEPENDENT_REVIEW_PASS');
 const bad=await run(true);
 assert.equal(bad.result.completeForQuestion,false);
 assert.equal(bad.result.claims.every(c=>c.id!=='a'),true);
 assert.doesNotMatch(bad.projected?.text??'',/鱼鳔坏了|给药/u);
 assert.ok(bad.result.rejected.some(r=>r.reason==='not_supported_in_original'));
 assert.ok(reviewCalls>=1,'rejected fact must be independently reviewed');
 console.log('AQUA_G3_FUSED_REJECTED_INDIVIDUAL_CAUSE_NO_OPERATION_ESCAPES_PASS');
}finally{
 if(previous===undefined)delete process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY;
 else process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY=previous;
}
