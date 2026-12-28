# Aqua｜ModelScope 进程级网络恢复、真实双轮 Reviewer 与高风险物种字段审批 · 2026-11-18

## 结论与门禁
- **ModelScope 可在指定本地进程代理路径成功真实调用**，不等于长期网络可靠性 PASS。没有改动 Mac/Clash 全局配置或模型供应商；运行仅设置 `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 HTTP_PROXY=http://127.0.0.1:7897`。
- **G3 两道独立 Reviewer 真实执行证据取得**（水质、水榕）；仍没有通过最终回答质量，**G3 BLOCKED、M0 FAILED、Production BLOCKED**。没有为追求 PASS 放宽英文出处、SHA/因果/动作审核。
- **3家专业原始资料的SHA与12字段独立云端审核取得**；**5物种目录对象继续 HOLD、0字段提升、0新增混养许可**。已核原种层通用事实不等于商品品系身份确定。
- 全部修改与测试仅本地，无 Git commit/push、Vercel 部署或生产数据库写入；用户确认的 Gemini UI 与已有混养规则不动。

## 一、网络第一阻断：有证据的恢复路径
先前本机 Mac 系统代理是 HTTP(S)/SOCKS 127.0.0.1:7897，而Node默认HTTPS fetch并未可靠使用该代理，且Clash Fake-IP DNS对ModelScope域名答198.18.0.x。过去两轮真实ModelScope均发生双次`UND_ERR_CONNECT_TIMEOUT`，各约21s。

本轮重新只读验证：
1. 本机显式HTTP代理→ `https://api-inference.modelscope.cn/v1/models` HTTP200（TLS握手约2.97s）；普通 HTTPS 控制页HTTP200。此前同域超时在后续观测中解除，**不能断言唯一根因完全查明**。
2. Node 26单进程环境代理→同 ModelScope 推理域 `fetch` HTTP200、4.083s；未依赖全局代理或改系统开关。
3. 使用这一进程配置启动正常 Aqua localhost HTTP/SSE和真 React/Chrome，见下面8次真实模型问答、16次模型调用均成功返回。该窗口未看到连接重试；仅是小样本，不足以证明生产级 p95、限流和长周期稳定。

## 二、真实G3独立Reviewer + 用户问题质量（不是假数据）
同一个启用了Process Proxy的真实 Qwen/Qwen3.5-35B-A3B、独立来源Reviewer、额外Outcome Reviewer；两次HTTP/SSE问答每组由首答保存上轮真正用户/助手可见历史后history=2追问：
- 水质`p0nov18_water_visible_particles`：**28.890s 首答、10.467s 追问**，各真实模型2次；首答仅承认Aquarium Co-Op说明悬浮物可来自鱼粪/残饵/底砂，**没有**找到独立审核通过的“底砂粉尘落到底部”关系。追问实际执行第一Reviewer **6.124s**和第二结果语义Reviewer **4.304s**，没有把来源不支持的沉降新结果冒充已证实；真实QA首答/追问均FAIL。
- 水榕`p0nov18_plant_rhizome_leaf`：**18.261s 首答、13.576s 追问**，各真实模型2次；首答仅得旧叶叶柄末端脱落的通用来源。追问第一Reviewer **10.272s**、第二结果语义Reviewer **3.261s**；没有把“新叶直立”错配成原文预期结果。QA首答/追问均FAIL，原因是缺专业分辨与有根据的下一步，而不是连接。
- 所有原文仍来自已审核来源，未擅加反向论证“未呈乳白即可排除细菌”等；如果无真正安全、有信息增益且有源的操作，就展示具体PARTIAL证据缺口，非机械“继续观察”。

### 真正React页面390px/1440px
在本地 Chrome/Vite React真实页面`/care?focus=ask`，使用真实SSE：
- 390px水草：30.192s/32.241s；页面两轮有新结果、history=0→2、真实来源href及展开入口可见、无横向溢出；两轮QA均FAIL，仍只是部分原因描述，追问甚至未保持完整新观察比较。
- 1440px水质：23.924s/4.269s；history=0→2、相关来源href可见、无横向溢出，QA双FAIL，缺专业区分依据。没有浏览器崩溃；HMR提示“WebSocket closed without opened”属预览网络开发信号，不作为科学QA通过。
- 本轮上述**合计8个用户HTTP/SSE请求全部200、16次模型调用、0个质量PASS、8个FAIL**；请求P50 18.261s、P95 32.241s，**仅此次小样本**。React已核引用链接实际存在（`a[href]`），并不声明已完成外站点击/来源全文读回。
- 使用的实际原始日志：`/tmp/aqua-g3-20261118-process-proxy-water-real2turn.log`、`/tmp/aqua-g3-20261118-process-proxy-anubias-real2turn.log`、`/tmp/aqua-g3-20261118-proxy-react-two-viewports.log`。
- 脚本真实HTTP检验`allQualityGatePass=false`、进程退出2；外层命令仅为保留日志`exit 0`，不能将Runner Job success错读为G3科学PASS。

