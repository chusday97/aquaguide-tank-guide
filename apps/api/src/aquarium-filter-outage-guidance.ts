/**
 * Preliminary filter recovery after an interruption. Not a diagnosis, an
 * equipment-specific restart procedure, or a reviewed canonical citation.
 * Source notes: Fluval "Power Outages and Your Aquarium", sera power-outage
 * FAQ, Aquarium Co-Op power-outage advice. Use actual product manual.
 */
const aquariumFilter=/(?:过滤器|过滤桶|过滤泵|过滤|桶滤|滤桶|滤盒|瀑布过滤|海绵过滤)/u;
const interruption=/(?:停电|断电|断过电|停运|停机|停了|断电后|供电恢复|恢复供电|恢复电力|重启|重新启动)/u;
const recovery=/(?:恢复|重启|重新|直接开|能开|要检查|怎么办|如何|还可以|需要)/u;
const duration=/(?:\d+|[一二两三四五六七八九十半几数]+)\s*(?:个)?(?:小)?时|(?:\d+|[一二两三四五六七八九十半几数]+)\s*分钟|一整晚|整晚|一夜|昨晚|过夜|好几个小时|几个小时/u;
export const isAquariumFilterOutageRecovery=(question:string):boolean=>{
  if(!aquariumFilter.test(question)||!interruption.test(question))return false;
  if(/洗衣机|汽车|咖啡机|净水器|暖气|热水器/u.test(question)&&!/鱼缸|水族箱|养鱼/u.test(question))return false;
  if(/(?:没有|没|未|并未).{0,3}(?:停|断电|停电)|停电.{0,8}(?:没有|没).{0,5}(?:停止|停运)|(?:过滤器|过滤泵).{0,9}(?:一直出水正常|出水正常)/u.test(question))return false;
  return duration.test(question)||recovery.test(question);
};
export const composeFilterOutageRecoveryAdvice=(question:string)=>{
  if(!isAquariumFilterOutageRecovery(question))return null;
  const canister=/桶滤|滤桶|过滤桶|外置过滤|外滤|森森.{0,12}(?:304B|HW[- ]?304)/iu.test(question);
  const hob=/外挂|背挂|瀑布过滤|挂滤/u.test(question);
  const sponge=/海绵过滤|水妖精|气动过滤/u.test(question);
  const internal=/内置过滤|内滤|沉水泵|潜水泵/u.test(question);
  const equipment=canister?'桶滤':hob?'外挂/瀑布过滤器':sponge?'气动海绵过滤器':internal?'内置过滤器':'过滤器';
  const known=canister||hob||sponge||internal;
  const time=(question.match(duration)||[])[0]||'一段时间';
  const longStoppage=/整晚|一夜|过夜|昨晚|好几个小时|几个小时|[六七八九十]\s*(?:个)?(?:小)?时|[6-9]\s*(?:个)?(?:小)?时|\d{2,}\s*(?:个)?(?:小)?时/u.test(time);
  const deviceCheck=canister
    ? '你已说明是桶滤：先检查滤桶滞留水是否明显浑浊或有异味，以及进出水软管、阀门是否正常。停运较久时不应未经检查就把滞留水直接送回鱼缸；按型号手册安全处理、引水后再恢复。'
    : hob
      ? '你已说明是外挂过滤器：先检查滤盒中是否仍有水、进水管是否浸没，核对进水管和预滤棉是否堵塞；需要引水时按型号说明操作。'
      : sponge
        ? '你已说明是气动海绵过滤器：重点确认气泵恢复供电、气管无漏气或折弯且海绵保持湿润；不需要套用桶滤的排气和引水步骤。'
        : internal
          ? '你已说明是内置过滤器：先确认泵体浸没、进水罩与水路没有明显堵塞，按型号说明安全恢复运行。'
          : '先确认你用的是桶滤、外挂、内置还是气动海绵过滤，再按对应设备说明检查水位、滤材湿润状态和进出水情况。';
  return {
    answer:[
      '结论：'+equipment+'已经停运'+(time==='一段时间'?'，时长尚不明确':'约'+time)+'，恢复前应检查状态。短暂停运不能据此断言硝化菌死亡；停运越久，特别是密闭滤桶，越需要留意滞留水和滤材情况。',
      '下一步：先观察鱼是否出现浮头或呼吸急促，有必要时优先用安全的备用增氧设备维持水面扰动。确认电气设备没有漏水或异常并切断待检查设备电源后，再检查过滤器。'+deviceCheck+'恢复后确认实际出水与供氧，有检测工具时监测氨和亚硝酸盐；不要突然大洗全部生物滤材。',
      '追问（可选）：'+(known?'停运后你观察到滤盒/滤桶有异味、缺水或堵塞吗？':'你使用的是桶滤、外挂、内置还是海绵过滤？'),
    ].join('\n\n'),
    actionLabel:known?'核对停运后的滤腔与出水状态':'确认过滤类型并检查恢复条件',
    knownType:known,
    longStoppage,
  };
};
