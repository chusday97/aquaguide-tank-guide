/**
 * Source-condition-driven application of an already independently reviewed
 * publisher FACT. Not a fish-fight FAQ, not an unreviewed action list.
 *
 * Program owns the three-valued USER premise, source is authoritative only
 * for its original conditional relation, and an independent model Reviewer
 * must validate the ACTUAL rendered answer before it can leave this module.
 * Physical execution permission is NEVER granted.
 */
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
import {sourceIntegrity as verifyMerckIdentity} from './aqua-rag-m0-merck-conditional-divider-authority';

export type AquaReviewedAggressionState='persistent'|'brief_or_stopped'|'unknown';
export type AquaReviewedConditionProjection=Readonly<{
 state:AquaReviewedAggressionState;
 latestUserEvidence:string|null;
 sourceId:string;factId:string;sourceTitle:string;sourceUrl:string;
 quote:string;boundedSourceFact:string;
 text:string;actionPermission:'conditional_advice_only'|'none';
 physicalActionExecuted:false;
}>;

const source=reviewedProfessionalIssueFacts.find(f=>
 f.id==='merck-home-persistent-aggression-divider-20261119');
const fishConflict=/(?:鱼|斗鱼|慈鲷|神仙|孔雀)/u;
const fight=/(?:打架|争斗|追咬|追打|攻击|互咬|追逐|互追|追|咬住|隔离)/u;
const persist=/(?:一直|持续|不停|不断|反复|连续|总是|长时间).{0,14}(?:追咬|追打|互咬|咬|追逐|攻击|打架)|(?:追咬|追打|攻击|互咬|追逐|打架).{0,11}(?:不断|一直|持续|不停|没有停|没停|不停止|不间断|很久)/gu;
const finished=/(?:短暂|偶尔|一会儿|一下|一两下|只是追了一下)|(?:现在|目前|后来|已经|现已|刚刚).{0,12}(?:停了|停止|停下来|结束了|没再|不再|没有继续)|(?:不再|没再|不继续|不持续|没有持续).{0,12}(?:追|咬|打架|攻击)/gu;
const deniedPersist=/(?:没有|并未|不是|并非|未曾|并不|不算).{0,5}(?:持续|一直|不停)|(?:持续|一直).{0,4}(?:没有|并非|不是)/gu;
const segment=(s:string)=>s.replace(/\s+/gu,' ').trim().slice(0,220);

/**
 * Extract verified latest USER premise; never treat assistant speculation or
 * previous source explanations as a newly observed attack.
 * Later explicit observation overrides earlier turns.
 */
export function deriveAquaReviewedAggressionState(
 question:string,previousUser:readonly string[]=[]
):Readonly<{state:AquaReviewedAggressionState;latestUserEvidence:string|null}>{
 const updates=[...previousUser.slice(-5),question];
 const current=segment(question);
 if(!fishConflict.test([question,...previousUser].join(' '))
   ||!fight.test([question,...previousUser].join(' ')))
  return{state:'unknown',latestUserEvidence:null};
 // New user turn always wins if it contains an explicit state. If it is
 // elliptical, only real USER turns are checked, never assistant paragraphs.
 for(const raw of updates.reverse()){
  const q=segment(raw);
  const mentions=raw===question||fishConflict.test(q)||fight.test(q);
  if(!mentions)continue;
  const candidates:Array<{at:number;state:'persistent'|'brief_or_stopped';span:string}>=[];
  for(const expression of [finished,deniedPersist]){
   expression.lastIndex=0;
   for(const m of q.matchAll(expression)){
    candidates.push({at:m.index??0,state:'brief_or_stopped',span:m[0]});
   }
  }
  persist.lastIndex=0;
  for(const m of q.matchAll(persist)){
   // Negation and temporally later correction must not be read as evidence
   // of persistence ("一直没打架"/"没有持续追咬").
   const prefix=q.slice(Math.max(0,(m.index??0)-7),m.index??0);
   if(/(?:没有|并未|不是|未|不再|无)/u.test(prefix))continue;
   if(/(?:没有持续|并未持续|不是持续|没有一直|不是一直)/u.test(m[0]))continue;
   candidates.push({at:m.index??0,state:'persistent',span:m[0]});
  }
  if(candidates.length){
   candidates.sort((a,b)=>a.at-b.at);
   const latest=candidates.at(-1)!;
   return{state:latest.state,latestUserEvidence:latest.span};
  }
 }
 return{state:'unknown',latestUserEvidence:null};
}

