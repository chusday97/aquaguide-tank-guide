/**
 * Real publisher source semantics with generic same-sentence grammar.
 * A condition->effect continuation is not an uncited biological diagnosis.
 * Still require exact original quote, independent four-axis support, correct
 * polarity, no exaggerated certainty, and preserved source identity.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaOriginalPassage,type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const list=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const filter=list.find(x=>x.id.includes('filter-efficiency-debris'));
const buoy=list.find(x=>x.id.includes('merck-swim-buoyancy'));
assert.ok(filter&&buoy);
const query='鱼缸过滤器收集碎屑后效率可能降低，这可能是什么原因？';
const claim:AquaDocumentClaim={id:'positive',passageId:filter.id,kind:'cause',
 text:'过滤器积累碎屑后若不清理，工作效率可能因此降低。'};
const decision:AquaDocumentDecision={id:'positive',passageId:filter.id,
 status:'supported',verifiedRelation:'cause',
 originalSpan:'they no longer work as efficiently.',
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'Four axes explicitly reviewed against complete publisher sentence',
 taskEffectProof:{relation:'specific_function',questionFocusQuote:'过滤器收集碎屑后效率可能降低',
 originalEffectQuote:'no longer work as efficiently'}
};
const audit=(p:AquaOriginalPassage,c=claim,d=decision)=>auditAquaDocumentDecisions(
 [c],[d],[p],true,{question:query,historyUser:[]});
const valid=audit(filter);assert.deepEqual(valid.accepted.map(x=>x.kind),['cause'],JSON.stringify(valid));
const modelConditionalClaim:AquaDocumentClaim={
 ...claim,id:'from-real-writer',
 text:'鱼缸过滤器像吸尘器一样收集碎屑，如果最终没有清空或清理，它们可能无法以原有的效率工作。'
};
const modelConditionalDecision:AquaDocumentDecision={
 ...decision,id:modelConditionalClaim.id,
 originalSpan:filter.text
};
const actualWriterCase=auditAquaDocumentDecisions(
 [modelConditionalClaim],[modelConditionalDecision],[filter],true,
 {question:query,historyUser:[]});
assert.deepEqual(actualWriterCase.accepted.map(x=>x.kind),['cause'],
 JSON.stringify(actualWriterCase));
const stamp=(p:AquaOriginalPassage,text:string):AquaOriginalPassage=>({...p,text,
 textSha256:createHash('sha256').update(text).digest('hex')});
const negatives=[
 audit(stamp(filter,'Aquarium filters collect debris. They no longer work as efficiently.')),
 audit(stamp(filter,'Aquarium filters collect debris, and they no longer work as efficiently.')),
 audit(filter,claim,{...decision,status:'insufficient'}),
 audit(filter,claim,{...decision,supportAxes:{...decision.supportAxes,relation:false}}),
 audit(filter,claim,{...decision,originalSpan:'No such English quote'}),
 audit(filter,claim,{...decision,passageId:'invented-source#0'}),
 audit(filter,{...claim,text:'过滤器积累碎屑后一定只会因为电机损坏而效率下降。'},decision),
 audit(filter,{...claim,text:'过滤器会收集碎屑，可能与效率变化有关。'}, {...decision,originalSpan:'Aquarium filters collect debris much like a vacuum,'}),
];
for(const [i,r] of negatives.entries())
 assert.equal(r.accepted.length,0,JSON.stringify({i,r}));
const functional:AquaDocumentClaim={id:'functional',passageId:buoy.id,kind:'cause',
 text:'鱼通过改变鱼鳔内气体量，从而控制它浮游的深度。'};
const related:AquaDocumentDecision={...decision,id:'functional',
 passageId:buoy.id,originalSpan:'fish can adjust the depth at which they float without continuously having to swim.',
 taskEffectProof:{relation:'specific_function',questionFocusQuote:'为什么鱼能改变浮游深度',
 originalEffectQuote:'fish can adjust the depth at which they float'}};
const floatAudit=auditAquaDocumentDecisions([functional],[related],[buoy],true,
 {question:'为什么鱼能改变浮游深度？',historyUser:[]});
assert.deepEqual(floatAudit.accepted.map(x=>x.kind),['cause'],JSON.stringify(floatAudit));
console.log('AQUA_ENGLISH_CONDITIONAL_RESULT_AND_FUNCTION_SAME_SENTENCE_POSITIVE_NEGATIVE_PASS');
