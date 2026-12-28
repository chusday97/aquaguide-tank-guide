# Aqua｜鱼类生命阶段枚举：独立生产迁移审批单

**状态：待独立生产批准（NOT EXECUTED）**。本文件不是生产操作授权。

## 精确对象与变更范围

- Supabase 项目：AquaGuide；Project ID ydiygvhuqpogmqlcvgob；PostgreSQL 17.11；区域 ap-northeast-1。
- 迁移版本：20261118151922。
- 文件：supabase/migrations/20261118151922_aqua_livestock_fry_subadult_life_stages.sql。
- 当前 SHA256：5ffe33177460a834720ca84b99a4378a475e22077ffb12eae0128095899259c3。
- 本地项目 Git HEAD：c351de86f4210ff0d0a2fb6af9fffdf3a1ef4294。该 SQL 尚未作为可发布的独立 Git 版本提交。
- 仅对已有 public.aquarium_life_stage 类型新增 fry、subadult 两个标签；不修改用户现有记录，不变更原有鱼缸所有者 RLS。

## 生产只读检查结果

2026-11-22：已应用迁移 80 项，最新 20261022123504；本版本未应用。现有 enum 仍为 unknown、juvenile、adult。aquarium_species_batches 表已启用 RLS。本迁移与知识缺口审核队列迁移相互独立，不能一并批准。

## 已取得的独立技术验收

- 一次性 PostgreSQL 17 实际测试 **8/8 PASS**。
- old labels 与现有记录未丢失；新标签顺序为 unknown、fry、juvenile、subadult、adult。
- 新枚举可写入；迁移重复执行不会创建重复枚举标签。
- 原始机器回执：/Users/chuchu/Aqua-Recovery/2026-11-22-aqua-mainline-frozen-8/AQUA_LIFESTAGE_LOCAL_PG17_PREDEPLOY_ACCEPTANCE_20261122.json。
- 这只验证隔离 PostgreSQL 枚举契约，不等于生产 Supabase 的应用端/RPC 完整兼容、备份及授权均已通过。

## 生产发布门禁（缺一即 STOP）

- [ ] 正式 Git 候选只包含已获授权的这一项迁移，SHA 与此单一致。
- [ ] 生产恢复点/数据库备份确实可用，附备份回执与恢复负责人。
- [ ] 当前生产枚举、旧批次数据、所有者 RLS、相关 RPC 及客户端兼容性已复核。
- [ ] 指定变更时间、执行人、数据库项目 ID，取得这一项单独的生产写入授权。
- [ ] 不使用会把知识缺口队列迁移一并执行的批量 db push。
- [ ] 执行后读回枚举新旧值、旧批次数量/阶段不变、RLS 权限仍正确；仅在成功后开放新阶段写入。

## 出现错误的停止与恢复

- PostgreSQL 枚举 ADD VALUE 不能简单反向 DROP 恢复。异常时停止新值写入，保持旧数据与兼容逻辑。
- 如需逆向 Schema 重建或数据转换，必须有独立备份、兼容迁移和再次审批，绝不可直接 DROP 已有枚举类型或批次表。
- 生产数据库写入、GitHub 推送、Vercel 部署均**未在本次执行**。

**审批结论：隔离库技术 PASS；生产迁移执行权限 HOLD。**
