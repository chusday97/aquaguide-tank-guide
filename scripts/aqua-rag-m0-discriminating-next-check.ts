/** G3 local-only candidate: a next step must produce NEW observable information.
 *
 * Neither a safe verb nor a source citation makes an action useful. This
 * checker only admits read-only *questions*, never infers new diagnoses or
 * licenses interventions. Trusted candidate facts come exclusively from
 * the independent English original/four-axis reviewer.
 */
import {admitAquaPassiveObservation} from './aqua-rag-m0-singlepass-source-gap';

export type AquaApprovedObservationBasis=Readonly<{
 kind:'cause'|'observation'|'condition';
 text:string;passageId:string;
}>;

const han=(text:string)=>text.replace(/[^\u3400-\u9fff]/gu,'');
const grams=(text:string)=>new Set(
 [...text.matchAll(/[\u3400-\u9fff]{2,}/gu)]
  .flatMap(match=>Array.from({length:match[0].length-1},(_,i)=>
   match[0].slice(i,i+2))));
const uninformative=new Set([
 '观察','记录','查看','检查','是否','如果','可能','还是','持续',
 '情况','问题','现象','现在','继续','再次','变化','表现','已经',
 '什么','怎样','原来','之前','以后','时候','一下','比较',
 '这条','这缸','鱼缸','水族','用户','可以','需要','有无',
 '那条','其中','没有','有点','时候'
]);
const hasAnchoredOverlap=(a:string,b:string,count=2)=>{
 const from=grams(a),other=grams(b);
 return [...from].filter(g=>other.has(g)&&!uninformative.has(g)).length>=count;
};
const hasTemporalMeasurement=(candidate:string)=>
 /(?:先后|前后|先于|晚于|是否同步|同步变化|何时开始|开始时间|出现时间|持续(?:多长|多久|时间)|每次(?:多久|多长)|次数|频率|几次|每.{0,5}次|多长时间|多久|每隔.{0,10}出现)/u.test(candidate);
/** A user's observation of an order/synchrony is ALREADY information.
 * Asking to compare the SAME two changes again is not a discriminator.
 * This is a generic question-value filter, not a scientific diagnosis.
 */
const hasAlreadyReportedRelationship=(question:string)=>
 /(?:同时|同步|同一(?:时间|时段)|一起出现|一起变化|也在.{0,8}(?:时间|时段)|先.{2,72}(?:后来|之后|随后|接着|才)|(?:每当|每次|只要).{2,50}(?:就|更)|(?:的时候|时).{2,35}(?:也|更|就).{0,22}(?:出现|频繁|明显|加重|减轻|变慢|减少))/u.test(question);
export const repeatsAquaG3ReportedTimeline=(question:string,candidate:string)=>
 hasAlreadyReportedRelationship(question)
 &&/(?:先后|前后|是否同步|同步变化|同时|一起|同一时段|出现的顺序|是否.{0,45}(?:同步|同时|相关|一起|更频繁)|比较.{0,45}(?:早晚|顺序|同步))/u.test(candidate)
 &&hasAnchoredOverlap(question,candidate,2);

/** Product-task intent only: distinguish two named possibilities or two
 * explicit alternatives, not merely "explain one cause and next steps".
 * This is NOT evidence that either possibility is true. */
export const aquaG3AsksAlternativeContrast=(question:string)=>{
 const asksContrast=/(?:区分|分辨|辨别|区别|差别|比较|对比|哪种解释|分别(?:支持|削弱)|分别(?:要)?(?:看|找|核对).{0,12}(?:依据|证据|条件|迹象|线索)|(?:怎么|如何|怎样).{0,10}判断)/u.test(question);
 // Comparison instructions can precede ("怎么判断 A 还是 B") or
 // follow ("A 还是 B，怎么区分") the actual named alternatives.
 const hasPair=/(?:还是|或者|与|和|跟|vs\.?)/iu.test(question);
 const twoNamedCases=/(?:两种|两类|不同)(?:原因|解释|可能性|情况)[^。？！?]{0,32}(?:区分|分辨|辨别|比较|对比)/u.test(question);
 return asksContrast&&(hasPair||twoNamedCases);
};

