/**
 * G3 source-causal binding, from OFFLINE batch review only.
 * Neither source review nor Qwen may grant drug/water-change/electrical rights.
 * The exact publisher snapshot is compared during offline review, not fetched
 * during a question. Runtime verifies the independent batch ledger against the
 * staged case IDs, quote hash, article sha256 and pending permissions.
 */
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {retrieveAquaProfessionalGuideTopicHints} from './aqua-rag-m0-professional-guide-topic-retrieval';

const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
type Evidence={id:string;shortOriginalExcerpt:string;sectionSha256:string};
type StageCase={id:string;title:string;sourceId:'tetra'|'aqueon';
 source:{publisher:string;url:string;originalHtmlSha256:string};
 candidateCauses:Evidence[];reviewStatus:string;authorizedOperations:unknown[];
 actionCandidatesHold:Array<{permission:'HOLD';visibleToModel:false}>};
type Stage={type:string;cases:StageCase[];sourceSnapshots:Array<{url:string;sha256:string}>;
 permissions:{sourceFacts:string;physicalActions:string}};
type Decision={evidenceId:string;status:string;originalExcerpt?:string;originalRelation?:string;
 sourceShortQuoteSha256?:string;boundedZh?:string;visibleCondition?:string;readOnlyCheck?:string;
 reviewScope?:string;expertSigned?:boolean;actionPermission?:boolean;licenseReviewed?:boolean};
type ReviewCase={caseId:string;title:string;sourceId:string;publisher:string;url:string;
 originalHtmlSha256:string;originalEvidenceDecisions:Decision[];
 actionCandidatesHold:number;expertSigned:false;authorisedPhysicalActions:false};
type Audit={schemaVersion:number;type:string;stageSourceSha256:string;
 sourceSnapshots:Array<{url:string;sha256:string}>;reviewedCases:ReviewCase[];
 summary:{cases:number;totalCandidates:number;sourceBoundRelations:number;hold:number;actionHold:number};
 actionPermission:string;expertScientificSignoff:false;copyrightPermission:string};

