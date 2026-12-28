# Aqua G3 · 多个已审事实动态组合／只审核新增关系 · 本地实测（2026-11-19）

## 目标与发布判断
用户确认四条执行原则：合法结构化专业数据优先；现有专业养护知识优先、原文按缺口；Qwen负责有上下文的检索与解释而非不断建库；Reviewer仅审核新增主张与实际操作权限。此轮只修改当前Aqua/main 的本地G3受控执行通道，不向生产数据库导入新资料、不新增第二套物种事实库。

**子任务局部技术打通，但不能关闭整体G3：** 原canonical池的已审物种字段→同一G3 SSE真实Qwen Writer→独立真实Qwen Reviewer只审新关系→带源回答已真实跑过。新题两种模式：2鱼×水温/pH四事实跨对象比较**动态质量FAIL**，单鱼×水温/体长两事实**最新独立Review+本地质量PASS**，后者属于范围有限的局部证明。四领域鱼/水草/水质/设备×首答和history2原0/8 QA FAIL基线仍然有效；**G3 BLOCKED / M0 FAILED / Production BLOCKED**。

## 为什么之前反复修不收敛，首次真实根因证据
第一次G3多字段运行，4个reviewed事实均按当前索引返回并按原Registry验证；真实Qwen在8s内输出结构合法JSON，内含两个候选关系：第一条是安全比较；第二条触发新增鱼/混养操作权限。原初版校验器却将**任何一条越权关系等同于整篇Writer失败**，导致0/2任务直接PARTIAL、独立Reviewer甚至没有机会看到剩余关系。这不是数据库或向量化失败，而是**主张审查粒度错位**，已以字段级追踪固定证据。

修复：对同一个Writer生成数组按每条候选做结构检查、来源绑定、未收录数字与实体动作HOLD；只拒不合法关系，不抹除其他合格候选；单独把余下关系交另一个真实模型Reviewer，逐条验证其对本轮事实的逻辑蕴含。引用只由服务器从canonical索引重新生成。Reviewer拒绝后保留已审事实+PARTIAL，不能把reviewed旧事实重新宣告失败或把不完整回答计为PASS。

另一处真实发现：单鱼两字段首次独立Reviewer对综合解释给出PASS，但模型夹带“属于小型鱼类”等**两条数值事实没有直接定义的物种类别**。不能把Reviewer PASS等同于物种科学类别签核；已加入**泛化的结构化字段作用域约束**：数值字段不能产生没有已审分类字段支撑的大小类别。之后再用真实Qwen复测新的表述，Reviewer接受了更合理的边界性解释：原水温/体长指标不能证明因果关系或确定个体实际成长条件。该修复保留独立事实与危险操作审核，没有通过反复添加专门物种回答模板来获PASS。

## 已实现
1. `scripts/aqua-g3-reviewed-multi-fact-retrieval.ts`：只读取`canonicalAquariumRetrievalIndex`里reviewed/direct_answer的物种字段，校验名称唯一、字段类型与原值范围、SourceRegistry全部来源身份；只针对已审水温/pH/最大体长数据建当次检索投影，不创建新事实库；真正加鱼、混养、药物、设备、前轮不确定历史全部不走捷径。现有外部FishBase候选仍未晋升reviewed。
2. `scripts/aqua-g3-reviewed-multi-inference.ts`：Writer只返回新的比较/解释/只读核对关系；Reviewer只接收新的关系和已经认证的基础事实，逐条判supported/unsupported；非法引用ID、未经审核数字、无来源分类、越权实体动作、伪造Reviewer索引均HOLD。可部分保留合格主张，但合格主张仍须独立Review。无任何事实本身的反复多轮审核。
3. `scripts/aqua-rag-m0-typed-runner.ts`：新增明确本地opt-in `AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY=1`，接到既有G3 document-first canary分支，先尝试多已审字段，再走原单已审字段或Publisher原文/独立Reviewer；保留中文SSE审查阶段、已有sourceEvent和正式来源回绑。Production默认未开启。

## 真实ModelScope Qwen3.5-35B-A3B + Express SSE
- 题一：**两种鱼的水温+pH各是什么？有哪些不同？** 从同一原索引取出4 reviewed事实，2 canonical来源单元，原SourceRegistry还原4条引用URL。第一轮Writer因另一越权候选导致整组误拒；分项修复后真实Writer仅留1条安全关系，真实Reviewer按独立审核规则拒绝这条新关系，结果仍**PARTIAL / local QA FAIL**。有限传输失联的一次重试归为provider transport，不当作科学否决。
- 题二：**黑裙鱼水温+成体体长各是多少？这两条可以一起说明什么？** 2 reviewed事实、2 registry-backed source单位，真实Writer+Reviewer各1调用。先取得Reviewer 1/1及本地QA PASS，但人工对结果发现**推断了未核实的“小型鱼类”类别**。补通用数值字段权限约束后重跑，真实Writer+独立Reviewer新关系 1/1支持，机器QA PASS；回答限定“仅凭两个独立指标不能建立个体因果或预测其实际成长”，保留20–26℃及7.5厘米原数据与真实来源。第二次复测约13.8秒（Writer9.7秒、Reviewer3.9秒），这是模型动态生成并审查的延迟，不能冒充上轮简单字段直返的8–170毫秒。
- **可发布性**：当前证明小范围数据组合与新主张独立审查的接口链路，而非多源全域专业语义蕴含质量；针对黑裙鱼跨领域事实的类别结论已加入否决门禁，真实读不到原文之外的机理时不能编造。

## 非模型正反与构建验收
- `scripts/test-aqua-g3-reviewed-multi-fact-retrieval-20261119.ts`：2鱼4事实/1鱼2事实正例、危险混养、未确认上下文、字段不唯一等HOLD。
- `scripts/test-aqua-g3-multi-reviewed-only-new-claims-20261119.ts`：Reviewer只审核新关系；模型注入新数字/混养动作/伪source id/新增体型分类被拒；分项安全拒绝不连坐；伪独立Reviewer支持行与漏行不可晋升。
- 原统一已审事实3/3测试、Publisher外检触发9/9、三源Reviewer伪审批负例、回答质量冒充事实/无意义下一步/股票混养（实际鱼只新增）等原有回归继续PASS。
- `npm run -s check:api`, `npm run -s build:web`, scoped git diff check PASS。未清理无关脏文件，未push/deploy/Production SQL。

## 仍在P0：不能用1/2真题局部通过证明RAG完成
- 另一组真实比较的Reviewer拒绝，需定位**新关系的原子条件、关系与Reviewer失败方向**，不能靠泛改提示词/降低审核概率解决。
- 仅支持已审核Species数字字段组合；Care/跨物种行为/水质/水草/设备的专业条件和结果尚需合法授权的结构化知识适配、专业来源直接关系证据。FishBase本地非商业研究候选不得自动转Review。
- 连续history2中User新观察的source×USER条件支持/削弱和适用性要复用同一审核主线；目前多事实捷径对带历史请求严格HOLD并走旧路径；四域0/8 QA FAIL未关闭。
- 真机React 390/1440、授权来源商业复用、响应P95和持续运行/正式Preview/发布审批均未完成。 
