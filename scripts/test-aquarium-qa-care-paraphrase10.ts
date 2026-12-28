import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';

/**
 * 10 author-scoped action→source passage mappings on 5 actual offline Q&A
 * answers. This checks exact clause anchors and actual cited unit IDs, NOT
 * biological/clinical expertise or open-ended semantic entailment.
 */
type EvidenceClause={id:string;anchor:string};
type EvidenceCheck={
 questionId:'W01'|'W02'|'W03'|'D01'|'D02';
 question:string;
 actionIndex:number;
 actionContains:string;
 clauses:EvidenceClause[];
 applicability:string;
 notEntailed:string;
};
const cases:EvidenceCheck[]=[
 {questionId:'W01',question:'鱼缸水发白像牛奶怎么办',actionIndex:0,
  actionContains:'确认过滤正常出水',clauses:[
   {id:'care:care_04:immediate:1',anchor:'观察鱼是否浮头、呼吸急促'},
   {id:'care:care_04:immediate:1',anchor:'确认过滤器正常出水、气泵运转以及水面有足够扰动'},
   {id:'care:care_04:immediate:1',anchor:'发现残饵可及时清理'}],
  applicability:'Milky aquarium water; visible feed and filter aeration check only',
  notEntailed:'Does not diagnose bacterial bloom or rule out nitrogen toxicity'},
 {questionId:'W01',question:'鱼缸水发白像牛奶怎么办',actionIndex:1,
  actionContains:'不要仅因为水发白就固定比例换水',clauses:[
   {id:'care:care_04:summary',anchor:'检测氨、亚硝酸盐、pH 和水温'},
   {id:'care:care_04:avoid:1',anchor:'不要仅凭水白或异味就固定比例换水、停过滤或大洗生物滤材'}],
  applicability:'Do not prescribe an unconditional water-change volume merely from cloudy appearance',
  notEntailed:'Does not prohibit all water changes when measured water quality or animal distress demands action'},
 {questionId:'W02',question:'鱼缸发绿但鱼状态很好怎么办',actionIndex:0,
  actionContains:'测氨、亚硝酸盐',clauses:[
   {id:'care:care_07:summary',anchor:'检测氨、亚硝酸盐、pH、水温'},
   {id:'care:care_07:immediate:1',anchor:'确认过滤出水、气泵和水面扰动正常'}],
  applicability:'Green water with keeper reporting apparently normal fish; basic observation and monitoring',
  notEntailed:'Do not conclude that all water chemistry is safe because fish look normal'},
 {questionId:'W02',question:'鱼缸发绿但鱼状态很好怎么办',actionIndex:1,
  actionContains:'不要不分鱼种与水草需求',clauses:[
   {id:'care:care_07:summary',anchor:'再核对阳光直射、灯具时长、投喂及近期换水变化'},
   {id:'care:care_07:avoid:1',anchor:'不要不分水草与鱼种就将整缸包严遮光固定三四天'}],
  applicability:'Do not prescribe a fixed multi-day sealed blackout; consider species/plant context',
  notEntailed:'Not a prohibition on gradually adjusting appropriate illumination'},
 {questionId:'W03',question:'鱼缸水面有油膜怎么处理',actionIndex:0,
  actionContains:'纸巾短暂轻触水面',clauses:[
   {id:'care:care_06:summary',anchor:'也可能是斗鱼、丝足鱼的正常泡巢'},
   {id:'care:care_06:immediate:1',anchor:'干净、无香精、无印刷的纸巾轻贴水面短暂吸附'},
   {id:'care:care_06:immediate:1',anchor:'避免纸屑掉入水中'}],
  applicability:'Confirmed surface film, not bubble nest; careful paper absorption',
  notEntailed:'Do not remove all surface bubbles or expose fish to scented/printed paper'},
 {questionId:'W03',question:'鱼缸水面有油膜怎么处理',actionIndex:1,
  actionContains:'轻调出水方向',clauses:[
   {id:'care:care_06:immediate:3',anchor:'轻微调整出水方向，让水面适度流动'},
   {id:'care:care_06:immediate:3',anchor:'核对残饵、投喂、清洁剂接触和设备变化'},
   {id:'care:care_06:summary',anchor:'若浮头或呼吸异常，检查过滤、供氧、氨和亚硝酸盐'}],
  applicability:'Adjust water-surface movement gently for actual fish/plant needs',
  notEntailed:'Does not require a fixed outlet height or strong waterfall'},
 {questionId:'D01',question:'喂多了饲料沉到底部怎么办',actionIndex:0,
  actionContains:'先清理可见残饵',clauses:[
   {id:'care:care_04:immediate:1',anchor:'确认过滤器正常出水、气泵运转以及水面有足够扰动'},
   {id:'care:care_04:immediate:1',anchor:'发现残饵可及时清理'}],
  applicability:'Excess uneaten feed visible in the tank',
  notEntailed:'Does not establish water quality collapse from one feeding error'},
 {questionId:'D01',question:'喂多了饲料沉到底部怎么办',actionIndex:1,
  actionContains:'按固定天数停食或随意用药',clauses:[
   {id:'care:care_04:summary',anchor:'检测氨、亚硝酸盐、pH 和水温'},
   {id:'care:care_04:immediate:1',anchor:'不按统一天数强制禁食'},
   {id:'care:care_04:avoid:2',anchor:'不要未经检查就添加药物、澄清剂'}],
  applicability:'No arbitrary medication or fixed fasting before checking symptoms and water',
  notEntailed:'Does not prohibit indicated veterinary treatment or evaluated temporary feeding changes'},
 {questionId:'D02',question:'孔雀鱼产仔后小鱼吃啥',actionIndex:0,
  actionContains:'丰年虾无节幼体',clauses:[
   {id:'care:care_17:summary',anchor:'孔雀鱼等胎生鱼出生后通常能游动觅食'},
   {id:'care:care_17:immediate:1',anchor:'观察是否已平游、卵黄囊是否吸收、鱼苗能否主动追食'},
   {id:'care:care_17:immediate:1',anchor:'体型较大的胎生鱼苗可考虑细碎适口饲料或适龄丰年虾无节幼体'}],
  applicability:'Only guppy fry able to swim/actively feed and swallow appropriate particle size',
  notEntailed:'Does not authorize adult-sized feed, unconditional egg yolk or a fixed feeding schedule'},
 {questionId:'D02',question:'孔雀鱼产仔后小鱼吃啥',actionIndex:1,
  actionContains:'少量分次投喂',clauses:[
   {id:'care:care_17:immediate:2',anchor:'观察是否真正摄食，并避免一次性投加大量悬浮物'},
   {id:'care:care_17:immediate:2',anchor:'不要用滴管对准鱼嘴强行注入'},
   {id:'care:care_17:immediate:2',anchor:'少量分次投喂'}],
  applicability:'Appropriate fry food in small portions, observing whether actually eaten',
  notEntailed:'Does not specify numerical doses, fixed daily frequency or force feeding'},
];
assert.equal(cases.length,10);
const index=new Map(canonicalAquariumRetrievalIndex.map(x=>[x.id,x]));
const answerCache=new Map<string,Awaited<ReturnType<typeof answerAquariumQuestion>>>();
const output=[];
for(const row of cases){
 let response=answerCache.get(row.question);
 if(!response){
  response=await answerAquariumQuestion({question:row.question},{
   runtimeRunner:async q=>{
    const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
    return{runtime,providerDiagnostics:{
     status:runtime.diagnostics.providerStatus,requiredTier:null,
     searchModel:null,extractionModel:null,
     discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,
     extractedItemCount:0,sourceFetches:[],errorCode:null,
    }};
   },generator:async()=>{throw Error('offline-only')},
   knowledgeGapRecorder:async()=>undefined,
  });
  answerCache.set(row.question,response);
 }
 const actions=(response.answer.split('下一步：')[1]??'').split(/追问(?:（可选）)?：/u)[0]
   .trim().split('\n').map(x=>x.trim()).filter(x=>x.startsWith('• ')).map(x=>x.slice(2));
 assert.ok(actions.length>=row.actionIndex+1,'Missing user-visible action '+row.questionId);
 const action=actions[row.actionIndex];
 assert.ok(action.includes(row.actionContains),'User action changed: '+row.questionId+'#'+row.actionIndex);
 assert.equal(response.answerMode,'kb_answer');
 for(const clause of row.clauses){
  assert.ok(response.grounding.canonicalUnitIds.includes(clause.id),'Clause cited ID absent: '+clause.id);
  const unit=index.get(clause.id);
  assert.ok(unit,'Unknown current source: '+clause.id);
  const guideId=clause.id.split(':')[1] as keyof typeof careGuideVersionManifest;
  assert.equal(unit.metadata.careGuideTextSha256,careGuideVersionManifest[guideId].textSha256);
  assert.equal(unit.metadata.authorityUse,'direct_answer');
  assert.ok(unit.content.includes(clause.anchor),'Source clause changed or disappeared: '+clause.id);
 }
 output.push({
  questionId:row.questionId,actionIndex:row.actionIndex+1,
  question:row.question,userFacingAction:action,
  sourceClauses:row.clauses,applicability:row.applicability,
  notEntailed:row.notEntailed,
  technicalStatus:'scoped_current_source_clause_trace_verified',
  professionalCareReview:'pending',
 });
}
fs.writeFileSync('evaluation/product/aquarium-qa-care-paraphrase10-local.v1.json',
 JSON.stringify({
  date:'2026-11-01',
  method:'Exact authored scope assertions on CURRENT cited Care units and live local offline Q&A answer strings; not independent semantic NLI or professional advice certification.',
  status:'local_textual_source_trace_only',
  count:output.length,records:output,
 },null,2)+'\n');
console.log('CARE_PARAPHRASE_10_CLAUSE_GATE=PASS 10/10 author-scoped current cited source action mappings; 0 professional signoffs');