/** Extract only TWO verbatim USER hypotheses from a genuine comparison.
 * This is syntactic task parsing, not scientific evidence. A marker like
 * "和" describing two objects is insufficient for source-side approval. */
export function extractAquaG3ComparedSides(question:string):readonly [string,string]|null{
 if(!aquaG3AsksAlternativeContrast(question))return null;
 const compareRequest=/(?:区分|分辨|辨别|区别|差别|比较|对比|哪种解释|分别(?:支持|削弱)|分别(?:要)?(?:看|找|核对).{0,12}(?:依据|证据|条件|迹象|线索)|(?:怎么|如何|怎样).{0,10}判断)/u;
 for(const section of question.split(/[。？！?\n]/u)){
  if(!compareRequest.test(section))continue;
  const allMarkers=[...section.matchAll(/(?:还是|或者|与|和|跟|vs\.?)/giu)];
  const request=section.match(compareRequest);
  const requestEnd=(request?.index??0)+(request?.[0].length??0);
  // If a pair occurs AFTER "怎么区分", it is more likely the actual
  // alternatives than an earlier descriptive "fish 和 plants" clause.
  // Otherwise prefer the nearest explicit pair BEFORE "怎么区分".
  const after=allMarkers.filter(m=>(m.index??0)>=requestEnd);
  const matches=(after.length?after:allMarkers).sort((a,b)=>{
   const rank=(m:RegExpMatchArray)=>/^(?:还是|或者|与|vs)/iu.test(m[0])?0:1;
   return rank(a)-rank(b)
    ||(after.length?(a.index??0)-(b.index??0)
     :(b.index??0)-(a.index??0));
  });
  for(const m of matches){
   if(m.index===undefined)continue;
   const before=section.slice(0,m.index).replace(/[，,；;：:]\s*$/u,'');
   const left=(before.split(/[，,；;：:]/u).at(-1)??'').trim()
    .replace(/^.*?(?:怎么|如何|怎样)(?:才|能|可以)?(?:判断|辨别|分辨|区分|比较|对比)(?:是|属于|更像|更可能是)?/u,'')
    .replace(/^(?:应该|优先|先|首先|想知道|考虑|更可能|可能是|怀疑是|可能|到底|究竟|是|要|会)+/u,'').trim();
   const tail=section.slice(m.index+m[0].length)
    .split(/[，,；;：:]/u)[0].trim();
   const right=tail.replace(/(?:有哪些|有何|如何|怎样|怎么|什么|能否|是否).*/u,'')
    .replace(/(?:的)?(?:区别|差别|对照|区分|分辨|辨别|比较|对比).*$/u,'')
    // The second hypothesis ends before a separate request for evidence.
    .replace(/分别(?:要)?(?:看|找|核对).{0,12}(?:依据|证据|条件|迹象|线索).*$/u,'').trim();
   if(left.length<2||right.length<2||left.length>56||right.length>56)continue;
   if(left.includes(right)||right.includes(left))continue;
   if(!/[\u3400-\u9fffA-Za-z]{2,}/u.test(left)
    ||!/[\u3400-\u9fffA-Za-z]{2,}/u.test(right))continue;
   if(!question.includes(left)||!question.includes(right))continue;
   return[left,right];
  }
 }
 return null;
}
/** If the USER already reports a comparator group is normal/without the
 * symptom, do not again ask whether THAT group also has the SAME anomaly.
 * Generic subject/observation identity, not a fish-specific FAQ rule.
 * A genuinely NEW visible measurement about that group remains allowed.
 */
export const repeatsAquaG3ReportedComparator=(question:string,candidate:string)=>{
 const comparator=question.match(
  /(?:同缸)?其他([\u3400-\u9fff]{1,6}?)(?=(?:还|都|仍然|依旧|比较|很)?(?:正常|健康|没有|未见|无异常))/u);
 if(!comparator)return false;
 const who='其他'+comparator[1];
 return candidate.includes(who)
  &&/(?:是否也|有没有|是否只有|还是只有|是不是也|是否同样)/u.test(candidate)
  &&hasAnchoredOverlap(question,candidate,3);
};

/** A narrowly bounded general-language bridge for comparative EFFECT
 * phrasing: e.g. a USER's "效率比之前低" and an already NLI-approved
 * source claim's "像之前那样高效工作" share the same metric ("效")
 * without sharing two full Chinese bigrams. This only identifies the
 * user's EXISTING metric in an approved causal direction; it cannot
 * approve a new mechanism, claim, or physical operation.
 */
