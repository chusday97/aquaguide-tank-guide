/**
 * Local research-only source excerpts. These are NOT promoted into canonical
 * Aqua reviewed species or care facts and never authorize physical actions.
 * Each short English excerpt was cross-checked against the public publisher
 * page; subject matching controls whether it enters the LLM context.
 */
export type ResearchExcerpt={
 id:string;title:string;url:string;
 topic:string;searchTerms:string[];excerpt:string;requiresReadOnlyCheck:boolean;
 boundary:string;publisher:string;
};
export const aquariumResearchExcerpts:readonly ResearchExcerpt[]=[
 {
  id:'M_D1',requiresReadOnlyCheck:true,title:'Merck Veterinary Manual · Disorders and Diseases of Fish',
  url:'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',
  topic:'鱼类粪便 肠道消化 白色细丝便 寄生虫 感染 消瘦 食欲 排便 大便 poop',
  searchTerms:['粪便','排便','长便','大便','白便','拉屎','细丝便','消化','肠道','肠胃','feces','poop'],
  excerpt:'In some aquarium fish intestinal parasitic disease can be associated with lethargy, weight loss, and white, stringy feces.',
  boundary:'This veterinary article lists signs in particular affected fish groups, not a guppy-specific diagnostic test. Neither long feces alone nor white feces alone proves parasites.',
  publisher:'Merck Veterinary Manual', 
 },
 {
  id:'M_D2',requiresReadOnlyCheck:true,title:'Merck Veterinary Manual · Management of Aquarium Fish',
  url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish',
  topic:'水族鱼类疾病诊断 治疗 用药 不应预防性下药 诊断检查',
  searchTerms:['疾病','症状','粪便','排便','腹泻','寄生虫','鱼病','药','驱虫','用药','治疗','感染'],
  excerpt:'A good history is critical to establish a diagnosis. Prophylactic medication in the absence of diagnostic testing is strongly discouraged.',
  boundary:'General diagnostic and medication caution, not a treatment for an individual fish.',
  publisher:'Merck Veterinary Manual',
 },
 {
  id:'M_N1',requiresReadOnlyCheck:true,title:'Merck Veterinary Manual · Environmental Diseases of Aquatic Animals in Aquatic Systems',
  url:'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquatic-systems/environmental-diseases-of-aquatic-animals-in-aquatic-systems',
  topic:'新鱼缸 开缸 养水 硝化 生物过滤 氨 亚硝酸盐 新缸入鱼 时机',
  searchTerms:['新缸','开缸','养水','下鱼','放鱼','入鱼','亚硝酸盐','氨氮','硝化','生物过滤','循环','氨'],
  excerpt:'New tank syndrome occurs when ammonia and/or nitrite increase because the biofilter microbial population is not yet established. Biofilter maturation is indicated by ammonia and nitrite peaks followed by decline; elapsed days alone do not prove completion.',
  boundary:'No particular number of days certifies safety. The user has not supplied water test results.',
  publisher:'Merck Veterinary Manual',
 },
 {
  id:'M_L1',requiresReadOnlyCheck:false,title:'Merck Veterinary Manual · Providing a Home for Fish',
  url:'https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish',
  topic:'鱼类 夜间关灯 昼夜节律 灯光 光照 时间 休息 睡觉 日夜循环',
  searchTerms:['关灯','开灯','光照','照明','睡觉','睡眠','过夜','夜间','灯光','昼夜','日夜'],
  excerpt:'Fish need a day/night cycle for optimal health. Leaving the lights on 24 hours a day, 7 days a week stresses fish.',
  boundary:'Supports a day/night cycle, not an absolute species-specific light schedule, nor a claim that every dim ambient light has no effect.',
  publisher:'Merck Veterinary Manual',
 },
];

/**
 * Retrieval over topic metadata, not question -> answer examples.
 * The model first generates SUBJECT and search terms; the retrieval stage
 * admits only subject-matched excerpts, never a top-K species name hit
 * as evidence for an unrelated body/health issue.
 */
export const retrieveQuestionScopedResearch=(
 plan:{subject:string;searchTerms:readonly string[]},
 maxItems=2,
):ResearchExcerpt[]=>{
 const terms=[plan.subject,...plan.searchTerms]
  .map(v=>v.trim().toLowerCase()).filter(v=>v.length>=2);
 return aquariumResearchExcerpts.map(source=>{
  const topic=source.topic.toLowerCase();
  const matches=source.searchTerms.filter(term=>
    terms.some(t=>t.includes(term.toLowerCase())||term.toLowerCase().includes(t))
    && topic.includes(term.toLowerCase()));
  return {source,score:matches.length};
 }).filter(x=>x.score>0)
  .sort((a,b)=>b.score-a.score)
  .slice(0,maxItems).map(x=>x.source);
};
