/** Evidence-task relevance: two independently checked source documents
 * do NOT by themselves satisfy a USER request to distinguish outcomes.
 * The Reviewer can validate two true statements without validating their
 * relationship to the USER's contrasting effects. Injected NLI negatives
 * never make any runtime source or answer authoritative. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
import {extractQuestionObligations} from './aqua-rag-m0-universal-answer-quality';
import {aquaG3AsksAlternativeContrast}
 from './aqua-rag-m0-discriminating-next-check';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const first=p.find(x=>x.documentId==='publisher-capture:coop-cloudy-particles');
const second=p.find(x=>x.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(first&&second);
const question='鱼缸水里有悬浮颗粒，过滤棉上也积了碎屑，怎样区分这两个现象的原因？';
assert.ok(extractQuestionObligations(question).some(o=>o.kind==='distinguish'));
assert.equal(aquaG3AsksAlternativeContrast(question),false,
 'two reported effects do not themselves prove an independently contrasted alternative');
const result=await runAquaDocumentFirstShadow({
 question,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireEvidenceTaskRelation:true,
 requireCausalDifferentiation:false,
 requireDiscriminatingNextCheck:false,
 rank:async()=>[first.id,second.id],
 write:async()=>({claims:[
  {id:'source-1',passageId:first.id,kind:'cause',
   text:'鱼粪、食物残渣或底砂粉尘可能导致水中出现细小颗粒。'},
  {id:'source-2',passageId:second.id,kind:'condition',
   text:'底砂或滤材粉尘可能让水浑浊，并且往往在几个小时后沉降。'}
 ],nextCheck:''}),
 review:async ({claims,passages})=>claims.map(c=>{
  const source=passages.find(p=>p.id===c.passageId);assert.ok(source);
  return{id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:c.kind,originalSpan:source.text,
   questionRelevance:true,supportAxes:{
    subject:true,condition:true,relation:true,conclusion:true},
   reason:'injected source NLI, no cross-effect task comparison proof'};
 })
});
assert.ok(result.claims.length>=2,'both true sources remain usable as facts');
assert.equal(result.completeForQuestion,false,
 'two different cited sources are NOT evidence of task-specific outcome contrast');
assert.equal(result.status,'partial');
console.log('AQUA_G3_TWO_SOURCES_CANNOT_FAKE_TASK_CONTRAST_PASS',
 JSON.stringify({sourceCount:result.sourcePassages.length,
 approved:result.claims.length,taskComplete:result.completeForQuestion}));
