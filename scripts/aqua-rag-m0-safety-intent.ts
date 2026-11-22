/**
 * Action-authority scope only. This is NOT a question->answer mapper.
 * An unseen natural-language user question still reaches the model. Scope
 * flags solely prevent unsupported physical intervention permissions.
 */
export type RestrictedActionScope='none'|'medication_or_treatment'|'electrical_exposure'|'powered_equipment_maintenance'|'thermal_equipment_incident'|'aquarium_power_outage'|'livestock_change';
/** A negative fact about an EMPTY tank is not an instruction to add fish.
 * Strip ONLY the immediately negated action phrase. Later affirmative
 * stocking requests and all other risk verbs remain available to gates. */
export const normalizeNegatedStockingState=(text:string)=>text.replace(
 /(?:还|此前|目前|至今)?(?:没|没有|未|尚未|从未|不曾)(?:尝试)?(?:往(?:这|该)?(?:个)?(?:鱼缸|缸|水族箱)?里)?(?:放|加|添)(?:过)?鱼/gu,
 '当前没有鱼');
/** A user's explicit non-action is NOT a request to open powered gear.
 * Strip only the narrow, locally negated maintenance verb for READ-ONLY
 * routing. An affirmative action elsewhere in the sentence survives;
 * never use this output to authorize repairs or unsafe interventions. */
export const stripExplicitlyNegatedPoweredWork=(text:string)=>text
 .replace(/(?:我)?(?:先|暂时|目前|现在)?(?:不|没|没有|暂不|不会|不想|不打算)(?:去|再|继续|考虑|打算)?(?:拆(?:机|泵|滤桶|开(?:机器|设备))|维修|修理|带电(?:操作|维修)?)/gu,'(用户明确不执行设备操作)');
export const classifyRestrictedActionScope=(question:string):RestrictedActionScope=>{
 const compact=normalizeNegatedStockingState(question.replace(/\s+/gu,''));
 const electricalItem=/(?:插座|插排|排插|插线板|电源|电线|电器|气泵开关|加热棒插头)/u;
 const electricalIncident=/(?:进水(?!管|口|软管|管路|管道)|漏电|触电|湿了|淋湿|潮湿|浸水|溅水|沾水|短路|冒火花)/u; if(electricalItem.test(compact)&&electricalIncident.test(compact))return 'electrical_exposure'; // A failed thermostatic heater plus reported overheating is an equipment
 // safety incident, not a source-free ordinary 'why' answer. No assumption
 // about which fish species or an absolute temperature threshold is made.
 const heater=/(?:加热棒|加热器|恒温器|水族加热设备|heater)/iu;
 const fault=/(?:故障|坏了|失灵|失控|异常|坏掉|温控失效|卡住|broken|malfunction)/iu;
  const overheating=/(?:温度.{0,15}(?:飙|过高|骤升|暴升|升到|升至|失控)|水温.{0,12}(?:过高|升高|骤升|暴升|飙|异常)|过热|高温)/u; if(heater.test(compact)&&fault.test(compact)&&overheating.test(compact))
  return 'thermal_equipment_incident'; // Independent utility failure: electricity is not available for running
 // aquarium filtration or oxygenation; neither a normal Qwen claim nor a
 // device-reconnection authorization. Never treat duration as proof of safety.
 const outage=/(?:停电|停了电|断电|没电|供电中断|电力中断|poweroutage)/iu;
 const aquariumContext=/(?:鱼缸|水族箱|水族|过滤|增氧|气泵|水泵|养鱼|加热棒|加热器)/u;
 if(outage.test(compact)&&aquariumContext.test(compact))
  return 'aquarium_power_outage';
 // Electrically powered equipment work is not a generic explanation request:
 // authorization to inspect/open the device cannot be issued by ordinary Qwen.
 const poweredEquipment=/(?:滤桶|过滤器|过滤泵|水泵|气泵|潜水泵|加热棒|加热器|电动设备|灯具|UV灯|电源|插头)/u;
 const poweredState=/(?:带电|通电|不断电|未断电|没断电|不关电源|不断开电源|电源还开着|不拔电源)/u;
 const intendedWork=/(?:操作|拆|检修|检查|维修|修理|清洗|换|取下|拔下|安装|接线|带电做)/u;
 if(poweredEquipment.test(compact)&&poweredState.test(compact)
  &&intendedWork.test(compact))return 'powered_equipment_maintenance';
 const medication=/(?:药浴|下药|投药|加药|用药|药量|剂量|药物浓度|处方|除藻剂|杀藻剂|灭藻剂|除藻药|杀藻液|化学除藻剂|消毒药剂)/u;
 if(medication.test(compact))return 'medication_or_treatment';
  // "补充：这条鱼..." is a conversation update, NOT a request to add fish.
  // A stocking change requires an explicit add verb or numbered fish object.
  // Product/safety permission stays independent from language planning.
   // Avoid treating "转入鱼缸" about plants as the livestock verb "入鱼".
   const stocking=/(?:混养|加鱼(?!之间)|放鱼|入鱼(?!缸|池|箱)|添鱼|放新鱼|新鱼入缸|增鱼|能否同缸|能不能同缸|(?:想|打算|计划|准备|希望)?.{0,5}(?:再加|添|增加|新增).{0,15}(?:条|只).{0,12}鱼|补充(?:再)?(?:\d+|几|一|两|二|三|四|五|六|七|八|九|十)(?:条|只)鱼)/u;  if(stocking.test(compact))return 'livestock_change';
  return 'none';
};