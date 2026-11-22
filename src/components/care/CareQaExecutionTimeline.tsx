import type {QaProgressStage,QaKnowledgeSummary} from '../../modules/assistant/assistant.stream';
import {QA_PROGRESS_LABELS} from '../../modules/assistant/assistant.stream';

/**
 * Only display server-reported execution stages and measured request duration.
 * Never invent thinking tokens, fixed progress percentages or fake steps.
 */
export function CareQaExecutionTimeline({
 progress,stageDetails,elapsedMs,knowledgeSummary,completed,isEn,taskPassed=true,
}:{
 progress:QaProgressStage[];
 stageDetails?:Partial<Record<QaProgressStage,string>>;
 elapsedMs:number|null;
 knowledgeSummary?:QaKnowledgeSummary|null;
 completed:boolean;
 /** Server stages can finish without passing the answer-quality gate. */
 taskPassed?:boolean;
 isEn:boolean;
}) {
 const current=progress.at(-1);
 const time=elapsedMs!==null&&elapsedMs>=0
  ?(elapsedMs/1000).toFixed(1)+(isEn?'s':' 秒')
  :null;
 const stages=(
  <ol className="space-y-1.5" data-care-qa-stage-history>
   {progress.map((stage,index)=>{
    const done=completed||index<progress.length-1;
    return <li key={stage} data-care-qa-real-stage={stage}
      data-care-qa-real-stage-state={done?'done':'active'}
      className="flex gap-2 text-[12px] leading-5 text-slate-700">
      <span aria-hidden="true" className={done?'font-semibold text-emerald-700':'font-semibold text-slate-600'}>
       {done?'✓':'◌'}
      </span>
      <span className="min-w-0 flex-1">
       <span className="block">{isEn?QA_PROGRESS_LABELS[stage].en:QA_PROGRESS_LABELS[stage].zh}
        {!done&&<span className="ml-2 text-[11px] text-slate-400">{isEn?'In progress':'进行中'}</span>}
       </span>
       {!isEn&&stageDetails?.[stage]&&(
        <span data-care-qa-verified-activity={stage}
         className="mt-0.5 block text-[11px] leading-5 text-slate-500">
         {stageDetails[stage]}
        </span>
       )}
      </span>
    </li>;
   })}
  </ol>
 );
 if(completed){
  return(
   <details data-care-qa-real-execution data-care-qa-process-completed
     data-care-qa-answer-task-passed={taskPassed ? 'true' : 'false'}
    className="border-t border-slate-100 pt-3 text-left text-slate-600">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs">
     <span className="flex min-w-0 items-center gap-1.5 font-medium">
      <span aria-hidden="true" className={taskPassed?'text-emerald-700':'text-slate-500'}>{taskPassed?'✓':'!'}</span>
      {taskPassed
       ?(isEn?'How Aqua checked · view':'Aqua 做了哪些核对 · 展开看看')
       :(isEn?'The checks finished, but this answer is incomplete · view':'核对流程已结束，但回答未完成 · 展开查看')}
      <span className="text-[11px] font-normal text-slate-400">{progress.length}{isEn?' stages':' 步'}</span>
     </span>
     {time&&<span data-care-qa-real-elapsed className="shrink-0 tabular-nums text-[11px] text-slate-500">{time}</span>}
    </summary>
    <div className="mt-2 space-y-2 pl-1">
     {stages}
     {knowledgeSummary&&knowledgeSummary.matchedCount>0&&(
      <p data-care-qa-retrieval-summary className="text-[11px] leading-5 text-slate-500">
       {isEn
        ?'Source candidates sent for verification: '+knowledgeSummary.matchedCount+'; citations are listed separately.'
        :'找到 '+knowledgeSummary.matchedCount+' 条相关资料，能作为依据的会列在来源里。'}
      </p>
     )}
     <p className="text-[11px] text-slate-400">
      {isEn?'Execution records only, not private model reasoning.':'仅展示真实处理记录，不是模型内部思维链。'}
     </p>
    </div>
   </details>
  );
 }
 return(
  <section data-care-qa-real-execution className="space-y-2.5 rounded-xl bg-slate-50/80 px-3 py-3 text-left" role="status">
   <div className="flex items-center justify-between gap-2">
    <h3 className="flex items-center gap-2 text-[13px] font-semibold text-slate-900">
     <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-emerald-600"/>
     {current
      ?(isEn?QA_PROGRESS_LABELS[current].en:QA_PROGRESS_LABELS[current].zh)
      :(isEn?'Connecting to Aqua…':'正在连接 Aqua…')}
    </h3>
    {time&&<span data-care-qa-real-elapsed className="text-[11px] tabular-nums text-slate-500">{time}</span>}
   </div>
   {progress.length>0?stages:(
    <p data-care-qa-awaiting-stage className="text-xs text-slate-500">
     {isEn?'Waiting for the server to respond…':'等待服务端响应…'}
    </p>
   )}
  </section>
 );
}
