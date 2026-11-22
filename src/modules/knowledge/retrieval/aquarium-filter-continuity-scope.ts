// Verified original pages for FILTER CONTINUITY only. Not manufacturer
// manuals for the user's particular SunSun model and never authorization
// for numeric bacterial-death timelines or filter service/dosing.
export const AQUARIUM_FILTER_CONTINUITY_REFERENCES=Object.freeze({
 nightly:'https://aqpet.it/en/blogs/tutorial-per-acquario/faq-primo-avvio-dell-acquario-aqpet',
 outage:'https://www.aquariumcoop.com/blogs/aquarium/power-outage',
});
const NIGHTLY_ALIASES=[
 AQUARIUM_FILTER_CONTINUITY_REFERENCES.nightly,
 AQUARIUM_FILTER_CONTINUITY_REFERENCES.nightly.replace('https://aqpet.it/','https://www.aqpet.it/'),
];
export const isExactAquariumFilterContinuityReference=(url:string):boolean=>{
 try{
  const parsed=new URL(url);
  return parsed.protocol==='https:'&&parsed.username===''&&parsed.password===''
    &&parsed.port===''&&parsed.search===''&&parsed.hash===''
    &&[...NIGHTLY_ALIASES,AQUARIUM_FILTER_CONTINUITY_REFERENCES.outage]
      .includes(parsed.href);
 }catch{return false;}
};
export const isAquariumFilterNightShutdownIntent=(q:string):boolean=>
 /过滤器|外挂过滤|背挂|挂滤|瀑布过滤|filter/iu.test(q)
 &&/晚上|夜间|整夜|过夜|睡觉|夜里|每天夜晚/u.test(q)
 &&/关掉|关机|关闭|停机|断电|关了|停掉|可以关/u.test(q)
 &&!/漏电|触电|烧焦|冒烟|短路|插座进水|漏水严重|下药|药浴|剂量/u.test(q);
export const isAquariumCanisterOutageIntent=(q:string):boolean=>
 /桶滤|滤桶|外置过滤|森森|Sunsun|canister\s+filter/iu.test(q)
 &&/停电|断电|停机|没电|断了电|power\s+outage/iu.test(q)
 &&/几个小时|好几个小时|\d+\s*(?:个)?小时|整晚|一整晚|十小时|一夜|很久|数小时/u.test(q)
 &&!/漏电|触电|烧焦|冒烟|短路|插座进水|漏水严重|下药|药浴|剂量/u.test(q);
