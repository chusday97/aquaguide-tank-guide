/**
 * Real, independent local Qwen Reviewer diagnostics across four Publisher
 * domains. Grounded in SHA-verified original text. The Chinese scope text
 * below is only a fixture: this is NOT proof of a live first-turn Writer
 * or an admitted server ledger. No treatment recommendations or permissions.
 */
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate} from './aqua-rag-m0-cross-turn-evidence';
import {createHash} from 'node:crypto';
process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY='1';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
process.env.AQUA_G3_FOLLOWUP_DIAG_CANARY='1';
const c=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
const scenarios=[
 {domain:'fish',doc:'publisher-capture:petmd-fish-swim-bladder-water',
  scope:'水质条件不稳定会令鱼感到应激，并可能干扰鱼鳔功能。',
  prior:'鱼缸这两天的水质记录忽上忽下，一条鱼有时姿态不稳。',
  update:'补充：今天水质又有明显起伏，鱼在这一段也比之前更难维持游姿。'},
 {domain:'plant',doc:'publisher-capture:coop-plant',
  scope:'水草原先厚而宽的水上叶可能融化，由更小更薄的水下叶代替。',
  prior:'刚移入鱼缸的水草有宽大的旧叶，也长了新叶。',
  update:'补充：大而宽的旧叶这几天逐渐融掉了，新长的叶子却明显更小更细。'},
 {domain:'water',doc:'publisher-capture:seachem-dust-settle',
  scope:'底砂或滤材粉尘可能使水变浑，几小时后通常会逐渐沉降。',
  prior:'铺好底砂后，鱼缸里有大量灰白细粉悬浮着。',
  update:'补充：过了几个小时我看见细粉沉到缸底，水中漂浮的颗粒也比之前少了。'},
 {domain:'device',doc:'original-atom:public:jbl:airpump-external-vibration-cause',
  scope:'气泵振动可能使其移动并撞到柜体或其他物体发出声响。',
  prior:'鱼缸气泵放在柜子边，最近经常发出不规律响声。',
  update:'补充：刚才我看到气泵确实在柜子边轻微移动，随后碰到柜板发出敲击声。'}
] as const;
const results=[];
for(const scenario of scenarios){
 const source=originals.find(p=>p.documentId===scenario.doc);
 if(!source)throw Error('MISSING_SHA_VERIFIED_SOURCE_'+scenario.doc);
 const prior=[{text:scenario.prior,decision:'initial' as const,
  provenance:'user_only_not_publisher' as const}];
 const stages:Array<{stage:string;raw:string;fields?:unknown}>=[];
 const audit:unknown[]=[];
 let callNo=0;
 const gen=async(messages:Array<{role:'system'|'user'|'assistant';content:string}>, signal?:AbortSignal)=>{
  callNo++;
  const second=messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW');
  const s=signal?AbortSignal.any([signal,AbortSignal.timeout(35000)]):AbortSignal.timeout(35000);
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
    format:'json',messages,options:{temperature:0.1,num_predict:second?1550:1850}}),signal:s
  });
  if(!response.ok)throw Error('MODEL_HTTP_'+response.status);
  const body=await response.json() as {message?:{content?:string}};
  const raw=body.message?.content??'';
  let parsed:unknown=null;try{parsed=JSON.parse(raw)}catch{}
  stages.push({stage:second?'second_reviewer':'first_reviewer',
   raw:raw.slice(0,6000),fields:parsed});
  return raw;
 };
 const since=Date.now();
 const output=await assessAquaG3MultiEvidenceUpdate({
  currentUser:scenario.update,priorUserObservations:prior,
  causes:[{text:scenario.scope,passageId:source.id,documentId:source.documentId,
    originalEnglish:source.text,url:source.url,publisher:source.publisher,
    textSha256:source.textSha256,scope:'related_general'}],
  generate:gen,onDispositionAudit:x=>audit.push(x)
 });
 results.push({domain:scenario.domain,modelCalls:callNo,
  elapsedMs:Date.now()-since,sourceHash:createHash('sha256')
   .update(source.text).digest('hex').slice(0,12),
  reviewerStages:stages,programAudit:audit,
  final:output.map(x=>({status:x.status,coverage:x.outcomeCoverage,
   proof:Boolean(x.comparisonProof),missing:x.missingEvidence}))});
 console.log('AQUA_REAL_REVIEWER_CROSSDOMAIN_FIELD_EVIDENCE',JSON.stringify(results.at(-1)));
}
console.log('AQUA_REAL_REVIEWER_CROSSDOMAIN_DIAG_SUMMARY',JSON.stringify(
 results.map(x=>({domain:x.domain,status:x.final[0]?.status,calls:x.modelCalls,
  elapsedMs:x.elapsedMs,secondCalled:x.reviewerStages.some(t=>t.stage==='second_reviewer')}))));