const comparativeEffectPosition=(observed:string,reviewedCause:string):number|null=>{
 const match=observed.match(
  /([\u3400-\u9fff]{2,12})(?:比之前|比以前|较之前|较以前|比过去)(?:更|明显)?(低|高|弱|强|小|大|少|多|慢|快|差)/u);
 if(!match)return null;
 // A comparative baseline and matching *direction* must be present
 // in the already reviewed Chinese claim; otherwise do not infer
 // an improvement/decline from generic same-object wording.
 const markers=['之前','以前','过去'];
 const baseline=Math.max(...markers.map(x=>reviewedCause.lastIndexOf(x)));
 if(baseline<0)return null;
 const sourceEffect=reviewedCause.slice(
  Math.max(0,baseline-12),Math.min(reviewedCause.length,baseline+19));
 const declines=/(?:无法|不能|不再|不如|下降|降低|减弱|变差|低效)/u.test(sourceEffect)
  &&!/(?:并非|没有|未曾).{0,3}(?:下降|降低|变弱)/u.test(sourceEffect);
 const improves=/(?:提高|增加|增长|增强|改善|加快|更高|更强)/u.test(sourceEffect);
 const down=/^(?:低|弱|小|少|慢|差)$/u.test(match[2]);
 if(declines===improves||down!==declines)return null;
 const metric=match[1].slice(-2);
 const substantive=[...grams(observed)].filter(g=>
  !uninformative.has(g)&&reviewedCause.includes(g));
 if(!substantive.length)return null;
 const positions=[...metric].flatMap(ch=>{
  const offsets:number[]=[];
  for(let index=reviewedCause.indexOf(ch);index>=0;
    index=reviewedCause.indexOf(ch,index+1)){
   if(Math.abs(index-baseline)<=14)offsets.push(index);
  }
  return offsets;
 });
 return positions.length?Math.max(...positions):null;
};

/** Extract independent READ-ONLY clauses: one safe visual check must not
 * be deleted together with a second proposed inspection or intervention.
 * Re-review every isolated clause with the unchanged negative safety gate.
 */
const separateReadOnlyClauses=(candidate:string)=>candidate
  .split(/(?:[；;。]|，(?:或者|或)|，(?:同时|并且)\s*(?=(?:观察|记录|查看|对照|比较|核对|检查)))/u)
 .map(s=>s.trim()).filter(Boolean);
const visibleAttributes=/(?:出水口|水流|流速|速度|流量|声响|声音|响声|噪声|颜色|透明度|姿态|位置|形态|外观|亮度|叶片|指示灯|气泡|表面|读数)/u;
const measurementBeyondUser=(s:string,question:string)=>
 [...grams(s)].some(g=>!grams(question).has(g)&&!uninformative.has(g));
/** A source-reviewed observable sign, user-fact timeline, or an externally
 * visible NEW measurement of the same source-backed/user-reported object.
 * The last type is a safe PROBE ONLY: no implied diagnosis or causality.
 */
/** A final read-only observation when the real Writer produced no
 * admissible check. Do NOT synthesize evidence, diagnosis, causal facts or
 * conditions: both quoted observations MUST occur verbatim in the CURRENT
 * user's question, independently relate to the SAME NLI-approved causal
 * claim, and stay within passive observation. Never use assistant history.
 */
