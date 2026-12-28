# Aqua · 2026-11-19 已有 AquaGuide 项目只读预检 + 动态 RAG 专业原文接线

## 本轮结论

- **AquaGuide Supabase 直接只读检查已完成**：使用已连接的原项目 `ydiygvhuqpogmqlcvgob`，没有新建项目、分支或增加费用。实际 `auth.users=0`、`public.aquariums=0`、`aquarium_species_batches=0`，表的 RLS 启用且仅认证用户凭所属鱼缸的 owner_id 访问。
- 目前云端枚举 `public.aquarium_life_stage` 仍仅 `unknown,juvenile,adult`，缺 `fry,subadult`，原本待发布的 `20261118151922_aqua_livestock_fry_subadult_life_stages.sql` 尚未应用。`list_branches` 只有 main。真实 Supabase Auth A/B JWT HTTP 测试尚不能完成：两个已确认邮箱的测试账号不存在，邮箱确认打开而不可绕过。**没有对主库执行不可简单回滚的 enum ADD VALUE，也没有向生产业务表/账号写入。** 单独 PostgreSQL 权限回归与本地 Chrome 录入已通过，但不能伪装成云端 HTTP 通过。
- **专业问答资料接入局部完成**：并非添加问答模版，仅将两条原始专业段落的审定事实单独注册为可检索证据，并与真实动态 Writer、独立 Reviewer 路由接通。原 care_18 的其它六条操作仍 pending，实体分隔/混养/药物没有被自动授权。**真实完整首答仍未通过**：Qwen 曾把一般条件性风险写成未核实个体结论，独立 Reviewer 正确阻断。
- 没有 GitHub、Vercel 部署或 Production 写入。与 Aqua 近期独立确认的 308/148/21 混养基线互不改写。

## 一、原 Aqua 项目真实数据库预检

已连接 Supabase 管理接口（只读 SQL）：
- `select array_agg(enumlabel ...) from pg_enum` → `unknown, juvenile, adult`；
- `pg_policies` → `aquarium_species_batches_owner_all`，对 `authenticated` 使用 `aquarium_species → aquariums.owner_id = auth.uid()` 的 `USING/WITH CHECK`，并开启 RLS；
- `select count(*)` → `auth.users=0`、`public.aquariums=0`、`public.aquarium_species_batches=0`；
- `supabase_migrations.schema_migrations` 未记录 `20261118151922`；
- `/auth/v1/settings` 公开设置显示 `disable_signup=false`、`mailer_autoconfirm=false`，无可登录的A/B正式测试用户；
- `list_branches` 仅 main。
结论：可以继续使用 Aqua 项目做科研资料与隔离客户端工作，但若要完成真正 GoTrue→PostgREST→RLS 的两用户 HTTP 验收，必须先有可确认邮箱的两名专用测试用户与经过确认的迁移发布授权；不应伪造 JWT 或先在 main 试碰数据。

## 二、care_18 原有事实与权限缺口

- `src/data/latestCareGuideCatalog.ts` 的 `care_18` 已有具体鱼持续追咬/鳍鳞损伤和分隔、鱼种混养核对、遮挡等内容。
- `src/data/careEvidence.ts` 的 `careActionReviewRegistry` 为 `{}`；审核台账 `evals/aquarium-qa/AQUA_CARE_203_ACTION_ATOMIC_REVIEW_LEDGER_20261111.json` 总计 203 条动作均未签核。不能用标题或关键词匹配把整个 care_18 的六条动作标记 reviewed。
- Merck Veterinary Manual《Providing a Home for Fish》原文明确：持续攻击时，可用合适的透明塑料隔板分隔；不是“一次追逐立即隔离”。
  原链接 https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish
- Aqueon《Fish Compatibility》原文明确：拥挤使同缸鱼争斗的可能性提高；不是“拥挤是所有打架的唯一原因”。
  原链接 https://www.aqueon.com/articles/fish-compatibility
- 本地独立 `qwen3.5:9b` Reviewer 对以上两条中文版条件性原子主张均判 `entailed=true,conditionPreserved=true`，对两个绝对化反例均判 false。此处是原文事实支持校验，不是对全养护方案的专家批准或对实体操作许可的放行。

