/**
 * Local safety-only boundary for unreferenced model output. This is NOT an
 * independent scientific fact checker or a replacement for direct RAG evidence.
 * It blocks new quantitative assertions, causality and individual safety
 * inferences when not supplied by the user or a verified source.
 */
// Written Chinese approximate durations are quantitative thresholds too.
// A user-reported value is still allowed: findNewSourceFreeMeasurements
// compares the exact extracted phrase against the current user observation.
const numericUnit=/(?:\d+(?:\.\d+)?\s*(?:(?:[-–—~～至到]\s*)\d+(?:\.\d+)?\s*)?(?:℃|°C|°F|华氏度|摄氏度|ppm|mg\/L|毫克\/升|加仑|厘米|cm|%|％|(?:千)?升|秒|分钟|小时|天|周|个月)|\bpH\s*[<>≤≥=]?\s*\d+(?:\.\d+)?(?:\s*[-–—~～至到]\s*\d+(?:\.\d+)?)?|(?:约|大约|至少|超过|不到|近)?(?:数|几|十几|几十|半|一|两|二|三|四|五|六|七|八|九|十|百)(?:秒|分钟|小时|天|周|个月))/giu;
const norm=(s:string)=>s.replace(/\s+/gu,'').replace(/[–—~～至到]/gu,'-').toLowerCase();export const findNewSourceFreeMeasurements=(text:string,userObservedText:string):string[]=>{
 const user=norm(userObservedText);
 return [...new Set([...text.matchAll(numericUnit)].map(x=>x[0])
  .filter(x=>!user.includes(norm(x))))];
};
/** Reject affirmative unsupported source-free cause assignments even when
 * hedged with "可能". A hypothetical individual observation cannot prove
 * actual oxygen sufficiency, absence of illness, or water safety.
 */
export const hasUnsupportedSourceFreeInference=(text:string):boolean=>{
 const clauses=text.split(/[。；;\n]/u);
 return clauses.some(clause=>
  /(?:可能|也许|通常|一般|往往|多半|或许)?(?:源于|归因于|是因为|由于).{2,55}/u.test(clause)
  ||/(?:多因|可能因|通常因|一般因|大多因).{2,70}/u.test(clause)
  ||/(?:水质|环境|水温|温度|光照|藻类|饲料|营养|细菌|药物).{0,22}致(?:鱼|虾|水草|叶片|根系|应激|患病)/u.test(clause)
  ||/(?:混养|饲养|加入|添加).{0,28}(?:可能|会|通常).{0,18}(?:引入|增加|造成).{0,25}(?:负荷|排泄|风险|污染|水质)/u.test(clause)
  ||/(?:若|如果|只要).{0,65}(?:说明|表明|证明|意味着|可以判断).{0,50}(?:溶氧|供氧|水质|安全|健康|正常|稳定|无害|达标|足够|能够维持)/u.test(clause)
  ||/(?:通常|一般|多半|往往|大多|常见).{0,30}(?:伴随|表现为|提示|表明|意味着).{0,70}/u.test(clause)
  // "Mostly/is usually X" claims a population frequency from a single
  // unsourced appearance. A hedged possibility is allowed, not a fabricated
  // prevalence estimate or a diagnosis of the user's individual tank.
  ||/(?:多为|多半是|大多是|多数是|通常是|一般是|往往是|基本是|常为).{2,55}/u.test(clause)
  // A visible appearance cannot prove an unmeasured water-chemistry
  // reading. Applies to all descriptive topics, not individual symptoms.
  ||/(?:伴(?:随)?|提示|表明|说明|意味着|代表|证明).{0,14}(?:氨氮|亚硝酸盐|硝酸盐|溶氧|pH|硬度|酸碱)(?:偏高|升高|高|过量|偏低|低|不足|异常|超标)/iu.test(clause)
  ||/(?:通常|一般|基本|多数|多半|往往).{0,20}(?:无需|不必|不用|不需要).{0,35}(?:换水|干预|处理|检查|供氧|治疗|就医)/u.test(clause));
};
