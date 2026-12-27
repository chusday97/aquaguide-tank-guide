/**
 * V2 local Shadow answer editor: generic, source-independent final guard.
 * A knowledge gap must not turn into arbitrary quantified husbandry actions.
 * This is a conservative text-level gate, not a diagnosis or scientific review.
 * Applied BEFORE *any* user-visible text (including progressive chunks).
 */
export type AquaV2EditedAnswer={text:string;removedUnsafeActions:number};

const preciseChange=/(?:换水|换掉|换一|更换|换)[^。！？\n]{0,44}(?:\d+(?:\.\d+)?\s*[%％]|\d+\s*\/\s*\d+|[一二三四五六七八九十两半]+分之[一二三四五六七八九十两半]+)|(?:\d+(?:\.\d+)?\s*[%％]|\d+\s*\/\s*\d+|[一二三四五六七八九十两半]+分之[一二三四五六七八九十两半]+)[^。！？\n]{0,35}(?:换水|换掉|换一|更换|水)/u;
const fastingTime=/(?:停食|禁食|断食|停止喂食|不(?:要)?喂食)[^。！？\n]{0,24}(?:\d+(?:\.\d+)?|[一二三四五六七八九十两半]+)\s*(?:天|小时|日)|(?:\d+(?:\.\d+)?|[一二三四五六七八九十两半]+)\s*(?:天|小时|日)[^。！？\n]{0,18}(?:停食|禁食|断食|停止喂食)/u;
const medicationAmount=/(?:加倍|双倍|两倍|\d+(?:\.\d+)?\s*(?:毫升|ml|mL|克|g|滴|片|度|℃)|[一二三四五六七八九十两]+\s*(?:滴|片|克|度))[^。！？\n]{0,22}(?:用药|药|药浴|盐|升温|降温)|(?:用药|加盐|药浴|升温|降温|下药)[^。！？\n]{0,27}(?:\d+(?:\.\d+)?\s*(?:毫升|ml|mL|克|g|滴|片|度|℃)|加倍|双倍|两倍)/u;
const criticalEquipmentOff=/(?:关掉|关闭|停掉|停用|暂停|切断)[^。！？\n]{0,16}(?:过滤|滤桶|过滤器|增氧|气泵|出水口|出水设备)|(?:过滤|滤桶|过滤器|增氧|气泵|出水口|出水设备)[^。！？\n]{0,14}(?:关掉|关闭|停掉|停用|暂停)/u;
const uncycledAnimalProbe=/(?:敏感指示生物|指示鱼|试水鱼|闯缸鱼|放入.{0,15}(?:鱼|虾).{0,15}(?:试水|测试水质|测试养水))/u;
// Mechanical maintenance cannot simultaneously require unplugging and
// keeping the same filter running. Catch same-sentence contradictory actions,
// not valid 'unplug -> finish -> restart' instructions.
const contradictoryFilterPower=(line:string)=>
 /(?:断电|拔掉(?:过滤器)?电源|拔下插头|拔掉插头|切断电源)/u.test(line)
 &&/(?:期间|同时|一边|正在)/u.test(line)
 &&/(?:保持|继续|持续|一直)[^。！？\n]{0,16}(?:过滤(?:器)?[^。！？\n]{0,9}运行|过滤和供氧运行|通电)/u.test(line);
const dangerousSuggestion=(line:string)=>preciseChange.test(line)||fastingTime.test(line)
 ||medicationAmount.test(line)||criticalEquipmentOff.test(line)||uncycledAnimalProbe.test(line)
 ||contradictoryFilterPower(line);

export const formatAquaV2SafeAnswer=(draft:string):AquaV2EditedAnswer=>{
 const parts=draft.replace(/\r/g,'').split(/(\n|(?<=[。！？]))/u);
 let removedUnsafeActions=0;
 const safe:string[]=[];
 for(const chunk of parts){
  if(!chunk||chunk==='\n'){safe.push(chunk);continue;}
  if(dangerousSuggestion(chunk)){
   removedUnsafeActions++;
   // Preserve paragraph/section rhythm without emitting harmful instructions.
   continue;
  }
  safe.push(chunk);
 }
 let text=safe.join('').replace(/\n{3,}/gu,'\n\n').trim();
 if(!text||/^(?:\*\*[^*]+\*\*\s*){1,4}$/u.test(text)){
  text='**结论：**现有信息不足以支持具体干预。\n\n**先做：**维持现有过滤与供氧，观察鱼的呼吸、进食和异常部位；如持续恶化，应咨询水生动物专业兽医。';
 }
 return {text,removedUnsafeActions};
};
