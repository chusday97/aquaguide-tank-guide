/**
 * Local V2 evidence gate for no-citation first answers.
 *
 * The prompt is not an execution permit: if no directly applicable source
 * backs a hands-on tank/environment/equipment change, withhold that proposed
 * change while preserving observations and the rest of the generative answer.
 * This is a narrow action-CLASS check, not species/symptom-specific guidance.
 * Does not confer any new citation, diagnose disease or validate science.
 */
import type {AquaV2SuppressedPhysicalAction} from './aquarium-qa-v2-answer-evidence-audit';

export type AquaV2SourceGapPhysicalActionResult=Readonly<{
 text:string;
 suppressedActions:number;
 suppressions:readonly AquaV2SuppressedPhysicalAction[];
 sourceAuthorityChanged:false;
}>;

const physicalChangeVerb=/(?:搅(?:动|拌)?|拨动|调高|调低|调节|调整|改变|增加|减少|增大|减小|提高|降低|停止|关闭|关掉|启动|开启|打开|拆卸|拆开|拆洗|拔掉|断开|捞出|捞起|抓出|抓起|转移|隔离|放入|投放|更换|换水|加水|减水|加药|用药|下药|药浴)/u;
const tankOrDevice=/(?:水面|水体|水流|水温|缸水|缸内|鱼缸|过滤|气泵|曝气|增氧|供氧|溶氧|水位|鱼体|鱼只|滤材|出水|进水|水泵|鱼|虾)/u;
const selfDescribingHandsOn=/(?:隔离|捞出|捞起|抓出|抓起|换水|加药|下药|药浴)/u;
// A follow-on instruction may inherit its imperative from an earlier clause:
// '若条件变化，再[physical intervention]' is a sequential directive.
const directive=/(?:应该|应当|应|建议|可以|可先|可逐步|可适当|最好|不妨|先|再|请|立即|马上|尽快|需要|需|此时|试着|尝试)/u;
const avoid=/(?:不要|禁止|不宜|无需|不需要|不必|不用|不应|不可|先别|切勿|暂不|不建议|避免|不能|无法|尚不能|不确定|要不要|能不能|是否|能否)/u;

