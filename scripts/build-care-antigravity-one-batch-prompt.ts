import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';

type Entry = {
 key:string; guideId:string;guideTitle:string;step:number; canonicalTitle:string;
 canonicalHow:string;sourceImagePath:string;sourceImageSha256:string;
 imageStatus:string;reason:string;proposedChineseCaption:string|null;
 imageBrief:string|null;needNewArt:boolean
};
type Cover = {guideId:string;sourceImagePath:string;sourceImageSha256:string;reason:string;proposedChineseTitle:string;imageBrief:string};
const registry=JSON.parse(fs.readFileSync('evaluation/product/care-illustration-remediation-registry.v1.json','utf8'));
const ref=JSON.parse(fs.readFileSync('evaluation/product/care29-style-reference/original-8-reference-manifest.json','utf8'));
assert.deepEqual([registry.counts.guides,registry.counts.allStepImages,registry.counts.confirmedWithheld,registry.counts.verifiedReusableOriginals,registry.counts.newCandidateVisualHold,registry.counts.visibleAwaitingImageAudit],[34,102,79,20,3,0],'complete visual audit required before writing final prompt');
const jobs=(registry.entries as Entry[]).filter(e=>e.needNewArt);
const retained=(registry.entries as Entry[]).filter(e=>e.imageStatus==='source_aligned_original_retained');
const candidates=(registry.entries as Entry[]).filter(e=>e.imageStatus==='new_candidate_visual_signoff_pending');
const covers=registry.supplementalCoverHolds as Cover[];
assert.equal(jobs.length,79);assert.equal(retained.length,20);assert.equal(candidates.length,3);assert.equal(covers.length,2);
assert.equal(registry.counts.sourceActionCandidates,203);assert.equal(registry.counts.sourceActionHumanApproved,0);
assert.equal(ref.items.length,8);
const existingPath=new Set<string>();
const work=jobs.map(e=>{
  const g=latestCareGuides.find(g=>g.id===e.guideId);
  assert.ok(g,'guide missing '+e.guideId);
  const current=g.steps.find(s=>s.step===e.step);
  assert.ok(current);
  assert.equal(e.canonicalHow,current.how);
  assert.ok(e.imageBrief && e.proposedChineseCaption);
  const dest='public/care-guides-handdrawn/rebuild-candidates/'+path.basename(e.sourceImagePath).replace(/\.jpg$/,'__candidate_v2.jpg');
  assert.ok(!fs.existsSync(dest),'collision with existing candidate '+dest);
  assert.ok(!existingPath.has(dest));existingPath.add(dest);
  return {e,current,dest};
});
const coverWork=covers.map(c=>{
  const dest='public/care-guides-handdrawn/covers/rebuild-candidates/'+path.basename(c.sourceImagePath).replace(/\.jpg$/,'__candidate_v2.jpg');
  assert.ok(!fs.existsSync(dest));assert.ok(!existingPath.has(dest));existingPath.add(dest);
  return {c,dest};
});
const referencePaths=retained.map(e=>e.sourceImagePath);
const referenceMd=ref.items.map((it:{path:string;sha256:string},i:number)=>`- 视觉排版参考${i+1}：${it.path}（SHA256 ${it.sha256}，**仅取画风/笔触/留白，不复制旧治疗动作**）`).join('\n');
const safeReferenceMd=referencePaths.map((s:string)=>'- 已核对可复用的原画视觉参照：'+s).join('\n');
const jobMd=work.map(({e,current,dest},i)=>`### ${String(i+1).padStart(2,'0')} · ${e.guideId} Step${e.step}（${e.guideTitle}）

- **唯一允许写入的新路径：** \`${dest}\`
- **须完全照写的画面下方中文图注：** \`${e.proposedChineseCaption}\`
- **现行中文操作的含义：** ${e.canonicalHow}
- **当前英文操作的含义（核对同一条件）：** ${current.howEn}
- **新画面：** ${e.imageBrief}
- **旧画面被撤原因（绝对不照搬）：** ${e.reason}
- **旧文件仅供对照，绝对不覆盖：** \`${e.sourceImagePath}\` · SHA256 \`${e.sourceImageSha256}\`
`).join('\n');
const coverMd=coverWork.map(({c,dest},i)=>`### 封面 ${i+1} · ${c.guideId}

- **唯一允许写入的新路径：** \`${dest}\`
- **封面标题：** \`${c.proposedChineseTitle}\`
- **新画面：** ${c.imageBrief}
- **旧封面风险、禁止复制的内容：** ${c.reason}
- **原封面保留：** \`${c.sourceImagePath}\` · SHA256 \`${c.sourceImageSha256}\`
`).join('\n');

