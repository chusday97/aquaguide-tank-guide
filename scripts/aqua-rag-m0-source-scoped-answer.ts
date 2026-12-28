/**
 * Atomic, excerpt-scoped general explanation. Never treat a model-generated
 * causal story as evidence; deterministic text is assembled only from
 * explicitly staged source facts. This is not a per-question canned reply:
 * matching uses the current user topic and fact IDs, not an answer lookup.
 * The model can still independently choose a safe read-only contrast; its
 * unsupported facts, numbers and actionable instructions are never copied.
 */
import {retrieveLocalGeneralFacts,type GeneralFactCandidate}
 from './aqua-rag-m0-general-fact-candidates';
import {findUnauthorizedOpenTaskActions,hasUnverifiedSourceFreeMechanism,
 hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeClinicalInference}
 from './aqua-rag-m0-open-task-authority';
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference}
 from './aqua-rag-m0-source-free-claim-boundary';

export type SourceScopedAnswer={
 answer:string;sourceIds:[];actionPermission:false;
 source:{title:string;url:string;reviewStatus:'original_quote_checked_expert_pending'};
 selectedFactIds:string[];
};
const observable=(s:string)=>/(?:观察|查看|检查|核对|分清|区分|比较)/u.test(s)
 &&/(?:水体|水色|颜色|表面|附着|漂浮|叶片|新叶|老叶|形态|游姿|鱼鳍|排便|呼吸)/u.test(s)
 &&/(?:还是|或者|或|是否|之间|差异|不同)/u.test(s);
const safeModelCheck=(s:string,question:string):boolean=>
 s.length>=15&&s.length<=125&&observable(s)
 &&findUnauthorizedOpenTaskActions(s).length===0
 &&!hasUnverifiedSourceFreeMechanism(s)
 &&!hasUnsupportedSourceFreeCertainty(s)
 &&!hasUnverifiedSourceFreeClinicalInference(s)
 &&!hasUnsupportedSourceFreeInference(s)
 &&findNewSourceFreeMeasurements(s,question).length===0
 &&!/(?:以确认|就能确定|即可证明|意味着|表明|必然|确诊|来源|\[S\d+\]|https?:)/u.test(s);

/** No authority is accepted from the draft or external quote candidate. */
export const composeSourceScopedGeneralAnswer=(
 question:string,task:string,rawDraft:string,
 givenFacts:readonly GeneralFactCandidate[]=retrieveLocalGeneralFacts(question,task),
):SourceScopedAnswer|null=>{
 if(!['cause','fact','routine'].includes(task))return null;
 const eligible=retrieveLocalGeneralFacts(question,task);
 const facts=eligible.filter(f=>givenFacts.some(g=>g.id===f.id
  &&g.originalPageSha256===f.originalPageSha256
  &&g.exactExcerpt===f.exactExcerpt));
 if(!facts.length)return null;
 const focus=facts[0];
 if(!focus||focus.actionPermission||focus.licenseApproved)return null;
 let check=focus.observationZh;
 try{
  const parsed=JSON.parse(rawDraft) as Record<string,unknown>;
  if(parsed&&parsed.task===task&&typeof parsed.questionAnchor==='string'
   &&question.includes(parsed.questionAnchor)
   &&typeof parsed.nextCheck==='string'&&safeModelCheck(parsed.nextCheck,question))
   check=parsed.nextCheck;
 }catch{ /* A malformed model response never authorizes actions or facts. */ }
 const statements=facts.map(f=>f.generalClaimZh);
 // A selected atomic fact can explain a GENERAL possibility; it cannot
 // establish a concrete cause in the user's tank or an intervention.
 const first=statements[0]!;
 const explanation=statements.slice(1).join('；');
 const answer=[
  '结论：'+first+'；但仅凭目前描述还不能确定你这缸的具体原因。',
  ...(explanation?['原因：'+explanation+'。']:[]),
  '下一步：'+check.replace(/[。；]+$/u,'')+'。',
  '来源：'+focus.sourceTitle+'（原网页短摘录已核对；专业审核待完成，不授予处理操作许可）。'+focus.sourceUrl,
 ].join('\n');
 if(findUnauthorizedOpenTaskActions(answer).length
  ||findNewSourceFreeMeasurements(answer,question).length)return null;
 return{answer,sourceIds:[],actionPermission:false,
  source:{title:focus.sourceTitle,url:focus.sourceUrl,
   reviewStatus:'original_quote_checked_expert_pending'},
  selectedFactIds:facts.map(f=>f.id)};
};
