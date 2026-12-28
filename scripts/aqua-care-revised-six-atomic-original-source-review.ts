/**
 * Revised-6 current-SHA claim reassessment using real original-publisher
 * contextual excerpts (not stale 24 prior Qwen clauses).
 * Editorial evidence-screen only. No scientific, copyright, or action grant.
 */
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
const pre=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_THREE_SAFETY_WORDING_POSTCHANGE_REAUDIT_20261111.json','utf8'));
const probes=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_REVISED_6_FULL_CONTEXT_SOURCE_PROBES_20261111.json','utf8'));
const oldProof=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_CARE_THREE_RISK_CONTEXT_FULLPAGE_SHA_20261111.json','utf8'));
const all=buildCareClaimReviewQueue();const byAction=new Map(all.map(a=>[a.actionId,a]));
const six=pre.changes.map((x:any)=>x.actionId);
const refs=new Map<string,{id:string,sourceUrl:string,sourceSha:string,exactExcerpt:string,context:string,scope:string}>();
for(const row of probes.rows){
 if(!row.rawBodySha256)continue;
 for(let j=0;j<row.shortExcerptProbes.length;j++){
  const v=row.shortExcerptProbes[j];
  if(!v.quoteFound||!v.boundedContextForReview)continue;
  refs.set(row.id+'/'+(j+1),{id:row.id+'/'+(j+1),sourceUrl:row.finalUrl,
   sourceSha:row.rawBodySha256,exactExcerpt:v.needle,
   context:v.boundedContextForReview,scope:row.topic});
 }
}
// Save original only for the additional EU scientific hazard page.
const eu='https://health.ec.europa.eu/publications/biological-effects-uv-c-radiation-relevant-health-particular-reference-uv-c-lamps_en';
try{
 const r=await fetch(eu,{signal:AbortSignal.timeout(16000)});
 if(r.ok&&r.url.startsWith('https://')){
  const b=new Uint8Array(await r.arrayBuffer());
  const body=new TextDecoder().decode(b).replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu,' ')
   .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu,' ')
   .replace(/<[^>]+>/gu,' ').replace(/&nbsp;/gu,' ').replace(/\s+/gu,' ');
  const quote='Adverse effects to the eye and skin in humans are reported mainly from accidental acute exposure to high levels of UV radiation from UV-C lamps.';
  const idx=body.indexOf(quote);
  if(idx>=0)refs.set('EU-UVC/1',{id:'EU-UVC/1',sourceUrl:r.url,
   sourceSha:createHash('sha256').update(b).digest('hex'),exactExcerpt:quote,
   context:body.slice(Math.max(0,idx-160),idx+quote.length+220),scope:'care_07'});
 }
}catch(e){console.log('EU_UV_SOURCE_NOT_ADMISSIBLE',String(e).slice(0,90))}
type Raw={action:string;anchor:string;refs:string[];evidence:'contextual_limited_candidate'|'partial_scope_gap'|'no_direct_excerpt';gap:string;risk?:string};
const items:Raw[]=[
 {action:'care_07:avoid:1',anchor:'不要未经核对水草、鱼种和供氧条件就把全缸密闭遮光固定三四天',refs:['RSPCA-SUN/1'],evidence:'partial_scope_gap',gap:'原文仅支持避免直射日光，不能证明固定遮光3—4天的所有情形及对鱼种水草的具体安全性'},
 {action:'care_07:avoid:1',anchor:'也不要统一把气泵调到最大',refs:[],evidence:'no_direct_excerpt',gap:'现有原文无任何适用各鱼种的气泵流量上限或“最大档”对照'},
 {action:'care_07:avoid:1',anchor:'不可裸露照射或直视 UV-C 灯管',refs:['EU-UVC/1'],evidence:'contextual_limited_candidate',gap:'欧盟原文支持UV-C暴露眼皮肤风险；尚需指定设备电气及互锁安全审批',risk:'electrical'},
 {action:'care_07:avoid:1',anchor:'UV 整机能否浸没及如何断电维护应按具体型号的防水和安装说明判断',refs:['SICCE-IP68/1','AQUAUV-INLINE/1'],evidence:'partial_scope_gap',gap:'厂家不同型号防水不同；具体用户型号、安装和断电说明未提供',risk:'electrical'},
 {action:'care_07:avoid:1',anchor:'不以固定30%换水代替氨、亚硝酸盐与原水检测',refs:['RSPCA-FILTER/1'],evidence:'partial_scope_gap',gap:'RSPCA水质来源支持检测与除氯，但不专门针对绿水换水30%界限'},
 {action:'care_07:immediate:3',anchor:'若水体仍持续发绿，先核对是否为悬浮藻类，并检查光照与投喂',refs:['RSPCA-SUN/1'],evidence:'partial_scope_gap',gap:'日光与藻类一般关系，未在当前原句完成藻种鉴定、投喂因素'},
 {action:'care_07:immediate:3',anchor:'有的型号只能外接水路，有的整机明确标注可浸没',refs:['SICCE-IP68/1','AQUAUV-INLINE/1','AQUAUV-INLINE/2'],evidence:'contextual_limited_candidate',gap:'仅证实所列两个厂家的具体机型差异，不推断未给出的型号能安装',risk:'electrical'},
 {action:'care_07:immediate:3',anchor:'应核对具体型号的防水等级、水路连接、安装位置与断电维护要求',refs:['SICCE-IP68/1','AQUAUV-INLINE/1'],evidence:'partial_scope_gap',gap:'防水/产品差异有依据；供电与安装应由对应手册及独立审批确认',risk:'electrical'},
 {action:'care_07:immediate:3',anchor:'无法确认时不要自行安装',refs:['SICCE-IP68/1'],evidence:'partial_scope_gap',gap:'谨慎默认，特定机型无符合操作条件时不得由RAG授权安装',risk:'electrical'},
 {action:'care_07:immediate:3',anchor:'严禁裸露灯管照射或带电拆装',refs:['EU-UVC/1','SICCE-IP68/1'],evidence:'partial_scope_gap',gap:'暴露损伤可证，带电拆装需电气安装说明及具体产品检查',risk:'electrical'},
 {action:'care_07:immediate:3',anchor:'处理期间继续观察鱼只呼吸并复测氨、亚硝酸盐',refs:['RSPCA-FILTER/1'],evidence:'partial_scope_gap',gap:'一般水质检测原则，UV运行期特定测试频率没有来源'},
 {action:'care_07:immediate:3',anchor:'换水依据实测与原水条件，不机械套用30%',refs:['RSPCA-FILTER/1'],evidence:'partial_scope_gap',gap:'RSPCA指南对日常换水和原水处理有不同范围；绿水无固定30%专门试验'},
 {action:'care_19:avoid:1',anchor:'不要用未经除氯、可能含氯或氯胺的自来水强冲承担生物过滤的陶瓷环、海绵或其他滤材',refs:['RSPCA-FILTER/1','RSPCA-FILTER/3'],evidence:'contextual_limited_candidate',gap:'源文支持保护生物滤材有益菌；具体自来水是否含氯胺需用户水务信息'},
 {action:'care_19:avoid:1',anchor:'纯机械预滤棉应按厂家说明另行区分清洗方式',refs:['NT-MECHANICAL/1'],evidence:'contextual_limited_candidate',gap:'NT Labs支持其单独机械介质情景，不覆盖混合过滤或所有品牌'},
 {action:'care_19:avoid:2',anchor:'不要用洗洁精、肥皂或其他清洁剂清洗会与鱼缸水接触的滤材',refs:['RSPCA-FILTER/2'],evidence:'contextual_limited_candidate',gap:'RSPCA明确禁止水族箱皂与洗涤剂，其他具体化学品各异，仍需产品审查'},
 {action:'care_19:immediate:3',anchor:'在已断开过滤设备电源并确认型号维护要求后',refs:[],evidence:'no_direct_excerpt',gap:'当前无对应过滤器型号的官方断电操作说明，需引用精确设备手册',risk:'electrical'},
 {action:'care_19:immediate:3',anchor:'将承担生物过滤的陶瓷环或生化球放入取出的原缸水或合适的除氯水中轻轻漂洗',refs:['NT-MECHANICAL/2','RSPCA-FILTER/3'],evidence:'partial_scope_gap',gap:'源文对海绵和过滤一般原则直接支持，未分别列陶瓷环、生化球所有材质'},
 {action:'care_19:immediate:3',anchor:'不要以固定晃荡次数作为标准',refs:[],evidence:'no_direct_excerpt',gap:'这是纠正无来源固定次数的编辑建议，仍缺针对不同滤材/污损程度的原厂文字'},
 {action:'care_19:immediate:3',anchor:'也不要一次性强洗或替换全部生物滤材',refs:['RSPCA-FILTER/3'],evidence:'partial_scope_gap',gap:'过滤介质过度清洗风险有文献，全部更换与具体更换比例未被所选短句明确覆盖'},
 {action:'care_19:immediate:3',anchor:'按设备说明复位并确认安全后再恢复运行',refs:[],evidence:'no_direct_excerpt',gap:'缺设备型号、用户设置及相应安装/维护指导；不可仅凭RAG批准带电恢复',risk:'electrical'},
 {action:'care_24:immediate:3',anchor:'若白色细丝便反复出现，并伴持续拒食、消瘦、明显嗜睡或同缸多鱼异常',refs:['MERCK-SIGNS/1','MERCK-HISTORY/1'],evidence:'partial_scope_gap',gap:'鱼病文献仅在特定疾病与物种情境下提及该组合体征，不可泛化诊断',risk:'diagnosis'},
 {action:'care_24:immediate:3',anchor:'记录物种、食欲、体况、水质与近期变化后联系水生动物兽医或鱼病实验室',refs:['MERCK-HISTORY/1','MERCK-ROUTINE/2'],evidence:'contextual_limited_candidate',gap:'临床病史与专业咨询原则受支持，但无法凭这些信息确诊',risk:'diagnosis'},
 {action:'care_24:immediate:3',anchor:'是否需要新鲜样本湿片、显微镜或组织学检查，应由专业人员根据临床表现决定',refs:['MERCK-HISTORY/2','MERCK-HISTORY/3','MERCK-PARASITE/1'],evidence:'contextual_limited_candidate',gap:'专业技术存在且适用于部分病原；具体标本类型取决于兽医，不是用户操作手册',risk:'diagnosis'},
 {action:'care_24:immediate:3',anchor:'不要自行取组织或仅凭白便推断病原、开始驱虫或抗菌治疗',refs:['MERCK-SIGNS/1','MERCK-HISTORY/2'],evidence:'partial_scope_gap',gap:'当前来源支持不得从单一征象确诊、临床组织取样要求专业技术；药物管理需要独立兽医/当地药品许可',risk:'medication'}
];
const rows=items.map((c,i)=>{
 const action=byAction.get(c.action);
 assert.ok(action,'missing current action '+c.action);
 assert.ok(six.includes(c.action),'not one of six changed action IDs '+c.action);
 assert.ok(action.actionText.includes(c.anchor),'nonliteral revised SHA action anchor '+c.anchor);
 const ev=c.refs.map(id=>{
  const e=refs.get(id);assert.ok(e,'unverified source for claim '+id);
  return {id:e.id,url:e.sourceUrl,sourcePageSha256:e.sourceSha,
   exactProbe:e.exactExcerpt,boundedPublisherContext:e.context,
   quoteVerifiedFromPublisher:true,rightsReview:'pending'};
 });
 return {id:'REV6-'+String(i+1).padStart(2,'0'),actionId:c.action,
  topicId:action.topicId,claim:c.anchor,currentActionSha256:action.actionTextSha256,
  currentGuideSha256:action.guideSha256,
  evidenceClass:c.evidence,evidenceGaps:c.gap,
  risk:c.risk??'general_care',evidence:ev,
  scientificVerdict:'UNSIGNED_HOLD',independentReviewer:null,
  textUseLicense:'pending',physicalActionPermission:false,
  readyToAdmitAsRagReviewed:false};
});
assert.equal(rows.length,24);
assert.equal(new Set(rows.map(r=>r.actionId)).size,6);
const counts=Object.fromEntries([...new Set(rows.map(r=>r.evidenceClass))]
 .map(v=>[v,rows.filter(x=>x.evidenceClass===v).length]));
const summary={changedActions:6,revisedAtomicFacts:24,sourceWithHash:refs.size,
 preliminaryEvidenceClassCounts:counts,independentScientificApprovals:0,
 productionPermitted:0,staleOldScoresMustNotBeReused:pre.historicScoresNowInvalid.length};
writeFileSync('evals/aquarium-qa/AQUA_CARE_REVISED_SIX_ATOMIC_ORIGINAL_CONTEXT_REVIEW_20261111.json',
 JSON.stringify({schema:1,stage:'CURRENT_SHA_ORIGINAL_SOURCE_CONTEXT_CANDIDATES_ONLY',
 summary,rows,sourceNote:'Not expert scientific approval; sources are exact matched snippets only.'},null,2));
console.log('AQUA_REVISED_SIX_ATOMIC_SOURCE_REVIEW_COMPLETE',JSON.stringify(summary));
