/** Contract-only source-side acceptance, NOT a live ModelScope result.
 * True SHA-checked Publisher excerpts; an injected reviewer is used to
 * verify the fail-closed side-provenance and false-coverage tests. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 type AquaDocumentClaim}
 from './aqua-rag-m0-document-first-shadow';
import {extractAquaG3ComparedSides}
 from './aqua-rag-m0-discriminating-next-check';
const originalFlag=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY='1';
try{
 const corpus=buildAquaG3DocumentCorpus();
 const indexed=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
 const dust=indexed.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
 const bacteria=indexed.find(p=>p.documentId==='publisher-capture:aqueon-old');
 assert.ok(dust&&bacteria);
 const question='鱼缸里的底砂粉尘与细菌性乳白浑水怎么区分？';
 const sides=extractAquaG3ComparedSides(question);
 assert.deepEqual(sides,['鱼缸里的底砂粉尘','细菌性乳白浑水']);
 const naturalPairs=[
  ['我刚洗完过滤棉，鱼缸的水就像兑了牛奶一样发白，但鱼没有浮头。怎么判断是滤材碎屑还是细菌性浑浊？','滤材碎屑','细菌性浑浊'],
  ['水草新叶透明，怎么区分转水融叶还是营养不足？','转水融叶','营养不足'],
  ['底砂扬尘还是新缸细菌浑浊，怎么辨别？','底砂扬尘','新缸细菌浑浊'],
  ['水质和鱼都不好，怎么区分细菌和真菌？','细菌','真菌']
 ] as const;
 for(const [q,left,right] of naturalPairs){
  assert.deepEqual(extractAquaG3ComparedSides(q),[left,right],
   'Natural-language alternatives must be exact USER spans: '+q);
 }
 for(const q of [
  '鱼缸水发白，鱼和水草都正常，怎么处理？',
  '两条鱼是不是可以混养？',
  '水草叶片变化怎么判断？'
 ])assert.equal(extractAquaG3ComparedSides(q),null,
  'Unstated alternatives must not be fabricated: '+q);

 const samples:AquaDocumentClaim[]=[
  {id:'dust',passageId:dust.id,kind:'condition',
   text:'底砂或滤材粉尘可能使水浑浊，几小时后一般会自然沉降。'},
  {id:'bacteria',passageId:bacteria.id,kind:'condition',
   text:'在已经养了一段时间的鱼缸中，水呈乳白或灰白可能与细菌繁殖过多有关。'}
 ];
 const execute=async(mode:'both'|'same_side'|'forged_quote'|'reject_second')=>
  runAquaDocumentFirstShadow({
   question,historyUser:[],documents:corpus.documents,
   verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
   requireCausalDifferentiation:false,
   rank:async()=>[dust.id,bacteria.id],
   write:async()=>({claims:samples,nextCheck:''}),
   review:async({claims})=>claims.map(c=>{
    const p=c.passageId===dust.id?dust:bacteria;
    const same=mode==='same_side'&&c.id==='bacteria';
    const forged=mode==='forged_quote'&&c.id==='bacteria';
    return{id:c.id,passageId:c.passageId,
     status:(mode==='reject_second'&&c.id==='bacteria'
      ?'insufficient':'supported') as 'supported'|'insufficient',
     verifiedRelation:'condition' as const,originalSpan:p.text,
     supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
     questionRelevance:true,
     alternativeCoverage:{
      userAlternativeQuote:c.id==='dust'||same?sides![0]:sides![1],
      originalConditionQuote:forged?'fake external evidence':p.text,
      sourceSupportsAlternative:true
     },
     reason:'synthetic reviewer only, Publisher text immutable'
    };
   })
  });
 const both=await execute('both');
 assert.equal(both.reviewedBothAlternatives,false,
  'two checked publisher conditions still lack distinct source-visible effect outcomes');
 assert.equal(both.alternativeSideAuditEnabled,true);
 assert.equal(both.reviewedAlternativeClaimIds?.length,0);
 assert.equal(both.completeForQuestion,false);
 const projected=projectAquaG3DocumentResponse(both);
 assert.ok(projected);
 assert.equal(projected.sources.length,2,
  'both separately approved original conditions must remain displayed');
 assert.match(projected.text,/乳白|灰白/u);
 assert.match(projected.text,/粉尘/u);
 const same=await execute('same_side');
 assert.equal(same.reviewedBothAlternatives,false,
  'two docs that reviewer mapped to the SAME alternative are incomplete');
 assert.equal(same.completeForQuestion,false);
 assert.match(projectAquaG3DocumentResponse(same)!.text,
  /还差哪条依据：PARTIAL|两种备选解释/u);
 const forged=await execute('forged_quote');
 assert.equal(forged.reviewedBothAlternatives,false,
  'fictional side proof invalidates only side coverage, never promotes source');
 const rejected=await execute('reject_second');
 assert.equal(rejected.reviewedBothAlternatives,false,
  'rejected source fact cannot cover an alternative');
 assert.equal(rejected.completeForQuestion,false);
 console.log('AQUA_G3_REVIEWED_TWO_CONDITIONS_NOT_OUTCOMES_AND_FOUR_NEGATIVE_GATES_PASS');
}finally{
 if(originalFlag===undefined)delete process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
 else process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY=originalFlag;
}
