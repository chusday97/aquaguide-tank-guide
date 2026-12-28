/** Aqua local smart-helpdesk: product navigation is not biological RAG.
 * All URLs come from the single authoritative taskRoutes object, never
 * hallucinated by a language model. No private user records are read here.
 * Private data requires a future server-verified identity/RLS data adapter. */
import {taskRoutes} from '../src/services/navigation/task-routes';
import {fishData} from '../src/data/fishData';

export type AquaHelpResolution=Readonly<{
 intent:'product_help'|'public_catalog_lookup'|'private_data_denied';
 answer:string;
 route?:string;
 authority:'current_app_task_routes'|'current_public_species_catalog'|'authenticated_data_not_available';
}>;

const features=[
 {id:'compatibility',label:'混养判断',aliases:['混养','搭配','合缸','兼容'],
  route:taskRoutes.compatibility.home,
  description:'选择要比较的鱼类，查看有来源依据的混养判断；资料不足时不能直接当作可以混养。'},
 {id:'aquarium',label:'我的鱼缸',aliases:['鱼缸','水族箱','鱼缸管理','新增鱼缸'],
  route:taskRoutes.aquarium.home,
  description:'进入鱼缸管理页面，查看或录入鱼缸信息。个人数据是否存在需要在登录后实际读取确认。'},
 {id:'livestock',label:'鱼缸生物记录',aliases:['添加鱼','添加物种','录入鱼','鱼缸里的鱼','鱼缸生物'],
  route:taskRoutes.aquarium.livestock,
  description:'从鱼缸页面查看生物记录；要新增或修改生物仍需在页面中操作，不会通过问答自动写入。'},
 {id:'care',label:'养护指南',aliases:['养护指南','养护百科','护理指南','养护文章','护理文章'],
  route:taskRoutes.care.home,
  description:'按主题查找养护指南；具体疾病、原因及操作仍需使用独立来源审核的养护问答。'},
 {id:'encyclopedia',label:'物种图鉴',aliases:['物种图鉴','鱼类图鉴','物种百科','图鉴','查物种'],
  route:taskRoutes.encyclopedia.browse,
  description:'在图鉴中检索物种档案和资料；未经审核的物种字段不会被问答提升为已证实事实。'},
 {id:'collection',label:'收藏',aliases:['收藏夹','收藏','心愿单','想养','喜欢的鱼'],
  route:taskRoutes.collection.home,
  description:'进入收藏及个人记录入口；实际收藏清单需要登录后的授权数据读取。'},
] as const;

const symptomOrCare=/(?:为什么|原因|病|症状|不吃|发白|白点|发红|呼吸|死亡|水质|浮起来|烂|异响|水浑|浑浊|设备坏|怎样治疗|怎么处理|要换水|剂量|用药|缺肥|发黄)/u;
const helpWords=/(?:在哪|哪里|入口|页面|功能|按钮|怎么用|如何使用|怎么找|怎么看|查看|查找|打开|进入|导航|怎么.{0,16}(?:加入|添加|录入)|如何.{0,16}(?:加入|添加|录入)|怎么添加|怎么保存|怎么收藏|如何查看|怎么查看|怎么创建|怎么记录|支持.*功能|如何设置)/u;
const privateRecordWords=/(?:我的|我家|我自己|我(?:收藏|保存|记录|现在)|当前鱼缸|这口缸|这条记录)/u;
const privateReadWords=/(?:多少|几条|几只|几种|有哪些|哪些|是什么|现在|目前|列出|名单|清单|最近|历史|上次|数据|记录|保存了没|是否已保存|已保存|有没有|是否有|库存)/u;
const privateTypes=/(?:鱼缸|生物|物种|鱼|虾|收藏|心愿|水质|检测|日志|养护|历史|记录|数量|温度|PH|pH)/u;

/** Do not use LLM guessing to route a care diagnosis as a product FAQ. */
export function resolveAquaProductSupport(question:string):AquaHelpResolution|null{
 const q=question.trim();
 if(!q||q.length>800)return null;
 if(/(?:加药|下药|投药|给药|药剂|剂量|断电|漏电|触电|拆机|拆泵|维修|换水|调温|除藻剂)/u.test(q))return null;
 // A private profile query is NOT a grant to use userId supplied in chat.
 if(privateRecordWords.test(q)&&privateReadWords.test(q)&&privateTypes.test(q)
   &&!symptomOrCare.test(q)&&!/(?:怎么|如何|在哪里|在哪儿|入口|打开|进入|页面)/u.test(q)){
  return{intent:'private_data_denied',
   answer:'当前问答尚未取得经过服务端核验的账号及鱼缸读取权限，不能直接查询或猜测你的私人记录。可以先到「我的鱼缸」查看已保存的生物与记录；以后接入授权只读查询时，需由服务端确认账号和鱼缸所属权。',
   route:taskRoutes.aquarium.home,authority:'authenticated_data_not_available'};
 }
 // Search only PUBLIC project catalog identities (not unreviewed husbandry
 // claims). Exact display-name matches, never guess a species identity.
 if(/(?:图鉴|物种库|物种目录|物种数据库)/u.test(q)
   &&/(?:有|收录|查询|检索|搜索|存在|找得到|查得到)/u.test(q)
   &&!symptomOrCare.test(q)){
  const found=[...fishData].filter(f=>f.name.length>=2&&q.includes(f.name))
   .sort((a,b)=>b.name.length-a.name.length)[0];
  if(found){
   const route=taskRoutes.encyclopedia.species(found.id);
   return{intent:'public_catalog_lookup',
    answer:'公开物种目录中能找到「'+found.name+'」的条目（目录编号：'+found.id+'）。'
     +'\n站内入口：'+route
     +'\n依据：Aqua 当前公开物种目录。目录存在不等于养护字段已获专家审核。',
    route,authority:'current_public_species_catalog'};
  }
  return{intent:'public_catalog_lookup',
   answer:'当前问题没有得到可准确匹配的公开物种目录条目，不能据此断言数据库没有该物种。请在物种图鉴中继续按名称检索。'
    +'\n站内入口：'+taskRoutes.encyclopedia.browse,
   route:taskRoutes.encyclopedia.browse,
   authority:'current_public_species_catalog'};
 }
 // A user asking for a compatibility verdict is not asking where its UI is.
 // The deterministic mix-engine, not customer support, owns the verdict.
 if(/(?:是否安全|能混养|可以混养|适合混养|推荐混养|可以放一起|放在一起|混养风险有多大)/u.test(q)
   &&!/(?:页面|入口|功能|按钮|在哪里|在哪|打开|位置)/u.test(q))return null;
 if(!helpWords.test(q))return null;
 // Symptoms/causal questions must flow to scientific RAG, even with
 // "哪里/怎么" or a coincidentally named product feature.
 if(symptomOrCare.test(q)&&!/(?:页面|入口|按钮|在哪里打开|在哪里找)/u.test(q))return null;
 const match=features.find(f=>f.aliases.some(alias=>q.includes(alias)));
 if(!match)return null;
 return{intent:'product_help',
  answer:'功能：'+match.label+'。'+match.description+'\n站内入口：'+match.route+'\n依据：Aqua 当前产品任务路由；这不是养护事实或你的个人数据。',
  route:match.route,authority:'current_app_task_routes'};
}
