/**
 * Local M0, provisional-only evidence candidate relevance.
 *
 * The patterns describe OBSERVATION FACETS, not ready-made user questions
 * or diagnoses. A facet must be present in BOTH the question and the
 * retrieved canonical summary, with contrasting observations excluded.
 *
 * No reviewStatus change, citation permission, treatment authority,
 * Compatibility result, or model-written judgement is created here.
 */
import type {AquariumKeywordSearchResult} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';

type ObservationFacet={
  id:string;
  occurs:(text:string)=>boolean;
};

// Each facet describes what a source passage discusses. Distinguish the
// observed entity and direction (flow too strong != water flow too weak).
export const careObservationFacets:readonly ObservationFacet[]=[
  {
    id:'surface-film',
    occurs:s=>{
      // "Surface" can refer to an eye, fin, fish body or plant leaf.
      // Only use their film as an aquarium WATER-surface observation when
      // a water-surface location is independently present.
      const waterSurface=/(?:水面|水体表层|缸水表面|鱼缸表面|水面上)/u.test(s);
      const otherSurface=/(?:鱼眼|眼睛|鱼鳍|鱼身|鱼体|鱼鳃|皮肤|叶片|叶子).{0,14}(?:表面|彩色薄膜|薄膜|油膜)/u.test(s);
      return !(otherSurface&&!waterSurface)
       &&/(?:油膜|(?:水面|表面|水体表层|水面上).{0,24}(?:彩色|反光|虹彩|油亮|薄膜|浮膜)|(?:彩色|虹彩|油亮).{0,9}(?:水面|薄膜|浮膜))/u.test(s)
       &&!/(?:没有|没|并无|不见).{0,6}(?:油膜|彩色薄膜|浮膜)/u.test(s);
    },
  },
  {
    id:'surface-bubbles',
    occurs:s=>/(?:水面|表面|水体表层).{0,42}(?:泡沫|泡泡|细泡|气泡)|(?:泡沫|泡泡|细泡).{0,16}(?:水面|表面)/u.test(s)
      &&!/(?:没有|没|不见|无).{0,5}(?:泡沫|泡泡|细泡)/u.test(s),
  },
  {
    id:'weak-filter-flow',
    occurs:s=>/(?:过滤|滤桶|滤筒|滤棉|过滤棉|水流|出水|滤泵)/u.test(s)
      &&/(?:减弱|变弱|变小|变慢|变少|越来越小|越来越弱|越来越慢|越来越少|流量下降|不出水|出水小|水流小|水流弱|没力|没劲|堵塞)/u.test(s)
      &&!/(?:出水|水流|水泵|过滤器).{0,12}(?:太强|过强|太急|太猛|太冲|太大)/u.test(s),
  },
  {
    id:'cloudy-tank-water',
    occurs:s=>{
      // Match WATER changing appearance, not a fish's eye/body, a plant leaf,
      // or the mere substring "水" inside "水草". An eye may ALSO be cloudy;
      // that additional symptom must not erase an independently reported
      // water-cloudiness observation.
      const water=/(?:鱼缸水(?!草)|缸水(?!草)|缸(?:里|中|内)?(?:的)?水(?!草)|水体|水质|水色|水中|水里|水(?!草|族|泵|温|流)).{0,22}(?:白浊|白雾|发白|乳白|浑浊|变浑|混浊|泛白|奶白|雾蒙蒙|发雾|像(?:牛奶|淘米水))|(?:鱼缸|整缸|缸里|缸内).{0,15}(?:变成|像|看着像|颜色像).{0,8}(?:牛奶|淘米水|奶白)/u.test(s);
      const denied=/(?:鱼缸水(?!草)|缸水(?!草)|缸(?:里|中|内)?(?:的)?水(?!草)|水(?!草|族|泵)).{0,7}(?:没有|没|不|并无|不见)(?:明显|那么)?(?:发白|变白|白浊|浑浊|乳白|泛白|雾蒙蒙)/u.test(s);
      return water&&!denied&&!/(?:绿水|发绿|变绿|绿色|悬浮绿藻)/u.test(s);
    },
  },
  {
    id:'algae-on-plants-or-tank',
    occurs:s=>{
      // The observed material must be ON an aquarium surface / plant.
      // "fish body has black fuzz, plants are clean" is not plant algae.
      // Also recognize ordinary descriptions of brown dusty glass film,
      // even when the user does not know the words diatom / brown algae.
      // Keep location and observation within ONE clause. Otherwise a user
      // asking "fish has black fuzz, plants are clean, is it BBA?" can join
      // unrelated "plants" and "BBA?" to manufacture plant-algae evidence.
      return s.split(/[，。；;!?！？]/u).some(part=>{
        const explicitlyDenied=/(?:没有|没|并无|不见|未见).{0,8}(?:黑毛|(?:长|生)?藻|黑色毛状)/u.test(part)
          ||/(?:不是|并非).{0,8}(?:缸壁|水草|叶片).{0,8}(?:长|生)?藻/u.test(part);
        if(explicitlyDenied)return false;
        const aquaticSubstrate=/(?:水草|叶片|叶子|老叶|新叶|植物|沉木|缸壁|玻璃)/u.test(part);
        const namedAlgae=/(?:黑毛藻|丝状藻|褐色藻|褐藻|硅藻)/u.test(part)&&aquaticSubstrate;
        const substrateFirst=/(?:水草|叶片|叶子|老叶|新叶|植物|沉木|缸壁|鱼缸玻璃).{0,21}(?:黑毛|黑色毛状|黑色刷状|刷状附着物|丝状藻|褐藻)/u.test(part);
        const materialFirst=/(?:黑毛|黑色毛状|黑色刷状|刷状附着物).{0,10}(?:长在|附着在|覆盖在|出现在|的).{0,10}(?:水草|叶片|叶子|老叶|沉木|缸壁)/u.test(part);
        const brownFilm=/(?:缸壁|(?:鱼缸|缸里|缸内|水族箱).{0,12}玻璃).{0,22}(?:棕色|褐色|咖啡色).{0,16}(?:灰|粉|薄层|薄膜|膜|藻|附着物)/u.test(part);
        return namedAlgae||substrateFirst||materialFirst||brownFilm;
      });
    },
  },
];

