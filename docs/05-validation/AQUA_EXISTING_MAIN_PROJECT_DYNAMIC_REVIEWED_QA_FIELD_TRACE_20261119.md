# Aqua · 直接使用既有项目的真实状态预检与专业资料驱动动态问答进展（2026-11-19）

## 严格结论
- **已直接连接 AquaGuide Supabase 主项目 `ydiygvhuqpogmqlcvgob` 进行只读 SQL 预检，没有创建新项目、增加分支费用、修改生产数据/权限或应用迁移**。真实计数 `auth.users=0`、`public.aquariums=0`、`public.aquarium_species=0`、`public.aquarium_species_batches=0`；已启用 RLS 并按 owner_id 限制；authenticated 在批次表有 SELECT/INSERT GRANT。枚举 `public.aquarium_life_stage` 只有 `unknown,juvenile,adult`。**fry/subadult 的真实A/B Auth+HTTP保存测试不能在这种状态冒称通过**：尚无两个可登录认证账号，枚举未加入两项。
- **RAG 知识库已经产生一条真动态引用的成功证据**。对“鱼打架怎么办”的最新本地 Qwen3.5:9b + 独立模型 Reviewer，用真实原文召回 `Aqueon + Merck` 两条独立审查事实，Writer 动态生成；Reviewer/程序确认一项 Aqueon 有依据的“空间拥挤增加争斗概率”通用事实，来源链接保留；另一项“隔板分隔”因实体操作门禁和未注册完整原文授权保留为阻断。最新响应 `mode=retrieved_context_plus_general`、`citedSourceIds=['S1']`；耗时约 **18.1秒**。不是预制问答。
- **G3 首答完整度仍 BLOCKED**。这条答案解释了专业原因可能性，但没有给出可以批准的有条件处置分流，不满足用户“怎么办”的产品完整性要求。不能宣称安全Reviewer全PASS或产品已修好。

## 本次真实研发修改
1. `scripts/aqua-rag-m0-typed-runner.ts`：修复 reviewed professional source 入 Writer 时遗漏 `quote`、`sourceTitle`、`publisher`、`visibleWhen` 的字段缺口；恢复 Aqueon `relationKind='causal'`，去除被后面重复属性静默覆盖为 `observable/false` 的错误；原注册来源 ID / URL / 条件必须全部一致。没给 care_18 六条待审操作批量升权。
2. 在 Writer 的 `sourceMeaningAtom` 输入中补用来源ID/URL精确配对的 reviewed专业原子事实释义；不是预制答案或新的科学结论。英文原文与独立Reviewer继续拥有最终科学事实权限。
3. `scripts/aqua-rag-m0-dynamic-grounded-writer.ts`：修正源因果编辑要求与审核器矛盾——过去强迫 Writer 把普遍事实说成“你描述的鱼可能因为…”，却又要求独立 Reviewer 拒绝未经证实的用户个体诊断；现在先明确原文支持的通用条件→结果，只有用户真实补充场景时才进一步更新条件性判断。
4. 新增仅本地自测 `scripts/test-aqua-g3-reviewed-original-dynamic-real-20261119.ts`：真实Qwen Writer/Reviewer结构化调用，可选字段级追踪；`scripts/test-aqua-g3-reviewed-original-field-diagnostic-20261119.ts`对本次真实Writer/Reviewer原始字段做重放，不预写答案。

## 原问题的字段级追溯
- **首次真实运行**：两个 reviewed 检索单元都到达模型，Qwen给出英文原句范围内的大体解释，但终审 `rejectedParts=3/4`、`approvedClaims=0`，返回 `answer_contract_invalid`。实际 Aqueon 子句的内容“环境焦躁”超出当时已核中文scope，Merck事实缺完整 registered atomic proof（`registered=false`）。Reviewer没有为了看起来有用而放行。
- **第二次**：原文/中文原子释义接通后，Writer仍将来源因果关联成“你描述的鱼打架可能与……有关”，未经用户提供拥挤等条件，Reviewer拒绝了这个个体因果关联。
- **第三次修正通用编辑与审核一致性之后**：原问题重新调用本地Qwen，约18.1秒。结果有真实源证：`ordinary_reviewed_professional_evidence_bridge.retrieved=[aqueon-crowding...,merck-home...]`；独立Reviewer `totalParts=4,rejectedParts=2,approvedClaims=1,finalAccepted=true`，三角色disposition保留 `source_general_fact=1`，拒绝 `individual_unverified=1`。可见内容只声明“拥挤可能增加争斗风险”，并明确不能确认用户缸内已拥挤，来源：Aqueon `https://www.aqueon.com/articles/fish-compatibility`；Merck原始网址 `https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish`没有被当作已许可个人操作。
- 科研/操作授权边界：Merck原文确实描述持续攻击时可用透明隔板，但项目操作权限仍 `review_required`，不能无条件让用户“立即隔离”，也没有任何“可以混养”结论。下一P0须逐项签核持续攻击、鱼种条件、空间/设备风险及条件性非药物隔离操作；未获授权的指令继续不显示。

## 本地测试与当前云端区别
- `node --import tsx scripts/test-aqua-g3-reviewed-behavior-source-rag-20261119.ts`：PASS。检索命中两原文，3个无关新问题不乱引用，6条care_18待审动作仍pending；自动执行许可0。
- `npm run -s check:api`：在本次源证接线后 PASS（前台完整浏览器质量尚未重测）。
- `node --import tsx scripts/test-aqua-g3-reviewed-original-dynamic-real-20261119.ts`：第3轮完整Qwen与独立Reviewer通过一条通用fact引用，但用户任务未完成。实时报告写在 `/private/tmp/aqua-g3-fact-first-after-20261119.log`，本地临时路径非用户在线日志。
- **云端API仍BLOCKED**：本轮执行了直接连接原Aqua Supabase的只读SQL（枚举、auth用户数、业务行数、RLS和权限），没有增删账户、INSERT/ALTER、GitHub/Vercel或Supabase迁移；此前本地独立PostgreSQL owner RLS/桌面鼠标与LocalRepository阶段保存验收不等价于真正 GoTrue→PostgREST→RLS 两用户 HTTP 验收。

## 接下来要交付的证据
- P0-A 产品质量：将**持续攻击**的前提（不是短暂互追）与**分隔操作**的原始出处、风险边界做独立授权，再让同一模型动态输出“情况→是否应干预→下一步”并通过完整质量门禁；至少再测两条陌生的不同问题和真实追问。不得降低独立Reviewer。
- P0-B Aqua项目：需要**两名真实可登录、已验证邮箱的专用测试身份**，和生产枚举扩展的受控发布审批、备份/兼容验证，之后才可在 Aqua 原项目用明确标记的可清理测试批次执行 HTTP 写入、A/B 越权拒绝、登出再登入读回。严禁把没有两个用户的主库硬说为已完成登录测试。

本轮未添加FishBase数据、未建立新项目、未启动Docker、未改变原有308/148/21混养已审基线或放宽事实审核。