## 三、3原始来源 SHA、12原句与独立字段审核
**唯一正式证据主线**（已存在，不建重复账本）：
- `evals/aquarium-qa/AQUA_HIGH_RISK_PUBLISHER_CAPTURE_SHA_20261118.json`：本地发布方原始数据下载、原始字节SHA、经归一化的英文全文SHA、逐字段原句与quoteSha256、对应PDF页码。其中FWS PDF前12页真实原文有PDF.js提取与SHA，严禁拿二手摘要代替原文。
- `evals/aquarium-qa/AQUA_HIGH_RISK_FIELD_INDEPENDENT_REVIEW_20261118.json`：真正ModelScope Qwen independentReviewer=true、HTTP200、32.070s，**12/12字段输入索引与SHA校验、12条模型审稿结果、0提升**。
- 对应独立回归 `scripts/test-aqua-highrisk-source-snapshot-and-review-no-promotion-20261118.ts` PASS：逐一验证字段引文SHA、源SHA、真实5 ID、model reviewer确认为独立、所涉来源均draft、没有新的reviewed字段或混养资格。

专业来源与范围：
1. **Seriously Fish / Betta splendens**：raw PDF/HTML bytes SHA `058a612e804a89417e965bf7c3d2b8cceacae977441db2c237159df247517640`。4字段 `identity/territoriality/social_behavior/predation`，独立Reviewer全部`base_taxon_supported`。对半月斗鱼/狮王斗鱼商品形态，`variantBridge=unverified`，仍HOLD。来源描述吃无脊椎≠证明捕食同缸活鱼。
2. **FWS / Amatitlania nigrofasciata**：PDF raw SHA `a2e7c29c24c183a9154e03e6f8ad19c897a8dcd5417f7eeb8b6665f96236c252`，4字段 `identity/territoriality/social_behavior/predation`，含第9页来源原句；原种捕食饮食包含鱼类、具有领地性、幼期短暂群聚等通用事实有来源。但是 Reviewer对3字段提议`exact_identifier_supported`同时**明确variantBridge='unverified'**，这是不能让其升级“蓝宝/雪玉鹦鹉鱼”的重大范围冲突。记录为**原种参考、商品品系审批HOLD**，而不是模型说exact就放行。
3. **ScotCat / L240**：raw SHA `60ac7e0f2d2cfdc00c4e5ede677a3f343c729f5567d027340ccf954f2483ca8d`，4字段 `identity/territoriality/adult_size/predation`。全部`insufficient`用于当前精确商品身份和捕食许可；源明示`Leporacanthicus cf. galaxias`、同类可有领地性及25cm体型，但这不是确诊分类或直接捕食缸友证据。
- 以上SHA为对应本地原始捕获**当次快照**；重新拉取若字节SHA变化要重新核原句（Betta网页动态部分可变），不能声称永久SHA不变。
- 未将`draft`转为`reviewed`，无数据写入。已清理本轮重复的试验脚本与重复来源输出，保留项目原先更完整的唯一正式SHA证据。

## 四、真正待办
1. **G3 P0回答有效性**：已有真实独立结果二审的失败案例证明安全阻止误判，但现有Writer首答通常只保留一条来源中的背景/症状，不召回Seachem同一问题关于**沉降**的有效原文；应在现有动态检索与事实审核链路修文档候选覆盖、同源条件与用户任务对齐，不新增预制问题、不得放宽英文SHA/跨语言关系门禁。只有首答有具体解释/真实区分、双轮新结果可靠更新且有安全有价值下一步才能叫PASS。
2. **连接P0运维**：目前仅受控Node进程代理验证可用；如果本地React常规服务启动没有这一环境，仍可能走失败网络路径。需要正式进程启动配置及跨时段监测/真实失败率，不能将当前8次无传输错误宣传为可靠长期 SLA。
3. **物种P0领域签核**：优先补“蓝宝/雪玉”与九间鱼原种的**可证实商品名分类映射**，半月/狮王与Betta splendens的对应ID、L240 cf.属级身份与活体猎物范围；每条都要原始资料+SHA+独立反例来源+品系字段判定。已审核的原种风险可以作为用户可见有范围的科学背景，但不能盖掉待核品系身份，不准进入正向混养许可。

最终：**ModelScope测试进程连接 LOCAL_PASS（有界），真实双Reviewer技术执行PASS；G3回答质量FAIL；物种来源字段审计LOCAL_PASS但科学准入HOLD；G3 BLOCKED/M0 FAILED/Production BLOCKED。**
