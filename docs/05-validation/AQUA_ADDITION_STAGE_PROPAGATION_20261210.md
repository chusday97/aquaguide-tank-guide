# Aqua 加鱼生命阶段传递修复 — 2026-12-10

状态：本地限定修复 PASS；完整发布构建 BLOCKED_ENOSPC；未上线。

## 原始目标与契约边界
修复已填原住批次/候选生命阶段在加鱼链路丢失的误拦，保持未知阶段、已审鱼苗捕食、正向PairRule和真实入缸权限门槛。使用已有 AquariumSpeciesBatch、LifeStage、CompatibilityItem 与 plannedPeerLifeStages，不新增字段、SQL、API、权限或UI；不改变四态定义。主线程Builder；独立只读Critic与Evaluator按任务前快照审查。仓库main@500e60f9，既有大量dirty完整保留。

## BADCASE与修复
- AQUA-BC-ADDITION-STAGE-20261210：新回归先失败于known adult原住+adult候选仍报positive_life_stage_unverified。
- 加鱼服务保留record.batches、wholeTankItems.existingBatches、candidateLifeStage与plannedPeerLifeStages。
- 空的真实原住批次显式传[]，不能被同种拟加入鱼的已填阶段覆盖；此负例先失败再修复。
- 双向配对/整组计算将原住鱼放入候选槽时，按其真实正数批次逐项带入阶段和繁殖状态，不把所有原住鱼猜为成鱼。
- 同种条目合并保留原住批次与拟加阶段；成功新建/追加批次保存lifeStage，不改变旧对象。
- Critic发现同种辅助检查的positive_pair_not_selected误压制真实多物种判断。修复后，只向真实配对结果聚合该辅助检查的真实风险/其他缺口；独立单物种原边界保留。

## 可复现验收
`npm run -s test:compatibility-life-stage-propagation`：17组PASS，已经接入原`npm run test:compatibility`最前。
场景：已知/混合已知原住批次，空/未知/混合未知批次，2/3拟加入鱼，候选未知，同种成鱼+鱼苗风险、原住+同种补鱼+新物种、缺正向配对、原鱼缸不变、新建/append阶段保留。
其中成功写入与额外3组未知阶段在有正向配对授权时仍不能allow的测试使用明确标为SYNTHETIC_TEST_ONLY、example.invalid的内存夹具，只验证代码机制，不是真实科学批准或PairRule。

## 其他实际验证
- recorded-lifecycle-domain-stage-gate：10例PASS，已有鱼苗硬拦保留。
- positive-compatible-proof-gate-real-cases：PASS，真实鱼缺3对正向证据仍拒绝，confirmedCaution不绕过。
- two-stage-space：42场景及Focus60同数量1770对PASS，单条数量与最低群养数量差301对保留。
- two-stage-water-type：18例PASS。
- test-addition-intents、test-livestock-recording、test-species-batches：全部PASS。
- npx tsc --noEmit：PASS；项目npm run -s lint（即tsc --noEmit）：PASS。
- 默认本地Authority预检：PASS，releaseAuthorized=false。
- 完整Vite build：3375模块转换后复制public图片失败ENOSPC；只清理本次失败输出200152773字节，未删除原资产。
- 补充代码构建：保留原vite.config/插件/图片守卫，build.copyPublicDir=false；3375模块、5.21s、exit0。只验证代码打包，不等于完整构建或发布通过。
- 曾误调用未安装的ESLint，npm解析注册表失败；项目实际lint入口为tsc，已用项目入口验证。没有安装新依赖。

## 独立审查闭环
Critic首次发现同种辅助配对误拦及成功保存覆盖缺口，Builder修复并新增回归，同Critic重读相对快照diff并复跑PASS。六维需求完整/逻辑/边界/代码质量/测试/实际运行在本轮阶段范围PASS。Evaluator独立读取计划与diff并运行原14组+生命周期10例+真实正向证据测试，另外独立验证3例在合成正向配对下未知阶段仍阻断，现已固化为17组；裁定限定目标PASS。最终完整构建的ENOSPC和线上未验收明确保留。

## 未完成与禁止扩大结论
- 原47278对全矩阵的红色净差78，仍需逐对审计，未改旧基线。
- 当前本地默认无正向compatible PairRule，缺直接正向证据仍会拦截。本轮不改该产品/科学政策。
- 浏览器、线上bootstrap、真实数据库保存、Production均NOT_TESTED；未push/deploy。
- 当前业务文件有任务前既有dirty，未把整个文件作为本轮提交；本轮精确差异保存在工作区 docs/aqua-stage-fix-20261210/task.delta.patch。
- 40-DOCS/CHANGELOG.md带uchg；实际append报PermissionError(1,Operation not permitted)，没有解锁/改权限。待补条目见工作区证据包CHANGELOG.pending.md；PROJECT_STRUCTURE、原Badcase和.ai/HANDOFF_LATEST已更新。

## Context Sync
本文件为本次实施/验收证据，原Badcase登记于evaluation/badcases/registry.jsonl；无新增产品科学规则。工作区K-0004/问题索引/PROGRESS/HANDOFF登记引用；不宣称完整功能/发布已验收。
