/**
 * Evidence discovery when an aquarium question does not match a legacy
 * exact-topic phrase. Runs against the EXISTING source-quote registry only.
 * This returns candidate records, NOT an answer or scientific approval.
 * Fuzzy relevance cannot change the independent causal relation/permission
 * checks. No per-species rule, model call or network access.
 */
import type {GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';

const grams=(text:string)=>new Set(
 [...text.normalize('NFKC').matchAll(/[\p{Script=Han}]{2,}/gu)]
  .flatMap(m=>[...m[0]].slice(0,-1).map((c,i)=>c+m[0][i+1]))
  .filter(Boolean));
const generic=new Set(['鱼缸','缸里','鱼类','鱼儿','水里','里面','水体','鱼体','鱼身','水草','叶片','发现','可能','什么','原因','怎么','为什么','起来','变化','观察','情况','有些','没有','有明','明显','出来','会出','时会','我的','这条']);
const specificG=(s:string)=>[...grams(s)].filter(g=>!generic.has(g));
// Entity class is only a RETRIEVAL boundary, never a species-specific answer
// rule. A fish/plant/equipment query cannot cite a shrimp source merely
// because both mention something "obvious" or "abnormal".
/** Source-scope boundary, not a per-species answer or diagnosis. */
export const isFishRestObservationQuestion=(question:string)=>
 /(?:鱼(?!缸)|灯鱼|群游鱼)/u.test(question)
 &&/(?:傍晚|黄昏|夜间|晚上|入夜|夜里|天黑|熄灯后|夜晚|睡觉|休息)/u.test(question)
 &&/(?:水草|浮萍|植物|沉木|草丛|躲|藏|聚|停留|静止|静静|休息)/u.test(question)
 &&!/(?:呼吸急促|喘气|浮头|侧翻|翻肚|翻正|游不稳|失衡|拒食|不吃|死亡|白点|出血|破损|夹鳍|缩鳍)/u.test(question);

const doScope=(q:string,f:GeneralPublicFact)=>{
 if(f.sourceSpeciesName&&!q.includes(f.sourceSpeciesName))return false;
 if(f.topic==='shrimp_behavior'&&!/虾/u.test(q))return false;
 if(f.topic==='fish_rest_behavior'&&!isFishRestObservationQuestion(q))return false;
 if(['yellowing_plants','new_plant_hitchhikers'].includes(f.topic)
  &&!/(?:水草|叶片|叶面|水生植物|草缸|缸内植物)/u.test(q))return false;
 if(f.topic==='filter_flow'&&!/(?:过滤桶|过滤器|滤桶|出水|滤材)/u.test(q))return false;
 // Equipment CLASS only; manufacturer/model-specific failure causes are
 // still excluded until the original quote and applicability are proven.
 if(f.topic==='air_pump_noise'&&!/(?:气泵|空气泵|增氧泵|打氧泵)/u.test(q))return false;
 if(f.topic==='new_fish_transition'&&!/(?:新买|刚买|新鱼|入缸|到家|刚到)/u.test(q))return false;
 return true;
};
const observedCore=(f:GeneralPublicFact)=>{
 // Use the PRIMARY observed sign, not incidental later clauses such as
 // "still comes out to feed" after a verified molting observation.
 const main=(f.observationWhen??'').split(/[，,；;]/u)[0]??'';
 const fragments=main.split(/(?:能看到|观察到|出现|看到|发现|靠近时|时)/u);
 return fragments.at(-1)??main;
};export type SourceDiscovery=Readonly<{fact:GeneralPublicFact;score:number;overlap:readonly string[]}>;
export function discoverAquaOriginalEvidenceCandidates(
 question:string,facts:readonly GeneralPublicFact[],
):SourceDiscovery[]{
 // Domain must originate in this USER turn for standalone discovery.
 // A continuation may inherit context only via upstream verified user
 // history routing. Fuzzy quote overlap never creates a new domain.
 if(!/(?:鱼|虾|螺|水草|水生植物|水族|缸水|缸壁|缸内|鱼缸|草缸|过滤桶|滤桶|出水|滤材|水体|水色|水族箱)/u.test(question))return[];
 const queryGrams=new Set(specificG(question));
 if(queryGrams.size<3)return[];
 const scored=facts.filter(f=>
  /^[a-f0-9]{64}$/u.test(f.originalHtmlSha256)
  &&f.sourceUrl.startsWith('https://')
  &&f.quote.length>=30
  &&!f.actionPermission&&!f.expertSigned
   &&doScope(question,f)).map(f=>{
    const corpus=[f.observationWhen??'',f.statementZh,...f.observedTerms].join(' ');
    const overlap=specificG(corpus).filter(x=>queryGrams.has(x));
    const rare=[...new Set(overlap)];
    const focus=new Set(specificG(f.observationWhen??''));
    const observed=rare.filter(g=>focus.has(g));
    // Passage relevance is NOT enough: the user's report must also match
    // an actual source-described observation, rather than a secondary
    // clause or merely the same broad fish/plant category.
    const coreMatches=specificG(observedCore(f)).filter(g=>queryGrams.has(g));
    return{fact:f,overlap:rare,score:observed.length*4+rare.length,
     coreMatched:coreMatches.length};
   }).filter(x=>x.score>=5&&x.overlap.length>=1&&x.coreMatched>=1); if(!scored.length)return[];
 const topicRank=new Map<string,number>();
 for(const row of scored)topicRank.set(row.fact.topic,
  Math.max(topicRank.get(row.fact.topic)??0,row.score));
 const sortedTopics=[...topicRank].sort((a,b)=>b[1]-a[1]);
 if(sortedTopics.length>=2&&sortedTopics[0][1]-sortedTopics[1][1]<5)return[];
 const main=sortedTopics[0][0],top=sortedTopics[0][1];
 return scored.filter(x=>x.fact.topic===main&&x.score>=Math.max(5,top-10))
  .sort((a,b)=>b.score-a.score||a.fact.id.localeCompare(b.fact.id))
  .slice(0,5);
}
