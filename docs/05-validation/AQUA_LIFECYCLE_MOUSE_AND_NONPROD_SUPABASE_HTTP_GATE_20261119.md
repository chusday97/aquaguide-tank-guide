# Aqua P0 · 真正鼠标交互修复与非生产 Supabase HTTP 验收门禁（2026-11-19）

## 总结
- **桌面/手机物种选择、保存和刷新：本地真 Chrome PASS**。移除既有测试的键盘退路，使用真正 `page.mouse.click` 点击候选物种和保存；生命阶段下拉框使用 Playwright 标准 `selectOption`（非鼠标直接操纵系统原生选择菜单）；`fry`、`subadult` 写入本地 Repository，刷新读回并保留先前 `adult`。
- **真实 Supabase A/B JWT+HTTP+RLS：BLOCKED / NOT RUN**。Supabase MCP 只发现两套现有托管项目：AquaGuide（现有主库）与 FSNow（现有业务主库）；针对 AquaGuide 执行 `list_branches`，**仅有 main，没有 Preview/非生产分支**。未对任一云端 Supabase 数据库写入、迁移或创建分支。
- 机器已安装 Supabase CLI 2.116.0 和 Docker Desktop，但 Docker daemon 未运行；`supabase status`因Docker无法连接而失败。系统数据卷剩余约 **7.4 GiB** 空间，Docker容器目录现有约 18 GiB；未擅自启动或下载新镜像以免磁盘进一步耗尽。独立 PostgreSQL 17 + RLS此前已通过，但**不是**实际 GoTrue/Auth + PostgREST 真实 JWT 的替代结果。

## 一、真实桌面问题是什么

旧测试：`scripts/test-aqua-lifecycle-live-record-existing-chrome-20261118.mjs`，1440×900真实Google Chrome，物种按钮在 `y=-226.56..-152.56`，弹窗 `y=-450..450`、`x=720..1200`。可通过给按钮设焦点并键盘Enter绕过；**之前的PASS不代表鼠标可用**。

独立 CSS 根因：
- `src/styles/immersive-detail-layout-v5.css` 对桌面 `[data-dialog-surface=task]` 指定固定右侧任务面板 `top:0/right:0/height:100dvh/transform:none!important`；
- 但 `src/components/common/AdaptiveTaskContent.tsx` 同时保留了 `md:-translate-x-1/2 md:-translate-y-1/2`，Tailwind 4 使用的是 **`translate` 长手属性**，不是 `transform`；因此 `transform:none!important` 无法清除此平移。导致面板向左与向上移动半个自身宽高；局部鼠标目标超出视口。
- 最小修复 **仅针对** `src/components/aquarium/modals/AddFishFlowDialog.tsx`，给该弹窗 `style={{ translate: 'none' }}`，不改变其它Gemini UI组件、不改全局task行为、不改schema、FishBase或Mixing。

## 二、严格真实Chrome鼠标验收

可复现命令：
```sh
npm run -s check:api
npm run -s build:web
node scripts/test-aqua-lifecycle-mouse-only-chrome-20261119.mjs
```

测试 **不包含键盘 Enter 或 locator.focus fallback**。分别在390×844和1440×900的Chrome中：
1. 从正式React `/aquarium` 点击「记录已有生物」，搜「孔雀鱼」。
2. 在实际页面计算物种候选按钮的矩形与鼠标坐标，调用 `document.elementFromPoint` 核对点击位置确实命中该按钮，再执行 `page.mouse.click(x,y)`；不通过键盘、JavaScript触发click事件或测试网络拦截。
3. 使用 `select.selectOption('fry'|'subadult')` 选择真实生命阶段；保存按钮同样采用 `page.mouse.click`。
4. 核对页面「已记录生命阶段：鱼苗/亚成体」，检查真实LocalRepository中已写入相应批次，刷新浏览器后再次读回，旧的adult批次保持不变。
5. 移动端弹窗在 `y=151.92..844,x=0..390`，物种点击中心`(193,427.36)`；桌面在 `y=0..900,x=960.02..1440`，点击中心`(1198.51,260.44)`；全程 `translate=none`、 `elementHit=true`。
6. 两视口最终结果 `['adult','fry','subadult']`；普通用户无需键盘绕过物种按钮。测试记录位于 `/private/tmp/aqua-stage-pointer-test-20261119.log`。类型/网页构建PASS，只有旧bundle体积warning。

注意：这仍是本地React+LocalRepository，**不是正式账号Supabase HTTP写入**。

## 三、真实Auth/HTTP验收入口已经准备，但没有伪造PASS

- 新增 `scripts/test-aqua-lifecycle-supabase-http-ab-rls-20261119.mjs`，使用原生Node fetch，**不读现有项目 .env、不使用 service-role、不自动使用关联的Supabase生产ref**。
- 非生产双重检查：只允许 `http://127.0.0.1:54321` / `localhost:54321` 本地Supabase或显式声明并核实ref的其他 `https://<ref>.supabase.co` 测试项目；硬拒绝 AquaGuide Production 和 FSNow Production 两个ref；还需独立环境变量 `AQUA_STAGING_WRITE_ACK=I_CONFIRM_ISOLATED_NON_PRODUCTION`。
- 只接受已有**专门测试**账号A/B的邮箱密码、publishable/anon key和各自**已有历史批次**的鱼缸物种记录ID（需由该账号真正拥有且相互不可见）。账号和key始终从环境变量读取，不写进日志或代码。
- 真正可运行时：GoTrue HTTP用户A/B密码登录 → `auth/v1/user` 验证不同真实userId → PostgREST A写`fry/subadult`、B写`fry` → 各自Owner READ PASS与另一方无法读 → B跨Owner PATCH/DELETE/INSERT被RLS拒绝或零行 → 未认证读拒绝 → A HTTP signout并重新登录 → 用**新JWT**GET核对`fry/subadult`值、原历史批次仍保留 → 尽力删除仅本次创建的临时测试批次，清理失败返回非零。
- 已验证 `node --check` PASS、无配置在任何网络调用前失败、显式指定上述两个生产ref在网络调用前均失败；**远程JWT+PostgREST的实际运行次数=0，验收结论必须保持 BLOCKED**。
- 如要测试Aqua自定义 `/api/v1/aquariums/.../batches` 路由，还需要额外可访问的同一隔离后端/API服务与临时专用测试账号；上述脚本主要证明 Supabase REST 表所有权安全、Auth和持久化，不等同自定义API全部通过。

## 尚需关闭

1. 取得真正非生产Supabase（用户独立授权创建云端开发分支可能产生计费；或者在腾出足够磁盘/启动本地容器服务后运行 local Supabase）。**任何情况下不能选生产main**。为此本轮不创建收费分支。
2. 在环境上执行新增真实A/B HTTP脚本，并取得JWT不同身份、创建批次、cross-owner 负例、重新登录读回、清理的全套证据；再覆盖 Aqua 自定义 API 路由。未运行时保留P0阻断。
3. 只在以上通过、非生产正式页面的桌面手动鼠标回归也通过后，评估受保护Preview发布；当前没有git push、Vercel部署或生产数据库操作。

## 影响范围
`src/components/aquarium/modals/AddFishFlowDialog.tsx` 单弹窗平移纠正；两条新测试脚本；Authority验收记录。本轮未变更生命周期五阶段Schema、已审核鱼种事实、RAG或FishBase数据、数据库迁移。
