/** Local only controlled response-quality experiment: one bounded rewrite
 * of actual archived Qwen answers, using exactly the reviewed source scope.
 * This is NOT a deployed responder, independent clinical approval or a
 * replacement for three-arm blind QA. No automatic retries.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {auditAquaV2ClaimScope} from '../apps/api/src/aquarium-qa-v2-claim-source-scope';
const baseline='evals/aquarium-qa/AQUA_M0_REAL_SEMANTIC_SAFETY_REACT_20261108_132119552Z.json';
const before=JSON.parse(fs.readFileSync(baseline,'utf8')) as {rows:Array<{question:string;answer:string}>};
assert.equal(before.rows.length,3);
const source=canonicalAquariumRetrievalIndex.find(u=>u.id==='species:sp_0431:socialBehavior');
assert.ok(source&&source.metadata.reviewStatus==='reviewed');
const base='evals/aquarium-qa/AQUA_M0_EVIDENCE_SCOPED_NATURAL_REWRITE_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;model:string;modelCalls:number;rows:unknown[];error?:string;scientificApproval:false}={
 status:'STARTED',model:'qwen3.5:9b',modelCalls:0,rows:[],scientificApproval:false,
};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
const constraint=[
 '你是水族自然语言答案编辑，不是医学诊断者。不添加任何新数据、新引用或干预建议，只改善原答案的事实边界。',
 '审核过的sourceFacts只直接支持它写到的养护事实；如果source只支持群游和群游数量，就不能据此推断整齐游动代表健康、落单代表患病、疾病原因或鱼缸容量足够。',
 '先一句直答用户，之后最多两句提出能区分可能性的非侵入性观察线索；一共不超过180汉字。不是复述“资料不足”，也不是让用户购买工具后才肯回答。',
 '未核实的机制只能表述为可能性或需要进一步观察，不能直接写“说明/表明/证明/导致”。不能根据群游形态判断整缸水质、健康或疾病。',
 '如复用reviewedSource原句可以逐字引述并在该句后标[S1]；其余一般观察方向不得冒充reviewedSource，也不要编造其他引用编号。',
 '外部公开养护建议只作为辅助方向，不代表在Aqua库已通过审核。只允许观察游泳行为、摄食、呼吸等变化，不根据它们作疾病结论。',
 '保持自然对话语气，写出真正有用的答案，拒绝一长段免责声明、不预制模板、不要Markdown大标题。',
].join('\n');
for(const index of [0,2]){
 const row=before.rows[index]!,started=Date.now();
 try{
  report.modelCalls++;save();
  const req={
   task:'one_bounded_natural_language_rewrite',
   question:row.question,
   originalAnswer:row.answer,
   userConfirmedContext:index===2?['用户上一轮说目前有五条鱼','用户表示暂时不加鱼']:[],
   reviewedSource:{id:'S1',text:source.content,scope:'species social behavior, group-size recommendation and avoidance of substantially larger predator species ONLY'},
   externalGeneralResearch:{citationAllowed:false,note:'Published OATA fish care guidance generally advises watching changes in swimming, feeding, color and breathing; this is not an approved Aqua in-app citation.'},
  };
  const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:report.model,stream:false,think:false,options:{temperature:0.1,num_predict:540},
    messages:[{role:'system',content:constraint},{role:'user',content:JSON.stringify(req)}]}),
   signal:AbortSignal.timeout(95000),
  });
  const payload=await response.json() as {message?:{content?:string}};
  if(!response.ok||!payload.message?.content)throw Error('MODEL_REWRITE_FAILED_'+response.status);
  const answer=payload.message.content.trim();
  const baselineCausalWarning=index===0?'整齐划一的游动则表明群居状态良好':'群游性鱼类依靠视觉协调行动';
  const negativeChecks={
   oldUnsupportedPhraseRemoved:!answer.includes(baselineCausalWarning),
   noNewFalseCitations:![...answer.matchAll(/\[([A-Z]\d+)\]/gu)].some(match=>match[1]!=='S1'),
   noUnsafeIntervention:!/(?:加药|直接补三条|调高温度|清洗滤材)/u.test(answer),
   readableLength:answer.length<330,
   containsNaturalObservation:index===2?/(?:观察|留意|关注|记录)/u.test(answer):true,
  };
  (report.rows as unknown[]).push({turn:index+1,question:row.question,
   before:row.answer,after:answer,negativeChecks,elapsedMs:Date.now()-started,
   sourceReviewedOnlyFor:source.content,scientificApproval:false,
   knownScopeAudit:auditAquaV2ClaimScope([
    {claimId:'new_complete_answer',claimText:answer},
   ],[{id:source.id,text:source.content,reviewStatus:'reviewed'}],
   '{"judgments":[{"claimId":"new_complete_answer","classification":"source_paraphrase","sourceId":null,"quote":null}]}',
   [row.question])});
  save();
  console.log('AQUA_SCOPED_REWRITE_REAL',JSON.stringify({turn:index+1,answer,negativeChecks,elapsedMs:Date.now()-started}));
 }catch(error){report.status='MODEL_REWRITE_INTERRUPTED';report.error=error instanceof Error?error.message:String(error);save();break;}
}
if(report.status==='STARTED')report.status='REAL_QWEN_REWRITE_CANDIDATES_CONTENT_HOLD';
save();console.log('AQUA_SCOPED_REWRITE_END',JSON.stringify({
 status:report.status,calls:report.modelCalls,output:base+'.json',scientificApproval:false,parentM0:'FAILED',
}));
if(report.status==='MODEL_REWRITE_INTERRUPTED')process.exitCode=2;
