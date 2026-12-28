/** Live Ollama Qwen rank+writer and independent Qwen review; prior
 * assistant text is an explicitly SIMULATED approved answer for context.
 * Do not report this as real React two-turn end-to-end acceptance.
 */
import {runAquaG3DocumentFirst,projectAquaG3DocumentResponse,aquaG3DocumentOutputSchema}
 from './aqua-rag-m0-document-first-runtime';
import {assessAquaGroundedFollowupObservation,placeAquaGroundedFollowupDelta}
 from './aqua-rag-m0-followup-observation-delta';
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
process.env.AQUA_G3_REVIEW_COMPACT_CANARY='1';
process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY='1';
process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY='1';
process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY='1';
const priorUser='过滤器积攒了一些杂质，最近过滤效率明显下降，可能是什么原因？';
const previousAssistant='直接回答：如果过滤器内杂质持续积累，过滤效率可能下降 [S1]。\n下一步：观察过滤器出水口的水流速度是否明显变弱\n来源：Aquarium Co-Op';
const generate=async(messages:{role:'system'|'user'|'assistant';content:string}[],signal?:AbortSignal)=>{
 const stage=messages[0]?.content??'';
 const schema=aquaG3DocumentOutputSchema(stage,messages[1]?.content??'{}');
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,
   messages,format:schema??'json',options:{temperature:.08,num_predict:stage.includes('DOC_REVIEW')?900:850}}),
  signal:signal??AbortSignal.timeout(90000)});
 if(!r.ok)throw new Error('ollama_http_'+r.status);
 const j=await r.json();return j.message.content as string;
};
const branch=[
 '补充：出水口水流确实明显变弱了。这个结果支持积污原因吗？',
 '补充：出水口水流并没有明显变弱。这个结果会削弱积污原因吗？'
];
for(const question of branch){
 const t=Date.now();
 try{
  const r=await runAquaG3DocumentFirst({
   question,historyUser:[priorUser],followupObservationDecision:true,generate});
  const projected=projectAquaG3DocumentResponse(r);
  const approved=r.claims.filter(c=>r.sourcePassages.some(p=>p.id===c.passageId));
  const delta=approved.some(c=>c.kind==='cause')?
   assessAquaGroundedFollowupObservation({
    currentUser:question,previousUser:priorUser,previousAssistant,approved}):null;
  console.log('AQUA_G3_LIVE_QWEN_RESULT_UPDATE',JSON.stringify({
   question,ms:Date.now()-t,sourceStatus:r.status,
   claims:r.claims,sourceUrls:projected?.sources.map(s=>s.url)??[],
   rejected:r.rejected,delta:delta?.polarity??null,
   answer:projected?(delta?placeAquaGroundedFollowupDelta(projected.text,delta):projected.text):null,
   verifiedCause:r.claims.some(c=>c.kind==='cause'),
   complete:r.completeForQuestion,
  }));
 }catch(e){console.log('AQUA_G3_LIVE_QWEN_RESULT_UPDATE_ERROR',String(e))}
}
