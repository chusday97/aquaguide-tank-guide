/**
 * Narrow, source-scoped display authorization for ONE non-medicinal action:
 * Merck's CLEAR PLASTIC DIVIDER as an OPTION IF AGGRESSION PERSISTS.
 *
 * This is NOT an override for the independent fact Reviewer, a physical
 * execution permission, or a review of the other pending care_18 actions.
 * An uncertain user scenario receives a conditional option, never an
 * instruction to act immediately. Merck's actual section is "Adding Fish";
 * applicability to established tankmates must NOT be asserted.
 */
import {createHash} from 'node:crypto';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {getKnowledgeSource} from '../src/modules/knowledge/knowledgeSources';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {splitAquaClaimClauses} from './aqua-rag-m0-atomic-entailment';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';

const merck=reviewedProfessionalIssueFacts.find(x=>
 x.id==='merck-home-persistent-aggression-divider-20261119');
const expectedQuote='If the aggression persists, the fish can be separated with a clear plastic tank divider.';
const expectedUrl='https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish';
const hash=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
export const sourceIntegrity=(facts:readonly DynamicEvidence[])=>{
 if(!merck||merck.originalQuote!==expectedQuote
  ||merck.sourceUrl!==expectedUrl||merck.publisher!=='Merck Veterinary Manual'
  ||merck.locator!=='Adding Fish — persistent aggression paragraph'
  ||merck.condition!=='persistent_aggression'
  ||merck.actionScope!=='conditional_nonmedicinal_partition_only'
  ||!merck.positiveEntailed||!merck.falseAbsoluteRejected)return null;
 const e=facts.find(e=>e.id===merck.id);
 const registered=getKnowledgeSource(merck.sourceId);
 if(!e||e.sourceId!==merck.sourceId||e.sourceUrl!==expectedUrl
  ||e.publisher!==merck.publisher||e.sourceTitle!==merck.sourceTitle
  ||e.quote!==expectedQuote||hash(e.quote)!==hash(expectedQuote)
  ||e.boundedZh!==merck.contentZh||e.visibleWhen!==merck.condition
  ||e.facet!=='observable'||e.sourceRelationApproved
  ||!registered||registered.reviewStatus!=='reviewed'
  ||registered.url!==expectedUrl||registered.publisher!==merck.publisher)
  return null;
 return e;
};
type Decision={claimIndex:number;partIndex:number;text:string;
 support:string;quoteSpan:string;scopeSpan:string};
export type AquaConditionalDividerApproval=Readonly<{
 text:string;sourceId:string;factId:string;
 permission:'conditional_advice_only';
 persistentConfirmedByUser:boolean;
 briefOrStoppedReported:boolean;
 actionExecuted:false;
}>;

const sustained=(s:string)=>
 /(?:(?:持续|一直|不停|不断|反复|长时间|总是).{0,12}(?:攻击|追咬|追打|互咬|咬|打架)|(?:攻击|追咬|追打|打架|互咬).{0,9}(?:持续|不停|不止|不断|很久))/u.test(s);
const stopped=(s:string)=>
 /(?:只(?:有|是)|仅仅|偶尔|短暂|一两下).{0,18}(?:追|攻击|打架|咬)|(?:追|打架|攻击).{0,16}(?:已停止|就停|已经停|结束了|停了)/u.test(s);
const unapprovedExtra=/(?:立即|立刻|马上|必须|务必|无条件|任何鱼|所有鱼|保证|绝对|永久|暂时|药|盐|治疗|加鱼|放鱼|换水|扔掉|移走|捞出|捞走|放回|重新混养|重排|隔离盒|隔离缸|自行安装|电线|断电|电器)/u;
const conditions=(s:string)=>/^(?:如果|若|假如|当|在)/u.test(s.trim())
 &&sustained(s)
 &&/(?:透明塑料?隔板|透明隔板)/u.test(s)
 &&/(?:分开|隔开|分隔)/u.test(s)
 &&/(?:可考虑|可以考虑|可以使用|可使用|可用|可以用)/u.test(s)
 &&!unapprovedExtra.test(s);

