# Aqua｜知识缺口审核队列：独立生产迁移审批单

**状态：待独立生产批准（NOT EXECUTED）**。本文件不是生产操作授权。

## 精确对象与变更范围

- Supabase 项目：AquaGuide；Project ID ydiygvhuqpogmqlcvgob；PostgreSQL 17.11；区域 ap-northeast-1。
- 迁移版本：20261027123406。
- 文件：supabase/migrations/20261027123406_aquarium_qa_knowledge_gap_queue.sql。
- 当前 SHA256：e1b29b9098eda50ca0767be88bfc83a3c49769392785b75df56ab729c7eb4b39。
- 本地项目 Git HEAD：c351de86f4210ff0d0a2fb6af9fffdf3a1ef4294。该 SQL 尚未作为可发布的独立 Git 版本提交。
- 新建仅服务端审核知识缺口队列、记录 RPC、审核员晋升触发器；不直接改变现有用户鱼缸和可信知识。

## 生产只读检查结果

2026-11-22：已应用迁移 80 项，最新 20261022123504；本版本未应用；aquarium_qa_knowledge_gaps 与 record_aquarium_qa_knowledge_gap 目前不存在。实际执行前必须重新核对并确认无并发变更。

## 已取得的独立技术验收

- 一次性 PostgreSQL 17 实际测试 **18/18 PASS**。
- 旧版：审核员删除触发 CHECK 失败；修复版：删除后允许审核员外键置空，但保留晋升状态、审核时间、备注和来源。
- 无审核人或审核时间的晋升拒绝；匿名/已登录角色不能读队列或执行 RPC；service_role 可以按授权访问。
- 原始机器回执：/Users/chuchu/Aqua-Recovery/2026-11-22-aqua-mainline-frozen-8/AQUA_PG17_REVIEWER_DELETE_AND_PRIVILEGE_REAL_ACCEPTANCE_V2_20261122.json。
- 这只验证隔离 PostgreSQL 契约，不等于生产 Supabase 的权限、备份、审核及操作均已获批。

## 生产发布门禁（缺一即 STOP）

- [ ] 正式 Git 候选已包含**这一份** SQL，SHA 与此单一致，并确认未包含任何未获批准的迁移。
- [ ] 生产恢复点/数据库备份确实可用，附备份回执与恢复负责人。
- [ ] 指定变更时间、执行人、数据库项目 ID，完成独立安全审批与用户的生产写入授权。
- [ ] 再次只读核对迁移历史、目标表/RPC不存在、现有角色授权和数据库状况。
- [ ] 只执行本版本，不使用会把第二份生命阶段迁移一并带入的批量 db push。
- [ ] 实际执行后读回迁移历史、RLS 已开启、匿名/已登录角色被拒、service_role 权限、RPC/晋升流程；不得为验收删除真实生产用户。

## 出现错误的停止与恢复

- 保持 AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE 关闭，阻止生产继续写入；保留已有审计证据。
- 先检查权限错误、失败 SQL 和恢复点。禁止直接 DROP 含数据的审核表；反向 SQL 和删除生产数据须另行审批。
- 生产写入、GitHub 推送、Vercel 部署、迁移历史修复均**未在本次执行**。

**审批结论：隔离库技术 PASS；生产迁移执行权限 HOLD。**
