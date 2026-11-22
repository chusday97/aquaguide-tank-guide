/**
 * Only offer a fixed set of observational follow-ups for the currently
 * validated miniature-parrot-cichlid breeding case. These are user-reported
 * observations, not diagnoses or verified stages.
 *
 * Each full follow-up question goes through normal Ask Aqua retrieval and
 * safety/evidence gates, rather than swapping a static answer in the UI.
 */
export type CareObservationChoice={
  id:string;
  labelZh:string;
  labelEn:string;
  question:string;
};
export const getBreedingObservationChoices=(question:string):CareObservationChoice[]=>{
  if(!/(?:迷你鹦鹉鱼|迷你鹦鹉)/u.test(question)
    || !/(?:不产卵|没产卵|不生娃|没生娃|不下蛋|没下蛋|不繁殖|没繁殖|为什么没有蛋)/u.test(question)
    || /(?:守罐|守洞|守着|清理陶罐|追赶|追逐|驱赶|鱼卵|已经下蛋|见过|没见过|鱼苗|受伤|出血|用药|剂量|浮头|喘气)/u.test(question))return [];
  return [
    {id:'nest',labelZh:'两条经常一起守罐',labelEn:'Both often guard a cave',question:'迷你鹦鹉鱼两条一起守着陶罐，但不生娃'},
    {id:'chasing',labelZh:'一条持续追赶另一条',labelEn:'One keeps chasing the other',question:'两条迷你鹦鹉鱼一条持续追赶另一条且另一条躲避，为什么不生娃'},
    {id:'eggs',labelZh:'见过鱼卵，但没有小鱼',labelEn:'Saw eggs, but no fry',question:'迷你鹦鹉鱼下了蛋但没有小鱼'},
    // Keep the user's existing observation (e.g. “变红”) in the new
    // request; the previous static question erased it before retrieval.
    {id:'unknown',labelZh:'暂时没有明显迹象',labelEn:'No clear signs yet',
      question:question.slice(0,600)+'；补充观察：暂时没有明显繁殖迹象'},
  ];
};
/** Equipment-type choices only after a true no-flow question; UI never diagnoses or services wiring. */
export const getFilterNoFlowObservationChoices=(question:string):CareObservationChoice[]=>{
  if(!/(?:过滤器|滤桶|桶滤|水族.{0,8}水泵|鱼缸.{0,8}水泵)/u.test(question)
    || !/(?:不|没(?:有)?|无|完全没有)\s*(?:出水|水流|流水)|(?:出水|水流|流量)\s*(?:没有|没了|为零|停止|中断)/u.test(question)
    || /外挂|背挂|挂滤|瀑布过滤|桶滤|滤桶|外置过滤|内置|潜水泵|沉水泵/u.test(question)
    || /漏电|触电|冒烟|烧焦|短路|电线破损|插座进水|起火|烧糊|漏到插座/u.test(question))return [];
  return [
    {id:'filter-hang',labelZh:'外挂 / 瀑布过滤',labelEn:'Hang-on-back filter',question:'我用的是外挂瀑布过滤器，现在嗡嗡响但不出水'},
    {id:'filter-canister',labelZh:'外置桶滤',labelEn:'External canister filter',question:'我用的是外置桶滤，现在电机有声音但不出水'},
    {id:'filter-internal',labelZh:'内置过滤器',labelEn:'Internal filter',question:'我用的是内置过滤器，现在嗡嗡响但不出水'},
    {id:'filter-unknown',labelZh:'暂时不确定类型',labelEn:'Not sure which type',question:'我的鱼缸过滤器嗡嗡响但不出水，现在还不确定过滤器是哪种类型'},
  ];
};
/**
 * Outage quick choice preserves the original outage duration. User choices
 * describe equipment, not a verified water-quality or bacterial state.
 */