export type FieldAwareCareMatch={
 knowledgeId:string;
 facetIds:string[];
 score:number;
 reviewStatus:'pending';
 authority:'non_authoritative';
};

/**
 * Transparent and falsifiable local selection for explicitly enabled pilot.
 * Candidate score alone is insufficient. Do not use this for reviewed facts.
 */
export const selectFieldAwareCareSummaries=(
 question:string,
 hits:readonly AquariumKeywordSearchResult[],
 max=3,
):FieldAwareCareMatch[]=>{
 // The legacy route misclassifies some short but valid aquarium questions
 // (e.g. fine surface bubbles). Reject only EXPLICIT other appliances here.
 if(/咖啡机|洗衣机|空调滤网|热水器|空气净化器|汽车水箱/u.test(question)
   &&!/鱼缸|水族|养鱼|水草|观赏鱼/u.test(question))return [];
 const questionFacets=careObservationFacets.filter(f=>f.occurs(question));
 if(!questionFacets.length)return [];
 return hits.filter(h=>{
  const m=h.unit.metadata;
  return m.corpus==='care_guide_summary'
   &&m.reviewStatus==='pending'&&m.executionStatus==='not_applicable'
   &&m.risk!=='high'&&m.sourceOrigin==='canonical'&&h.score>=6;
 }).map(h=>{
  const facetIds=questionFacets.filter(f=>f.occurs(h.unit.content)).map(f=>f.id);
  return {
   knowledgeId:h.unit.id,facetIds,score:h.score,
   reviewStatus:'pending' as const,authority:'non_authoritative' as const,
  };
 }).filter(r=>r.facetIds.length>0)
  .sort((a,b)=>b.facetIds.length-a.facetIds.length||b.score-a.score)
  .slice(0,max);
};
