import { assistantAskOutputSchema, type AssistantAskOutput } from './assistant.schema';
import { resolveApiV1Url } from '../../services/api/api-origin';
import { apiRequest } from '../../services/api/api-client';
import { supabase } from '../../lib/supabaseClient';

export type QaProgressStage='intake'|'knowledge'|'source_check'|'web_search'|'evidence_check'|'answer'|'claim_check'|'final_review';
export type QaKnowledgeSummary={matchedCount:number;answerableFromKnowledge:boolean;elapsedMs:number};
const STAGES=new Set<QaProgressStage>(['intake','knowledge','source_check','web_search','evidence_check','answer','claim_check','final_review']);

export const QA_PROGRESS_LABELS:Record<QaProgressStage,{zh:string;en:string}>={
 intake:{zh:'先弄清楚你遇到了什么',en:'Understanding your question'},
 knowledge:{zh:'查找养鱼资料',en:'Checking aquarium guides'},
 source_check:{zh:'看看资料能不能回答这个问题',en:'Checking which sources apply'},
 web_search:{zh:'找找更多相关资料',en:'Searching for additional sources'},
 evidence_check:{zh:'核对找到的资料',en:'Verifying sources'},
 answer:{zh:'整理成容易看懂的回答',en:'Preparing a clear answer'},
 claim_check:{zh:'检查回答有没有说错',en:'Checking the answer'},
 final_review:{zh:'最后检查回答和安全提醒',en:'Final clarity and safety check'},
};

// No artificial countdown or internal model chain-of-thought. These stages
// are emitted only by actual server execution. Unsupported servers continue
// using the legacy JSON endpoint, still with the same timeout.
/** A LOCAL 3136 browser diagnostic may observe the runner past the usual
 * 65s client deadline to separate response quality from transport aborts.
 * Not an optimization; no production/normal localhost timeout change.
 * Server side semantic and safety checks are identical. */
export const aquaQaClientTimeoutMs=(hostname:string,port:string)=>
 hostname==='127.0.0.1'&&port==='3136'?105000:65000;