export function deriveAquaG3UserReportedTimelineCheck(
 question:string,accepted:readonly AquaApprovedObservationBasis[],
):string|null{
 const causes=accepted.filter(a=>a.kind==='cause');
 if(!causes.length)return null;
 // The USER already described synchrony or an order: asking them to
 // record the same sequence again only repeats evidence they provided.
 if(hasAlreadyReportedRelationship(question))return null;
 const fragments=question.split(/[，,。；;！？?!\n]/u)
  .map(s=>s.trim().replace(/^(?:补充|我观察到|我发现|我看到)[：:]?/u,''))
  .filter(s=>s.length>=7&&s.length<=54
   &&!/(?:为什么|什么原因|如何|怎么|怎样|应该|要不要|能不能|是否要|哪些因素|怎么办|如何区分|怎么区分)/u.test(s)
   &&!/(?:没有|未见|没看到|并未|还没|不曾).{0,15}(?:出现|观察|发现|确认)/u.test(s)
   &&/(?:出现|增加|减少|变|积|涨|降|弱|强|不如|比以前|比之前|透明|褪|发|开始|先|后|越来越|异常|经常|时常|明显|忽然|突然|反复|持续|不动|移动|晃动|摆动|碰到|撞击|敲击|发出.{0,8}(?:声|响))/u.test(s));
 for(let i=0;i<fragments.length;i++){
  for(let j=i+1;j<fragments.length;j++){
   const first=fragments[i],second=fragments[j];
   if(first.includes(second)||second.includes(first))continue;
   if(!causes.some(c=>hasAnchoredOverlap(first,c.text,2)
      &&(hasAnchoredOverlap(second,c.text,2)
       ||comparativeEffectPosition(second,c.text)!==null)))continue;
   // Literal quotes do not become diagnosed facts, only reported changes.
   const check='记录「'+first+'」与「'+second
    +'」两种已观察变化的先后顺序及是否同步。';
   const admitted=admitAquaG3DiscriminatingCheck(
    check,question,accepted,{requireSourceOrTimeline:true});
   if(admitted)return admitted;
  }
 }
 return null;
}
/** G3 local task utility: interpret two future READ-ONLY outcomes.
 * This is a deliberately modest evidence-compatibility comparison, not a
 * new mechanism, clinical diagnosis, test instruction or independent fact.
 * The SAME independently approved direct causal claim and exact CURRENT
 * USER observations must already pass the existing discriminator. Check
 * cause→effect direction from DISTINCT (nonshared) source-aligned anchors;
 * otherwise the model must supply separately reviewed conditional evidence.
 */
export type AquaG3ReviewedOutcomeContrast=Readonly<{
 sourceClaimPassageId:string;
 check:string;
 supports:string;
 weakens:string;
 boundary:'compatible_not_diagnostic';
}>;
export function deriveAquaG3ReviewedOutcomeContrast(
 question:string,check:string,
 accepted:readonly AquaApprovedObservationBasis[],
):AquaG3ReviewedOutcomeContrast|null{
 const causes=accepted.filter(a=>a.kind==='cause');
 if(!causes.length||check!==deriveAquaG3UserReportedTimelineCheck(question,causes))
  return null;
 const pair=check.match(/^记录「(.{7,54})」与「(.{7,54})」两种已观察变化的先后顺序及是否同步。?$/u);
 if(!pair)return null;
 const first=pair[1],second=pair[2];
 if(!question.includes(first)||!question.includes(second))return null;
 const firstTokens=grams(first),secondTokens=grams(second);
 const firstOnly=[...firstTokens].filter(g=>
  !secondTokens.has(g)&&!uninformative.has(g));
 const secondOnly=[...secondTokens].filter(g=>
  !firstTokens.has(g)&&!uninformative.has(g));
 const matchingCause=causes.find(c=>{
  const a=firstOnly.map(g=>c.text.indexOf(g)).filter(i=>i>=0);
  const b=secondOnly.map(g=>c.text.indexOf(g)).filter(i=>i>=0);
  const metricIndex=comparativeEffectPosition(second,c.text);
  if(metricIndex!==null)b.push(metricIndex);
  // Direction cannot be inferred from shared object words or the time
  // comparator alone: the same effect dimension must occur later in the
  // independently reviewed cause than a first-observation source anchor.
  return a.length>=1&&b.length>=1&&Math.min(...a)<Math.min(...b)
   &&hasAnchoredOverlap(first,c.text,2)
   &&(hasAnchoredOverlap(second,c.text,2)||metricIndex!==null);
 });
 if(!matchingCause)return null;
  // Copy only a shorter CONTIGUOUS substring of the user's own report
  // for readability; never paraphrase an unobserved state or invent facts.
  const brief=(source:string)=>{
   const shorter=source.replace(
    /^(?:我(?:的|家|观察到|看到|发现|注意到|觉得)?|感觉|有时|时常|最近|现在)/u,'')
    .replace(/^(?:鱼缸|水族箱)(?=.{7})/u,'').trim();
   return shorter.length>=5&&source.includes(shorter)?shorter:source;
  };
  const observedA=brief(first),observedB=brief(second);
  return{
   sourceClaimPassageId:matchingCause.passageId,check,
   supports:'下一次若自然观察到「'+observedA+'」后紧接着出现「'
    +observedB+'」，就更符合上述可能的因果路径；但单凭先后顺序仍不能确认本缸原因。',
   weakens:'若出现「'+observedB+'」时却没有观察到「'
    +observedA+'」，这条解释得到的直接支持会减弱；'
    +'但一次未观察到不等于排除它，也不能据此认定其他原因。',
   boundary:'compatible_not_diagnostic'
  };
}