export const getFilterOutageObservationChoices=(question:string):CareObservationChoice[]=>{
  if(!/(?:过滤|滤桶|桶滤|海绵过滤)/u.test(question)
    || !/(?:停电|断电|停机|停运|停了|恢复供电|供电恢复)/u.test(question)
    || /外挂|背挂|瀑布过滤|桶滤|滤桶|外置过滤|内置|内滤|海绵过滤|水妖精|气动过滤/u.test(question)
    || /漏电|触电|冒烟|烧焦|短路|插座进水|起火|呼吸急促|浮头|喘气|不出水|没出水/u.test(question))return [];
  const choices=[
    ['outage-canister','外置桶滤','Canister filter','外置桶滤'],
    ['outage-hob','外挂 / 瀑布过滤','Hang-on-back filter','外挂瀑布过滤器'],
    ['outage-internal','内置过滤','Internal filter','内置过滤器'],
    ['outage-sponge','气动海绵过滤','Air-driven sponge filter','气动海绵过滤器'],
    ['outage-unknown','暂不确定','Not sure','不确定的过滤器类型'],
  ] as const;
  return choices.map(([id,labelZh,labelEn,kind])=>({
    id,labelZh,labelEn,
    question:question+'；我使用的是'+kind+'，请保留原来的停电时长并给出下一步判断。',
  }));
};
/** Optional observation count for CURRENT acute gasping questions only.
 * Safe first actions are already provided; choice reruns the normal Q&A service.
 */
export const getGaspingObservationChoices=(question:string):CareObservationChoice[]=>{
  if(!/(?:鱼|孔雀|锦鲤|金鱼|灯鱼|斗鱼)/u.test(question)
    || !/(?:浮头|(?:大口|持续|一直|急促).{0,5}喘气|呼吸急促|水面.{0,8}(?:张嘴喘|大口喘|喘气))/u.test(question)
    || /(?:没有|没|不再|并未).{0,5}(?:浮头|喘气|呼吸急促)|(?:鱼群|一群|多条|几条|集体|全部|同时|只有|一条|一只)|(?:鼠鱼|斗鱼).{0,12}(?:偶尔|吸一口|吞一口)/u.test(question))return [];
  return [
    {id:'gasp-group',labelZh:'多条鱼同时喘气',labelEn:'Several fish gasping',
      question:question+'；补充观察：多条鱼同时在水面持续喘气。'},
    {id:'gasp-single',labelZh:'只有一条鱼喘气',labelEn:'Only one fish gasping',
      question:question+'；补充观察：只有一条鱼持续喘气，其他鱼看起来正常。'},
    {id:'gasp-unknown',labelZh:'暂时无法确认',labelEn:'Not sure yet',
      question:question+'；补充观察：目前无法确认是否有其他鱼同时喘气。'},
  ];
};
/**
 * Ask for the single missing distinction (measured water vs heater display).
 * If user already states a measurement, no quiz or fabricated temperatures.
 */
export const getHeaterTemperatureObservationChoices=(question:string):CareObservationChoice[]=>{
  if(!/(?:加热棒|加热器|水族.{0,6}温控|恒温棒)/u.test(question)
    || !/(?:升高|过高|偏高|过热|升温|显示|温度)/u.test(question)
    || /(?:温度计|实际水温|实测|测得|测到).{0,12}(?:高|偏高|过高|升|\d+.{0,2}度)|漏电|触电|冒烟|烧焦|玻璃破裂|裂了|插头进水|插座进水/u.test(question)
    || /没有温度计|没温度计|未实测|没实测|只有设定|只看到显示/u.test(question))return [];
  return [
    {id:'heater-measured',labelZh:'温度计实测偏高',labelEn:'Measured water is high',
      question:'我的鱼缸加热棒疑似过热，独立温度计实测水温偏高，应该怎么处理？'},
    {id:'heater-display',labelZh:'只有加热棒显示值',labelEn:'Only heater display/setting',
      question:'我的鱼缸加热棒显示温度偏高，但没有独立温度计实测水温，应该怎么处理？'},
    {id:'heater-unknown',labelZh:'暂时无法测量',labelEn:'Cannot measure yet',
      question:'我的鱼缸加热棒疑似温度异常，目前还没有温度计，应该先怎么做？'},
  ];
};