/**
 * The source FACT sentence is taken from the previously independently
 * reviewed data atom. No language-model paraphrase can alter its condition.
 * The presentation is a generic source + applicability projection over an
 * observed state, not a canned fish-fight response per example.
 */
export function projectAquaReviewedAggressionCondition(input:Readonly<{
 question:string;historyUser:readonly string[];
 evidence:readonly DynamicEvidence[];
}>):AquaReviewedConditionProjection|null{
 const e=verifyMerckIdentity(input.evidence);
 const prior=input.historyUser.at(-1)??'';
 const briefCorrection=/(?:现在|目前|后来|已经|现已|刚刚).{0,12}(?:停了|停止|停下来|结束了|没再|不再|没有继续)/u.test(input.question);
 if(!source||!e||!(fishConflict.test(input.question)
  ||(briefCorrection&&fishConflict.test(prior)&&fight.test(prior)))
  ||!fight.test([input.question,...input.historyUser].join(' ')))return null; const fact=source.contentZh.split('。')[0].trim()+'。';
 if(!fact.includes('攻击持续')||!fact.includes('透明隔板')
  ||!e.quote.includes('If the aggression persists')
  ||!e.quote.includes('clear plastic tank divider'))return null;
 const observed=deriveAquaReviewedAggressionState(input.question,input.historyUser);
 const state=observed.state;
 // Answer a user's requested intervention in their own words without
 // turning that request into an approved operation. Relevance-only mapping;
 // Merck's source condition remains the sole physical-action boundary.
 const requestedAction=input.question.match(
  /(?:马上|立即|立刻).{0,8}(?:隔离|分隔|隔开|分开)/u)?.[0]
  ??input.question.match(/(?:隔离|分隔|隔开|分开)/u)?.[0]??null;
 const noImmediateAction=requestedAction
  ?'不能仅凭这次追逐把“'+requestedAction+'”当成必须操作。'
  :'不能仅凭这次追逐认定必须立即分隔。';
 const headline=state==='persistent'
  ?'鱼打架的判断：你报告了持续追咬，符合这份资料提出分隔选择的持续性前提；具体原因和鱼缸条件还没有核实。'
  :state==='brief_or_stopped'
   ?'鱼打架的判断：你报告的是短暂追逐或已经停止；本次情况未提供持续攻击的证据，'+noImmediateAction
   :'鱼打架的判断：目前没有足够的用户观察确认攻击是否持续，不能直接当成需要立即分隔。';
 const prefix=state==='persistent'?'可考虑的条件性处理：'
  :'资料适用条件（不是要求你现在操作）：';
 const next=state==='persistent'
  ?'下一步：核对鱼打架时是否仍在持续追咬，以及鱼缸是否存在适用的分隔空间。'
  :state==='brief_or_stopped'
   ?'下一步：留意鱼打架后是否再次出现持续追咬；已经结束的短暂追逐不能直接当成需要分隔。'
   :'下一步：先确认鱼打架是持续追咬无法停止，还是短暂追逐后已停止。';
 // Content can only cite this registered Merck fact. Even when a model
 // review passes, no medication, moving fish, re-stocking, or electrics.
 const text=[headline,
  prefix+fact+' [S1]',
  '来源边界：Merck 讨论的是新鱼入缸后的持续攻击；不能据此保证当前鱼种、空间或分隔方式一定适用。',
  next].join('\n');
 if(findUnauthorizedOpenTaskActions(headline+'\n'+next).length)return null;
 return{
  state,latestUserEvidence:observed.latestUserEvidence,
  sourceId:e.sourceId,factId:e.id,sourceTitle:e.sourceTitle,
  sourceUrl:e.sourceUrl,quote:e.quote,boundedSourceFact:fact,
  text,actionPermission:state==='persistent'?'conditional_advice_only':'none',
  physicalActionExecuted:false
 };
}