const sourcePath=new URL('../evals/aquarium-qa/AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json',import.meta.url);
const auditPath=new URL('../evals/aquarium-qa/AQUA_PROFESSIONAL_CAUSAL_SOURCE_AUDIT.json',import.meta.url);
export type AquaReviewedProfessionalCause={
 id:string;caseId:string;caseTitle:string;sourceId:string;publisher:string;
 sourceUrl:string;originalPageSha256:string;originalQuote:string;boundedStatementZh:string;
 visibleCondition:string;readOnlyCheck:string;expertSigned:false;actionPermission:false;
 scopeEvidence:'original_quote_supported_not_expert_signed';userConditionConfirmed:boolean;
};
const conditions:Record<string,(text:string)=>boolean>={
 new_aquarium_cloudy_water:(text)=>/(?:刚开|新开|开缸|刚建|新建|新缸|刚设|才运行|刚启动)/u.test(text)
   &&/(?:鱼缸|缸水|水|浑浊|混浊|发白|新缸)/u.test(text),
 fish_clamped_fins:(text)=>/(?:夹鳍|缩鳍|鳍夹|鱼鳍夹紧|鱼鳍收拢|鳍不展开)/u.test(text),
 algae_growth:(text)=>/(?:藻类|长藻|爆藻|绿藻|褐藻|藻增多|藻爆发|过多的藻)/u.test(text)
};
const topicMatch=(text:string,prior:readonly string[])=>{
 const current=text.trim();
 if(!current)return'';
 const followup=/^(?:补充[：:]?|我(?:看到|发现|观察到|确认)|这次|后来)/u.test(current);
 return current+(followup?' '+prior.slice(-2).join(' '):'');
};
const load=():{stage:Stage;audit:Audit}|null=>{
 try{
  const stageRaw=readFileSync(sourcePath,'utf8'),stage=JSON.parse(stageRaw) as Stage;
  const audit=JSON.parse(readFileSync(auditPath,'utf8')) as Audit;
  if(stage.type!=='PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED'
    ||stage.permissions.sourceFacts!=='PENDING_INDEPENDENT_REVIEW'
    ||stage.permissions.physicalActions!=='HOLD'
    ||audit.type!=='ORIGINAL_RELATION_BOUNDED_NOT_EXPERT_SIGNED'
    ||audit.schemaVersion!==1||sha(stageRaw)!==audit.stageSourceSha256
    ||audit.actionPermission!=='HOLD_INDEPENDENT_AUTHORIZATION'
    ||audit.expertScientificSignoff!==false
    ||audit.copyrightPermission!=='PENDING_REVIEW')return null;
  if(stage.cases.length!==audit.reviewedCases.length
   ||stage.cases.length!==audit.summary.cases
   ||JSON.stringify(stage.sourceSnapshots)!==JSON.stringify(audit.sourceSnapshots))return null;
  for(const original of stage.cases){
   const reviewed=audit.reviewedCases.find(x=>x.caseId===original.id);
   if(!reviewed||reviewed.title!==original.title||reviewed.sourceId!==original.sourceId
     ||reviewed.publisher!==original.source.publisher||reviewed.url!==original.source.url
     ||reviewed.originalHtmlSha256!==original.source.originalHtmlSha256
     ||reviewed.expertSigned!==false||reviewed.authorisedPhysicalActions!==false
     ||reviewed.actionCandidatesHold!==original.actionCandidatesHold.length
     ||original.reviewStatus!=='STAGED_NOT_SCIENTIFICALLY_APPROVED'
     ||original.authorizedOperations.length!==0
     ||original.actionCandidatesHold.some(x=>x.permission!=='HOLD'||x.visibleToModel!==false)
     ||reviewed.originalEvidenceDecisions.length!==original.candidateCauses.length)return null;
   for(const decision of reviewed.originalEvidenceDecisions){
    const source=original.candidateCauses.find(c=>c.id===decision.evidenceId);
    if(!source)return null;
    if(decision.status==='SOURCE_RELATION_BOUNDED_EXPERT_PENDING'){
     if(!decision.originalExcerpt||decision.originalExcerpt!==source.shortOriginalExcerpt
       ||decision.sourceShortQuoteSha256!==sha(source.shortOriginalExcerpt)
       ||!decision.originalRelation||!decision.originalExcerpt.toLowerCase()
         .replaceAll('’',"'").includes(decision.originalRelation.toLowerCase().replaceAll('’',"'"))
       ||!decision.boundedZh||!decision.visibleCondition
       ||!conditions[decision.visibleCondition]||!decision.readOnlyCheck
       ||decision.expertSigned!==false||decision.actionPermission!==false
       ||decision.licenseReviewed!==false)return null;
    }else if(decision.status!=='HOLD_UNREVIEWED_OR_NOT_CAUSAL')return null;
   }
  }
  return {stage,audit};
 }catch{return null;}
};
/** No publisher fetch, LLM ranking, source permission, or action permission. */
export const retrieveAquaProfessionalSourceBoundCauses=(
 question:string,priorUserQuestions:readonly string[]=[],limit=3
):AquaReviewedProfessionalCause[]=>{
 const data=load();if(!data)return[];
 const allUser=topicMatch(question,priorUserQuestions);
 const hints=retrieveAquaProfessionalGuideTopicHints(question,priorUserQuestions,3);
 if(!hints.length)return[];
 const out:AquaReviewedProfessionalCause[]=[];
 for(const hint of hints){
  const c=data.stage.cases.find(c=>c.id===hint.id);
  const review=data.audit.reviewedCases.find(c=>c.caseId===hint.id);
  if(!c||!review)continue;
  for(const decision of review.originalEvidenceDecisions){
   if(decision.status!=='SOURCE_RELATION_BOUNDED_EXPERT_PENDING')continue;
   const visible=decision.visibleCondition!;
   if(visible==='fish_clamped_fins'&&!conditions[visible](allUser))continue;
   if(visible==='algae_growth'&&!conditions[visible](allUser))continue;
   // New-aquarium causal scope is still useful as a CONDITIONAL possibility
   // for first-turn cloudy-water questions before newness is confirmed.
   out.push({
    id:decision.evidenceId,caseId:c.id,caseTitle:c.title,sourceId:c.sourceId,
    publisher:review.publisher,sourceUrl:review.url,
    originalPageSha256:review.originalHtmlSha256,
    originalQuote:decision.originalExcerpt!,boundedStatementZh:decision.boundedZh!,
    visibleCondition:visible,readOnlyCheck:decision.readOnlyCheck!,
    expertSigned:false,actionPermission:false,
    scopeEvidence:'original_quote_supported_not_expert_signed',
    userConditionConfirmed:conditions[visible](allUser)
   });
  }
 }
 return out.sort((a,b)=>Number(b.userConditionConfirmed)-Number(a.userConditionConfirmed))
  .slice(0,Math.min(3,Math.max(0,limit)));
};
export const renderAquaProfessionalCausalAnswer=(
 question:string,facts:readonly AquaReviewedProfessionalCause[],
 priorUserQuestions:readonly string[]=[]
):{text:string;sourceUrls:string[];usedFacts:AquaReviewedProfessionalCause[]}|null=>{
 if(!facts.length)return null;
 const urls=[...new Set(facts.map(f=>f.sourceUrl))];
 const confirmed=facts.some(f=>f.visibleCondition==='new_aquarium_cloudy_water'
   &&f.userConditionConfirmed);
 const chosen=facts[0];
 // User-reported ABSENCE is a fact about this observation, not a symptom
 // present in the animal. Preserve it explicitly so the first conclusion
 // answers the entire question without importing a negated disease sign.
 const userClauses=question.split(/[，,。；;！!?]/u).map(s=>s.trim()).filter(Boolean);
 const absent=userClauses.filter(s=>/^(?:但|但是|并且|且)?(?:没有|未见|没见|没看到|未发现|看不到|并无|没有看到)/u.test(s));
 const observed=userClauses[0]??'';
 const userBoundary=absent.length&&observed.length<=65
  ?'你报告了「'+observed+'」，同时明确「'+absent.slice(0,2).join('；')+'」。'
  :'';
 const marker=(f:AquaReviewedProfessionalCause)=>
  '[S'+(urls.indexOf(f.sourceUrl)+1)+']';
 const lead=chosen.boundedStatementZh+' '+(chosen.userConditionConfirmed
  ?'这与已报告的现象或背景相符，但仍不能确诊当前鱼缸。'
  :'它是有前提的一种可能性，尚未确认该前提适用。')+' '+marker(chosen);
 const second=facts.slice(1).map(f=>'- '+f.boundedStatementZh
  +' '+(f.userConditionConfirmed?'当前现象符合其讨论范围。':'还需核对其适用条件。')
  +' '+marker(f));
 const next=confirmed
  ?'观察水体浑浊是否在设备正常运行时自然变化，并记录变化范围和时间；不改变过滤或增氧。'
  :chosen.readOnlyCheck;
 return {text:[
  '直接回答：'+(confirmed&&priorUserQuestions.length?'结合你补充的新缸背景，':'')+userBoundary+lead,
  ...(second.length?['其他有原文支持的方向（非概率排名）：',...second]:[]),
  '下一步：'+next,
  '来源边界：依据原文的条件性解释，尚未获专家签核，不能作为确诊或实体操作许可。'
 ].join('\n'),sourceUrls:urls,usedFacts:[...facts]};
};