const md=`# AquaGuide｜交给 Antigravity 的唯一批量重绘 Prompt（原水彩同系列）

> **这份文件就是可直接完整复制给 Antigravity 的指令。** \`Aqua\` 工程源码已完成对34篇指南／102个步骤图的逐张审计：79张旧图有明确内容冲突须重绘、20张原图可保留、3张 \`care_29\` 新JPG待用户人工画风验收；另有2张额外错误封面要重绘。**不要生成所有102张！** 本次仅生成下方固定清单中 **79张步骤候选图 + 2张封面候选图，共81张**。任何单张验收失败仅重做该张，不触碰其他图。

## 给 Antigravity 的执行要求

你已经位于 AquaGuide 本地仓库（WebCodex 工程：\`/Users/chuchu/aquaguide-admin-content-v0\`）。这是设计制作任务，不是让你改业务代码。请读取这些真实文件并据此作画：
- \`PRODUCT.md\`、\`RULES.md\`、\`FROZEN.yaml\`、\`CURRENT_STATE.md\`、\`ACCEPTANCE.md\`；
- \`src/data/latestCareGuideCatalog.ts\`：当前唯一有效的中文／英文操作步骤；
- \`evaluation/product/care-illustration-remediation-registry.v1.json\`：下方每张 \`needNewArt=true\` 的具体重绘理由、图注、场景、原路径和 SHA256；
- \`evaluation/product/care29-style-reference/original-8-reference-manifest.json\` 及 \`evaluation/product/care29-style-reference/original-8-reference-contact-sheet.jpg\`；
- 下面列出的20张**内容已核对匹配**的原水彩，作为可信画风、画面密度、真实手绘笔触和中文排版参考。

### 画风必须严格与原始系列一致，不是重新发明

1. **步骤图尺寸与构成：** 以原系列约 \`412 × 561 px\` 的竖版 JPEG 画纸为首选。大面积白底留白，上方一个细黑色手绘线框内是**单一、具体、看得懂的操作动作**，下方留白放置**准确的中文编号与短图注**（只用该条清单的逐字文案）；边框不厚，字比画面中的装饰更有层级。
2. **笔触：** 极细、轻微自然抖动的铅笔／钢笔黑灰线，叠透明低饱和水彩；水体淡蓝青、植物淡绿、手和鱼低饱和浅褐肉色。真实纸面和人绘草图感，比例真实但不做照片质感，不出现动画人物或3D产品渲染。
3. **排版一致：** 不做另一套模板、扁平矢量图、卡通贴纸、彩色大渐变、强阴影、高饱和拼贴和过密分镜。不要改成横图、海报或“大字体压画面”。保留轻描淡写的水彩质感和原图的空气感。
4. **事实优先：** 绘制的动作必须且仅能表达最新指南中的该一步，不得复制已撤下图片的错误处方。不能画固定温度、固定百分比换水、无依据药浴／盐浴、带电伸手操作、默认关过滤供氧、把所有鱼统一禁食、重复捞取等通用做法。鱼种、鱼龄、食性和条件有区别时，画面用记录板/测量工具和条件化安全场景表达，不在图片中凭空新创一个强制剂量。
5. **文字严格校验：** 图片中的唯一大字就是指定的中文编号和图注，必须逐字正确、无乱码、多字、拼写错误、词序错、错别字或裁切；勿在插画细节里随机生成“PH=7.2”“28°C”“24小时”“药品名”等未经当前操作要求的数字。英文 \`howEn\` 仅供理解，同张图不要自动塞入英文长文案。
6. **封面独立：** 2张封面参照各自原图宽高及原封面排版，使用同系列淡彩题字；封面标题按本指令，不套步骤页编号或盖章风格。绝不恢复原封面化学浸泡、带电触摸加热器的画面。

### 不要碰的冻结区域

- 原有 \`public/care-guides-handdrawn/*_step_*_1x1.jpg\` 与 \`covers/*.jpg\` **全部原字节保留**，严禁就地覆写。
- 只写本清单81个 \`__candidate_v2.jpg\` 路径；路径若已存在，先停下报告冲突，不覆盖。
- 不改 \`latestCareGuideCatalog.ts\`、物种资料、混养引擎、RAG、前端、数据库、GitHub、Vercel、Production 或任何 git commit。生成图只是候选，最终是否接入前端必须由用户按画风和图文一致性批准。
- 已可复用的20张旧原图**不重画、不修改**。 \`care_29\` 现有3张 Antigravity 候选先做并排风格验收；本批不擅自将它们算入新81张或恢复历史危险图。

### 每张输出必须经过两个验收

- **内容/安全：** 检查图上的动作、中文编号/图注与下方唯一该步骤一致；不得出现该条“旧图撤下原因”所禁止的任何动作。不清楚的业务事实不要脑补，依照本条现行操作的条件来画。
- **视觉/排版：** 与下列真实参照图逐张并排；检查线重、留白、色彩、水彩渗染、框、鱼手比例、字的尺寸和位置。若不属于同一套原始画风则重画该张，不要以“类似水彩”作为通过标准。
- 产生 \`evaluation/product/care-antigravity-candidate-qa.v1.json\`：81行，每行 \`id\`、\`candidatePath\`、\`originalPath\`、\`originalSha256\`、\`actualWidth\`、\`actualHeight\`、\`captionTextChecked\`、\`sceneChecked\`、\`styleReferenceCompared\`、\`status\`、\`issues\`；不编造检查通过，找不到图或校验失败标 \`hold\`。
- 如果一次生成81张超过你当前工作资源限制，允许**在同一任务内部**按 \`care_XX\` 有序分批，但始终只执行这一份总任务、仅保存候选路径；不要要求用户逐张重复写提示词，也不能因其中一张失败而篡改其他已通过图。

## 真实风格参考（参考画风与构图，不要复制旧图的治疗内容）

### 8张原风格版式参考（其中有已撤下的错误动作，所以**只用于美术风格**）
${referenceMd}

### 20张已核对可保留的原画（同时可参考材质、线稿、留白）
${safeReferenceMd}

## 固定重绘清单 A：79张步骤图（逐张输出，不得漏项）

${jobMd}

## 固定重绘清单 B：2张封面（不计入102步骤位）

${coverMd}

## 最终提交与终止条件

- 应有**恰好81个候选JPEG文件**（79步骤+2封面），每张与清单中唯一输出路径匹配，任何旧图 SHA256 无变化。
- 每张\`QA\`报告有真实核对结果、失败原因和待处理状态。若因模型限制出现中文错字、画面不符、画风不符，只重试该候选，不改权威文案或借口“已生成”强行上架。
- 保持 \`care_29\` 3个旧候选在原位，单独报告画风差异和用户是否已经签收；**不得声称已通过用户审美验收**。
- 只返回\`QA\`汇总、完成路径与 hold 项目；不要提交代码、不要部署。本次不对203条养护动作进行专业签审，不能因为图画好了就将行动从 \`draft\` 提升为 \`reviewed\`。
`;
const dest='evaluation/product/ANTIGRAVITY_CARE_IMAGE_REBUILD_ONE_BATCH_PROMPT.md';
if(process.argv.includes('--write')){fs.writeFileSync(dest,md);console.log('CARE_ANTIGRAVITY_ONE_BATCH_PROMPT_WRITTEN',JSON.stringify({steps:work.length,covers:coverWork.length,referenceOriginals:retained.length,care29CandidateHolds:candidates.length,bytes:Buffer.byteLength(md)}));}
else {assert.equal(fs.readFileSync(dest,'utf8'),md,'final prompt drift: regenerate with npm run build:care-antigravity-one-batch-prompt');console.log('CARE_ANTIGRAVITY_ONE_BATCH_PROMPT=PASS',JSON.stringify({steps:work.length,covers:coverWork.length,referenceOriginals:retained.length,care29CandidateHolds:candidates.length,bytes:Buffer.byteLength(md)}));}
