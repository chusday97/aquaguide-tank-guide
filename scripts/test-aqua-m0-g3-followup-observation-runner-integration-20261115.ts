/** No Qwen mock-result is accepted as production evidence. This verifies
 * the REAL typed-runner routing, corpus binding, independent review decision,
 * safe discourse update and streamed display, for BOTH observation polarities.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const flags={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1'
};
for(const [k,v] of Object.entries(flags))process.env[k]=v;
const corpus=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(passage);
const priorUser='过滤器积攒了一些杂质，最近过滤效率明显下降，可能是什么原因？';
const priorAssistant='直接回答：如果过滤器内的杂质持续积累，过滤效率就可能下降 [S1]。\n下一步：观察过滤器出水口的水流速度是否明显变弱\n来源：Aquarium Co-Op';
async function exercise(question:string){
 const phases:string[]=[];
 let generated=0;
 const runner=createAquaM0TypedRunner({
  onTrace:x=>phases.push(x.stage),
  generate:async(messages)=>{
   const system=messages[0]?.content??'';
   generated++;
   if(system.includes('AQUA_G3_DOC_FUSED')){
    const data=JSON.parse(messages[1].content);
    assert.ok(data.historyUser.includes(priorUser),'re-retrieve using real USER history, not assistant claims');
    const sourceAlias=data.candidates.find((p:{id:string;originalEnglish:string})=>
     p.originalEnglish===passage.text)?.id;
    assert.ok(sourceAlias,'model may select only the source-bound short alias');
    return JSON.stringify({ids:[sourceAlias],
     claims:[{id:'checked-cause',passageId:sourceAlias,kind:'cause',
      text:'如果过滤器内的杂质持续积累，过滤效率就可能下降。'}],
     articlePlan:{leadClaimIds:['checked-cause'],distinctionClaimIds:[]},
     nextCheck:'',nextCheckChoices:[]});
   }
   if(system.includes('AQUA_G3_DOC_REVIEW')){
    const data=JSON.parse(messages[1].content);
    return JSON.stringify({decisions:data.claims.map((c:{id:string;passageId:string})=>({
     id:c.id,passageId:c.passageId,status:'supported',verifiedRelation:'cause',
     originalSpan:passage.text,
     supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
     questionRelevance:true,
     taskEffectProof:{relation:'direct',questionFocusQuote:'过滤效率明显下降',
      originalEffectQuote:'no longer work as efficiently'},
     reason:'independent publisher cause audit'
    }))});
   }
   return '{}';
  }
 });
 const events:unknown[]=[];
 for await(const event of runner({question,history:[
  {role:'user',content:priorUser},{role:'assistant',content:priorAssistant}
 ]})){
  events.push(event);if(event.type==='result'||event.type==='error')break;
 }
 const result=(events as any[]).find(e=>e.type==='result');
 const source=(events as any[]).find(e=>e.type==='sources');
 const update=(events as any[]).some(e=>e.type==='stage'&&e.stage==='completed');
 console.log('AQUA_G3_FOLLOWUP_TYPED_RUNNER_OBSERVATION',JSON.stringify({
  question,generated,hasSource:Boolean(source),hasResult:Boolean(result),
  stageComplete:update,answer:result?.text,phases:phases.slice(-11)
 }));
 assert.ok(source,'only actual publisher source binding qualifies');
 assert.ok(result,'runner must deliver source-reviewed result and not legacy fallback');
 assert.ok(result.text.includes('补充说明：'));
 assert.doesNotMatch(result.text,/是否持续变化/u,
  'a followup result must not fall back to asking to re-observe the reported result');
 assert.ok(result.text.includes('不能证明')||result.text.includes('不直接排除'));
 assert.doesNotMatch(result.text,/已经确定是积污|肯定是积污|排除积污原因/u);
 assert.ok(phases.includes('g3_document_first_canary'));
 assert.ok(phases.includes('g3_followup_observation_evidence_update'));
 return result.text as string;
}
const positive=await exercise('补充：出水口水流确实明显变弱了。这个结果支持积污原因吗？');
const negative=await exercise('补充：出水口水流并没有明显变弱。这个结果会削弱积污原因吗？');
assert.match(positive,/线索更明确/u);
assert.match(negative,/削弱的是/u);
console.log('AQUA_G3_REAL_TYPED_RUNNER_TWO_BRANCH_OBSERVATION_CONTINUITY_PASS');
