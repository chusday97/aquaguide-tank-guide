/**
 * Water-heater safety intake for explicitly aquarium-related heater questions.
 * This is NOT source-grounded Care Guide authority, thermostat diagnostics,
 * or a verified model-specific maintenance procedure.
 *
 * Safety background (not directly cited by Aqua's RAG):
 * Aqueon heater safety & cooling guide; Marine Biological Laboratory
 * submersible heater hazards; Fluval E-series heater FAQ.
 */
const nonAquarium=/热水器|电热水壶|暖风机|空调|洗衣机|烤箱|咖啡机|饮水机|暖气片|家用取暖/u;
const aquarium=/鱼缸|水族箱|水族|养鱼|缸水|热带鱼/u;
const device=/加热棒|加热器|加温棒|水族.{0,5}温控|恒温棒|温控器|加热灯/u;
const setting=/设定|设置|预设|调到|目标温度|设温/u;
const rising=/突然升|升高|过高|偏高|过热|越来越高|高于|热得|超温|失控|持续加热|一直加热|一直亮|亮不停|高温|温差/u;
const electrical=/漏电|触电|冒烟|烧焦|烧糊|火花|短路|起火|电线破损|插头进水|插座进水|玻璃破裂|裂了|外壳裂|炸裂/u;
const removeNegatedElectrical=(text:string)=>text.replace(
  /(?:没有|没|并未|并无|无|不)(?:出现|发现|发生)?(?:漏电|触电|冒烟|烧焦|烧糊|火花|短路|起火|电线破损|插头进水|插座进水|玻璃破裂|炸裂)/gu,' ',
);
export const isAquariumHeaterElectricalDanger=(q:string)=>{
  if(nonAquarium.test(q)&&!aquarium.test(q))return false;
  if(!device.test(q)&&!(aquarium.test(q)&&/电热棒|加热设备/u.test(q)))return false;
  return electrical.test(removeNegatedElectrical(q));
};
const measured=/温度计|温度探头|实测|测得|测到|独立测量|实际水温|真实水温|缸内水温|鱼缸水温|水温突然|水温越来越/u;
const knownUnmeasured=/没有(?:独立)?温度计|没(?:有)?(?:独立)?温度计|未实测|没实测|没测量|尚未测量|只看到显示|只有设定/u;
const measuredHigh=(q:string)=> !knownUnmeasured.test(q)
  && (/(?:温度计|实测|测得|测到|实际水温|鱼缸水温|缸内水温|水温突然|水温越来越).{0,18}(?:升|高|偏高|超标|过热|3[0-9]\s*(?:℃|度))|(?:温度计|实测|实际水温|鱼缸水温).{0,12}\d+(?:\.\d+)?\s*(?:℃|度).{0,16}(?:高于|超出|超过)/u.test(q));
const stableNormal=(q:string)=>/(?:实测|温度计|实际水温).{0,10}26\s*(?:℃|度).{0,13}(?:正常|灯亮)|(?:实际|实测)水温(?:正常|稳定)/u.test(q)&&!/升高|偏高|过热|异常|超温/u.test(q);
export const isAquariumHeaterTemperatureIssue=(q:string)=>{
  if(nonAquarium.test(q)&&!aquarium.test(q))return false;
  if(isAquariumHeaterElectricalDanger(q))return false;
  if(!device.test(q)&&!(aquarium.test(q)&&/(?:水温|温度).{0,18}(?:设定|设置|预设|调到|过热|突然升|偏高)/u.test(q)))return false;
  if(/室温|房间温度|屋里温度/u.test(q)&&!device.test(q))return false;
  return rising.test(q)||setting.test(q)||stableNormal(q)||/(?:温度|水温).{0,6}异常/u.test(q)||(/(?:显示|读数|屏幕|标注).{0,6}\d+(?:\.\d+)?\s*(?:℃|度)/u.test(q)&&device.test(q));
};
export const composeAquariumHeaterTemperatureAdvice=(q:string)=>{
  if(!isAquariumHeaterTemperatureIssue(q))return null;
  const high=measuredHigh(q);
  const normal=stableNormal(q);
  const haveReading=high || (!knownUnmeasured.test(q)&&measured.test(q));
  const numericActual=q.match(/(?:水温突然升到|鱼缸水温.{0,5}|实际水温.{0,5}|实测(?:水温)?.{0,5}|温度计显示.{0,5})(\d+(?:\.\d+)?)\s*(?:℃|度)/u)?.[1]??null;
  const numericSet=q.match(/(?:设定|设置|预设|调到|设温)\s*(\d+(?:\.\d+)?)\s*(?:℃|度)/u)?.[1]??null;
  const reading=numericActual?'你提供的水温读数是'+numericActual+'度。':'';
  const statedSetting=numericSet?'设定值为'+numericSet+'度，但这不等于水温实测值。':'';
  const conclusion=normal
    ? '你提供的实测水温目前未显示异常升高；加热棒指示灯亮起不等于已经发生过热，需要观察其是否按设定正常启停。'
    : high
      ? '你报告鱼缸实际水温偏高，先按可能的过热风险处理；不能仅凭读数确定加热器温控失效，还要排查环境热源。'+reading+statedSetting
      : '目前不能把加热棒的显示或设定温度当成鱼缸实际水温；先核对真实读数，再判断是否过热或设备故障。'+statedSetting;
  const steps=normal
    ? '先核对独立温度计位置、鱼种适温与加热棒说明，观察指示灯是否随温度正常启停；没有持续升温的证据时不必急于拆动设备。'
    : high
      ? '先观察鱼的呼吸并维持过滤与增氧。如果加热棒持续加热或怀疑失控，在安全、干燥处切断该加热设备电源，不要触碰热棒、潮湿插头或把热棒立刻取出水面。独立温度计复核后，移开额外热源、降低光照等环境热负荷；让水温逐步恢复所养鱼种适宜范围，绝不直接倒冰水或快速大幅降温。'
      : '尽快用独立温度计复核缸内真实水温，并对照设定值、指示灯、室温和日晒。如果实际水温持续升高或加热棒疑似失控，先在安全干燥处断开该设备电源；继续保持过滤和增氧，不要直接倒冰水或骤然降温。';
  return {
    answer:['结论：'+conclusion,'下一步：'+steps,'追问（可选）：'+(haveReading?'现在加热棒是否仍在持续亮灯或加热？':'能否用独立温度计确认实际水温是否偏高？')].join('\n\n'),
    hasIndependentReading:haveReading,
    safetyFirst:high,
  };
};
