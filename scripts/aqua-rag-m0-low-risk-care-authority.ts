/**
 * TIERED PRODUCT POLICY (local pilot, explicitly approved by product owner).
 * A narrow manual cleaning recommendation is NOT the broader Care08 guide
 * receiving professional signoff, and never permits blades, drugs, lighting,
 * electricity, livestock changes or replacement equipment.
 *
 * Original human-readable publisher source was fetched at HTTP200, quote
 * inspected, original HTML sha256 archived on 2026-11-11. Only independently
 * registered exact source/claim fingerprints can trigger this action.
 */
import {createHash} from 'node:crypto';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {CHECKED_GENERAL_FACTS,type GeneralPublicFact} from './aqua-rag-m0-checked-general-facts';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
const sha=(text:string)=>createHash('sha256').update(text).digest('hex');
export type LowRiskCareAction={
 kind:'approved_action';id:string;riskTier:'low';
 authority:'product_policy_and_verified_procedure_not_expert_signed';
 text:string;sourceId:string;sourceTitle:string;sourceUrl:string;
 sourceHtmlSha256:string;prerequisites:readonly string[];
 contraindications:readonly string[];recheck:string;stop:string;
};
export const LOW_RISK_ACTION_POLICY:readonly (LowRiskCareAction&{
 factId:string;factSourceId:string;factHtmlSha256:string;
 careUnitId:string;careActionSha256:string;
 evidenceOriginalQuotes:readonly string[];
})[]=[{
 id:'care08:soft-pad-film',
 factId:'public:seachem:attached-green-film',
 factSourceId:'public:seachem:algae-types',
 factHtmlSha256:'09d6c5f31a24f5dd62ce7dd29d41f88203db5d088c171f184c36b72373cbb226',
 careUnitId:'care:care_08:immediate:1',
 careActionSha256:'746bcdacb1deca28806e71b2b59eb3a12cab8a34d06287805187192123c03bda',
 kind:'approved_action',riskTier:'low',
 authority:'product_policy_and_verified_procedure_not_expert_signed',
 text:'若只有缸壁表面附着薄绿膜，可先确认缸壁材质和专用软质除藻擦兼容玻璃／亚克力，检查擦面没有砂粒，再轻轻擦去可见薄膜。不要使用刀片、化学除藻剂或用力刮擦。',
 prerequisites:['确认绿色附着在缸壁而非整缸水体','缸壁材质与专用柔软除藻擦的适用范围匹配','擦面及边缘无砂粒，鱼只未出现明显异常'],
 contraindications:['不使用金属刀片或尖锐刮具','不夹入底砂、避免磨伤玻璃/亚克力','不使用清洁剂或除藻药','出现鱼只急性异常时不继续普通清洁'],
 recheck:'擦拭后检查缸壁是否有划痕、藻膜是否局部减少，观察鱼只状态；以后记录是否复发。',
 stop:'如果出现刮痕、砂粒夹入工具、鱼只剧烈应激或不能确认材质，立即停止擦拭。',
 sourceId:'public:aquariumcoop:algae-soft-scrub-instructions',
 sourceTitle:'Top 5 Ways to Clean Algae from a Fish Tank / How to Properly Clean Your Aquarium',
 sourceUrl:'https://www.aquariumcoop.com/blogs/aquarium/algae-removal',
 sourceHtmlSha256:'99e09e52459a70184202a9dcd45f7eb94d3b5097259f1bf5a29976ce0417a9ac',
 evidenceOriginalQuotes:['an algae scrubber is the simplest way to wipe off the algae',
  'won’t scratch your glass and acrylic tanks'],
 },
 {
 id:'care02:manual-hitchhiker-removal',
 factId:'public:aquariumcoop:newplant-visible-snails-eggs',
 factSourceId:'public:aquariumcoop:newplant-snails-faq',
 factHtmlSha256:'78032c56e3ea3acb6638695a32cd220e9de881d73b68f7e50389b889148541a0',
 careUnitId:'care:care_02:immediate:1',
 careActionSha256:'89b1ef2dfdfc37f9ca4a2c7b75439b1d9197788a326f3e5d1fc2b3dd143342ec',
 kind:'approved_action',riskTier:'low',
 authority:'product_policy_and_verified_procedure_not_expert_signed',
 text:'新水草还没入主缸且能看见小螺或卵团时，可先在主缸外轻柔检查叶片、茎节和根部，手工移除能直接看到的小螺或卵团。不要扯伤水草，也不要因为夹带就自行进行化学药浴。',
 prerequisites:['水草尚未放入主缸','确实能看到叶片或根部的小螺、卵团','能够在主缸外轻柔手工处理且不损伤叶片'],
 contraindications:['不把未核对的化学药浴用于新水草','不为去除卵团扯伤叶片或根部','不能从一次未见螺卵认定已完全无夹带'],
 recheck:'移除后再检查叶背、茎节、根部及容器中是否还有小螺或卵团；后续留意是否再次出现。',
 stop:'如果叶片或根部开始损伤，或无法确认附着物性质，应停止继续强行移除。',
 sourceId:'public:aquariumcoop:newplant-manual-removal-instructions',
 sourceTitle:'Do your aquarium plants come with snails?',
 sourceUrl:'https://www.aquariumcoop.com/blogs/faqs/do-your-aquarium-plants-come-with-snails',
 sourceHtmlSha256:'78032c56e3ea3acb6638695a32cd220e9de881d73b68f7e50389b889148541a0',
 evidenceOriginalQuotes:[
  'you can manually remove them and their eggs before putting them in an aquarium',
  'they may harm your plants in the process',
 ],
},
];
export const authorizeLowRiskCareAction=(args:{
 fact:GeneralPublicFact;confirmed:boolean;question:string;
 admittedFactSourceIds:readonly string[];
}):LowRiskCareAction|null=>{
 if(!args.confirmed||args.question.length>800||findUnauthorizedOpenTaskActions(args.question).length)
  return null;
 if(/(?:除藻剂|加药|投药|用药|化学|刀片|刮刀|剃须刀|断电|拆机|电器|漏电|触电|换水|加鱼|混养|加螺|消毒)/u.test(args.question))
  return null;
 const current=CHECKED_GENERAL_FACTS.find(f=>f.id===args.fact.id);
 if(!current||current!==args.fact||!args.fact.observationWhen)return null;
 const rule=LOW_RISK_ACTION_POLICY.find(a=>a.factId===args.fact.id
  &&a.factSourceId===args.fact.sourceId
  &&a.factHtmlSha256===args.fact.originalHtmlSha256
  &&args.admittedFactSourceIds.includes(a.factSourceId));
 if(!rule||!rule.evidenceOriginalQuotes.length
  ||!rule.evidenceOriginalQuotes.every(q=>q.length>=20)
  ||!/^https:\/\/www\.aquariumcoop\.com\//u.test(rule.sourceUrl)
  ||!/^[a-f0-9]{64}$/u.test(rule.sourceHtmlSha256))return null;
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===rule.careUnitId);
 if(!unit||sha(unit.content)!==rule.careActionSha256
  ||unit.metadata.reviewStatus!=='pending')return null;
 // Do not admit ANY entire unreviewed Care guide: only the exact
 // externally source-supported, low-risk policy fragment is allowed.
 return rule;
};

