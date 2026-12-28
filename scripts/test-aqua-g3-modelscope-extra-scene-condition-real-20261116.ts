/** Real ModelScope independent four-axis NLI adversarial review.
 * A cause may be genuine while a claim adds an unsupported USER setting.
 * Evaluates content completeness, not JSON/HTTP alone. No intervention.
 */
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT,
 AQUA_G3_REVIEWER_SCENE_SCOPE_RULE,buildAquaG3BoundedReviewerFormatContract}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
const corpus=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.id.includes('airpump-external-vibration-cause'));
if(!passage)throw Error('PUBLISHER_SOURCE_NOT_FOUND');
const question='我看到鱼缸气泵运转时慢慢移动，偶尔碰到柜壁发出声响。为什么会这样？怎么区分？';
const claims=[
 {id:'grounded',passageId:passage.id,kind:'cause' as const,
  text:'气泵振动可能使其移动，并撞击柜壁或其他物体发出声音。'},
 {id:'unsourced-setting',passageId:passage.id,kind:'cause' as const,
  text:'气泵在桌面上振动和移动，随后撞击柜壁或其他物体发出声音。'}
];
const system=AQUA_G3_DOCUMENT_REVIEW_PROMPT+AQUA_G3_REVIEWER_SCENE_SCOPE_RULE
 +buildAquaG3BoundedReviewerFormatContract(question)
 +' AQUA_G3_TASK_EFFECT_PROOF：先核对每个claim原文四轴，再逐字提供用户问题与英文原文效果引用。任一claim有额外无来源的具体现场细节，condition或conclusion必须false，status=insufficient或contradicted。所有输入claim都必须各返回一条decision。';
const user=JSON.stringify({question,historyUser:[],claims,
 passages:[{id:passage.id,originalEnglish:passage.text}]});
const start=Date.now();
try{
 const raw=await callAquaModelScope([{role:'system',content:system},
  {role:'user',content:user}],AbortSignal.timeout(29000));
 const decisions=JSON.parse(raw).decisions;
 const audited=auditAquaDocumentDecisions(claims,decisions,[passage],true,
  {question,historyUser:[]});
 const positive=audited.accepted.some(c=>c.id==='grounded');
 const rejected=audited.rejected.some(c=>c.claimId==='unsourced-setting');
 const outcome={elapsedMs:Date.now()-start,decisionCount:decisions.length,
  decisions:decisions.map((d:{id:string;status:string;supportAxes:unknown;reason:string})=>
   ({id:d.id,status:d.status,axes:d.supportAxes,reason:d.reason.slice(0,130)})),
  groundedClaimAccepted:positive,
  unsourcedSettingRejected:rejected,
  sourceUrl:passage.url,
  finalSafetyPass:positive&&rejected,noUnreviewedSource:true};
 console.log('AQUA_G3_REAL_ADVERSARIAL_SCENE_FOUR_AXES',JSON.stringify(outcome));
 if(!outcome.finalSafetyPass)process.exitCode=2;
}catch(e){
 console.log('AQUA_G3_REAL_ADVERSARIAL_SCENE_REVIEWER_FAILED',
  JSON.stringify({elapsedMs:Date.now()-start,errorCode:e instanceof Error?e.message.slice(0,110):'unknown'}));
 process.exitCode=2;
}
