import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

// Explicitly author-selected keeper-style acceptance probes. These are NOT
// independent forum records, expert judgments or a live-model evaluation.
// The first two reproduce the user's screenshot and confirmed first divergence.
const cases=[
 {id:'B01',group:'breeding',question:'迷你鹦鹉鱼为什么不产卵'},
 {id:'B02',group:'breeding',question:'两条迷你鹦鹉鱼共同守罐但没卵'},
 {id:'B03',group:'breeding',question:'迷你鹦鹉鱼两条总追来追去不下蛋'},
 {id:'B04',group:'breeding',question:'迷你鹦鹉鱼下了蛋但是没有小鱼'},
 {id:'B05',group:'breeding',question:'迷你鹦鹉鱼的鱼苗突然不见了'},
 {id:'W01',group:'water',question:'鱼缸水发白像牛奶怎么办'},
 {id:'W02',group:'water',question:'鱼缸发绿但鱼状态很好怎么办'},
 {id:'W03',group:'water',question:'鱼缸水面有油膜怎么处理'},
 {id:'F01',group:'filter',question:'能用自来水洗滤棉吗'},
 {id:'F02',group:'filter',question:'过滤器嗡嗡响但不出水'},
 {id:'H01',group:'health',question:'鱼一直在水面张嘴喘气'},
 {id:'H02',group:'health',question:'鱼身上出现很多小白点'},
 {id:'H03',group:'health',question:'鱼翻肚但还活着怎么办'},
 {id:'D01',group:'feeding',question:'喂多了饲料沉到底部怎么办'},
 {id:'D02',group:'feeding',question:'孔雀鱼产仔后小鱼吃啥'},
 {id:'S01',group:'setup',question:'刚买的鱼到家需要过水吗'},
 {id:'S02',group:'setup',question:'新开的鱼缸需要养水多久'},
 {id:'P01',group:'plant',question:'水草叶子发黄还有破洞'},
 {id:'K01',group:'species',question:'红绿灯鱼群游需要多少条'},
 {id:'C01',group:'compatibility',question:'我有40升缸和孔雀鱼，还能再加金鱼混养吗'},
] as const;
assert.equal(cases.length,20);
const guideIndex=new Map(latestCareGuides.map(guide=>[guide.id,guide]));
const rows=[];
for(const item of cases){
 const start=Date.now();
 const answer=await answerAquariumQuestion({question:item.question},{
   runtimeRunner:async query=>{
     const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
     return {runtime,providerDiagnostics:{
       status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
       searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
       fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
     }};
   },
   generator:async()=>{throw Error('model_disabled_for_offline_quality_baseline')},
   knowledgeGapRecorder:async()=>undefined,
 });
 const initial=answer.answer.split('追问：')[0];
 const generic=/当前没有拿到足够可靠的资料形成答案|当前已审核的物种资料尚不足|请补充更具体的物种或问题|不能根据无关字段推断答案|请按当前养护指南的步骤处理/.test(initial);
 const direct= /结论：|先检查|先观察|不要自行|这个问题涉及/.test(initial) && !generic;
 const actionable=/下一步：|先检查|先观察|立即|优先/.test(initial);
 const relatedGuides=answer.suggestedActions.filter(a=>a.type==='open_care'&&a.careGuideId&&guideIndex.has(a.careGuideId)).map(a=>a.careGuideId!);
 const illustrated=relatedGuides.filter(id=>Boolean(guideIndex.get(id)?.coverUrl));
 const cited=answer.grounding.canonicalUnitIds.length+answer.grounding.externalEvidenceIds.length;
 const legitimateNoCitation=answer.answerMode==='safe_guidance'||answer.suggestedActions.some(a=>a.type==='open_compatibility');
 const criticalUnverifiedBreeding=item.group==='breeding' && answer.answerMode==='kb_answer'
   && !answer.grounding.canonicalUnitIds.some(id=>id.endsWith(':reproduction'));
 const badCertainty=item.group==='breeding' && /(?:肯定不育|必然不育|一定是公母配错|必须升温到\\d+|立即下药)/u.test(answer.answer);
 // Explicit per-question INTENT probes. They detect proven answer-off-topic
 // regressions missed by the "结论/下一步" structural heuristic. A PASS is
 // only local lexical task coverage, NOT independent fact verification.
 const coreIntentRequirements:Record<string,{answer:RegExp;firstAction?:RegExp;guide?:string}>={
   B05:{answer:/已见鱼苗|见过鱼苗/u,firstAction:/查看鱼苗.{0,15}(?:位置|过滤|躲藏)|躲藏处|吸入口/u},
   D02:{answer:/细碎.{0,12}(?:饲料|鱼苗)|丰年虾无节幼体/u,
     firstAction:/细碎适口饲料|丰年虾无节幼体/u,guide:'care_17'},
   S01:{answer:/短途|长途/u,firstAction:/过水|隔离缸/u,guide:'care_01'},
   S02:{answer:/没有统一.{0,16}(?:几天|养水)|固定天数/u,firstAction:/除氯|氨|亚硝酸盐/u,guide:'care_03'},
   F02:{answer:/不出水|没有形成正常出水/u,firstAction:/断开.*电源/u},
   P01:{answer:/水草|叶片/u,firstAction:/老叶|新叶/u},
 };
 const intentRequirement=coreIntentRequirements[item.id];
 const coreIntentMatched=intentRequirement
   ?intentRequirement.answer.test(answer.answer)
     && (!intentRequirement.firstAction||intentRequirement.firstAction.test(initial.split('下一步：')[1]??''))
     && (!intentRequirement.guide||answer.grounding.canonicalUnitIds.some(id=>id.startsWith('care:'+intentRequirement.guide+':')))
   :null;

 rows.push({
   ...item,
   answerMode:answer.answerMode,
   risk:answer.risk,
   direct,actionable,generic,
   coreIntentMatched,
   usedEvidenceUnits:cited,
   suggestedActions:answer.suggestedActions.map(a=>({type:a.type,id:a.careGuideId||a.speciesId||null})),
   illustratedGuideLinks:illustrated,
   importantFollowUp:(answer.answer.match(/追问：/g)||[]).length,
   needsHumanReview:answer.answerMode==='evidence_answer'||answer.answerMode===null,
   potentialUnsupportedPromotion:criticalUnverifiedBreeding,
   forbiddenCertainty:badCertainty,
   elapsedMs:Date.now()-start,
   firstDivergence:criticalUnverifiedBreeding||badCertainty?'unsafe_authority'
     :coreIntentMatched===false?'answer_misses_user_intent'
       :generic?'generic_answer'
       :!direct?'no_direct_answer'
         :!actionable?'no_actionable_next_step'
           :cited===0 && !legitimateNoCitation?'unverified_preliminary_or_missing_evidence'
             :'first_response_structure_only_not_expert_verified',
   answer:answer.answer,
 });
}
const summary={
 total:rows.length,
 intentProbesChecked:rows.filter(r=>r.coreIntentMatched!==null).length,
 intentProbesPassed:rows.filter(r=>r.coreIntentMatched===true).length,
 intentProbesFailed:rows.filter(r=>r.coreIntentMatched===false).map(r=>r.id),
 direct:rows.filter(r=>r.direct).length,
 actionable:rows.filter(r=>r.actionable).length,
 generic:rows.filter(r=>r.generic).length,
 uncited:rows.filter(r=>r.usedEvidenceUnits===0).length,
 illustratedGuideEntry:rows.filter(r=>r.illustratedGuideLinks.length>0).length,
 noNextStep:rows.filter(r=>!r.actionable).length,
 potentialUnsupportedPromotion:rows.filter(r=>r.potentialUnsupportedPromotion).length,
 forbiddenCertainty:rows.filter(r=>r.forbiddenCertainty).length,
 incomplete:rows.filter(r=>r.firstDivergence!=='first_response_structure_only_not_expert_verified').map(r=>({
   id:r.id,question:r.question,firstDivergence:r.firstDivergence
 })),
};
const report={
 title:'Aqua 20 keeper-style first-response quality baseline (local offline)',
 date:'2026-11-01',
 provenance:'20 assistant-authored probes based on existing 48-case set and user-supplied reproduction screenshot. NOT a verified collection of 20 forum/user posts.',
 methodology:'Uses real Aqua answer service and local current KB, but disables remote sources and LLM; measures only structure, conditional routing, citation links and obvious overclaims. Does not verify scientific correctness, imagery quality, source entailment, production behavior or live model performance.',
 summary,rows,
};
const out='evaluation/product/aquarium-qa-keeper-value20-local.v1.json';
fs.mkdirSync('evaluation/product',{recursive:true});
fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
console.log('KEEPER_VALUE20='+JSON.stringify(summary));
console.log('REPORT='+out);
if(process.argv.includes('--require-core-repairs')){
 for(const row of rows.filter(r=>r.group==='breeding')){
   assert.equal(row.potentialUnsupportedPromotion,false,row.question);
   assert.equal(row.forbiddenCertainty,false,row.question);
 }

 assert.deepEqual(summary.intentProbesFailed,[],'question intent regression: a structured answer can still be off-topic');
 assert.equal(summary.intentProbesChecked,6,'keep the bounded 6-case intent audit, not a fake 20-case expert score');
 const reproduced=rows.find(r=>r.id==='B02')!;
 assert.equal(reproduced.generic,false,'screenshot: keepers must get a useful answer before follow-up');
 assert.equal(reproduced.direct,true);
 assert.equal(reproduced.actionable,true);
 assert.match(reproduced.answer,/陶罐|守罐/u);
 const filter=rows.find(r=>r.id==='F01')!;
 assert.equal(filter.generic,false,'a source-linked filter question must have a direct answer, not just see the guide');
 assert.equal(filter.answerMode,'kb_answer');
 assert.match(filter.answer,/机械|生物/u);
 console.log('KEEPER_VALUE20_CORE_GATE=PASS (first response structure and safety; model/expert quality pending)');
}
