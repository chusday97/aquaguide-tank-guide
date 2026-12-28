/**
 * Local M0 question-first retrieval, with no invented semantic/vector scores.
 * A reviewed species NAME is not evidence for a different question FACET.
 * This module never upgrades a source's review status or grants actions.
 */
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {runAquariumHybridRetrieval} from '../src/modules/knowledge/retrieval/retrieval.vector';
import type {AquariumRetrievalUnit} from '../src/modules/knowledge/retrieval/retrieval.types';
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
import {asksSpeciesReproductiveSigns} from './aqua-rag-m0-reproduction-facet-policy';
import {fieldDirectlyAnswersQuestion} from './aqua-rag-m0-reviewed-species-fact-answer';
import {asksTemperatureEquipmentNeed} from './aqua-rag-m0-reviewed-temperature-equipment-decision';

type RankedUnit={unit:AquariumRetrievalUnit;score:number;matchedFocus:string[]};
export type QuestionFirstRetrieval={
 eligible:RankedUnit[];
 pendingGaps:RankedUnit[];
 reasons:string[];
 reviewedIndexUnits:number;
};

const normalize=(s:string)=>s.toLowerCase().replace(/[\s，。！：？、,.:!?（）()\[\]【】]/gu,'');
const common=new Set([
 '怎么','怎样','什么','是否','是不是','正常','问题','为什么','怎么办','判断','原因',
 '如何','可以','能否','能不能','适合','需要','当前','现在','情况','这个',
 '用户','鱼类','水族','鱼缸','观赏鱼','养鱼','已经','还有','以及','可能',
]);
const names=[...new Set(canonicalAquariumRetrievalIndex
 .filter(u=>u.metadata.corpus==='species_fact')
 .flatMap(u=>[u.title.split('｜')[0],...(u.aliases??[])])
 .filter(x=>x&&normalize(x).length>=3))]
 .sort((a,b)=>b.length-a.length);

const topicConcepts=(question:string,intent:AquaQuestionIntent)=>{
 const mentioned=names.filter(n=>normalize(question).includes(normalize(n)));
 // Remove name-only relevance. Longer specific species names win over a
 // generic substring like 孔雀鱼 contained inside 红草尾孔雀鱼.
 const exactNames=mentioned.filter((n,i)=>!mentioned.slice(0,i).some(m=>normalize(m).includes(normalize(n))));
 const raw=[intent.target,...intent.searchTerms,
  // User says a device, the existing reviewed FIELD is the water-temperature
  // range. This is a reusable field ontology synonym, not a per-fish answer.
  ...(asksTemperatureEquipmentNeed(question)?['temperatureRangeC']:[])];
 const terms=new Set<string>();
 for(const value of raw){
  let clean=normalize(value);
  for(const name of exactNames)clean=clean.replaceAll(normalize(name),'');
  if(!clean||common.has(clean))continue;
  for(const token of clean.split(/[-/;|]/u)){
   if(token.length>=2&&!common.has(token))terms.add(token);
  }
 }
 return {terms:[...terms].slice(0,8),names:exactNames};
};
const grams=(s:string,size:number)=>{
 const out=new Set<string>();
 if(s.length<size)return out;
 for(let i=0;i<=s.length-size;i++){
  const t=s.slice(i,i+size);
  if(t.length>=2&&!common.has(t))out.add(t);
 }
 return out;
};
const sourceForFocus=(u:AquariumRetrievalUnit)=>normalize([
 u.title.split('｜').slice(1).join(' '),
 ...u.metadata.topicTags,
 u.content,
 ...(u.metadata.corpus==='species_fact'?[]:[u.searchText]),
].join(' '));

