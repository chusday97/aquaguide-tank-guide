# Aqua P0 · “孔雀鱼需要加热棒吗”误诊断 → 已审物种环境字段直接检索 · 本地真实 UI 验收（2026-11-19）

## 问题与正确产品行为
用户真实截图中向 Aqua 问「孔雀鱼需要加热棒吗」，已保存7轮诊断上下文。旧页面显示「资料不足，不能确认病因」和「观察室温下鱼群是否活跃」，还标记「核对流程已结束，但回答未完成」，耗时约11.2s。实际是一个物种饲养环境、温控设备是否必要的条件判断，不是鱼病诊断或鱼只个体病因询问。首答应立即给已知物种条件与判断标准，水温/昼夜变化等个体数据用于进一步精确判断，不能要求用户先补资料才能得到通用有效答案。

## 首个字段级失败（Before）
- **本地已有证据**：`canonicalAquariumRetrievalIndex` 里的 `species:sp_0436:environment` 是 Reviewed、direct_answer、canonical，登记来源 `batch33-fishbase-poecilia-reticulata`，FishBase `https://www.fishbase.se/Summary/Poecilia-reticulata.html`，已有温度`temperatureRangeC.min 18`、`temperatureRangeC.max 28`；这表示现有已审物种记录的水温范围，不冒充最佳恒温设定。没有创建知识库。
- **本地真函数证据**：`fieldDirectlyAnswersQuestion('孔雀鱼需要加热棒吗','environment')===false`；`retrieveQuestionFirstKnowledge`在`intent.task='fact'`且`searchTerms=['加热棒']`下`eligible=[]`。事实已经在数据层，但「加热棒/恒温设备」与「水温环境字段」概念没连通。随后泛用诊断/模型兜底无法利用这条事实。
- **诊断与权限分离**：原项目`classifyRestrictedActionScope('孔雀鱼需要加热棒吗')==='none'`，不涉及带电装拆；加热设备漏电、电源、接线等仍是独立安全类别。不能为了让看起来能答而增加「孔雀鱼」固定 FAQ 或把 FishBase 资料升级为设备操作许可。

## 最小修复（LOCAL）
1. **原统一事实检索层接线，不新增数据**：`scripts/aqua-rag-m0-intent-retrieval.ts`与`scripts/aqua-rag-m0-reviewed-species-fact-answer.ts`将一般的「是否需要加热棒、加温棒、恒温设备」设备必要性意图映射到现有 reviewed `environment.temperatureRangeC` 事实类型。新的`fieldDirectlyAnswersQuestion`可正确识别环境维度，`retrieveQuestionFirstKnowledge`能在输入原问题时直接找到`species:sp_0436:environment`（匹配分7分），不是搜索文章/模型自造温度。
2. **物种、来源与权限硬校验**：`scripts/aqua-rag-m0-reviewed-temperature-equipment-decision.ts`只接受用户确切提及的**唯一**已审物种环境字段，核对registry所有source reviewed/HTTPS、min/max数值有效。若混合多个物种、名字不明、资料未审、设备维修/触电/漏电则拒绝直接投影，交给后续独立RAG和电气安全规则，不能单一物种伪覆盖混养。
3. **不额外调用模型复审老事实**：`scripts/aqua-rag-m0-typed-runner.ts`在低风险的本地intent-first路径中优先投影已有Reviewed温度数据，用简短的跨物种**条件推理**回答「不一定需要」及核对实际缸水温/昼夜波动的标准；把新生理因果、定量最佳设备设定、个体疾病诊断与电气操作许可留在原审核HOLD。无新鱼类FAQ文件、Publisher新抓取或额外ModelScope Qwen Reviewer调用。高风险请求不走此分支。
4. **UI仅作通用已审环境事实的展示区分**：`CareQaPanel`通过已有`grounding.canonicalUnitIds`、低风险与QA通过条件，让`CareAnswerView`显示「直接回答／判断要点／如何判断」，而不是「核心研判／应急观察与处置步骤」；未更动症状、药物、电气等其他展示结构。最终用户仍可展开真实FishBase来源。

