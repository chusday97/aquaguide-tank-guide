/**
 * Real network acceptance for the EXACT localhost CareQaPanel SSE adapter.
 * Two distinct HTTP requests share only server-validated source ledger from
 * one singleton runner; request #2 carries the real prior user/assistant
 * history. No fake model, injected responses, source fact fixtures, or
 * per-topic answer maps. Full React and Production are separate gates.
 */
import {createHash} from 'node:crypto';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_SEPARATE_GAP_RANK_CANARY:'1',
 AQUA_G3_MISSING_REVIEWER_ATOM_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY:'1',
 AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY:'1',
 AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY:'1',
 AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY:'1'
});
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey)throw Error('NO_LIVE_MODELSCOPE_TOKEN');
const hash=(s:string)=>createHash('sha256').update(s).digest('hex').slice(0,14);
const scenarios=[
 {id:'nov17_holdout_plant_translucent_oldleaves',first:'我刚把一株盆栽水草移进缸，老叶这几天越来越透明，但靠近茎顶的新叶仍是绿色的。应该优先考虑移栽适应，还是缺乏营养？哪些线索真正能区分？',
  followup:'补充：我核对了照片，只有入缸前就长好的大叶子持续变薄，新叶长出来后一直正常，也没有发现同缸其他水草受影响。这个结果对两种解释分别说明什么？'},
 {id:'nov17_holdout_device_weak_outlet',first:'鱼缸过滤器的出水口比之前明显变弱，电机还在运行，滤盒里看到很多碎屑。我暂时不拆设备。这些现象分别支持哪些可能原因，能安全区分吗？',
  followup:'补充：我查到出水变弱是在滤盒脏东西变多之后才开始的，但没法确认是不是同一天；鱼缸里的水也比上周更不清澈。哪种解释更有依据？'},
 {id:'blind_nov17_p0_fish_23docs',first:'同一缸里一条鱼最近偶尔头朝下、需要不断摆尾才能停在原位，其他鱼却能正常游。有哪些有依据的可能解释？',
  followup:'补充：我核对了历史，水质变化剧烈的那几次，它更容易停不稳。这条新信息更支持什么，不能证明什么？'},
 {id:'blind_nov17_p0_plant_23docs',first:'刚移进鱼缸的水草，原本比较宽的叶子渐渐烂掉，可新长的小叶子还是绿色。这究竟更像哪类变化，能直接当成缺肥吗？',
  followup:'补充：刚长出来的细小绿叶一直正常，只有原本宽大的旧叶持续变薄。你会怎样更新原因排序？'},
 {id:'blind_nov17_p0_water_23docs',first:'我养了好几个月的鱼缸突然变得有点乳白，不是刚开缸，鱼还正常活动。有哪些有来源的可能原因，应该怎么区分？',
  followup:'补充：昨天水还是透明的，今天才出现乳白，但并没有新买鱼。这个变化对你的解释有什么影响？'},
 {id:'blind_nov17_p0_air_23docs',first:'鱼缸气泵最近声音明显变大，但气泡数量看起来没减少。可能和什么有关系？暂时不想动设备。',
  followup:'补充：我靠近听时发现，是气泵所在位置的震动声比较明显，不是气泡在水面的声音。这会改变判断吗？'},

 {id:'blind_nov17_fish_new',first:'鱼缸里有条小鱼会突然失去平衡，向一边歪，想游回水底时显得吃力，但偶尔又能游得挺正常。有什么可信的可能原因？',
  followup:'补充：我回看了记录，鱼游得吃力是在水质数值明显波动的时段更多。这会改变你的判断吗？'},
 {id:'blind_nov17_aeration_new',first:'鱼缸里的气泵最近嗡嗡声比之前重很多，气泡看起来没怎么变化。我能从哪些线索判断可能原因？',
  followup:'补充：这声音早在我换气管之前就已经变大了。这个时间顺序有帮助吗？'},
 {id:'blind_nov17_plant_new',first:'新栽进缸的水草上星期开始有些叶子慢慢变薄、发黄，刚长出的嫩叶却是绿的。这更像什么变化，跟肥料有关吗？',
  followup:'补充：现在只有早先的大叶子还在变薄，新长出来的绿叶没这样。该怎么理解？'},
 {id:'blind_nov17_filter_new',first:'我的鱼缸过滤器出水口还在流水，但最近过滤仓里的脏东西增多，水看起来越来越浑。可能是什么原因？',
  followup:'补充：脏东西是先慢慢积起来，之后才觉得水浑。这样的先后有帮助吗？'},

 {id:'filter_missing_condition_fresh',first:'我养的鱼缸过滤器明明还在运转，但最近感觉滤出来的水没以前干净，而且滤盒里有不少细碎的东西。有哪些可能原因？',
  followup:'补充：从旧照片看，滤盒碎屑是先变多的，之后过滤才变差；至于这期间滤盒有没有清理过，我还没核对。这个新情况会怎样影响判断？'},
 {id:'fish_first_noticed_time_fresh',first:'我的观赏鱼这两天偶尔会漂起来，又费劲地往下游，好像不容易维持平衡。可能是什么原因？',
  followup:'补充：鱼游起来费劲是三天前开始注意到的，水质起伏我却是今天才第一次发现。这能排除水质变化这一解释吗？'},

 {id:'fish_nopablum_novel',first:'鱼缸里有条小鱼偶尔会头朝下、游着游着身体有点歪，往下潜的时候挺费劲，但过一会儿又能游正。这可能跟什么有关？',
  followup:'补充：我看了这几天的记录，水质数值忽高忽低的那些上午，鱼往下潜费劲的情况也变多了。这个新发现会让你更倾向哪种解释？'},
 {id:'filter_nopablum_novel',first:'我的鱼缸过滤器一直在转，滤仓里的杂质却积得越来越多，最近感觉它过滤得没以前好。会是什么原因？',
  followup:'补充：我对照了旧照片，滤仓碎屑是先变多的，后来才感觉过滤效果不好。这会让你的判断有什么变化？'},
 {id:'filter_turbidity_new',first:'最近我发现鱼缸过滤器里面堆着不少污物，过滤后的水看起来没有以前清澈，但出水口水流仍然挺强。有哪些有依据的可能解释，怎样区分？',
  followup:'补充：我核对了之前的照片，是过滤仓中的碎屑先逐渐积累，后来过滤效果才变差，而出水口水流没有明显下降。这条观察更支持哪个解释？能确定就是积污造成的吗？'},
 {id:'plant_new_leaf_melting_beginner',first:'我刚买来的水草种了几天，原本的大叶子慢慢发黄、变得半透明，可是旁边又长出了绿色小叶子。这是缺肥吗？我该怎么看？',
  followup:'补充：这几天绿的小叶子还在长，只有最早那些老叶子变得更透明。现在你觉得哪一种解释更符合？'},
 {id:'cloudy_water_new_contrast_sources',first:'我鱼缸里的水像起了一层雾，也能看到一些很细的小点漂在水中。是细菌性发白还是底砂粉尘？我暂时不想碰过滤器，能根据哪些看得见的差别区分？',
  followup:'补充：我现在能分辨出水里一些细小颗粒，昨天调整过底砂，今天水比昨天清一些，但我没有观察到整片均匀的乳白色。这些新观察支持或削弱哪些可能原因？'},

 // 2026-11-18 P0 BLIND new user situations: no answers/facts hardcoded here.
 // Test novelty of USER observation, not verbal paraphrase of old situations.
 {id:'p0nov18_fish_surface_mouth',first:'今天傍晚我鱼缸里只有一条鱼反复游到水面张嘴，过几分钟又回到中层，其余鱼游得正常。可能与哪些环境或行为因素有关？哪些事情能从外观区别？',
  followup:'补充一个我之前没说的事实：我看了两天监测记录，水温偏高的那晚这条鱼在水面张嘴的次数也更多；水温较低的早晨没有出现同样频率。这个变化足以支持或削弱哪一种解释吗？'},
 {id:'p0nov18_plant_rhizome_leaf',first:'鱼缸中一株水榕最近有几片叶子在叶柄接近根茎的地方松动脱落，叶片本身没有明显发黄，而同株还在长新叶。这能从专业资料里找到可能解释吗？',
  followup:'补充：我对比刚买回来时的照片，新的叶子依旧直立，松脱的部分集中在旧叶与根茎连接处，其他水草暂时没出现相同情况。现在可以据此更支持哪种解释，哪些证据仍缺？'},
 {id:'p0nov18_water_new_substrate_dust',first:'昨天刚换了少量底砂，鱼缸里出现灰白色云雾，还能看见细小颗粒慢慢漂浮。是细小粉尘，还是水中细菌变化？有哪些明确依据可区分？',
  followup:'补充：今天早上我看到部分小颗粒已经落在缸底，隔了几小时水也比刚换砂时清一些；不过水面仍有轻微白雾。这种新变化能支持粉尘解释、削弱细菌解释吗？'},
 {id:'p0nov18_device_filter_debris',first:'我鱼缸的过滤器仍然正常运转，过滤棉上累积了不少褐色碎屑，但水里有可见的小颗粒漂浮。我不打算拆电器。这种情况有哪些有来源支持的可能解释？',
  followup:'补充：我翻看以前照片发现，过滤棉的碎屑确实先变多，之后水里的悬浮细末才变明显；出水口的水流强度没有发现下降。这能证实是过滤效率问题吗？'},
 {id:'p0nov18_fish_light_refuge',first:'鱼缸里有条鱼在灯刚亮的时候会迅速躲到沉木后面，几分钟后又游出来，吃食时也正常。有哪些有原文支持的可能解释，应该怎样区分？',
  followup:'补充：我又比对了录像，只有从黑暗直接打开较亮的灯时它才立即躲起来；自然晨光慢慢变亮的时候没有这种变化。这说明什么，能因此排除别的原因吗？'},
 {id:'p0nov18_water_visible_particles',first:'鱼缸水里漂着少量细小颗粒，昨天摆放底砂时曾扬起粉末。可能的来源有哪些，怎样依据专业资料区分底砂与食物残渣？',
  followup:'补充：我早上发现一部分粉末已经落在缸底，水中的可见颗粒比昨晚少一些，但没有测过水质。这条新观察更支持哪种解释？能排除其他来源吗？'},
 {id:'fish_early_swimming_new',first:'我的鱼上午有时会歪斜着游，想往下潜时显得特别费劲，但过一阵又能保持水平姿势。有什么有依据的可能原因，怎么区分？',
  followup:'补充：今天早上水质参数波动比较明显，鱼往下游费劲也在这个时段出现得更频繁。现在更支持哪种原因，为什么还不能确诊？'}
] as const;
const only=process.env.AQUA_G3_HTTP_NOVEL_SCENARIO?.trim();
const cases=scenarios.filter(s=>!only||s.id===only);
if(!cases.length)throw Error('UNRECOGNIZED_HTTP_SCENARIO');
const stages:Array<{stage:string;detail?:unknown}>=[];
const runner=createAquaM0TypedRunner({onTrace:t=>stages.push(t)});
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:8,runner
});
const listener=preview.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 if(listener.listening)return resolve();
 listener.once('listening',()=>resolve());
 listener.once('error',reject);
});
const address=listener.address();
if(!address||typeof address==='string')throw Error('NO_EPHEMERAL_LOCAL_TCP_PORT');
const endpoint='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
type RecordRow={id:string;turn:'first'|'followup';elapsedMs:number;httpStatus:number;
 questionSha:string;sourceUrls:string[];answer:string;modelCalls:number;
 traceStages:string[];errors:string[];events:string[];qualityGate:unknown;
 historyCount:number;modelProvider:string};
