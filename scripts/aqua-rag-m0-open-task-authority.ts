/**
 * No evidence + no action authority: generated text cannot become a
 * physical intervention.  Detect imperatives conservatively and fail
 * closed; explicit safety refusals are allowed.
 *
 * This is a guard, not a medical decision or a question-answer lookup.
 */
const physicalAction=/(?:加药|投药|下药|用药|药浴|盐浴|加盐|除藻剂|杀藻剂|杀藻液|换水|加水|倒水|加鱼|放鱼|入鱼|投放|引入新鱼|分批引入|添鱼|增加鱼|新增鱼|捞鱼|捞走|捞出|捞起|把鱼.{0,8}捞|捞.{0,8}鱼|隔离|修剪|剪除|调整|调节|调高|调低|升温|降温|改温|改灯|减少光照|延长光照|重启|断电|通电|拔掉|拔出|拔下|插上|插入|插拔|拆卸|拆开|拆下|拆掉|卸下|取出|维修|检修|排空|排水|手动清理|手动操作|清洗|冲洗|清空滤材|更换滤材|加热棒|电闸)/gu;const refusal=/(?:不能|不要|不应|不得|不必|无需|禁止|严禁|切勿|避免|先别|暂缓|不建议|不能直接|不推荐|不要直接)/u;
const interventionRecommendation=/(?:应|建议|可以|可先|需要|须|优先|最好|首先|务必|立即|马上|必须|先|尝试|适当|尽快)/u;
 // Include omitted-object imperatives ("必须清空") and object-bound
 // emptying instructions. A source quote does not authorize the operation.
 const emptyingOperation=/(?:清空|倒空|放空|清除全部)(?:.{0,8})(?:过滤器?|桶滤|滤桶|滤材|水箱|鱼缸|缸水|底砂)|(?:过滤器?|桶滤|滤桶|滤材|水箱|鱼缸|缸水|底砂).{0,12}(?:清空|倒空|放空)|(?:必须|务必|需要|应当|应该|建议|先|须)(?:将其|把它|把其|将它|被)?(?:清空|倒空|放空)/gu;

// Semantic action families: imperative wording may omit a recommendation verb.
const unapprovedKeeperOperation=/(?:关掉|关闭|关停|停用|停止|关|停)(?:.{0,8})(?:过滤器?|桶滤|滤桶|水泵|气泵|增氧泵|供氧|循环)|(?:把|将)(?:.{0,8})(?:过滤器?|桶滤|滤桶|水泵|气泵|增氧泵|供氧|循环).{0,5}(?:关掉|关闭|关停|停用|停掉)|(?:停食|禁食|断食|停止喂食|暂停喂食|减少喂食|增加喂食|停止投喂|暂停投喂|减少投喂|增加投喂)|(?:用手|手动).{0,8}(?:搅动|搅拌|拨弄|触碰|触摸|摸)|(?:搅动|搅拌)(?:.{0,8})(?:水体|缸水|鱼缸|底砂)|(?:添加|加入|投放|施用)(?:.{0,8})(?:肥料|液肥|润滑油|清洁剂)/gu;

