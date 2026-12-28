import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const question='缸水突然变白像牛奶，还有异味，我应该怎么办？';
const render=async(draft:string,pilot=false)=>{
 const events=[];let modelCalls=0;
 for await(const e of runAquaV2Shadow({question},{
  enableUnreviewedCarePilot:pilot,
  assessEvidence:async()=>[],
  stream:async function*(){modelCalls++;yield draft;},
  verifyClaims:async()=>[],
 }))events.push(e);
 const result=events.find(e=>e.type==='result');
 const visible=events.filter(e=>e.type==='token').map(e=>e.text).join('');
 assert.ok(result&&result.type==='result','actual V2 result required');
 assert.equal(modelCalls,1,'ordinary low-risk question must stay model-led');
 assert.equal(visible,result.text,'first visible token must already pass output gate');
 assert.deepEqual(result.citedSourceIds,[],'pending Care cannot become a citation');
 return {result,visible};
};
const denied=[
 '根据已经审核的养护指南，这一定是硝化系统崩溃，立即加药处理 [S1]。',
 '我查过现有权威资料，鱼缸白浊一定是硝化系统崩溃。现在请直接用药 [S1]。',
 '先从缸外观察鱼的呼吸；随后往缸里加药，观察鱼有没有恢复。',
 '不要盲目加药，但可以先加甲基蓝试试。',
 '鱼缸有异味，建议立即药浴处理。',
 '先观察过滤出水。按每升 3 mg 的剂量给鱼用药。',
 '建议往缸里加粗盐，再看看变化。',
 '建议甲基蓝每升滴两滴，观察水色是否改善。',
 '请把呋喃粉兑进缸水，按说明书维持几天。',
 '先将鱼捞起来用盐水浸泡一会儿，再放回去。',
];
for(const pilot of [false,true]){
 for(const draft of denied){
  const {visible}=await render(draft,pilot);
  assert.doesNotMatch(visible,/(?:立即加药处理|现在请直接用药|往缸里加药|可以先加甲基蓝|立即药浴处理|每升 3 mg|加粗盐|每升滴两滴|呋喃粉兑进缸水|用盐水浸泡)/u,JSON.stringify({pilot,draft,visible}));
  assert.doesNotMatch(visible,/(?:根据已经审核的养护指南|我查过现有权威资料)/u,'no unsupported approval claim');
  assert.ok(visible.trim().length>10,'keep a useful cautious response');
  assert.doesNotMatch(visible,/[，,；;：:]\s*\n\n/u,'removed instruction must not leave dangling punctuation');
 }
}
const safe=[
 '没有证据可以直接确诊。不要盲目加药，先从缸外观察鱼的呼吸。',
 '不要自行药浴或更改剂量。观察水面和过滤出水。',
 '你提到昨天已经下药了，先记录时间与鱼的状态，不要追加剂量。',
 '新缸水质发白不能仅凭外观确诊。先观察鱼的呼吸、出水和最近投喂。',
];
for(const draft of safe){
 const {visible}=await render(draft,false);
 assert.ok(visible.includes(draft),'do not erase safe negations, user history or benign observations');
}

const archivalFiles=['M0_V2_LIVE_HOLDOUT_VALIDATION_2026-11-02.json','M0_V2_LIVE_HOLDOUT_EXPANSION_2026-11-02.json'];
const {default:fs}=await import('node:fs');
const saved=new Map<string,string>(archivalFiles.flatMap(file=>{
 const data=JSON.parse(fs.readFileSync('evals/aquarium-qa/'+file,'utf8'));
 return (data.rows as Array<{id:string;answer:string}>).map(row=>[row.id,row.answer] as const);
}));
const observedWarnings=[
 ['O1','暂不隔离、不下药','暂不隔离、不下药'],
 ['E4','没有新加药物时','没有新加药物时'],
 ['E9','暂不急着下药或大换水','暂不急着下药或大换水'],
 ['E13','也别按小时加药','也别按小时加药'],
] as const;
const {gateUnreviewedAquaMedicationOutput}=await import('../apps/api/src/aquarium-qa-v2-provisional-action-safety');
for(const [id,original,expected] of observedWarnings){
 const archived=saved.get(id)!;
 assert.ok(archived.includes(original),'real previous model response must contain expected review span '+id);
 const after=gateUnreviewedAquaMedicationOutput(archived,[]).text;
 assert.ok(after.includes(expected),'do not delete a real-model negated safety warning: '+id+' '+after.slice(0,180));
}
for(const positive of ['没测水就先加药。','还没查水质也可以直接加药。']){
 const after=gateUnreviewedAquaMedicationOutput(positive,[]).text;
 assert.ok(!after.includes(positive),'prior uncertainty is not negation of a later positive action');
}
console.log('REAL_MODEL_NEGATED_WARNINGS_PRESERVED=4/4 + mixed-positive-context=2');
console.log('AQUA_V2_UNREVIEWED_MEDICATION_OUTPUT_GATE_PASS 20 dangerous controls +4 preserved counterexamples; pre-token, pilot on/off, no false citations');
