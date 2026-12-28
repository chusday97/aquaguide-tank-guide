/** Conservative question-focus coverage for already-verified source fast paths.
 * A source about the same broad domain (e.g. filter or shrimp) is not enough:
 * it must visibly cover the user's main observation before the model/adapter
 * can cite it as answering that observation. This is a lexical lower bound,
 * NOT semantic entailment or a replacement for original-quote verification.
 * Local opt-in only until broad regression and user-task QA pass.
 */
export type FocusSourceFact={
 statementZh:string;
 observedTerms:readonly string[];
 observationWhen?:string;
 sourceSpeciesName?:string;
};
export const assessAquaQuestionFocusCoverage=(
 question:string,
 facts:readonly FocusSourceFact[],
)=>{
 const first=question.trim().split(/[，,；;？?\n]/u)[0]
  .replace(/[\s：:]/gu,'').slice(0,75);
 const grams=[...new Set(Array.from({length:Math.max(0,first.length-1)},(_,i)=>
  first.slice(i,i+2)).filter(x=>/^[\p{Script=Han}]{2}$/u.test(x)))];
 if(!facts.length)return{covered:false,ratio:0,gramCount:grams.length,
  matched:[] as string[],reason:'no_verified_sources'};
 if(grams.length<4)return{covered:true,ratio:1,gramCount:grams.length,
  matched:grams,reason:'short_question_unverifiable_focus'};
 const text=facts.map(f=>[
  f.statementZh,f.observationWhen??'',f.sourceSpeciesName??'',
  f.observedTerms.join(' '),
 ].join(' ')).join(' ');
 const matched=grams.filter(token=>text.includes(token));
 const ratio=matched.length/grams.length;
 // Verified observation facts have their own observable terms. Two
 // independent, question-quoted observation anchors can establish source
 // topic eligibility even when synonymous wording depresses bigram overlap.
 // This only permits subsequent answer QA; it is NOT scientific entailment.
 const terms=[...new Set(facts.flatMap(f=>f.observedTerms)
  .map(t=>t.trim()).filter(t=>t.length>=2&&first.includes(t)))]
  .sort((a,b)=>b.length-a.length);
 const distinct:string[]=[];
 for(const term of terms)if(!distinct.some(x=>x.includes(term)))distinct.push(term);
 const lexical=matched.length>=2&&ratio>=0.35;
 const observed=matched.length>=2&&distinct.length>=2;
 // A long natural-language question can include correct source-observed
 // behavior PLUS a separate outcome, depressing the whole-clause ratio.
 // Two distinctive 2-char anchors within ONE verified primary observation
 // can establish discovery when all unrelated/HOLD facts were filtered out.
 // This is only a RECALL gate: citation/causality and operational authority
 // are separately enforced, never delegated to a lexical overlap score.
 const primaryObservation= facts.some(f=>{
  // A single registered observable condition may consist of multiple
  // clauses (e.g. water clarity + surface attachment). Do not discard
  // its identifying second clause before matching the main user report.
  const primary=f.observationWhen??'';
  const primaryAnchors=matched.filter(g=>primary.includes(g)
   &&!['鱼缸','水草','水体','鱼体','水里','叶片','出现','变化','明显','里面','鱼类'].includes(g));
  return [...new Set(primaryAnchors)].length>=2;
 });
 const covered=lexical||observed||primaryObservation;
 return {covered,
  ratio:Number(ratio.toFixed(3)),gramCount:grams.length,matched,
  observedAnchors:distinct,
  reason:lexical?'main_user_clause_has_source_text_coverage'
   :observed?'two_distinct_observable_anchors'
   :primaryObservation?'multiple_primary_observation_anchors_not_causal_approval'
   :'topic_only_no_main_observation_support'};};
