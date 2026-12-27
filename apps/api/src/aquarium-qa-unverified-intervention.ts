/**
 * Narrow action-intent guard discovered by actual E2E audit:
 * keeper asks WHETHER to take a potentially damaging intervention,
 * not merely what an observed symptom might mean.
 *
 * Preliminary decision support, NOT reviewed manufacturer instructions,
 * medicinal advice, independent veterinary diagnosis or source-backed RAG.
 * Higher-priority acute symptoms and electrical hazards exit first.
 */
export const composeAquariumUnverifiedInterventionDecision=(question:string)=>{
 const q=question.trim();
 const aquarium=/鱼缸|水族箱|草缸|缸里|缸水|滤材|过滤器/u.test(q);
 if(!aquarium)return null;
 // Explicit ask about proposing a LARGE algaecide treatment, not an actual
 // spill/exposure or a request for precise dose. No known safe dose inferred.
 const highDoseAlgaecide=
   /藻类|长藻|藻很多|爆藻|褐藻|黑毛藻/u.test(q)
   && /除藻剂|杀藻剂/u.test(q)
   && /大量|很多|加多|多加|加倍|超量|猛加/u.test(q)
   && /能不能|可不可以|是否|该不该|是不是该|应该|要不要|能否|直接/u.test(q)
   && !/已经|刚刚|误加|倒了|加过|误倒|打翻|中毒|鱼死|鱼都死|死亡|漂浮|呼吸困难|浮头|急促喘气|剂量|毫升|用多少/u.test(q);
 if(highDoseAlgaecide){
  return{
   reason:'unknown_concentration_algaecide' as const,
   answer:[
    '结论：不建议只因为鱼缸藻类多，就一次加入大量除藻剂。没有确认具体产品、鱼虾和缸内情况时，不能给出安全剂量。',
    '下一步：先分辨是附着在缸壁、叶片还是水体变绿，并查看鱼虾呼吸及过滤供氧是否正常。能安全手动去除的少量附着藻可先温和清理，同时检查近期光照、投喂与水质变化；先不要把多种除藻剂或肥料一起加。',
    '补充信息（可选）：藻主要在玻璃、叶片，还是整个水体都发绿？',
   ].join('\n\n'),
  };
 }
 // The user's yes/no decision is replace-all filter media, not diagnose
 // a cloudy-water appearance. Avoid promoting an unrelated bloom Guide or
 // claiming review of each product's biological media.
  const cloudyReplaceAll=
   /水.{0,10}(?:发白|变白|奶白|白浊)|(?:鱼缸|缸水|水体).{0,15}(?:发白|变白|浑浊)|白浊/u.test(q)
   && /(?:所有|全部|整套|一口气|一次性|全都).{0,8}滤材|滤材.{0,9}(?:全部|所有|全换|全扔)|(?:所有|全部|整套).{0,7}(?:过滤棉|生化棉|陶瓷环)/u.test(q)
   && /换掉|更换|全换|扔掉|替换|直接换/u.test(q);
  const allBiological=/滤材|生化棉|生化环|陶瓷环/u.test(q)
    && /(?:所有|全部|整套|一次性|一口气|全都|一起|同时).{0,12}(?:换|洗|清理)|(?:换|洗).{0,12}(?:所有|全部|整套|滤材.{0,8}(?:一起|同时))|(?:滤材|生化棉|陶瓷环).{0,8}(?:一起|同时|全部|全都|全换|全洗)/u.test(q)
    && /(?:换|洗|清理)/u.test(q)
    && !/只换(?:白棉|机械棉|纯机械滤棉)|保留(?:生化|陶瓷环|生物滤材)/u.test(q);
  const replaceAllMedia=(cloudyReplaceAll||allBiological)
   && /可以|能不能|可不可以|应该|要不要|是不是|是否|直接|准备|会不会|行不行|对不对|能否/u.test(q)
   && !/已经|刚刚|换过|换完|换了|全换了|扔掉了|误换|洗过|洗完|洗了/u.test(q); if(replaceAllMedia){
  return{
   reason:'unverified_full_media_replacement' as const,
   answer:[
     '结论：不建议同时彻底清洗或更换全部滤材。承担生物过滤的滤材需要保留有益细菌；全部清洗或更换可能影响水质稳定。',
     '下一步：先区分纯机械预滤棉与生物滤材。只承担机械过滤的棉可按设备说明清理或更换；兼有生物过滤作用的海绵、陶瓷环等宜保留，在换出的原缸水中轻轻清理明显污物，不追求洗得像新的一样。分批维护，确认过滤正常运行，有条件时复测氨和亚硝酸盐。',
     '补充信息（可选）：你用的过滤棉只是白色预滤棉，还是同时承担生物过滤？',   ].join('\n\n'),
  };
 }
 return null;
};
