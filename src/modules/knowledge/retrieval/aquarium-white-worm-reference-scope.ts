// Original English Sera FAQ verified via 2026-10-31 server HTML GET.
// Only this exact professional husbandry article can provide trusted,
// quote-checked, nonmedical morphological background. No other sera page,
// retailer page or dosage instruction inherits a tier.
export const AQUARIUM_WHITE_WORM_GLASS_FAQ_URL =
 'https://www.sera.de/el/ypiresia/faq/faq-detail/white-worms-in-the-aquarium/';

export const isExactWhiteWormGlassFaq=(url:string)=>{
 try{
  const x=new URL(url);
  return x.protocol==='https:' && x.hostname==='www.sera.de'
   && x.username===''&&x.password===''&&x.port===''
   && x.search===''&&x.hash===''
   && x.pathname.replace(/\/$/,'')===new URL(AQUARIUM_WHITE_WORM_GLASS_FAQ_URL).pathname.replace(/\/$/,'');
 }catch{return false;}
};
export const isOrdinaryWhiteWormGlassObservation=(question:string)=>
 /(?:玻璃|缸壁|缸窗)/u.test(question)
 && /(?:白色小虫|白虫|小白虫|白色细线|白色虫|白线虫)/u.test(question)
 && !/白点病|身上附着|附着在鱼|鱼身上|下药|用药|剂量|药浴|寄生虫确诊|大面积死亡|浮头|呼吸急促|出血|鱼体溃疡/u.test(question);
