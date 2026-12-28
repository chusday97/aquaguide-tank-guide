import assert from 'node:assert/strict';
import {runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const src=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.text.includes('cloudy water can occur because beneficial bacteria'));
assert.ok(src,'current original publisher passage required');
let reviewed=0;
const result=await runAquaDocumentFirstShadow({
 question:'新建水族箱的水浑浊，渐渐像乳白色薄雾，最有依据的可能原因是什么？',
 historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[src.id],
 write:async()=>({claims:[{id:'mixed',passageId:src.id,kind:'cause',
  text:'新建水族箱的水浑浊可能是因为有益细菌还没建立。；这个现象证明过滤器电机已烧坏。'}],
  nextCheck:'观察水族箱里水渐渐像乳白色薄雾是否持续变化'}),
 review:async args=>{
  reviewed+=args.claims.length;
  return args.claims.map(c=>{
   const safe=c.text.includes('有益细菌')&&!c.text.includes('电机');
   return{id:c.id,passageId:c.passageId,status:safe?'supported':'insufficient',
    verifiedRelation:safe?'cause':'none',
    originalSpan:safe?'In a new aquarium, cloudy water can occur because beneficial bacteria aren\'t yet properly established.':'',
    supportAxes:{subject:safe,condition:safe,relation:safe,conclusion:safe},
    reason:safe?'English explicitly says because':'Motor condition absent in original'};
  });
 }
});
const visible=projectAquaG3DocumentResponse(result);
console.log('AQUA_G3_MIXED_CLAIM_CLAUSE_SALVAGE',JSON.stringify({
 reviewed,accepted:result.claims.map(c=>c.text),rejected:result.rejected,
 answer:visible?.text,status:result.status,complete:result.completeForQuestion
}));
assert.equal(reviewed,2,'must send independent sentences to reviewer separately');
assert.equal(result.claims.length,1,'reject the invented motor claim only');
assert.equal(result.rejected.length,1);
assert.ok(visible?.text.includes('有益细菌')&&!visible.text.includes('电机已烧坏'));
assert.equal(result.completeForQuestion,true,'retain a complete cause answer without a retry');
console.log('AQUA_G3_MIXED_CLAUSE_SALVAGE_PASS');
