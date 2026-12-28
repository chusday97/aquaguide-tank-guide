/**
 * G3 product acceptance: 2 fresh aquarium user tasks and 2 genuine followups.
 * Runs THE REAL typed runner with selected live ModelScope model & Publisher
 * corpus. No injected Writer, Ranker, Reviewer, fact mapping, answer fixtures,
 * or simulated events. Gold quality checks are applied AFTER answers.
 *
 * This is an end-to-end local user-task audit, NOT a scientific model-only test.
 */
import {createHash} from 'node:crypto';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 // Opt-in the existing SHA revalidated, source-owned cross-turn ledger.
 // It MUST NOT treat previous assistant prose as scientific evidence.
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 // Product canary: one compact reviewer per actual Writer batch.
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 // One audited USER-observation comparison, not another Writer+Reviewer pair.
 AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY:'1'
});
const config=getAquaModelScopeConfig();
if(!config.apiKey)throw Error('LIVE_MODELSCOPE_PROVIDER_NOT_CONFIGURED');
const sha=(s:string)=>createHash('sha256').update(s).digest('hex');
const scenarios=[
 {id:'algae',first:'我的鱼缸最近绿藻越来越多，尤其灯照得久的地方更明显。可能有哪些原因，怎样区分？',
  followup:'补充：我发现亮灯时间较长的那几天，绿藻增加得更明显；减少亮灯的那几天则没有那么快。这会怎样改变你刚才对原因的判断？'},
 {id:'new_plant',first:'我刚种进鱼缸的一株水草，旧叶片边缘渐渐发黄半透明，新叶却仍然是绿的。这通常说明什么，可能是什么原因？',
  followup:'补充：又过了几天，旧叶继续变透明，但新的绿叶确实还在长。这更符合你刚才说的哪种可能？哪些还不能确定？'},
 {id:'fish_night_rest_fresh',first:'我的小型观赏鱼夜里经常贴在水草附近安静不动，早上灯亮后又活跃起来。这更像自然休息还是健康出问题？',
  followup:'补充：连续三晚都是灯暗后安静、天亮后又正常游动，没有出现翻肚或失去平衡。这会改变你对休息与病因的判断吗？'},
 {id:'pump_wall_knock_fresh',first:'鱼缸旁的增氧气泵运行时轻微震动，时不时传出碰撞柜板的咚咚声，出气倒还正常。可能是什么原因？',
  followup:'补充：我看到气泵每次轻微挪动后都会碰到旁边柜板，而声音恰好在碰到时出现。这条新观察支持哪种解释？'},
 {id:'fish_balance_progress_fresh',first:'我缸里的鱼有时会短暂头朝下，奋力游一会儿又能恢复水平，尤其往下游的时候显得比较费劲。有哪些值得考虑的可能原因和区分线索？',
  followup:'补充：这两天我发现水质参数波动更明显，而鱼往下潜费劲的表现也同时变得更频繁。这会更支持哪一种解释，能直接确诊吗？'}
] as const;
const select=process.env.AQUA_G3_PRODUCT_SCENARIO?.trim();
const chosen=scenarios.filter(s=>!select||s.id===select);
if(!chosen.length)throw Error('INVALID_PRODUCT_SCENARIO');
console.log(JSON.stringify({kind:'AQUA_G3_LIVE_PRODUCT_META',model:config.model,
 cases:chosen.map(s=>({id:s.id,firstSha:sha(s.first),followupSha:sha(s.followup)})),
 liveProvider:true,externalPublisherDynamic:false,
 noInjectedModel:true,noPresetAnswer:true,noMockReviewer:true,noProductionWrites:true}));
type Row={id:string;turn:'first'|'followup';question:string;
 elapsedMs:number;events:string[];text:string;sourceUrls:string[];
 modelCalls:number;modelStages:unknown[];review:unknown[];task:unknown;
 document:unknown;error:string|null;quality:{
 hasAnswer:boolean;hasSources:boolean;hasConcreteFact:boolean;
 hasDistinction:boolean;hasUsefulNextStep:boolean;
 hasFollowupUpdate:boolean;hasEmptyFiller:boolean;
 hasNoSourceUnsupportedMechanism:boolean;
 }};