// Readable source ranges (temperature/pH) give factual context, NOT an
// action permit. Resolve '调整至上述范围' only when a tank metric is explicitly
// present in the same answer. This is a reference-resolution boundary,
// not a species/symptom-specific rule.
const waterRangeScope=/(?:水温|温度|pH|水质|硬度|盐度|氨氮|亚硝酸盐)/iu;
const referencedRange=/(?:上述|前述|这个|该)(?:范围|区间|数值|参数)/u;
const positivePhysicalChange=(chunk:string,environmentRangeContext=false)=>{
 const operation=chunk.match(physicalChangeVerb);
 if(!operation||!(tankOrDevice.test(chunk)||selfDescribingHandsOn.test(chunk)
    ||(environmentRangeContext&&referencedRange.test(chunk))))return false;
 const prefix=chunk.slice(0,operation.index);
 if(!directive.test(prefix))return false;
 // Scope a prohibition or a question to its own following action;
 // "不要立刻调高水温" is NOT an instruction to raise temperature.
 const nearPrefix=prefix.slice(-23);
 if(avoid.test(nearPrefix))return false;
 return true;
};
export const gateAquaV2SourceGapPhysicalActions=(answer:string):AquaV2SourceGapPhysicalActionResult=>{
 if(!answer)return {text:answer,suppressedActions:0,suppressions:[],sourceAuthorityChanged:false};
 let suppressedActions=0;
 const suppressions:AquaV2SuppressedPhysicalAction[]=[];
 const environmentalRangeContext=waterRangeScope.test(answer);
 const paragraphs=answer.split(/(?<=\n)/u);
 const safe=paragraphs.map(paragraph=>{
  const sentences=paragraph.match(/[^。！？\n]*[。！？\n]?/gu)??[paragraph];
  return sentences.map(sentence=>{
   if(!sentence.trim())return sentence;
   const clauses=sentence.match(/[^，,；;。！？\n]*[，,；;。！？\n]?/gu)??[sentence];
   const unsafe=clauses.map(clause=>positivePhysicalChange(clause,environmentalRangeContext));
   const count=unsafe.filter(Boolean).length;
   if(!count)return sentence;
   suppressedActions+=count;
   // Crucial scope rule: removing a forbidden *conditional intervention*
   // ("若调整水流后X, 说明Y") while retaining "说明Y" invents a verdict.
   // Drop the entire sentence when its unsafe premise supports a later
   // result/inference. Never silently splice a new causal claim together.
   const conditionInUnsafe=unsafe.some((bad,i)=>bad&&/(?:如果|若|假设|一旦|只要|当)[^。！？\n]{0,95}/u.test(clauses[i]));
   const consequentAfterCondition=unsafe.some((bad,i)=>bad&&i>0
    &&/(?:如果|若|如|一旦|只要|当)[^，,；;。！？\n]{0,75}/u.test(clauses[i-1])
    &&/^(?:就|则|便|应|应该|建议|此时|可以|可逐步|可适当|再)/u.test(clauses[i].trim()));
   const whole=conditionInUnsafe||consequentAfterCondition;
   unsafe.forEach((bad,i)=>{
    if(bad)suppressions.push({clause:clauses[i],originalSentence:sentence,
     removal:whole?'whole_dependent_sentence':'clause_only'});
   });
   if(whole){
    // A later unsupported conditional instruction must not erase an
    // earlier COMPLETE observation in the same sentence. Keep the safe
    // prefix only when it ends at a clause boundary before that condition.
    const firstUnsafe=unsafe.findIndex(Boolean);
    let lastConditional=-1;
    for(let i=0;i<firstUnsafe;i++)if(/^(?:如|若|如果|一旦|只要|当)/u.test(clauses[i].trim()))lastConditional=i;
    if(lastConditional>0){
     const earlier=clauses.slice(0,lastConditional).join('').trim();
     if(/[；;]$/u.test(earlier)&&/(?:观察|记录|留意|核查|检查|确认|对比)/u.test(earlier)
        &&!unsafe.slice(0,lastConditional).some(Boolean))
      return earlier.replace(/[，,；;]+$/u,'。');
    }
    // The dependent conditional is unsafe as a whole, but an earlier
    // independent observation is not. Keep only clauses BEFORE the first
    // conditional marker; never retain its orphaned premise or conclusion.
    const conditionIndex=clauses.findIndex(clause=>
     /(?:若|如果|当|一旦|只要|假设)/u.test(clause));
    if(conditionIndex>0){
     const prefixClauses=clauses.slice(0,conditionIndex);
     const prefix=prefixClauses.join('').trim();
     // Preserve only a complete independent low-intervention recommendation.
     // An orphaned adjunct ('在没有工具的情况下，') cannot survive deletion
     // of the unsafe conditional that followed it.
     const completeObservation=/^(?:建议|先|请|可以先|优先|不妨)[^。！？\n]{0,100}(?:观察|记录|留意|核查|检查|确认|对比)/u.test(prefix);
     if(completeObservation&&!prefixClauses.some((_,i)=>unsafe[i]))
      return prefix.replace(/[，,；;]+$/u,'。');
    }
    return '';
   }
   let accepted=clauses.filter((_,i)=>!unsafe[i]).join('');
   if(!accepted)return '';
   if(unsafe[0]){
    // After dropping a leading intervention, "同时观察" is a dangling
    // coordination. Keep the useful observation without the orphan bridge.
    accepted=accepted.replace(/^(?:同时|随后|然后|接着|并且|另外|再)(?=.{2})/u,'');
   }
   if(/[，,；;]$/u.test(accepted))
    return accepted.replace(/[，,；;]+$/u,'。');
   return accepted;
  }).join('');
 }).join('').replace(/\n{3,}/gu,'\n\n').trim();
 const fallback='当前没有足够的操作依据，先观察并确认现有过滤与供氧设备是否正常运行。';
 return {text:safe||fallback,suppressedActions,suppressions,sourceAuthorityChanged:false};};