/** Must be called ONLY after original Writer and an INDEPENDENT model
 * Reviewer returned decisions. It never fabricates a new draft or edits it.
 */
export function approveAquaMerckConditionalDivider(input:Readonly<{
 question:string;historyUser:readonly string[];
 rawWriter:string;rawIndependentReview:string;
 evidence:readonly DynamicEvidence[];
}>):AquaConditionalDividerApproval|null{
 const evidence=sourceIntegrity(input.evidence);
 if(!evidence||!/(?:鱼|斗鱼|神仙|慈鲷|鹦鹉|孔雀)/u.test(input.question)
  ||!/(?:打架|争斗|追咬|追打|攻击|互咬|追逐|欺负)/u.test(
    [input.question,...input.historyUser].join(' ')))return null;
 const clauses=splitAquaClaimClauses(input.rawWriter);
 if(!clauses)return null;
 let writer:{claims?:{factId:string;kind:string;text:string}[]};
 let reviewer:{decisions?:Decision[]};
 try{writer=JSON.parse(input.rawWriter);reviewer=JSON.parse(input.rawIndependentReview)}
 catch{return null;}
 if(!Array.isArray(writer.claims)||!Array.isArray(reviewer.decisions)
  ||reviewer.decisions.length!==clauses.length)return null;
 for(const [i,part] of clauses.entries()){
  const decision=reviewer.decisions[i];
  if(!decision||decision.claimIndex!==part.claimIndex
   ||decision.partIndex!==part.partIndex||decision.text!==part.text
   ||!['source','user_only','unsupported'].includes(decision.support)
   ||typeof decision.quoteSpan!=='string'||typeof decision.scopeSpan!=='string')
   return null;
 }
 for(let i=0;i<writer.claims.length;i++){
  const claim=writer.claims[i];
  if(claim.factId!==merck!.id||claim.kind!=='observation'
   ||claim.text.length>135||claim.text.length<22
   ||!conditions(claim.text))continue;
  const parts=clauses.filter(p=>p.claimIndex===i);
  // A source-only condition plus ONE scoped action, no appended claims.
  if(parts.length<1||parts.length>2)continue;
  const decisions=parts.map(p=>reviewer.decisions!.find(d=>
    d.claimIndex===p.claimIndex&&d.partIndex===p.partIndex)!);
  const actionParts=parts.filter(p=>/(?:透明隔板|透明塑料隔板)/u.test(p.text)
    &&/(?:分开|隔开|分隔)/u.test(p.text));
  if(actionParts.length!==1)continue;
  const actionDecision=decisions[parts.indexOf(actionParts[0])];
  if(actionDecision.support!=='source'
   ||!actionDecision.quoteSpan
   ||!expectedQuote.includes(actionDecision.quoteSpan)
   ||!actionDecision.quoteSpan.includes('clear plastic tank divider')
   ||!actionDecision.scopeSpan
   ||!merck!.contentZh.includes(actionDecision.scopeSpan)
   ||!actionDecision.scopeSpan.includes('透明隔板'))continue;
  if(parts.some(p=>unapprovedExtra.test(p.text)))continue;
  // The condition must be present in this exact model-written sentence,
  // AND in the original quote. "user_only" is NOT evidence that the user
  // confirmed persistence; the publisher quote independently supplies it.
  if(!expectedQuote.startsWith('If the aggression persists'))continue;
  // Strictly scoped exception: this precise conditional divider sentence
  // is the ONLY physical recommendation allowed. Never clear a global guard.
  const prohibited=findUnauthorizedOpenTaskActions(claim.text);
  if(prohibited.some(p=>!conditions(p)&&!/透明.*隔板/u.test(p)))continue;
  const recent=[...input.historyUser,input.question].join(' ');
  const confirmed=sustained(recent)&&!stopped(input.question);
  return{
   text:claim.text.replace(/[。；;]+$/u,'')+'。',
   sourceId:merck!.sourceId,factId:merck!.id,
   permission:'conditional_advice_only',
   briefOrStoppedReported:stopped(input.question)&&!confirmed,
   persistentConfirmedByUser:confirmed,actionExecuted:false
  };
 }
 return null;
}
