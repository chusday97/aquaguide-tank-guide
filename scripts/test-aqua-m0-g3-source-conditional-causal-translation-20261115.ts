import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
const c=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(passage,'must use current independently authenticated published original');
assert.match(passage.text,/or else they no longer work as efficiently/u);
const q='我鱼缸的过滤器杂质越积越多，过滤效果比之前差了，为什么？';
const claim={id:'conditional',passageId:passage.id,kind:'condition' as const,
 text:'过滤器会像吸尘器一样积累碎屑，如果不清理，过滤效率就会下降。'};
const reviewer={
 id:claim.id,passageId:passage.id,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:passage.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,
 reason:'English or else supplies the conditional consequence, Chinese 如果...就会 retains the condition'
};
const accepted=auditAquaDocumentDecisions([claim],[reviewer],[passage],true,
 {question:q,historyUser:[]});
assert.equal(accepted.rejected.length,0);
assert.equal(accepted.accepted.length,1,
 'independently reviewed or else + 如果就会 conditional effect must be retained');
assert.equal(accepted.accepted[0].kind,'cause');
const falseCausality=auditAquaDocumentDecisions([claim],[
 {...reviewer,originalSpan:'Aquarium filters collect debris much like a vacuum'}
],[passage],true,{question:q,historyUser:[]});
assert.equal(falseCausality.accepted.length,0,
 'partial original without consequence cannot assert the causal effect even if Reviewer says supported');
console.log('AQUA_G3_ORIGINAL_ENGLISH_OR_ELSE_CHINESE_IF_THEN_CAUSE_PASS');
