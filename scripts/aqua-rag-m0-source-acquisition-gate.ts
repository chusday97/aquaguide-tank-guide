/** Local G3 publisher acquisition: proved source gaps, never question-triggered web search. */
export type AquaG3SourceGapObservation=Readonly<{
 enabled:boolean;
 priorUserTurns:number;
 localStatus:'complete'|'partial'|'no_verified_passages';
 localTaskComplete:boolean;
 sourceGapReason?:'exhausted_selected_source_no_discriminator'|'reviewed_distinction_no_safe_next_check'|null;
 localSourcePassages:number;
 /** Remaining request budget when the caller has a bounded provider budget. */
 remainingBudgetMs?:number;
}>;
export type AquaG3PublisherDecision=Readonly<{
 shouldFetch:boolean;
 reason:'disabled'|'followup_reuse'|'local_task_complete'|'insufficient_budget'
  |'no_verified_local_passages'|'specific_discriminator_source_gap'
  |'no_proven_source_gap';
}>;
/**
 * A similar title, a rejected Reviewer decision, or an incomplete answer
 * alone does NOT prove a source-acquisition gap. Those failures belong to
 * ranking, claim generation or adjudication, not automatic web harvesting.
 */
export const decideAquaG3PublisherAcquisition=(
 observed:AquaG3SourceGapObservation,
):AquaG3PublisherDecision=>{
 if(!observed.enabled)return{shouldFetch:false,reason:'disabled'};
 if(observed.priorUserTurns!==0)return{shouldFetch:false,reason:'followup_reuse'};
 if(observed.localTaskComplete)return{shouldFetch:false,reason:'local_task_complete'};
 if(observed.remainingBudgetMs!==undefined&&observed.remainingBudgetMs<65000)
  return{shouldFetch:false,reason:'insufficient_budget'};
 if(observed.localStatus==='no_verified_passages'&&observed.localSourcePassages===0)
  return{shouldFetch:true,reason:'no_verified_local_passages'};
 if(observed.sourceGapReason==='exhausted_selected_source_no_discriminator')
  return{shouldFetch:true,reason:'specific_discriminator_source_gap'};
 return{shouldFetch:false,reason:'no_proven_source_gap'};
};