## 三、实际已修改的工程链路

1. 新增 `src/data/reviewedProfessionalIssueFacts.ts`：两条相互独立的原始来源/短摘录/范围审计/许可边界记录。
2. `src/modules/knowledge/retrieval/retrieval.index.ts`：将两条事实分别编制为 reviewed canonical `care_action`检索单元，**`executionStatus=review_required`**。其它六条 pending 保留。
3. `src/modules/knowledge/knowledgeSources.ts`：将两个真实 HTTPS 出处的 ID 接入统一来源注册表，实现条目 ID → 审核状态 → 来源链接重绑定，不允许仅凭模型自报来源引用。
4. `scripts/aqua-rag-m0-typed-runner.ts`：先查先前原文支持机制，再通过与现有正式检索一致的 `searchCanonicalAquariumKnowledge` 召回两条 reviewed 证据；要求审核、权限、来源 ID 三者完全匹配，才提供英文原文给现有 G3 **动态 Qwen Writer + 独立原文 Reviewer**；不把任何 Care18 待审动作附加，也不生成预写问答。
5. 新增 `scripts/test-aqua-g3-reviewed-behavior-source-rag-20261119.ts`。真实测试 **PASS**：检索“鱼打架怎么办”“两条鱼一直互相追咬”“鱼缸拥挤是否打架”能命中相应2条核验事实，鳍发白/鱼缸漏水等3个无关题不错误引用；6条待审核动作仍保持原态；实体操作自动批准数0。

## 四、真实动态 Writer / Reviewer 完整验收结果（未通过）

- 原 3135 旧运行服务，在本轮源码修改后仍保留旧模块快照，真实 `鱼打架怎么办` SSE 返回 `knowledge_summary.matchedCount=0`、`sources=[]`、`qualityGate.status=fail`，不作为新代码验收证据。
- 使用 `AQUA_M0_INTENT_FIRST_RAG_PILOT=1 node --import tsx` 新进程调用真实 Qwen：
  - 第一次新桥接尝试采用过严的 facet 检索，`retrieved=[]`，未引用来源；随后按生产现有的 canonical 检索复现，修复该复用错误。
  - 再次真实测试显示 `ordinary_reviewed_professional_evidence_bridge.retrieved=[aqueon-crowding-higher-quarrel-risk-20261119,merck-home-persistent-aggression-divider-20261119]`，**资料确实传到了 Writer**。
  - 模型生成了一个对用户个体的无依据断言；独立审核返回 `individual_unverified=1`、`reviewedParts=1`、`rejectedParts=1`、`finalAccepted=false`，最终 `answer_contract_invalid`，**没有展示错误“可以混养/必须隔离”等结论**。本轮耗时约33秒。
- **结论：RAG检索→有证据动态Writer接线实现；Writer的条件适用范围与审查后完整答复仍是P0 BLOCKED。** 这是真实未完成状态，不应包装成回答质量PASS。下一步应以相同英文原文、Writer 原始 JSON、独立 Reviewer 拒绝子句做字段级对照，针对通用“个体推断/来源事实”边界修复，不编鱼打架固定稿；再用陌生问题和两轮用户观察更新做通过证据。
- `npm run -s check:api` 在本轮修改后 PASS。前端全量构建因本机高CPU负载/超时尚未取得通过证据，不能声称新版已发布。服务器和Vercel均未重启、发布。

## 五、风险和下一步

- 当前 Mac 数据卷仅约6.9GiB可用，系统负载高，Docker Desktop未运行。没有创建新服务或删除文件。Supabase A/B HTTP真实验证不能与 RAG 资料接入“互相阻断”；分别维护两个发布门禁。
- Supabase schema变更必须保留备份/兼容与受控批准，因为 Postgres enum `ADD VALUE` 不支持简单移除；基于零现有业务行不等于后续无线上写入风险。
- G3 的唯一产品验收：用户提问后源证可见、Writer独立Reviewer逐条通过、回答先给条件判断及实质性下一步、速度符合要求、真实多轮更新且源证不张冠李戴。现阶段并未通过这道产品验收。
