/**
 * Narrow user-intent boundary for fish surface breathing.
 * Continuous gasping is an urgent observation; isolated routine air gulps
 * are not automatically diagnosed as hypoxia. No source is promoted here.
 */
export const isStrongSurfaceGasping=(question:string):boolean=>{
  const q=question
    .replace(/(?:没有|没|未见|并未|并不|不再|不是|不)(?:在|到|靠近)?水面(?:上)?\s*(?:张嘴|大口)?喘气?/gu,' ')
    .replace(/(?:没有|没|未见|并未|并不|不再|不是|不)(?:一直|持续|明显)?(?:浮头|(?:大口)?喘气?|呼吸急促)/gu,' ');
  if(/鼠鱼|corydoras|斗鱼|丝足|曼龙|攀鲈/u.test(q)
    && /偶尔|有时|吸一口|吞一口|换口气|换气/u.test(q)
    && !/一直|持续|急促|不停|大口喘|反复浮头|缺氧|死亡/u.test(q))return false;
  return /(?:浮头|(?:大口|不停|持续|一直|急促).{0,6}喘气?|呼吸急促|呼吸困难|水面.{0,8}(?:张嘴喘|大口喘|喘气?))/.test(q);
};
export const isAmbiguousSurfaceBreathing=(question:string):boolean=>
  /(?:鱼|鱼群|鱼儿).{0,8}(?:在|到|靠近)?水面.{0,6}(?:呼吸|吸气|张嘴)/u.test(question)
  && !isStrongSurfaceGasping(question)
  && !/(?:没有|没|不再|并未).{0,5}(?:水面呼吸|上浮|浮头)/u.test(question)
  && !/(?:鼠鱼|斗鱼|丝足|曼龙|攀鲈).{0,14}(?:偶尔|一口|有时)/u.test(question);
