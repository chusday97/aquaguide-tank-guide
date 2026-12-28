# Aqua G3 · 已审专业知识联合检索 / Reviewer 字段级拒绝 / 真实连续追问（2026-11-19）

## 唯一目标及结论
用户明确要求继续按四原则推进：合法可复用的结构化专业事实优先，Care 复用现有专业知识且按具体来源缺口补原文，Qwen 根据用户问题动态解释，独立 Reviewer 只核对新主张与物理操作授权；不逐题预制答案，不重新摘录专业文章。
**本地阶段性工程链路完成，真实产品 QA 尚不稳定：不能发布。** 所有验证基于 Mac 现有 main 工作区、LOCAL opt-in G3、真实 ModelScope Qwen + 本地 Express SSE。没有 GitHub push、Vercel部署或 Production 写入。G3 BLOCKED / M0 FAILED / Production BLOCKED 保持不变。

## 一、两鱼对比究竟在哪一句失败（首次取得真正字段级结果）
现有 canonical 复用了黑裙鱼 20–26℃、pH6–7 以及月光鱼20–26℃、pH7–8.2，均为已审字段，无新数据库导入。
- **Reviewer supported**：两种鱼的已审水温区间同为20–26℃；这**不能**证明其混养安全。
- **Reviewer unsupported — unsupported_mechanism**：Qwen 把 pH6–7 vs 7–8.2 的数值交集仅为7，扩大成“维持一个同时满足两者最佳生长的稳定水质环境非常困难”。原来源只支持范围及数值交集，没有“很难稳定养护”或“最佳生长”的因果/操作结论。
- **已改通用执行问题**：程序之前让任何一条通过的比较覆盖整个USER多维任务，造成水温PASS掩盖pH未通过。现在要求**每个被问到的已审维度**都被合格新关系覆盖；部分通过只展示已核实局部关系，整体仍PARTIAL。
- 数值7/7.0算同一量值，不应作为“凭空新数值”误拒；实际来源没有7.5的推断仍HOLD；“提及混养/加鱼限制”不是“批准混养/加鱼操作”，只有实体操作建议由独立门禁裁定。

## 二、专业Care进入同一个RAG来源索引
适配器 `scripts/aqua-g3-reviewed-care-multi-retrieval.ts` **仅读**原 canonical 的2条已审原子关系和 SourceRegistry：
1. Merck《Providing a Home for Fish》：持续攻击才满足“考虑透明隔板”的条件；短暂已停的追逐不满足该前提。这里仅授权知识关系，**不授权实际隔板/隔离操作**；
2. Aqueon《Fish Compatibility》：拥挤可能增加争斗概率，但看到鱼打架不能反推当前鱼缸已经拥挤，更不能唯一归因。
不导入 FishBase 候选为科学Review，不将 care_18 未签核6项操作升级，不爬新文章，不创建第二套事实库。
现有多事实Qwen Writer → 独立Qwen Reviewer **仅审核新条件/新用户观察关系**，SourceRegistry在SSE引用时再次验证。对“怎么处理、隔离、加鱼、药物、湿电设备”直接退回原高风险门禁。最终用户可见文本标明“来源条件并非物理操作许可”。

## 三、真实专业Care连续两问（一个真实PASS、一个压力FAIL）
### 受控初次两轮
用户一：短暂追咬后停止，是否证明拥挤？真实Writer2条新主张，经真正独立Reviewer2/2接纳；区分是否后续持续的只读观察被核准，本地产品QA PASS，约17.8s。
用户二：同一次SSE Session带上用户问题、实际Assistant首答；USER新观察“持续追咬一直未停”，Qwen根据新信息判断Merck持续攻击条件相对短暂追逐发生变化，但仍不能凭此认定拥挤是唯一原因。独立Reviewer1/1认可，新回答QA PASS，约14.5s。两个回答均带上述真实Publisher链接，未联网新抓，实体操作权限0。
**这是一次真实闭环成功样本，不代表稳定性。**
### 加第三轮“后来停止”的陌生反向观察压力测试
相同服务链在重复执行中出现一次**0/3产品质量PASS**，日志归属：
- 初始Writer虽有已审事实但未生成经独立审核的有效区分性下一步；即使其他结论通过，QA依旧FAIL。
- 独立Reviewer曾输出无法解析JSON或运行约55s超时；停止已审事实不丢失，但只能PARTIAL。
- 第三轮真实Reviewer有时使用不足的来源ID支持一个要求2条事实的主张，严格来源匹配需要单条HOLD；另有合格的独立条目不能被这个错误连带删除。
### 按失败归属的通用定点修复
- 新Qwen Writer及独立Reviewer在本地ModelScope适配器明确请求JSON（原路径未识别新类型，偶尔非JSON）。
- 独立Reviewer仅LOCAL opt-in下可用现有 bounded 模式，保留实际独立模型调用，不因性能问题绕开审核；模拟真实请求已验证JSON/think开关/2100 token上限及关掉canary时原思考模式。
- Reviewer严格逐项匹配原Writer索引与来源。任一条来源数量、顺序或审核字段不符，仅此条标记 unsupported/source_scope_mismatch；本批其他完全有效的条目仍可继续，不准因模型自述“supported”而把证据不足的条目升权。整个Reviewer非JSON或缺全矩阵仍失败关闭。
- Writer若遗漏有信息增益、已审的只读区分步骤，不能凭一句“观察一下”或已审来源数量给出QA PASS。启动必要的通用区分项说明，并保留当前真实QA负例。**新 bounded/JSON接线后最后一条真实首答仍0/1 QA PASS**：独立Reviewer2/2认为新解释成立，但Writer没有单列可核验的read_only_check，因此产品QA判 no_independently_admitted_discriminator；不予假PASS。

## 四、证据、测试、未达标
本次正反执行：
- `scripts/test-aqua-g3-care-multi-reviewed-history2-20261119.ts`：同一索引2Care来源、历史USER差异、对加鱼/药物/隔离/电气权限HOLD；
- `scripts/test-aqua-g3-multi-reviewed-only-new-claims-20261119.ts`：新关系独立Review、字段错绑单项HOLD而其余可通过、用户两维任务不以单维掩盖、未审核类别/数值/新操作拒绝；
- `scripts/test-aqua-g3-multi-reviewed-modelscope-request-contract-20261119.ts`：不用网络的真实Provider请求拦截，Writer & Reviewer JSON，独立Reviewer bounded，关闭 bounded 后保持旧thinking配置；
- 既有ModelScope独立Outcome Reviewer、安全对抗回归、物种和数据优先门禁；
- `npm run -s check:api`、`npm run -s build:web` 和修改路径定向`git diff --check` **PASS**。Web bundle仍有原先大chunk警告，不是本次新增阻断。
真实新用户最终闭环还未稳定通过，G3/Production **不能关闭**。四领域鱼健康/水草/水质/设备×首答+USER追问既有0/8 PASS失败结论未被本次有限专业行为案例推翻；真React 390/1440也未作本次验证。

## 下一唯一P0
仅围绕已发现的真实阻断收敛**通用新主张与任务区分步骤的生成/审核契约**，区分「科学主张独立审核通过」与「用户所问的两个方向均已得到信息增益」。在当前现有已审索引范围内，用不同物种、不同专业主题及反转USER观察做无预制答案的盲测。未获得真实端到端重复PASS及速度门禁，不启用Production，也不增加新知识库或继续逐篇摘取文章。