// The user reports the outcome after an actual manual care action. This is
// evidence of what they SAID, not an expert conclusion or proof of cure.
export type LowRiskRecheckOutcome='improved'|'unchanged'|'worsened';
export const compileLowRiskCareRecheck=(args:{
 fact:GeneralPublicFact;question:string;admittedFactSourceIds:readonly string[];
}):{outcome:LowRiskRecheckOutcome;text:string;action:LowRiskCareAction}|null=>{
 if(!args.fact.observationWhen||!args.question.includes(
  '我实际观察到的情况：'+args.fact.observationWhen))return null;
 const action=authorizeLowRiskCareAction({
  fact:args.fact,confirmed:true,question:args.question,
  admittedFactSourceIds:args.admittedFactSourceIds,
 });
 if(!action)return null;
 const match=args.question.match(/本次复查结果：(.{10,110}?)。请/u);
 if(!match)return null;
 const value=match[1];
 const outcome:LowRiskRecheckOutcome|null=
  value==='已经按适用条件复查：可见问题有所改善，没有观察到新的异常'
   ?'improved'
   :value==='已经复查：可见问题没有明显改善'
    ?'unchanged'
    :value==='复查时发现新的异常或更严重的迹象'
     ?'worsened':null;
 if(!outcome)return null;
 const intro=outcome==='improved'
  ?'你反馈可见问题有所改善，且未看到新的异常；这是你的复查记录，不代表已经彻底解决或不会复发。不必为追求更快效果而重复执行刚才的处理。'
  :outcome==='unchanged'
   ?'你反馈这次可见问题没有明显改善。不要因此加大处理力度或临时采用其他未经批准的处理方式。'
   :'你反馈出现新异常或情况恶化；这时应该先停止这项普通清理，不要继续尝试更强的处理。';
 const text='结论：'+intro
  +'\n判断依据：之前你确认的情况是「'+args.fact.observationWhen+'」，来源支持该现象分类，不足以证明问题已彻底解决。 [S1]'
  +'\n下一步：'+action.recheck+' [S2]'
  +'\n停止/升级：'+action.stop+' [S2]'
  +'\n权限：本次仅记录复查结果，未增加任何实体操作的许可。';
 return{outcome,text,action};
};

