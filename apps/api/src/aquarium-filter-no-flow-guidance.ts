/**
 * Preliminary no-flow equipment guidance. Not a canonical Care Guide,
 * model diagnosis, manufacturer-specific repair procedure or RAG citation.
 *
 * Safety common ground (check equipment model manuals):
 * Fluval AC/07 troubleshooting and manuals; Pro Shrimp external-filter
 * troubleshooting. No fixed priming steps or electrical repairs are inferred.
 */
export const isAquariumFilterElectricalDanger=(q:string):boolean=>{
  if(!/(?:过滤器|桶滤|滤桶|鱼缸.{0,8}水泵|水族.{0,8}水泵|内置过滤)/u.test(q))return false;
  const actual=q.replace(/(?:没有|没|并未|无)(?:出现)?(?:漏电|触电|冒烟|烧焦|电火花|短路)/gu,' ');
  return /漏电|触电|冒烟|烧焦|烧糊|电线破损|短路|起火|电火花|插座进水|漏到插座/u.test(actual);
};

export const isAquariumFilterNoFlowQuestion=(q:string):boolean=>{
  if(!/(?:过滤器|外挂过滤|外置过滤|桶滤|滤桶|水族.{0,8}水泵|鱼缸.{0,8}水泵|内置过滤|背挂过滤)/iu.test(q))return false;
  if(/洗衣机|咖啡机|空调|热水器|饮水机|净水器|油烟机|厨房|汽车|浴室/u.test(q)
    &&!/鱼缸|养鱼|水族箱/u.test(q))return false;
  if(isAquariumFilterElectricalDanger(q)||/严重漏水|拆电路|维修电路/u.test(q))return false;
  if(/(?:不是|并非|并没有|没有|没)(?:真的|完全)?(?:不出水|没出水|无水流)|出水(?:一直)?正常|水流(?:一直)?正常|并未停水/u.test(q))return false;
  return /(?:不|没(?:有)?|无|突然停止|完全没有|停止)\s*(?:出水|水流|水量|流水)|(?:出水|水流|流量)\s*(?:没有|没了|为零|停止|中断)|出水口\s*(?:无水|没水|没有水)|完全不喷水/u.test(q);
};

// Model identity is user-provided, not an observed equipment diagnostic.
// A bare "207" or an AC household-device label cannot prove an aquarium
// filter family; multiple conflicting model labels are ambiguous.
export const identifyFluvalNoFlowFilterModel=(q:string)=>{
  if(/咖啡机|空调|洗衣机|热水器|饮水机|净水器|汽车|厨房/u.test(q)
    &&!/鱼缸|养鱼|水族箱/u.test(q))return null;
  if(!/\bfluval\b/iu.test(q)
    ||/(?:不是|并非|没有用|不用|非)\s*Fluval\b/iu.test(q))return null;
  const hits:Array<{family:'ac'|'07';model:string}>=[];
  for(const m of q.matchAll(/\bAC[\s-]*(20|30|50|70|110)\b/giu))
    hits.push({family:'ac',model:'AC'+m[1]});
  for(const m of q.matchAll(/\b(107|207|307|407)\b/gu))
    hits.push({family:'07',model:m[1]});
  const unique=[...new Map(hits.map(hit=>[hit.family+hit.model,hit])).values()];
  if(unique.length!==1)return null;
  const identified=unique[0];
  // Contradictory type + model cannot safely choose a priming procedure.
  if((identified.family==='07'&&/外挂|背挂|挂滤|瀑布过滤/u.test(q))
    ||(identified.family==='ac'&&/桶滤|滤桶|canister/iu.test(q)))return null;
  return identified;
};

export const composeFilterNoFlowPreliminaryAdvice=(q:string)=>{
  if(!isAquariumFilterNoFlowQuestion(q))return null;
  const model=identifyFluvalNoFlowFilterModel(q);
  const canister=model?.family==='07'||(!model&&/桶滤|滤桶|外置过滤|外滤|canister/iu.test(q));
  const hangOn=model?.family==='ac'||(!model&&/外挂|背挂|挂滤|瀑布过滤/iu.test(q));
  const internal=/内置过滤|内滤|潜水泵|沉水泵/iu.test(q);
  const knownType=canister||hangOn||internal;
  const equipment=model?'Fluval '+model.model+(canister?' 桶滤':' 外挂过滤器')
    :canister?'桶滤':hangOn?'外挂过滤器':internal?'内置过滤器':'过滤器';
  const stage=canister
    ? (model?'根据你提供的型号 '+model.model+'，这是桶滤系列；':'你用的是桶滤：')+'断电后查看进出水阀门、软管是否弯折以及滤桶是否失去引水，具体排气或引水方式按该型号说明操作。'
    : hangOn
      ? (model?'根据你提供的型号 '+model.model+'，这是外挂过滤系列；':'你用的是外挂过滤器：')+'断电后核对缸内水位、进水管是否安装到位、滤盒是否缺水，按型号说明完成引水后才重新启动。'
      : internal
        ? '你用的是内置过滤器：断电后查看泵体是否充分浸没，进水罩有无明显堵塞；如需检查叶轮，按设备说明操作。'
        : '断电后先看缸内水位、进水口与管路是否有明显堵塞或积气；外挂、桶滤和内置泵的恢复方式不同，别在不确定时反复通电尝试。';
  return {
    answer:[
      '结论：目前过滤器没有形成正常出水，不应再当作单纯噪声。常见方向包括进水受阻、积气或未正确引水、叶轮异常，但现在不能确定具体故障。',
      '下一步：先断开'+equipment+'电源，避免在缺水或水路不通时持续运行。'+stage+'若鱼出现浮头、呼吸急促，优先保证独立增氧并及时处理；避免同时大洗全部生物滤材。',
      '追问（可选）：'+(knownType?'断电后你看到进水口堵塞、滤腔缺水，还是都不确定？':'你的过滤器是外挂、桶滤还是内置过滤？'),
    ].join('\n\n'),
    actionLabel:knownType?'按型号检查进水与引水状态':'先断电，确认过滤器类型',
    hasKnownType:knownType,
  };
};