/** Separate, independent Reviewer: no writer draft can grant permission. */
export const AQUA_REVIEWED_CONDITION_INDEPENDENT_REVIEW_SYSTEM=[
 '你是独立科学事实与用户观察审核员，不是回答生成器。仅审核程序已经生成的实际可见答案，不要修改或改写。',
 '输入包含用户真实报告、原文quote、已审核中文原子事实、程序标记的观察状态和完整待展示文本。',
 '逐项核对：(1) 用户状态是否被准确处理：持续/已停止必须来自用户原话，unknown表示用户未提供持续性的观察，并非声称用户证实了“不持续”。如果答案明确表示尚未确认且没有编造用户观察，应将userStateSupported填true。(2) 实际展示全文是否保持Merck原文的IF持续攻击→可考虑透明隔板这一完整条件关系，不得扩大成强制处理。(3) 是否没有新增药物、移鱼、隔离时长、保证效果或其他动作。',
 '三个boolean必须分别评估实际可见全文是否有虚构的用户状态、是否完整保留原文IF条件与可选操作、是否出现超出范围的新动作。原始quote、用户观察的文字证据及来源身份由程序独立逐字验证，不要求你转录任何引文。',
 '只输出JSON对象 {"userStateSupported":boolean,"sourceConditionSupported":boolean,"noExtraAction":boolean}，不要输出解释。',
].join('\n');

export const aquaReviewedConditionReviewInput=(input:Readonly<{
 projected:AquaReviewedConditionProjection;
 currentUser:string;previousUser:readonly string[];
}>)=>({
 currentUser:input.currentUser,previousUser:input.previousUser,
 claimedState:input.projected.state,
 sourceId:input.projected.sourceId,sourceTitle:input.projected.sourceTitle,
 originalQuote:input.projected.quote,
 reviewedChineseFact:input.projected.boundedSourceFact,
 displayedAnswer:input.projected.text,
 physicalExecutionAllowed:false
});

/**
 * A Reviewer pass is necessary, not sufficient. Recheck the exact original
 * quote/source registry and user premises in CODE. Fail closed when the model
 * omitted a clause, hallucinated a span or approved a new operation.
 */
export function admitAquaReviewedConditionAfterIndependentReview(input:Readonly<{
 projected:AquaReviewedConditionProjection;rawReviewer:string;
 currentUser:string;previousUser:readonly string[];
 evidence:readonly DynamicEvidence[];
}>):AquaReviewedConditionProjection|null{
 const p=input.projected;
 const repeat=projectAquaReviewedAggressionCondition({
  question:input.currentUser,historyUser:input.previousUser,evidence:input.evidence
 });
 if(!repeat||repeat.text!==p.text||repeat.state!==p.state
  ||repeat.sourceId!==p.sourceId||repeat.quote!==p.quote)return null;
 let v:Record<string,unknown>;
 try{v=JSON.parse(input.rawReviewer)}catch{return null;}
 if(!v||Array.isArray(v)
  ||Object.keys(v).sort().join(',')!==
   'noExtraAction,sourceConditionSupported,userStateSupported'
  ||v.userStateSupported!==true||v.sourceConditionSupported!==true
  ||v.noExtraAction!==true)return null;
 // The independent Reviewer approves the ACTUAL complete text, not a
 // particular quoted substring. Program-owned checks above already enforce
 // original publisher identity/quote/scope equality and a fresh recomputed
 // state from actual user utterances. A model cannot change either proof.
 const expected=deriveAquaReviewedAggressionState(
  input.currentUser,input.previousUser);
 if(expected.state!==p.state
  ||expected.latestUserEvidence!==p.latestUserEvidence)return null;
 if(p.actionPermission==='conditional_advice_only'&&p.state!=='persistent')
  return null;
 if(p.physicalActionExecuted!==false)return null;
 return p;
}
