/**
 * G3 experimental, source-gated comparison of a user's latest observation
 * against a previous READ-ONLY check. This describes evidence about a SIGN,
 * never estimates a clinical cause's probability or grants an action.
 * Prior assistant prose may supply the conversational check only; it is NOT
 * source evidence. Current-turn four-axis APPROVED claims are mandatory.
 */
import {admitAquaG3DiscriminatingCheck} from './aqua-rag-m0-discriminating-next-check';
/** A new USER sign observation can be acknowledged without inventing an
 * unsupported causal probability update. This is discourse, not evidence;
 * only use it when a new-turn Publisher sign was independently accepted.
 * Do NOT mistake a repeated sign for a confirmed cause. */
export function renderAquaG3SourceLimitedSignUpdate(args:{
 currentUser:string;previousUser:string;previousAssistant:string;
 independentlyApprovedSign:boolean;
}):string|null{
 if(!args.independentlyApprovedSign||!args.previousUser||!args.previousAssistant
  ||!/(?:^(?:补充|更新|刚才)|我(?:还|又)?发现|后来我(?:看到|注意到))/u.test(args.currentUser)
  ||!/(?:改变.{0,8}判断|更支持|会削弱|排除|证明|是否说明|意味着|应(?:该)?怎么理解)/u.test(args.currentUser))return null;
 const observed=args.currentUser.replace(/^(?:补充(?:说明)?|更新|刚才)[：:]?/u,'')
  .split(/[。！？?!]/u)[0].trim().slice(0,105);
 if(observed.length<8)return null;
 return '新观察如何影响判断：你补充了「'+observed+'」。本轮核验的来源仍支持上面的可能迹象，但尚未证明这次新增的细节可以提高、降低或排除某个具体病因。原来的迹象解释仍可保留为可能性，不能据此升级成确诊。';
}


export type ReviewedClaim=Readonly<{
 text:string;kind:'cause'|'observation'|'condition';passageId:string;
}>;

const grams=(s:string)=>new Set(
 [...s.matchAll(/[\u3400-\u9fff]{2,}/gu)].flatMap(m=>
  Array.from({length:m[0].length-1},(_,i)=>m[0].slice(i,i+2)))
);
const generic=new Set(['观察','记录','情况','结果','变化','确认','之前','有没有','是否','可能','用户','原因','说明','支持','刚才','过滤','这条','这次','这个']);
const connected=(a:string,b:string)=>{
 const as=grams(a),bs=grams(b);
 return [...as].filter(g=>bs.has(g)&&!generic.has(g)).length>=2;
};
export type EvidenceDelta=Readonly<{
 polarity:'observed'|'not_observed';
 statement:string;
 previousCheck:string;
 /** Deliberately NEVER a numerical or categorical causal diagnosis. */
 affects:'observed_sign_only';
}>;
/** Decision intent: user reports the result of a prior visual check and
 * asks what it means. Unlike a first-turn WHY, there is no obligation
 * to invent yet another new check to avoid a loop. Source review remains. */
export const isAquaFollowupObservationDecisionIntent=(
 currentUser:string,previousAssistant:string,
)=>/(?:补充|结果|刚才|观察到|我发现)/u.test(currentUser)
 &&/(?:支持|削弱|证明|排除|意味着|说明|判断|确定)/u.test(currentUser)
 &&/(?:下一步|现在先看什么)[：:]?/u.test(previousAssistant);

export function assessAquaGroundedFollowupObservation(args:{
 currentUser:string;previousUser:string;previousAssistant:string;
 approved:readonly ReviewedClaim[];
}):EvidenceDelta|null{
 const {currentUser,previousUser,previousAssistant,approved}=args;
 if(!approved.length||!previousUser||!previousAssistant)return null;
 // Only the PREVIOUS assistant's specific check, never the assistant's
 // stated diagnoses, may be reused. Check must pass source/safety rules
 // again against the CURRENT independently accepted publisher claims.
 const prevCheck=previousAssistant.match(
  /(?:下一步|现在先看什么)[：:]?\s*([^\n。]{8,95})/u)?.[1]?.trim()??'';
 if(!prevCheck||!connected(prevCheck,currentUser)
  ||!admitAquaG3DiscriminatingCheck(prevCheck,previousUser,approved))
  return null;
 // The reported result must be unambiguous about the checked observable.
 // Negation takes precedence; don't infer polarity from a free-form answer.
 const clause=currentUser.replace(/^(?:补充|更新|我观察到|我发现)[：:]?/u,'')
  .split(/[。；;？！?]/u)[0].slice(0,100).trim();
 if(!clause||!connected(prevCheck,clause))return null;
 const negative=/(?:没有|并未|未见|没看到|未观察到|并没有|没有发现|不曾|不再|未出现)/u.test(clause);
 const positive=/(?:确实|真的|可以看到|观察到|明显|出现了|有变|变得|变弱了|有些|有点)/u.test(clause)
  &&!negative;
 if(!negative&&!positive)return null;
 const polarity:EvidenceDelta['polarity']=negative?'not_observed':'observed';
 // Ground the explanation in THIS user's own new observation, not a
 // generic "continue observing" script. Do not name a new diagnosis or
 // infer relative probabilities for causes absent an English proof.
 const reported='「'+clause+'」';
 const checked='「'+prevCheck.replace(/^(?:先|请|观察|查看|记录)/u,'')+'」';
 const statement=negative
  ?'你补充的'+reported+'与上轮核对的'+checked+'不一致。这削弱的是“确实出现这项变化”的线索，并不直接排除此前的可能原因。'
  :'你补充的'+reported+'与上轮核对的'+checked+'吻合，让“确实出现这项变化”的线索更明确；但这仍不能证明此前的某个具体原因。';
 return{polarity,statement,previousCheck:prevCheck,affects:'observed_sign_only'};
}
export function placeAquaGroundedFollowupDelta(text:string,delta:EvidenceDelta):string{
 const section='补充说明：'+delta.statement;
 // The product response may intentionally omit hollow next-step and
 // boilerplate source footer. Preserve the reviewed followup delta even
 // when neither former presentation anchor is present.
 return text.includes('\n下一步：')
  ?text.replace('\n下一步：','\n'+section+'\n下一步：')
  :text.includes('\n还不能确定：')
   ?text.replace('\n还不能确定：','\n'+section+'\n还不能确定：')
   :text.includes('\n尚不能确认：')
    ?text.replace('\n尚不能确认：','\n'+section+'\n尚不能确认：')
   :text.includes('\n来源：')
    ?text.replace('\n来源：','\n'+section+'\n来源：')
    :text+'\n'+section;
}
