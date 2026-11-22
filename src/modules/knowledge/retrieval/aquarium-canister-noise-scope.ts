// Exact public original support articles independently fetched from the
// AquaGuide local server on 2026-10-31, HTTP 200 and readable body.
// These are vendor/retailer care references (trusted citation only), NOT
// universal model-specific maintenance or electrical service instructions.
export const EXTERNAL_CANISTER_NOISE_REFERENCE_URLS=Object.freeze({
  allPond:'https://support.allpondsolutions.co.uk/support/solutions/articles/44001284059-why-is-my-external-filter-making-noise-',
  proShrimp:'https://support.pro-shrimp.com/support/solutions/articles/44002282837-my-external-filter-is-noisy-or-does-not-pump-water',
});
export const isExactCanisterNoiseReference=(value:string):boolean=>{
  try{
    const u=new URL(value);
    return u.protocol==='https:'&&u.username===''&&u.password===''&&u.port===''
      &&u.search===''&&u.hash===''
      &&Object.values(EXTERNAL_CANISTER_NOISE_REFERENCE_URLS).some(url=>url===u.href);
  }catch{return false;}
};
export const isOrdinaryCanisterNoiseObservation=(question:string):boolean=>(
  /桶滤|滤桶|外置过滤|外滤|canister\s+filter/i.test(question)
  &&/嗡嗡|嗡响|异响|响声|有声|很响|噪声|噪音|轰鸣|吵|震动|振动|电机声|马达|buzzi?ng|humming|noisy|noise/i.test(question)
  && !/漏电|触电|冒烟|烧焦|烧糊|电线破损|短路|起火|电火花|漏水严重|持续漏水|漏到插座|拆机|维修电路|白点病|药浴|下药|剂量/i.test(question)
);
