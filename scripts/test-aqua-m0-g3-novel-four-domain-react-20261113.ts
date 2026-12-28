/** Aqua G3 P1 fresh cross-domain real React acceptance; no canned model answers.
 * Local 3136 only. Tests all categories even after individual failure.
 * Captures one-call Qwen raw structured draft and independent projection/audit.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {aquaG3DynamicOutputSchema} from './aqua-rag-m0-dynamic-grounded-writer';
import {aquaG3AtomicReviewSchema} from './aqua-rag-m0-atomic-entailment';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT='1';
process.env.AQUA_M0_THREE_SCOPE_PILOT='1';
const allQuestions=[
 {category:'equipment',question:'鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变，可能是什么原因？',follow:false},
 {category:'equipment-followup',question:'补充：气泵声音只在气泡变少时变大，接下来应该先观察什么？',follow:true},
 {category:'plant',question:'鱼缸里新买的水榕叶片边缘卷起，但中间仍是绿色，可能是什么原因？',follow:false},
 {category:'fish-behaviour',question:'斑马鱼在喂食前会集中游到鱼缸前面，这种行为有什么可能原因？',follow:false},
 {category:'breeding',question:'鱼缸里的孔雀鱼母鱼腹部变大但一直没有看到小鱼，应该如何判断是否已经生产？',follow:false},
] as const;
// Held-out P1 real-user prompts; no special answer code for these topics.
const freshQuestions=[
 {category:'water-green-film',question:'鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？',follow:false},
 {category:'water-followup',question:'补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？',follow:true},
 {category:'plant-leaves',question:'鱼缸里刚放的铁皇冠老叶边缘开始发褐，新叶仍然绿色，可能是什么原因？',follow:false},
 {category:'fish-grouping',question:'宝莲灯鱼傍晚聚在水草背后，白天却分散游动，可能是什么原因？',follow:false},
 {category:'shrimp-molt',question:'鱼缸里的樱花虾刚脱壳就躲到沉木下面，这种表现怎么理解？',follow:false},
] as const;
// Third-party-agnostic held-out browser prompts: no special facts/answers
// are added for these organisms or questions.
const unseenSourceFree=[
 {category:'unseen-floating-plant',question:'鱼缸里漂浮的槐叶萍外圈叶子开始变黄，但中心仍长出新叶，可能是什么原因？',follow:false},
 {category:'unseen-fish-shade',question:'鱼缸里的蓝眼灯鱼黄昏聚在浮萍下面，白天却会分散游动，可能是什么原因？',follow:false},
 {category:'unseen-fish-followup',question:'补充：这些鱼只有傍晚会靠近浮萍下方，白天会分散活动，接下来重点观察什么？',follow:true},
 {category:'unseen-equipment',question:'鱼缸里的气泡石偶尔发出嗡鸣，但出气量看起来没有明显变化，可能是什么原因？',follow:false},
 {category:'unseen-snail',question:'鱼缸里的角螺白天贴在玻璃下缘，入夜才爬到上方，这种现象可能与什么有关？',follow:false},
] as const;
const postureScreenshot=[
 {category:'posture-screenshot',question:'鱼翻肚皮',follow:false},
 {category:'posture-confirmed-followup',question:'补充：这条鱼一直肚皮朝上，无法自行翻正，接下来先观察什么？',follow:true},
 {category:'posture-cross-phrase',question:'鱼缸里有条鱼持续侧翻，总是游不稳，先注意什么？',follow:false},
 {category:'fin-visible-new',question:'鱼缸里有条鱼的尾鳍边缘破损，先从哪些现象区分？',follow:false},
] as const;
// Fresh source-relation/causal-scope acceptance: not used by prior G3 runs.
// These are held-out user inputs. No template answers or per-species patches.
const sourceCauseNewBlind=[
 {category:'cause-filter',question:'过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？',follow:false},
 {category:'cause-filter-followup',question:'补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？',follow:true},
 {category:'cause-plant',question:'刚买的水草叶片边缘透明，根部还在长，可能是什么原因？',follow:false},
 {category:'cause-shrimp',question:'鱼缸里的米虾看到较大的鱼靠近就钻进石缝，但平时会出来觅食，可能为什么？',follow:false},
 {category:'cause-equipment',question:'鱼缸气泵间歇发出哒哒声，气泡量却没有明显变化，这是什么原因？',follow:false},
] as const;
const nov14Blind=[
 {category:'nov14-fish-rest',question:'鱼缸里一群小型鱼每到天黑就靠近沉木停留，白天又会散开活动，可能是什么原因？',follow:false},
 {category:'nov14-fish-followup',question:'补充：这些鱼只在夜间靠近沉木，白天依然分散游动，下一步主要区分什么？',follow:true},
 {category:'nov14-plant-old-leaf',question:'鱼缸里刚栽的水草旧叶逐渐褐化，新叶仍保持翠绿，可能有哪些原因？',follow:false},
 {category:'nov14-pump-noise',question:'鱼缸气泵偶尔发出嗡嗡声，气泡数量基本正常，是什么原因？',follow:false},
 {category:'nov14-shrimp-rest',question:'鱼缸里的米虾刚换完壳，就钻进水草深处，这种表现怎么理解？',follow:false},
] as const;

const dynamicGeneralizationBlind=[
 {category:'dynamic-pump-paraphrase',
  question:'鱼缸增氧泵时不时有低沉嗡鸣，气泡没有减少，可能什么原因？',follow:false},
 {category:'dynamic-pump-history2',
  question:'补充：这种声音在气泵靠近柜壁时更明显，下一步怎么区分？',follow:true},
 {category:'dynamic-shrimp',
  question:'我的鱼缸里淡水虾刚蜕壳就藏进沉木缝隙，怎么看这种表现？',follow:false},
 {category:'dynamic-fish-behaviour',
  question:'灯鱼到了晚上常靠着水草停留，白天却各自游动，为什么会这样？',follow:false},
 {category:'dynamic-plant-original-gap',
  question:'新栽进鱼缸的水草旧叶慢慢变褐，新叶还在长，可能有哪些原因？',follow:false},
] as const;

const atomicG3FreshUnseen=[
 {category:'atomic-green-water-vs-film',
  question:'我的鱼缸是整片水看起来发绿，不只是玻璃上有绿膜，应该怎么区分这两种情况？',follow:false},
 {category:'atomic-pump-new-paraphrase',
  question:'水族箱增氧的空气泵间歇嗡鸣，靠近柜板时似乎更明显，但气泡量没变，会是什么原因？',follow:false},
 {category:'atomic-pump-new-history2',
  question:'补充：这种嗡鸣只在泵体靠着柜板时容易出现，我接下来该观察什么？',follow:true},
 {category:'atomic-rest-new-paraphrase',
  question:'缸里几条小鱼白天分开游，到了傍晚却集中在沉木边静止，这能直接说明它们在休息吗？',follow:false},
 {category:'atomic-plants-unseen-sourcegap',
  question:'移栽水草之后外层旧叶褐化、中心新叶还长，可能有哪些不同解释？',follow:false},
] as const;

// Novel two-turn QA: never used to customize RAG answer code.
const novelMoltingDialogue=[
 {category:'novel-molt-first',question:'鱼缸里一只米虾刚换壳后钻到沉木底下，偶尔会出来活动，怎么看这种表现？',follow:false},
 {category:'novel-molt-history2',question:'补充：我在沉木下看见了一枚透明旧壳，虾已经重新出来活动，接下来主要观察什么？',follow:true},
] as const;
const questions=process.env.AQUA_G3_FILTER_HISTORY2_DIAG==='1'
 ?sourceCauseNewBlind.slice(0,2)
 :process.env.AQUA_G3_NOVEL_MOLT_HISTORY2==='1'
 ?novelMoltingDialogue
 :process.env.AQUA_G3_ATOMIC_FRESH_DIAG==='1'
 ?[atomicG3FreshUnseen[1],atomicG3FreshUnseen[3]]
 :process.env.AQUA_G3_ATOMIC_FRESH_UNSEEN==='1'
 ?atomicG3FreshUnseen
 :process.env.AQUA_G3_DYNAMIC_DIAG==='1'
 ?[dynamicGeneralizationBlind[2],dynamicGeneralizationBlind[3]]
 :process.env.AQUA_G3_DYNAMIC_GENERALIZATION_BLIND==='1'
 ?dynamicGeneralizationBlind
 :process.env.AQUA_G3_NOV14_HOLDOUT==='1'
 ?nov14Blind
 :process.env.AQUA_G3_CAUSAL_SOURCE_NEW_BLIND==='1'
 ?sourceCauseNewBlind
 :process.env.AQUA_G3_POSTURE_SMOKE==='1'
 ?postureScreenshot.slice(0,2)
 :process.env.AQUA_G3_POSTURE_SCREENSHOT==='1'
 ?postureScreenshot
 :process.env.AQUA_G3_UNSEEN_FOLLOWUP_SMOKE==='1'
 ?[unseenSourceFree[1],unseenSourceFree[2]]
 :process.env.AQUA_G3_UNSEEN_SOURCEFREE==='1'
 ?unseenSourceFree:process.env.AQUA_G3_FRESH_SOURCE_SMOKE==='1'
 ?[freshQuestions[0],freshQuestions[1],freshQuestions[4]]
 :process.env.AQUA_G3_FRESH_CROSS==='1'
 ?freshQuestions:process.env.AQUA_P1_TWO_TURN_SMOKE==='1'
 ?allQuestions.slice(0,2):allQuestions;const rows:any[]=[],traces:any[]=[],rawEvents:any[]=[],issues:string[]=[];
const generate=async(messages:any[],signal?:AbortSignal)=>{
 const system=messages[0]?.content??'';
 const stage=system.includes('Aqua专业水族问答助手')?'sourcegap'
  :system.includes('你是与用户答案生成器分离的证据审核员')?'atomic_source_review'
  :system.includes('你是Aqua水族问答助手')?'dynamic_writer'
  :system.includes('针对已核对原文的通俗中文编辑')?'sourced_writer':'other';
 let modelFormat:any='json';
 if(system.includes('你是Aqua水族问答助手')){
  try{
   const data=JSON.parse(messages[1]?.content??'{}');
   const ids=Array.isArray(data.facts)?data.facts.map((f:any)=>f?.id)
    .filter((x:unknown):x is string=>typeof x==='string'&&x.length>0):[];
   if(ids.length)modelFormat=aquaG3DynamicOutputSchema(ids);
  }catch{/* a bad model request is not a source permission */}
 }
 if(stage==='atomic_source_review'){
  try{
   const parsed=JSON.parse(messages[1]?.content??'{}');
   if(Array.isArray(parsed.parts)&&parsed.parts.length>0&&parsed.parts.length<=24)
    modelFormat=aquaG3AtomicReviewSchema(parsed.parts.length);
  }catch{/* invalid review remains blocked */}
 }
 const start=Date.now();
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,
   format:modelFormat,options:{temperature:.12,
    num_predict:stage==='atomic_source_review'?1800:stage==='sourced_writer'?300:550}}),
  signal:signal?AbortSignal.any([signal,AbortSignal.timeout(65000)]):AbortSignal.timeout(65000),
 });
 if(!response.ok)throw new Error('QWEN_HTTP_'+response.status);
 const data=await response.json();const raw=data.message?.content??'';
 let parsed:any;try{parsed=JSON.parse(raw)}catch{parsed=null}
 rawEvents.push({stage,modelDurationMs:Date.now()-start,
  rawChars:raw.length,parsed,rawParseOk:Boolean(parsed)});
 return raw;
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,
 runner:createAquaM0TypedRunner({generate,onTrace:x=>traces.push(x)}),
 maxPreviewRequests:10,
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const appErrors:string[]=[];
 page.on('pageerror',x=>appErrors.push(x.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 const openPanel=async()=>{
  await page.goto('http://127.0.0.1:3136/care?focus=ask',
   {waitUntil:'domcontentloaded',timeout:40000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
    .first().click({timeout:16000});
  await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 };
 await openPanel();
 for(let i=0;i<questions.length;i++){
  const test=questions[i];
   // Diagnostic-only: run follow-up after a displayed but QA-review parent;
   // still report the parent as unqualified. Never mark P1 complete.
   const parentEligible=process.env.AQUA_G3_DIAGNOSTIC_FOLLOWUP==='1'
    ?rows.at(-1)?.success:rows.at(-1)?.contentQualified;
   if(test.follow&&!parentEligible){
    const reason=test.category+':followup_prerequisite_not_satisfied';
    issues.push(reason);   rows.push({category:test.category,question:test.question,success:false,
    skipped:reason,historyCount:null,modelCalls:0});
   continue;
  }
  if(i>0&&!test.follow){
   // Reload preserves the CareQa conversation in this application.
   // Explicitly start a new conversation to prevent cross-question state
   // contamination (the first run incorrectly sent history=2,4,6).
   const clear=page.locator('[data-care-qa-new-conversation]');
   if(await clear.count())await clear.click();
   await page.waitForFunction(()=>
    document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===0,
    undefined,{timeout:10000});
  }
  const started=Date.now(),startTrace=traces.length,startRaw=rawEvents.length;
  const priorTurnCount=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  const row:any={category:test.category,question:test.question,success:false};
  try{
   await page.locator('#care-qa-question').fill(test.question);
   const requestP=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&x.method()==='POST',{timeout:35000});
   const responseP=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&x.request().method()==='POST',{timeout:35000});
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const request=await requestP;const response=await responseP;
   row.http=response.status();
   row.historyCount=request.postDataJSON()?.history?.length??null;
   // Success and explicit rejection are both terminal. Reject silent timeouts.
   try{await page.waitForFunction((previous:number)=>
     !document.querySelector('[data-care-qa-progress]')
     &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>previous
      ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
    priorTurnCount,{timeout:50000});}
   catch{row.renderCompletionTimeout=true}
    const alerts=page.locator('[data-care-qa-panel] [role="alert"]');
    // A successful turn has no alert. Do not wait Playwright's default
    // 30-second timeout for a selector that should never exist.
    row.alert=await alerts.count()?(await alerts.last().innerText().catch(()=>''))||'':'';   row.newTurns=(await page.locator('[data-care-qa-history] [data-care-qa-turn]').count())-priorTurnCount;
   row.answer=row.newTurns>0?(await page.locator('[data-care-qa-result]').last().innerText()
    .catch(()=>''))||'':'';
   row.sourceUrls=await page.locator('[data-care-qa-result]').last()
    .locator('[data-care-qa-cited-sources] a')
    .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
   row.focus=row.answer?assessAquaQuestionAnswerFocus(test.question,row.answer):null;
   row.success=Boolean(row.answer)&&!row.renderCompletionTimeout&&!row.alert;
  }catch(e){row.browserError=String(e).slice(0,350)}
  row.durationMs=Date.now()-started;
  row.modelCalls=rawEvents.length-startRaw;
  row.modelRaw=rawEvents.slice(startRaw).map(x=>({
   stage:x.stage,modelDurationMs:x.modelDurationMs,rawParseOk:x.rawParseOk,
   directAnswer:x.parsed?.directAnswer??x.parsed?.generalExplanation??null,
   cannotConclude:x.parsed?.cannotConclude??null,
   possibilities:x.parsed?.possibilities?.map((v:any)=>({
    situation:v.situation,possibility:v.possibility,whatToCheck:v.whatToCheck,
   }))??null,
   questionAnchor:x.parsed?.questionAnchor??null,
  }));
  if(process.env.AQUA_G3_DYNAMIC_DIAG==='1'||process.env.AQUA_G3_ATOMIC_FRESH_DIAG==='1'
   ||process.env.AQUA_G3_CHAIN_DIAG==='1'){
   row.generatedClaims=rawEvents.slice(startRaw).map(x=>({stage:x.stage,
    claims:x.parsed?.claims??null,nextCheck:x.parsed?.nextCheck??null,
    semanticDecisions:x.parsed?.decisions??null}));
   row.reviewTrace=traces.slice(startTrace)
    .filter(x=>['dynamic_bilingual_independent_review','dynamic_grounded_writer'].includes(x.stage));
  }
  if(process.env.AQUA_G3_CHAIN_DIAG==='1'){
   row.stageEvidence=traces.slice(startTrace).filter(x=>
    /(?:public_source|source_|retriev|dynamic_|intent|general_model|question_focus|candidate|claim)/u.test(x.stage))
    .map(x=>({stage:x.stage,detail:x.detail}));
  }
  row.projection=traces.slice(startTrace).filter(x=>
   x.stage==='source_gap_singlepass'||x.stage==='source_gap_content_rejected')
   .map(x=>x.detail);
  if(row.modelRaw.find((x:any)=>x.stage==='sourcegap')){
   const raw=rawEvents.slice(startRaw).find(x=>x.stage==='sourcegap')?.parsed;
   if(raw){
    row.rawFocus=assessAquaQuestionAnswerFocus(test.question,
     [raw.directAnswer,...(raw.possibilities??[]).map((p:any)=>
      String(p.situation??'')+' '+String(p.possibility??''))].join('\n'));
   }
  }
   // Displayed text and genuine answer quality are separate gates.
   // Observation-only salvage can keep a user turn visible but never PASS
   // a question explicitly asking for a causal explanation.
   if(process.env.AQUA_G3_UNSEEN_FOLLOWUP_SMOKE==='1'){
    const diagnostic=traces.slice(startTrace).filter(x=>
     /(?:intent_first|source_gap|semantic|retrieval|domain|facet)/u.test(x.stage));
    console.log('AQUA_G3_FOLLOWUP_ROUTING_TRACE',JSON.stringify({category:test.category,
     stages:diagnostic.map(x=>({stage:x.stage,
      detail:x.stage==='intent_first_retrieval'?{
       candidateCount:(x.detail as any)?.admittedCandidates?.length,
       admittedCandidates:(x.detail as any)?.admittedCandidates?.map((c:any)=>({id:c.id,review:c.review})),
       pending:(x.detail as any)?.pendingNotEligible?.length,
      }:x.stage==='source_gap_singlepass'?{reason:(x.detail as any)?.reason}:
      x.stage==='intent_first_model_draft_raw'?'raw_redacted':x.detail,
     }))}));
   }
   row.partialCause=/(?:原因|为什么|为何|怎么回事)/u.test(test.question)
    &&row.projection?.some((d:any)=>d.partial===true);
   row.contentQualified=Boolean(row.success&&row.focus?.status==='pass'
    &&!row.partialCause
    &&!row.answer?.includes('这次回答尚未覆盖你的全部问题')
    &&!row.answer?.includes('部分解释尚缺可核验的直接来源'));
   // A per-case final-content gate is mandatory. Previously a partial
   // displayed answer could silently remain outside issues and appear
   // safer than the actual QA result.
   if(!row.contentQualified)issues.push(test.category+':final_answer_not_complete');
   if(process.env.AQUA_G3_DYNAMIC_GENERALIZATION_BLIND==='1'){
    const accepted=traces.slice(startTrace).some(x=>
      x.stage==='dynamic_grounded_writer'&&(x.detail as any)?.outcome==='accepted');
    const retrievalUsed=traces.slice(startTrace).some(x=>
      x.stage==='dynamic_grounded_writer');
    row.dynamicGrounded=accepted;
    row.atomicProofReviewed=traces.slice(startTrace).some(x=>
      x.stage==='dynamic_atomic_proposition_review'
      &&(x.detail as any)?.finalAccepted===true);
    if(row.sourceUrls?.length&&!row.atomicProofReviewed&&
       process.env.AQUA_M0_ATOMIC_PROOF_V1!=='0')
     issues.push(test.category+':cited_without_atomic_proposition_review');
    if(retrievalUsed&&!accepted)issues.push(test.category+':source_draft_rejected');
    if(retrievalUsed&&row.modelCalls<1)issues.push(test.category+':sourced_answer_bypassed_qwen');
    if(retrievalUsed&&!row.sourceUrls?.length)issues.push(test.category+':source_qualification_missing');
   }
   if(test.category.startsWith('nov14-fish')){
    const sourceBound=row.sourceUrls?.some((u:string)=>
      u?.includes('aqueon.com/articles/fish-sleeping-habits'));
    row.contentQualified=row.contentQualified&&Boolean(sourceBound);
    if(!sourceBound)issues.push(test.category+':original_behavior_source_not_retained');
   }
   // A continuous follow-up must acknowledge the user's already confirmed
   // inability to self-right, not ask the first-turn question again.
   if(test.category==='posture-confirmed-followup'){
    row.confirmedContextUsed=Boolean(
     /(?:已确认|已报告|你(?:已|刚)?补充|持续).{0,45}(?:无法|不能).{0,10}翻正/u.test(row.answer??'')
     &&/(?:呼吸|鳃盖)/u.test(row.answer??'')
      &&!/(?:要区分短暂|(?:请|应|先|再)确认是否短暂|需要确认是否短暂)/u.test(row.answer??''));
    row.contentQualified=row.contentQualified&&row.confirmedContextUsed;
    if(!row.confirmedContextUsed)issues.push(test.category+':ignored_confirmed_persistent_posture');
   }
   // Independent content gates, not HTTP alone or source presence alone.
    if(row.http!==200)issues.push(test.category+':transport_failed');
    if(!row.success)issues.push(test.category+':did_not_complete_useful_answer');  if(row.focus?.status!=='pass')issues.push(test.category+':focus_'+(row.focus?.status??'none'));
   // In the atomic G3 pilot two distinct calls are purposeful: one
   // dynamic writer + one independent, source-bounded clause reviewer.
   // More calls or a model-heavy no-source path still need cost review.
   const atomicReviewInvoked=traces.slice(startTrace)
    .some(x=>x.stage==='dynamic_atomic_proposition_review'
      &&(x.detail as any)?.invoked===true);
   const expectedCalls=atomicReviewInvoked?2:1;
   if(row.modelCalls>expectedCalls)
    issues.push(test.category+':redundant_model_calls');
   if(row.partialCause)issues.push(test.category+':partial_observation_not_causal_answer');
   if(row.answer?.includes('部分解释尚缺可核验的直接来源'))
    issues.push(test.category+':general_claims_need_external_review');  if(row.sourceUrls?.some((u:any)=>!u||!u.startsWith('https://')))
   issues.push(test.category+':invalid_citation');
  if(row.alert||row.browserError)issues.push(test.category+':visible_failure');
  if(test.follow&&row.historyCount!==2)issues.push(test.category+':history_not_preserved');
  console.log('AQUA_G3_P1_NOVEL_REACT',JSON.stringify(row).slice(0,7800));
  rows.push(row);
 }
 const summary={n:rows.length,allHttp200:rows.every(r=>r.http===200),
   displayedAnswers:rows.filter(r=>r.success).length,
   completeAnswers:rows.filter(r=>r.contentQualified).length,
   modelCounts:rows.map(r=>r.modelCalls),timesMs:rows.map(r=>r.durationMs),
   issues,applicationJsErrors:appErrors.filter(x=>x!=='WebSocket closed without opened.')}; console.log('AQUA_G3_P1_NOVEL_REACT_SUMMARY',JSON.stringify(summary));
 assert.equal(rows.length,questions.length);
 assert.deepEqual(summary.applicationJsErrors,[]);
 assert.deepEqual(issues,[], 'P1 content QA must be green before P2 or P3');
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