/** Field-oriented overlap, not proof that source wording entails a claim. */
export const retrieveQuestionFirstKnowledge=(
 question:string,intent:AquaQuestionIntent,limit=12
):QuestionFirstRetrieval=>{
 const {terms,names:mentionedNames}=topicConcepts(question,intent);
 const reproductionSigns=asksSpeciesReproductiveSigns(question);
 const eligible:RankedUnit[]=[],pendingGaps:RankedUnit[]=[];
 const reasons:string[]=[];
 const seenEligible=new Set<string>();
 if(!terms.length)reasons.push('no_independent_topic_terms');
 for(const unit of canonicalAquariumRetrievalIndex){
  if(!['species_fact','care_action','care_guide_summary'].includes(unit.metadata.corpus))continue;
  if(unit.metadata.corpus==='species_fact'){
   // Species facts are attributes. Never use these to infer individual
   // disease causes, symptoms, diagnoses, or a stocking permission.
   if(intent.task!=='fact'||mentionedNames.length===0)continue;
   // Reproductive indicators require a reproduction fact, not an unrelated
   // reviewed social-territory fact with the word 繁殖 in its prose.
   if(reproductionSigns&&!unit.id.endsWith(':reproduction'))continue;
   // Reject the wrong species FIELD before it reaches the model: reviewed
   // social behavior is not evidence about diet, or vice versa.
   if(!fieldDirectlyAnswersQuestion(question,unit.id.split(':').at(-1)))continue;
   const label=normalize(unit.title.split('｜')[0]);
   if(!mentionedNames.some(n=>normalize(n)===label))continue;
  }
  const source=sourceForFocus(unit);
  let score=0;
  const matchedFocus:string[]=[];
  for(const term of terms){
   if(source.includes(term)){
    score+=term.length>=4?6:4;
    matchedFocus.push(term);
    continue;
   }
   // Only partial matching to FIND candidate passages; never license facts.
   const pieces=grams(term,term.length>=4?3:2);
   const matched=[...pieces].filter(g=>source.includes(g));
   const coverage=pieces.size?matched.length/pieces.size:0;
   if(coverage>=0.55&&matched.length>=1){
    score+=coverage*(term.length>=4?3:2);
    matchedFocus.push(term+'~');
   }
  }
  if(!matchedFocus.length||score<2)continue;
  if(unit.metadata.corpus==='species_fact')score+=1; // exact subject within a factual query
  if(unit.metadata.corpus==='care_guide_summary')score+=0.25;
  const row={unit,score:Math.round(score*100)/100,matchedFocus};
  if(unit.metadata.reviewStatus==='reviewed'
   &&unit.metadata.authorityUse==='direct_answer'
   &&unit.metadata.sourceOrigin==='canonical'
   &&(unit.metadata.evidenceSourceIds?.length??0)>0){
   if(!seenEligible.has(unit.id)){eligible.push(row);seenEligible.add(unit.id);}
  }else if(unit.metadata.reviewStatus!=='reviewed'){
   pendingGaps.push(row);
  }
 }
 const byRelevance=(a:RankedUnit,b:RankedUnit)=>b.score-a.score||a.unit.id.localeCompare(b.unit.id);
 eligible.sort(byRelevance);
 pendingGaps.sort(byRelevance);
 if(!eligible.length)reasons.push('no_directly_eligible_evidence_for_topic');
 if(pendingGaps.length)reasons.push('unreviewed_relevant_care_material_exists');
 return{
  eligible:eligible.slice(0,limit),pendingGaps:pendingGaps.slice(0,Math.min(6,limit)),
  reasons,
  reviewedIndexUnits:eligible.length,
 };
};

/**
 * Hybrid (Lexical + Local Ollama Dense Vector) version of question-first retrieval.
 * Preserves all species/facet/reviewStatus guards; falls back cleanly to lexical-only
 * if local Ollama embedding is unavailable or times out.
 */
export const retrieveQuestionFirstKnowledgeHybrid=async(
 question:string,intent:AquaQuestionIntent,limit=12,
):Promise<QuestionFirstRetrieval>=>{
 const base=retrieveQuestionFirstKnowledge(question,intent,limit);
 try{
  const hybrid=await runAquariumHybridRetrieval(question,{topK:limit,timeoutMs:1500});
  if(hybrid.mode!=='hybrid_dense_and_lexical'||hybrid.results.length===0)return base;

  const {names:mentionedNames}=topicConcepts(question,intent);
  const reproductionSigns=asksSpeciesReproductiveSigns(question);
  const eligible=[...base.eligible];
  const pendingGaps=[...base.pendingGaps];
  const seenEligible=new Set(eligible.map(x=>x.unit.id));
  const seenPending=new Set(pendingGaps.map(x=>x.unit.id));

  for(const hit of hybrid.results){
   const unit=hit.unit;
   if(seenEligible.has(unit.id)||seenPending.has(unit.id))continue;
   if(!['species_fact','care_action','care_guide_summary'].includes(unit.metadata.corpus))continue;
   if(hit.score<20)continue;

   if(unit.metadata.corpus==='species_fact'){
    if(intent.task!=='fact'||mentionedNames.length===0)continue;
    if(reproductionSigns&&!unit.id.endsWith(':reproduction'))continue;
    if(!fieldDirectlyAnswersQuestion(question,unit.id.split(':').at(-1)))continue;
    const label=normalize(unit.title.split('｜')[0]);
    if(!mentionedNames.some(n=>normalize(n)===label))continue;
   }

   const row:RankedUnit={
    unit,
    score:Math.round((hit.score/4)*100)/100,
    matchedFocus:['semantic_vector'],
   };
   if(unit.metadata.reviewStatus==='reviewed'
    &&unit.metadata.authorityUse==='direct_answer'
    &&unit.metadata.sourceOrigin==='canonical'
    &&(unit.metadata.evidenceSourceIds?.length??0)>0){
    eligible.push(row);
    seenEligible.add(unit.id);
   }else if(unit.metadata.reviewStatus!=='reviewed'){
    pendingGaps.push(row);
    seenPending.add(unit.id);
   }
  }

  const byRelevance=(a:RankedUnit,b:RankedUnit)=>b.score-a.score||a.unit.id.localeCompare(b.unit.id);
  eligible.sort(byRelevance);
  pendingGaps.sort(byRelevance);

  const reasons=base.reasons.filter(r=>
   !(r==='no_directly_eligible_evidence_for_topic'&&eligible.length>0)
   &&!(r==='unreviewed_relevant_care_material_exists'&&pendingGaps.length===0)
  );
  if(!eligible.length&&!reasons.includes('no_directly_eligible_evidence_for_topic'))
   reasons.push('no_directly_eligible_evidence_for_topic');
  if(pendingGaps.length&&!reasons.includes('unreviewed_relevant_care_material_exists'))
   reasons.push('unreviewed_relevant_care_material_exists');

  return{
   eligible:eligible.slice(0,limit),
   pendingGaps:pendingGaps.slice(0,Math.min(6,limit)),
   reasons,
   reviewedIndexUnits:eligible.length,
  };
 }catch{
  return base;
 }
};
