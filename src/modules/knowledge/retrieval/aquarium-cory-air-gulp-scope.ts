// Read-only source navigation to the openly fetched PMC original article.
// This source supports group-level Corydoras air gulping, never the health,
// oxygen saturation, nighttime preference, or species ID of one aquarium fish.
export const CORYDORAS_AIR_GULP_REVIEW_URL =
 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11467888/';
export const CORYDORAS_AIR_GULP_EXACT_MEDIA_URL =
 'https://www.practicalfishkeeping.co.uk/features/why-do-corydoras-take-gulps-from-the-surface/';
export const isExactCorydorasAirGulpMedia=(value:string)=>{
 try{
  const p=new URL(value);
  return p.protocol==='https:'&&p.hostname==='www.practicalfishkeeping.co.uk'
   && p.username===''&&p.password===''&&p.port===''&&p.search===''&&p.hash===''
   && p.pathname===new URL(CORYDORAS_AIR_GULP_EXACT_MEDIA_URL).pathname;
 }catch{return false}
};

export const isRoutineCorySurfaceAirGulp=(q:string)=>(
 /鼠鱼|corydoras|cory\b/iu.test(q)
 && /吸气|吞气|吞空气|吸空气|上水面|到水面|冲上水面|上浮.{0,6}(?:换气|吸气|呼吸)/u.test(q)
 && !/呼吸急促|喘气|浮头|连续.{0,5}不下|翻肚|侧翻|抽搐|死亡|死鱼|白点病|病鱼|溃疡|出血|下药|用药|治疗|药浴|剂量|缺氧严重/u.test(q)
);