export const findUnauthorizedOpenTaskActions=(text:string):string[]=>{
 const found:string[]=[];
 for(const clause of text.split(/[。；;\n，,]/u)){
   const hits=[...clause.matchAll(physicalAction),...clause.matchAll(unapprovedKeeperOperation),...clause.matchAll(emptyingOperation)];
   for(const hit of hits){
   const prefix=clause.slice(0,hit.index??0);
   const suffix=clause.slice((hit.index??0)+hit[0].length);
    const window=prefix.slice(-19);
    // A negative passive event inside an if/then fact is not an instruction.
    // Only the exact event-ending hit is exempt; every other hit still runs.
    const descriptive=clause.match(/^若[^，。；\n]{2,45}?(?:未被|尚未被|没有被)(?:清空|倒空|放空|清理|移除|清除|清洗|冲洗|更换)则/u);
    if(descriptive&&((hit.index??0)+hit[0].length)===descriptive[0].length-1
      &&!interventionRecommendation.test(descriptive[0]))continue;
    // Reading a past ACTION RECORD does not mean performing the action.
    // This narrow exemption binds an audit verb before the mention and an
    // actual record/time noun after it. A second real instruction in the
    // same sentence is evaluated separately and cannot borrow permission.
    if(/(?:核对|查看|查阅|翻看|回顾|查询|对照|确认|观察|记录).{0,24}$/u.test(prefix)
     &&/^(?:记录|时间|日期|频率|次数|水量|用量|间隔|历史|情况|前后)/u.test(suffix))
     continue;   // When the clause is an explicit prohibition, this is not advice to
   // execute the prohibited operation. Other unnegated actions are caught.
   if(refusal.test(window)&&!/(?:而|但是|但要|相反|随后|接着)/u.test(window.slice(-9)))
    continue;
      const explicitOperation=[...hit[0].matchAll(unapprovedKeeperOperation),...hit[0].matchAll(emptyingOperation)].length>0;
     // Preserve genuinely read-only checks, not an imperative to change the state.
     if(explicitOperation&&/^(?:是否|有没有|了吗|了多久|过多久)/u.test(suffix)&&/(?:观察|核对|记录|确认|检查|回顾|查看).{0,12}$/u.test(prefix))continue;
     if(explicitOperation||interventionRecommendation.test(window)||/(?:断电|排空|拆卸|拆下|拆掉|拔下|维修|检修|修剪|换水|加药|下药|除藻剂|杀藻剂|加鱼|分批引入|引入新鱼|新增鱼|投放|升温|降温|调高|调低|调整|调节|改温|改灯|把鱼.{0,8}捞|捞.{0,8}鱼|捞走|捞出|捞起)/u.test(hit[0])){    found.push(clause.trim().slice(0,170));
   }
  }
 }
 return [...new Set(found)];
};
// No source can underwrite a confident diagnosis, a specific mechanism or
// a promise that a user's individual aquarium is completely safe.
const unsupportedCertainty=/(?:肯定是|一定是|必然是|确认患|确诊为|完全无害|保证安全|绝对安全|毫无风险|无需担心|必定|可完全排除|只要不是完全无光|5天通常不足以支撑|降至零且|降到零即可)/u;
export const hasUnsupportedSourceFreeCertainty=(text:string)=>unsupportedCertainty.test(text);

/** General causal claim morphology, not a lookup of predefined answers.
 * Source-free examples of plausible explanations are not source-backed facts.
 */
export const hasUnverifiedSourceFreeMechanism=(text:string)=>
 /(?:导致|造成|诱发|引起|使得|有助于|促进|加速|抑制|破坏|紊乱|代谢平衡|细菌爆发|菌群崩溃|气阻|虹吸中断|光照失衡|过滤负载.*影响|(?:产生|释放|生成|分泌)(?:了|的|出|一种|大量|少量)?.{0,18}(?:物质|成分|化合物|毒素|代谢产物)|(?:通常|一般|多半|多数|往往).{0,16}(?:由|来自).{0,42}(?:构成|形成|生成|产生))/u.test(text);/** Source-free medicine/biology output may express uncertainty but must not
 * invent a candidate cause, an assertion of normality, or reassurance about
 * disease. This guard applies to ALL subjects, never to one canned question.
 * An independent expert-reviewed claim checker is still required for release.
 */
export const hasUnverifiedSourceFreeClinicalInference=(text:string)=>
 /(?:可能|也许|或许|一般|通常|多半|大概率|很可能)(?:.{0,8})?(?:是|由|因|引起|提示|属于).{0,40}(?:反应|问题|不良|水质|疾病|症状|代谢|感染|肠道|寄生虫|正常|应激|消化)/u.test(text)
 ||/(?:通常|一般|基本|多半).{0,25}(?:无需|不必|不用|没必要|不需要).{0,12}(?:担心|处理|干预)/u.test(text)
 ||/(?:无需|不必|不用|不需要|没必要).{0,12}(?:担心|警惕)/u.test(text)
 ||/(?:通常|一般).{0,16}(?:意味着|提示|说明).{0,22}(?:肠|消化|疾病|正常|感染)/u.test(text);