export const askAquariumWithProgress=async (
 input:{question:string;history?:Array<{role:'user'|'assistant';content:string}>;context?:{aquariumSummary?:string;selectedSpeciesIds?:string[]}},
 onProgress:(stage:QaProgressStage,detail?:string)=>void,
 signal?:AbortSignal,
 onHeartbeat?:(stage:QaProgressStage,elapsedMs:number)=>void,
 onKnowledgeSummary?:(summary:QaKnowledgeSummary)=>void,
 onToken?:(token:string)=>void,
):Promise<AssistantAskOutput>=>{
 const controller=new AbortController();
 const abort=()=>controller.abort();
 signal?.addEventListener('abort',abort,{once:true});
  const timeout=setTimeout(abort,
   aquaQaClientTimeoutMs(typeof window==='undefined'?'':window.location.hostname,
    typeof window==='undefined'?'':window.location.port));
 try{
   // Only literal loopback dev hosts can use the opt-in pilot. Resolve this
   // before headers so a user's Supabase access token is never sent to the
   // unauthenticated local model preview.
   const useLocalTypedPreview=typeof window!=='undefined'
     && (window.location.hostname==='127.0.0.1'||window.location.hostname==='localhost')
     && ['3000','3015','5173'].includes(window.location.port);
   const headers=new Headers({'Accept':'text/event-stream','Content-Type':'application/json'});
   if(supabase&&!useLocalTypedPreview){
     const {data}=await supabase.auth.getSession();
     if(data.session?.access_token)headers.set('Authorization','Bearer '+data.session.access_token);
   }
   // LOCAL HOST ONLY: actual React 3000 now connects directly to the
   // separately running intent-first RAG → Qwen SSE server on 3135.
   // No browser test interception or stale 3132 route is involved.
   // Production/remote hosts still use their original authenticated API.
   // The local 3135 endpoint accepts no Supabase access tokens and gives
   // no authority for medication, stocking or electrical interventions.
   const streamUrl=useLocalTypedPreview
     ? 'http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
     : resolveApiV1Url('/aquarium-qa/ask/stream');   const response=await fetch(streamUrl,{
     method:'POST',headers,body:JSON.stringify(input),signal:controller.signal,
   });
   if(response.status===404||response.status===405){
     const legacy=await apiRequest<AssistantAskOutput>('/aquarium-qa/ask',{
       method:'POST',authenticated:'optional',body:input,signal:controller.signal,
     });
     return assistantAskOutputSchema.parse(legacy);
   }
   if(!response.ok){
     if(response.status===429){
       const raw=response.headers.get('Retry-After');
       const seconds=raw&&/^[0-9]+$/.test(raw)?Number(raw):NaN;
       const suffix=Number.isFinite(seconds)&&seconds>0
         ?'约 '+(seconds>=60?Math.ceil(seconds/60)+' 分钟':seconds+' 秒')+'后再试。'
         :'稍后再试。';
       throw new Error('本小时的问答次数已用完，'+suffix);
     }
     if(response.status===400)throw new Error('问题内容不符合要求，请修改后再试。');
     throw new Error('问答服务连接失败（'+response.status+'），请重试。');
   }
   if(!response.body)throw new Error('服务暂不支持实时返回，请重试。');
   const reader=response.body.getReader();
   const decoder=new TextDecoder();
   let buffer='';
   const consume=(block:string):AssistantAskOutput|null=>{
     const lines=block.split(/\r?\n/);
     const type=lines.find(x=>x.startsWith('event:'))?.slice(6).trim();
     const raw=lines.filter(x=>x.startsWith('data:')).map(x=>x.slice(5).trim()).join('\n');
     if(!type||!raw)return null;
     let data:unknown;
     try{data=JSON.parse(raw)}catch{throw new Error('回答数据损坏，请重新查询。')}
     if(type==='progress'){
       const stage=(data as {stage?:unknown})?.stage;
       if(typeof stage==='string'&&STAGES.has(stage as QaProgressStage)){
         const detail=(data as {detail?:unknown}).detail;
         onProgress(stage as QaProgressStage,
          typeof detail==='string'&&detail.length<=100&&!/[\r\n<>]/u.test(detail)
           ?detail:undefined);
       }
     }
     if(type==='knowledge_summary'){
       const summary=data as Partial<QaKnowledgeSummary>;
       if(Number.isInteger(summary?.matchedCount) && (summary.matchedCount??-1)>=0
         && (summary.matchedCount??101)<=100
         && typeof summary.answerableFromKnowledge==='boolean'
         && typeof summary.elapsedMs==='number' && Number.isFinite(summary.elapsedMs)
         && summary.elapsedMs>=0 && summary.elapsedMs<=3600000){
         onKnowledgeSummary?.({matchedCount:summary.matchedCount!,answerableFromKnowledge:summary.answerableFromKnowledge,elapsedMs:Math.floor(summary.elapsedMs)});
       }
     }
     if(type==='heartbeat'){
       const status=data as {stage?:unknown;elapsedMs?:unknown};
       if(typeof status.stage==='string'&&STAGES.has(status.stage as QaProgressStage)
         &&typeof status.elapsedMs==='number'&&Number.isFinite(status.elapsedMs)){
         onHeartbeat?.(status.stage as QaProgressStage,Math.max(0,Math.floor(status.elapsedMs)));
       }
     }
     if(type==='token'){
       const text=(data as {text?:unknown})?.text;
       if(typeof text==='string'&&text.length>0)onToken?.(text);
     }
     if(type==='error')throw new Error(
       (data as {message?:string})?.message||'问答服务没有完成，请重试。');
     if(type==='result')return assistantAskOutputSchema.parse(data);
     return null;
   };
   try{
     while(true){
       const {done,value}=await reader.read();
       buffer+=decoder.decode(value,{stream:!done}).replace(/\r\n/g,'\n');
       let end:number;
       while((end=buffer.indexOf('\n\n'))>=0){
         const block=buffer.slice(0,end);buffer=buffer.slice(end+2);
         const result=consume(block);
         if(result)return result;
       }
       if(done){
         const result=consume(buffer);
         if(result)return result;
         throw new Error('连接已结束，但未收到回答。请重试。');
       }
     }
   }finally{
     void reader.cancel().catch(()=>undefined);
   }
 }catch(error){
   if(controller.signal.aborted){
     if(signal?.aborted)throw new Error('本次查询已取消。');
     throw new Error('查询超时，未收到完整回答。请重试，或先查看养护指南。');
   }
   throw error;
 }finally{
   clearTimeout(timeout);
   signal?.removeEventListener('abort',abort);
 }
};