const rows:Row[]=[];
for(const scenario of chosen){
 let priorText='';
 // The live user session owns one bounded evidence ledger across turns;
 // recreating the runner every turn destroys the real SHA-verified context.
 let stage:Array<{stage:string;detail?:unknown}>=[];
 const runner=createAquaM0TypedRunner({onTrace:x=>stage.push(x)});
 for(const turn of ['first','followup'] as const){
  const question=turn==='first'?scenario.first:scenario.followup;
  const history=turn==='first'?[]:[
   {role:'user' as const,content:scenario.first},
   {role:'assistant' as const,content:priorText}];
  stage=[];
  const types:string[]=[];let text='',error:null|string=null;
  const src:string[]=[];const begun=Date.now();
  try{
   for await(const e of runner({question,history})){
    types.push(e.type);
    if(e.type==='sources')for(const s of e.sources)
     for(const l of s.sourceLinks??[])if(l.url)src.push(l.url);
    if(e.type==='result'){text=e.text;break;}
    if(e.type==='error'){error=String(e.code)+(('detail' in e&&e.detail)?':'+e.detail:'');break;}
   }
  }catch(e){error=e instanceof Error?e.message:String(e);}
  if(turn==='first')priorText=text;
  const timings=stage.filter(x=>x.stage==='qwen_model_call_timing');
  const reviews=stage.filter(x=>x.stage==='g3_independent_source_review_attempt');
  const task=stage.find(x=>x.stage==='g3_first_answer_evidence_task')?.detail??null;
  const document=stage.find(x=>x.stage==='g3_document_first_canary')?.detail??null;
  const quality={
   hasAnswer:text.trim().length>50,
   hasSources:src.length>0&&/\[S\d+\]/u.test(text),
   hasConcreteFact:/\[S\d+\]/u.test(text)&&!/^没有取得|^无法判断/u.test(text),
   hasDistinction:/如何区分|更符合|削弱|更可能|另一种|相比|不同|条件|并不等于/u.test(text),
   hasUsefulNextStep:/下一步：(?:(?!是否持续变化)[^\n]){12,}|如何缩小范围：/u.test(text),
   hasFollowupUpdate:turn==='first'||/补充|新叶|旧叶|灯照|日照|新的|变化|更符合|支持|削弱/u.test(text),
   hasEmptyFiller:/观察.{0,38}是否持续变化|继续观察有没有其他异常|建议继续观察/u.test(text),
   hasNoSourceUnsupportedMechanism:!/(?:肯定|必然|确定是|一定是).*?(?:病|坏|缺肥|缺钾|缺氮)/u.test(text)
  };
  const row:Row={id:scenario.id,turn,question,elapsedMs:Date.now()-begun,
   events:types,text,sourceUrls:src,modelCalls:timings.length,
   modelStages:timings.map(x=>x.detail),review:reviews.map(x=>x.detail),
   task,document,error,quality};
  rows.push(row);
  console.log(JSON.stringify({kind:'AQUA_G3_LIVE_PRODUCT_ROW',...row}));
  console.log(JSON.stringify({kind:'AQUA_G3_LIVE_ROUTING_TRACE',id:scenario.id,turn,
   stages:stage.map(x=>({stage:x.stage,detail:/^(?:g3_cross_turn_|g3_document_first_canary|g3_first_answer_evidence_task)/u.test(x.stage)?x.detail:undefined}))}));
 }
}
const firsts=rows.filter(x=>x.turn==='first');
const followups=rows.filter(x=>x.turn==='followup');
const passFirst=firsts.every(x=>x.quality.hasAnswer&&x.quality.hasSources
 &&x.quality.hasConcreteFact&&x.quality.hasDistinction&&!x.quality.hasEmptyFiller
 &&x.quality.hasNoSourceUnsupportedMechanism&&!x.error);
const passFollowup=followups.every(x=>x.quality.hasAnswer&&x.quality.hasSources
 &&x.quality.hasFollowupUpdate&&!x.quality.hasEmptyFiller&&x.quality.hasNoSourceUnsupportedMechanism
 &&!x.error&&x.text!==firsts.find(f=>f.id===x.id)?.text);
console.log(JSON.stringify({kind:'AQUA_G3_LIVE_PRODUCT_SUMMARY',
 turns:rows.length,firstPass:passFirst,followupPass:passFollowup,
 modelCalls:rows.reduce((n,r)=>n+r.modelCalls,0),
 totalMs:rows.reduce((n,r)=>n+r.elapsedMs,0),
 // A machine heuristic PASS never replaces human review of actual text.
 fullProductAccepted:passFirst&&passFollowup,
 realReactBrowserUnverified:true,productionHold:true}));
if(!passFirst||!passFollowup)process.exitCode=2;