const rows:RecordRow[]=[];
const submit=async(id:string,turn:'first'|'followup',question:string,
 history:{role:'user'|'assistant';content:string}[]):Promise<RecordRow>=>{
 const beginning=Date.now(),traceAt=stages.length;
 const response=await fetch(endpoint,{method:'POST',
  headers:{'content-type':'application/json','accept':'text/event-stream'},
  body:JSON.stringify({question,history}),signal:AbortSignal.timeout(79000)});
 const raw=await response.text(),data=new Map<string,any>();
 const events:string[]=[],errors:string[]=[];
 for(const chunk of raw.split(/\r?\n\r?\n/gu)){
  const key=chunk.match(/^event:\s*(\w+)/mu)?.[1];
  const value=chunk.match(/^data:\s*(.*)$/mu)?.[1];
  if(!key||!value)continue;
  events.push(key);
  try{data.set(key,JSON.parse(value));}
  catch{errors.push('BAD_SSE_JSON_'+key);}
 }
 const answer=String(data.get('result')?.answer??'');
 const sourceUrls=(data.get('result')?.sources??[])
  .flatMap((s:any)=>s.url?[s.url]:Array.isArray(s.sourceLinks)?s.sourceLinks.map((l:any)=>l.url):[])
  .filter((x:unknown):x is string=>typeof x==='string');
 if(data.get('error'))errors.push(String(data.get('error')?.message??'ERROR_EVENT'));
 const traces=stages.slice(traceAt),modelCalls=traces.filter(t=>t.stage==='qwen_model_call_timing').length;
 const row:RecordRow={id,turn,elapsedMs:Date.now()-beginning,
  httpStatus:response.status,questionSha:hash(question),
  sourceUrls,answer,modelCalls,
  traceStages:traces.map(t=>t.stage),errors,events,
  qualityGate:data.get('result')?.qualityGate??null,
  historyCount:history.length,
  modelProvider:cfg.model};
 console.log('AQUA_G3_TRUE_HTTP_USER_TURN',JSON.stringify(row));
 if(process.env.AQUA_G3_FIRST_FAIL_DIAG==='1'){
  const diagnostic=traces.filter(t=>[
   'qwen_model_call_timing','document_first_phase',
   'g3_independent_source_review_attempt','g3_document_first_canary',
   'g3_modelscope_transport_attempt',
   'g3_first_answer_evidence_task',
   'g3_cross_turn_independent_condition_effect_audit',
   'g3_cross_turn_multi_source_review'
  ].includes(t.stage)).map(t=>{
   const d=(t.detail??{}) as Record<string,any>;
   if(t.stage==='qwen_model_call_timing')return{stage:t.stage,
    modelStage:d.modelStage,outcome:d.outcome,durationMs:d.durationMs,
    errorCode:d.errorCode,providerFailureCode:d.providerFailureCode};
   if(t.stage==='document_first_phase')return{stage:t.stage,phase:d.phase};
   if(t.stage==='g3_independent_source_review_attempt')return{stage:t.stage,
    attempt:d.attempt,sourceCount:d.sourceIds?.length,
    approvedCount:d.approved?.length,reviewedCount:d.reviewed?.length,
    rejected:d.rejected?.map((x:any)=>x.reason),
    draftEvidence:d.draftEvidence?.map((x:any)=>({
     kind:x.kind,writerText:x.writerText,originalEnglish:x.originalEnglish?.slice(0,200)
    })),
    review:d.reviewed?.map((x:any)=>({status:x.status,
     relation:x.relation,taskEffectRelation:x.taskEffectRelation,
     questionRelevance:x.questionRelevance,
     sourceEffectProofAdmitted:x.sourceEffectProofAdmitted,
     originalSpan:x.originalSpan?.slice(0,190),
     originalEffectQuote:x.originalEffectQuote?.slice(0,95),
     axes:x.axes,reason:x.reason?.slice(0,110)})),
    taskLevel:d.taskLevel,taskComplete:d.taskComplete,
    nextCheckAdmitted:d.nextCheckAdmitted};
   return{stage:t.stage,detail:d};
  });
  console.log('AQUA_G3_FIRST_FAIL_SANITIZED_TRACE',JSON.stringify({id,turn,diagnostic}));
 }

 rows.push(row);return row;
};
try{
 for(const scenario of cases){
  const first=await submit(scenario.id,'first',scenario.first,[]);
  if(process.env.AQUA_G3_FIRST_ONLY==='1')continue;
  await submit(scenario.id,'followup',scenario.followup,[
   {role:'user',content:scenario.first},
   {role:'assistant',content:first.answer}
  ]);
 }
 const report={
  kind:'AQUA_G3_TRUE_TWO_REQUEST_HTTP_SUMMARY',turns:rows.length,
  http200:rows.every(r=>r.httpStatus===200),
  nonEmpty:rows.every(r=>r.answer.length>70&&!r.errors.length),
  references:rows.every(r=>r.sourceUrls.length>0),
  qualityGateStatuses:rows.map(r=>({id:r.id,turn:r.turn,
   status:(r.qualityGate as {status?:unknown}|null)?.status??'missing'})),
  allQualityGatePass:rows.every(r=>(r.qualityGate as {status?:unknown}|null)?.status==='pass'),
  followupHistory:rows.filter(r=>r.turn==='followup').every(r=>r.historyCount===2),
  sameServerRunner:true,threadInferredOnlyFromHistory:true,
  passes:rows.filter(r=>r.answer.length>70&&r.sourceUrls.length>0
    &&!r.errors.length).length,
  firstQuality:rows.filter(r=>r.turn==='first')
   .map(r=>({id:r.id,causal:/一般关系|可以先考虑|可能.{0,16}(?:原因|导致|干扰|影响)|直接回答/u.test(r.answer),
    distinction:/怎么分辨|还可以留意|如何区分|相关迹象|下一步|如何缩小范围/u.test(r.answer)})),
  secondQuality:rows.filter(r=>r.turn==='followup')
   .map(r=>({id:r.id,evidenceChange:/支持|削弱|增强|不支持|无法.+判断/u.test(r.answer)})),
  productionWrote:false,realReactUIUnverified:true
 };
 console.log(JSON.stringify(report));
 // Transport and citations are NOT product-quality acceptance. Partial
 // answers with a missing useful differentiator MUST fail this gate.
 if(!report.allQualityGatePass||!report.http200||!report.nonEmpty||!report.references||!report.followupHistory
  ||report.firstQuality.some(q=>!q.causal||!q.distinction)
  ||report.secondQuality.some(q=>!q.evidenceChange))
  process.exitCode=2;
}finally{
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
 await preview.close();
}
