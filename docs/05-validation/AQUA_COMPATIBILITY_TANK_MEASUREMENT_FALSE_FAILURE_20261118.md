# Aqua 混养结果“全部资料不足”的本地根因与 390/1440 真实 React 修复验收
**日期：2026-11-18　独立混养主线，非 G3 放行。**

## 结论
用户截图「阿卡西短鲷 × 孔雀鱼」被显示「资料不足 · 暂不入缸」的**主阻断是当前鱼缸尺寸/容积未完整记录（`tank_volume_missing`）**，不等于两种鱼都没有已审资料或已证混养绝对不安全。另有真实已审且仍需保留的条件性风险：该两鱼温度、pH需求（pH 各自 5.0–7.0 与 7.0–8.5，只有 7.0 边界交集）、孔雀鱼审核群体规则（当前2物种示例仅1条、要求5条）、阿卡西短鲷的繁殖护域/较高难度。因此补尺寸后只能从`insufficient_data`变`caution`，**不是`compatible`，也不是加鱼许可**。

### 真实根因 1：鱼缸长宽高缺失误判为短缸
旧 `src/lib/speciesFitEngine.ts`：
`if (minLength && (!aquariumLength || aquariumLength < minLength))` 使**未记录长度**无条件生成 `length_too_short`：「该物种建议至少60cm缸长，当前缸长未满足」。逻辑错误：`unknown`不等于实测小于阈值。已拆成 3 状态：未记录长度只给`missing_length`，确有实测且短于已审阈值才给`length_too_short`，实际等于/超过才给匹配。同缸两物种导致2个`missing_length`：`src/lib/compatibility/canonical-result.adapter.ts`将其归并至一次`tank_volume_missing`（填写真实长宽高即可一次解决），不再要求用户补三次同一尺寸。

### 真实根因 2：前台显示伪 60L 和伪 20% 安全负荷
旧 `src/components/CompatibilityRiskCalculator.tsx`：
- `getAquariumVolumeLiters(selectedAquarium) || 60`：缺尺寸会**自动显示60L**，而Canonical来源仍提示缺容量。不是用户真实记录。
- `estimatedBioloadPercent`根据预估体长与默认60L给出下限20%并显示「安全充裕」，无经来源审计支持的承载模型，与缺容积冲突。
- 未记录温度/pH默认展示24°C和pH6.8并出现「最佳代谢」「无水质应激」这种无来源断言；未知体积单物种卡又冒充容量不足。
- 「物种资料不足」标题把当前鱼缸数据缺失错误归咎于未审物种；「✓ 资料待核验」「✓ 风险资料不完整」绿色对勾把未核状态伪装PASS。
**本轮局部更正**：没有长宽高时改「容量待记录／负荷尚未完成可靠核验」，不再虚构60L/20%/24°C/pH6.8；已填长宽高仅注明约X升**估算**，不可冒充水质测量/安全负荷；水温/pH未知明确未记录，不能据此产生物理操作建议。整体标题「关键资料不足，暂无法判定混养安全」，鱼缸缺容积优先显示为「鱼缸关键尺寸尚未记录」，真实缺口在首条，未核验不能挂绿色✓。保留原Gemini已认可布局，不加新复杂面板。

### 被研究与需要继续补足的到底是什么
**已有的**：`sp_0017`阿卡西短鲷 `Apistogramma agassizii` 和 `sp_0436`孔雀鱼 `Poecilia reticulata` 的ReviewedCompatibilityProfile 均存在、独立专业来源引用存在；基础淡水与性情/群体信息不是全空。
**用户需填写的一项基础资料**：当前实际鱼缸长宽高（以cm），供体积/空间验证；已有实际水温则复核，避免使用默认值。pH等属于稳定共同环境条件，不能根据两鱼的参考区间自动当成用户实测。
**规则真实需慎重**：阿卡西短鲷的繁殖护域、底层空间和藏身处；孔雀鱼群养最少5的现有reviewed规则；pH仅在7.0边界相交而不是宽裕兼容，不能为了可显示绿灯调整硬水/酸水建议。Pair命中结果未返回本二物种的直接`pair_rule_*`引用，所以5条链接是各已审规则的引用去重汇总，**不是五项配对安全科研证明**。
**系统下一科研任务**：给更多常见物种/品系分身份、成年空间、明确捕食对象及生活阶段、群养、护域以及交集现实可行性做独立逐条原文、SHA和Reviewer；没有原文及条件审计不得批量转reviewed或自动发布「推荐搭配清单」。

## 本轮直接验收（非用户Production数据）
1. `scripts/test-aqua-compatibility-missing-tank-vs-reviewed-pair-20261118.ts`，真实鱼种目录：两物种已reviewed；缺尺寸下确只有**1条**`tank_volume_missing`，不会漏出无依据的`length_too_short`；60×30×35cm/25°C的隔离测试，`caution` + pH边界＋群体规则而非`not_recommended`或直接`compatible`；45cm实际短于60cm时正确 warning。PASS。
2. 6个已有真实物种的15个两鱼组合：尺寸缺失时**15/15 `insufficient_data`**；同样的60×30×35cm和25°C及测试组数6下**2/15 `compatible`、13/15 `caution`，0/15 不推荐**。这证明未知缸尺寸导致广泛状态被归“无法判定”，但本小样本不代表全308物种科学覆盖率，更不能把标记`compatible`当绝对安全。
3. 既有`scripts/test-tank-compatibility-engine.ts`全量回归PASS（各种已reviewed配对、保护性阻断和实际加鱼审核仍在）；`npm run check:api` TypeScript PASS；`npm run build:web` PASS（现有 bundle size warning未解决）。
4. **真实Chrome、本地最新构建** `scripts/test-aqua-compat-unknown-tank-react-two-viewports-20261118.mjs`：分别390×844与1440×900走`/compatibility?species=sp_0017`→网页输入搜索孔雀鱼→选中→打开报告（移动底部切换，桌面内嵌）→验证图片中伪长度已消失、页面不显示 60L／20% 安全断言、只显示真实一次尺寸缺口、真实5条source可点击HTTPS href、localStorage未错误写入鱼缸：**两视口PASS，无React runtime pageerror**。每次测试起独立Vite Preview 4187并关闭。**127.0.0.1:4173当前被FSNow占用，旧测试脚本误用该端口会加载别的项目；绝不能由失败误推导Aqua UI不通**。验收以专用4187的真Aqua构建为准。
5. `node scripts/aqua-rag-m0-chain-audit.mjs --check` 治理PASS，G3 / M0 / Production 不变（G3 BLOCKED/M0 FAILED/Production BLOCKED）。本轮无任何云端真实账户测试/Production持久化、GitHub或Vercel部署、确认的Gemini UI整体重做。

## 发布及产品门禁
- 产品混养仍四态：可以混养 / 谨慎混养 / 不推荐 / **关键信息待补**；缺输入不算否定、不冒绿灯，已审事实不等于已验个体安全。
- 新手应仅补一次`长×宽×高`；物种侧若需要原文，应明确是系统要补，不能让用户继续填写无从得知的专家结论。
- 未来应核查真实Production后台经用户授权的鱼缸尺寸读回、品系 identity/source SHA、100+常见组合跨条件真实判定；全部证据未齐不迁移生成Production。
