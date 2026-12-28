# Aqua 鱼苗/亚成体持久化 · 2026-11-19 隔离数据库权限与读回验收

结论：本地真实 PostgreSQL 17 / 已有五阶段 API 合同 / React 本地仓库三部分 PASS。正式 Supabase JWT+PostgREST+真实数据库端到端尚未验收；Production迁移未授权，未执行。

## 已核对的实际实现
- 现有数据库沿用 public.aquarium_species_batches 表、public.aquarium_life_stage enum、auth.uid() + aquarium owner_id 的 RLS；并非创建另一套系统。
- 已存在尚未应用的迁移：supabase/migrations/20261118151922_aqua_livestock_fry_subadult_life_stages.sql；只向 enum 添加 fry 和 subadult，旧 unknown/juvenile/adult 不删除。
- 表单 src/components/aquarium/modals/AddFishFlowDialog.tsx、Repository src/services/repository/api-aquaguide.repository.ts、批次服务及 API 合同均已有五阶段字段路径；此次不新增 FishBase 或审稿规则。

## 一、真实 PostgreSQL 独立用户 RLS — PASS
执行 bash scripts/test-aqua-lifecycle-isolated-postgres-20261118.sh。脚本使用 /private/tmp 下随机目录与 127.0.0.1 随机端口的全新一次性 PostgreSQL 17，导入与项目原迁移一致的 owner RLS 谓词、独立 A/B 用户及旧 adult/unknown 数据；实际迁移重复执行两次成功；两个新标签都保留。
- owner A 新增 fry 和 subadult 批次后能读取 adult,fry,subadult；还能将自身 subadult 更改为 juvenile 并还原。
- owner B 只能读取自己的 unknown；跨 owner SELECT/UPDATE/DELETE/INSERT 被RLS拒绝或零行。匿名无权读出私有数据。
- 关闭旧连接、新建 psql 连接后，以 owner A 身份读取 adult,fry,subadult；成功。实例退出销毁，无远程连接或生产写入。
- 边界：auth.uid() 在独立PG fixture中模拟JWT上下文；不是正式Supabase API的完整鉴权链。

## 二、五阶段合同与丢失阶段负例 — PASS
执行 node --import tsx scripts/test-aqua-lifecycle-five-stage-contract-repository-20261118.ts：五阶段 create/update/split/merge/add 参数及库内 append/split/update/summary/JSON 还原通过，非法阶段拒绝。
明确的负例：Repository没有真的保留用户指定fry时，recordExistingLivestock 拒绝虚假保存成功。该项是本地注入Repository合同测试，非真实HTTP请求。

## 三、真实 Chrome 页面本地仓库刷新 — PASS
执行 node scripts/test-aqua-lifecycle-live-record-existing-chrome-20261118.mjs，390×844/1440×900：在鱼缸页面记录孔雀鱼fry、保存、刷新读回；再次记录subadult、保存、刷新读回；最终保留原adult与新增fry/subadult三个批次，未错误覆盖原成体。
注意桌面弹窗的鼠标点击在现有布局里存在超出视口的问题；测试通过键盘Enter回退走完真实React流程。网页数据链可以工作，但桌面鼠标交互不能据此宣布完美。

## 构建与安全边界
npm run -s check:api PASS；npm run -s build:web PASS（存在原来的大bundle警告）。
没有GitHub push、Vercel部署、Supabase Production变更、FishBase资料新增或修改Review。

## 未通过/未执行
1. 完整非Production Supabase真实鉴权HTTP API新增、跨账号越权请求负例、注销重登及服务端GET读回；须另行使用受保护隔离项目。
2. Desktop鼠标可达性回归：修复当前弹窗异常几何后，用真实鼠标点击而不是键盘替代验收。
3. Production应用迁移需独立批准；PostgreSQL enum ADD VALUE不能以简单DROP VALUE回退，必须有数据兼容与恢复计划。

测试脚本：scripts/test-aqua-lifecycle-isolated-postgres-20261118.sh；scripts/test-aqua-lifecycle-five-stage-contract-repository-20261118.ts；scripts/test-aqua-lifecycle-live-record-existing-chrome-20261118.mjs。
