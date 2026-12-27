/**
 * Conservative retrieval-only coreference for the V2 shadow.
 * Only user-confirmed species may be inherited. Never infer identity from
 * previous assistant prose and never promote context into factual evidence.
 */
import {fishData} from '../../../src/data/fishData'
import {buildAquariumBaselineRoute,classifyAquariumQaDomain} from '../../../src/modules/knowledge/retrieval/retrieval.baseline'
type UserHistory=readonly {role:'user'|'assistant';content:string}[]

const namedFish=(utterance:string):string|null=>{
 const names=[...new Set(fishData.map(f=>f.name.trim()).filter(name=>name.length>=2&&utterance.includes(name)))]
  .sort((a,b)=>b.length-a.length)
 if(!names.length)return null
 if(names[1]&&names[1]!.length===names[0]!.length)return null
 const canonical=names[0]!
 // Preserve the user's literal common-name form when it adds the generic fish suffix.
 return !canonical.endsWith('鱼')&&utterance.includes(canonical+'鱼')?canonical+'鱼':canonical
}
const directNewTopic=/(?:股票|基金|求职|简历|旅游|景点|酒店|写代码|编程|数学|算术|翻译|小说|食谱|做菜|天气|电影)/u
// Discourse coreference; no per-disease rules or prewritten answers.
const referringQuestion=(question:string)=>
 /^(?:它们?|那它们?|这条鱼|这几条鱼|这些鱼|两条|这两条|那现在|那接下来|接下来|然后|这种情况)/u.test(question)
 || (/(?:鱼|卵|罐|缸|鳃|虾|过滤|水质|藻|鱼苗)/u.test(question)
   && /(?:昨天|前天|上次|之前|刚才|这次|今天|现在|已经|还没|不见|没见到)/u.test(question))

export const buildAquaV2ContextualRetrievalQuery=(question:string,history:UserHistory):string=>{
 const q=question.trim()
 if(!history.length||history.at(-1)?.role!=='assistant')return q
 if(namedFish(q)||directNewTopic.test(q))return q
 const route=buildAquariumBaselineRoute(q)
 // The established fish must survive elliptical stocking/observation follow-ups.
 // An independent Care-only query (filters, water emergency, etc.) stays independent.
 const canUseSpecies=route.domainDecision==='aquarium'
  &&Boolean(route.filters.corpora?.includes('species_fact'))
 if(route.domainDecision==='aquarium'&&!canUseSpecies)return q
 const oldShortReferent=/^(?:它|那|那么|那它|如果这样|这种情况|然后|接下来|还有|那现在)/u.test(q)
 const implicitContinuation=canUseSpecies
  &&/^(?:我|我们|如果|假如|暂时|那|现在|目前|接下来)/u.test(q)
  &&/(?:条|只|鱼|虾|养|群|买|加|观察|空间|密度)/u.test(q)
  &&!/(?:别的鱼|其他鱼|另一种鱼|不同鱼种|所有鱼)/u.test(q)
 if(!referringQuestion(q)&&!oldShortReferent&&!implicitContinuation)return q
 let priorSpecies:string|null=null, inspected=0, closestAquaContext:string|null=null
 for(const item of [...history].reverse()){
  if(item.role!=='user')continue
  inspected++
  if(inspected>3||item.content.length>180||directNewTopic.test(item.content))break
  const species=namedFish(item.content)
  if(species){priorSpecies=species;break}
  if(classifyAquariumQaDomain(item.content)==='aquarium'){
   closestAquaContext??=item.content
   const earlierRoute=buildAquariumBaselineRoute(item.content)
   if(!earlierRoute.filters.corpora?.includes('species_fact'))break
   // A generic fish-population follow-up is not a fresh species identity.
   continue
  }
  if(!referringQuestion(item.content)&&!oldShortReferent)break
 }
 if(priorSpecies)return priorSpecies+'；'+q
 if(oldShortReferent&&closestAquaContext)return closestAquaContext.slice(0,150)+'；'+q
 return q
}