const unreviewedPreciseTime=(candidate:string,accepted:readonly AquaApprovedObservationBasis[])=>{
 // Exact numerical observation windows require an exact SOURCE-approved
 // window. "A few hours" cannot become "one or two hours".
 // Generic time precision, never a species/topic keyword blacklist.
 const spans=candidate.match(/(?:\d+(?:[.\-~～至到]\d+)?|[一二两三四五六七八九十百半]{1,3}(?:[到至~～][一二两三四五六七八九十百半]{1,3})?)(?:个)?(?:秒钟?|分钟?|小时|天|周|月|年)/gu)??[];
 return spans.some(span=>!accepted.some(c=>c.text.includes(span)));
};
export function admitAquaG3DiscriminatingCheck(
 candidate:string,question:string,
 accepted:readonly AquaApprovedObservationBasis[],
 options?:Readonly<{requireSourceOrTimeline?:boolean}>,
):string|null{
 if(!accepted.length)return null; for(const part of separateReadOnlyClauses(candidate)){
  if(repeatsAquaG3ReportedComparator(question,part))continue;
  const safe=admitAquaPassiveObservation(part,question);
  if(!safe)continue;
  if(options?.requireSourceOrTimeline===true
   &&unreviewedPreciseTime(safe,accepted))continue;
  if(/(?:因此|这就说明|足以证明|即可确诊|就是由于|必然|肯定是|由此判断|即可排除|说明.{0,18}(?:疾病|感染|坏了|损坏))/u.test(safe))
   continue;
  // A read-only observation may collect evidence, never itself certify or
  // exclude an individual diagnosis. This is an epistemic strength rule,
  // not a fish/plant/equipment keyword list or added scientific authority.
  if(/(?:证实|证明|确定|确认|判断).{0,4}(?:是|为|由|由于|属于)|(?:足以|即可).{0,4}(?:排除|确诊)/u.test(safe))continue;
  const questionN=han(question),checkN=han(safe);
  if(checkN.length<8||questionN.length<4)continue;
  const sourceObservation=accepted.some(f=>{
   if(f.kind==='cause')return false;
   const q=grams(question),v=grams(safe),e=grams(f.text);
   const extra=[...v].filter(g=>e.has(g)&&!q.has(g)
     &&!uninformative.has(g));
   return extra.length>=2&&hasAnchoredOverlap(safe,f.text,2);
  });
  // A distinct source-reviewed visual sign is genuine new information.
  // Without one, do not re-ask the same timing/association the user gave.
  if(!sourceObservation&&repeatsAquaG3ReportedTimeline(question,safe))continue;
  const observableTimeline=hasTemporalMeasurement(safe)
   &&hasAnchoredOverlap(safe,question,2)
   &&accepted.some(f=>f.kind==='cause'||f.kind==='condition');
  // Source-aware G3 task-quality mode does NOT admit an invented new sign
  // merely because it mentions the same leaf/fish/equipment. Historical
  // opt-in external probes remain available to older callers, but cannot
  // claim to discriminate causes without an audited sign or user timeline.
  const externalProbe=options?.requireSourceOrTimeline!==true
   &&visibleAttributes.test(safe)
   &&!/(?:内部|滤材|滤棉|导线|接线|电压|电流|体内)/u.test(safe)
   &&measurementBeyondUser(safe,question)
   &&hasAnchoredOverlap(safe,question,2)
   &&accepted.some(f=>hasAnchoredOverlap(safe,f.text,2));
  if(sourceObservation||observableTimeline||externalProbe)return safe; }
 return null;
}