## 可复现证据（真实本地Express SSE/React，非真实云Qwen）
`node --import tsx scripts/test-aqua-g3-reviewed-temperature-need-real-sse-20261119.ts`：
- 「孔雀鱼需要加热棒吗」→ `species:sp_0436:environment`、**18–28℃**、FishBase URL，机器QA PASS，无多余模型调用，实测SSE约98ms（环境内测试，非公网上线时延）。
- 「红草尾孔雀鱼要不要加热棒」→ `species:sp_0143:environment`、**22–28℃**、品系已审来源，QA PASS。
- 「斑马鱼需要恒温设备吗」→ `species:sp_0435:environment`、**18–24℃**、FishBase，QA PASS。
- 「红绿灯鱼要不要加热棒」→ `species:sp_0431:environment`、**20–26℃**、FishBase，QA PASS。
- 旧症状诊断USER/Assistant历史8项（模拟保留多轮）+完全相同当前孔雀鱼问句→实体SSE QA PASS，引用正确、无「病因」或「未找到资料」，modelCalls=0。这个mock历史明确只是对话传递与优先级回归，不是全真实7轮的科学质量认证。
- **负例守卫**：没有物种、两种鱼同时问、同一品系+普通种另列、漏电/拔电、安装/接线、无关家庭盆栽，都不通过快捷已审单物种结论；无未经授权实体操作建议。
- `node --import tsx scripts/test-aqua-g3-guppy-heater-real-react-20261119.ts`：真正的本地Vite+React `CareQaPanel`+ Express SSE，经Chrome Headless分别在**390px、1440px**视口点击、输入和提交原问题，页面显示「直接回答」和「如何判断」、18–28℃，可点击FishBase来源，不再有病因兜底/“回答未完成”/应急处置病症标题，viewport overflow=0，JS页面错误=0；没有模型调用。真实本地截图：
  - `evals/aquarium-qa/screenshots/AQUA_GUPPY_HEATER_REVIEWED_REAL_REACT_390_20261119.png`
  - `evals/aquarium-qa/screenshots/AQUA_GUPPY_HEATER_REVIEWED_REAL_REACT_1440_20261119.png`
- `npm run -s check:api`、`npm run -s build:web`、本地Source/Reviewer/stocking事实负例回归、`git diff --check`针对改动受跟踪UI文件及`node scripts/aqua-rag-m0-chain-audit.mjs --check`均PASS。Vite可见原content-bootstrap后端未启动的ECONNREFUSED提示，但QA请求及实际React正常，**不是全站后台启动验收**。

## 诚实范围与发布门禁
- **已修当前可复现错位**：孔雀鱼 + 加热设备必要性 → 已审温度字段，跨物种4/4真实本地SSE机器QA PASS，多轮症状历史不再污染新主题，实际React双视口通过。真实问答调用是已审事实复用，无Qwen云模型；**不表示Qwen Writer＋独立Reviewer通用动态RAG通过**。
- **不能把18–28℃自动当作最佳养殖恒温设定**：它只是当前Verified物种记录的范围。用户具体鱼缸要不要加热，需要缸水实测及长期变化；对普通品系与改良品系的温度条件分别保留自己的来源。
- **原G3跨领域仍BLOCKED**：水草/水质/鱼健康/设备全新首答0/4QA的另一次测试、ModelScope传输不稳、可信原文与当前USER对象不匹配、后续真实用户新观察复核、真实线上部署都未因此关闭。
- 本轮所有改动仅本地主项目，**未push GitHub、未部署Vercel、未写Production数据库、未重启用户正在使用的旧服务**。旧截图所在网页在没有更新其运行代码前仍可能旧答。需单独通过受保护发布/用户确认后才能替换正式入口。
