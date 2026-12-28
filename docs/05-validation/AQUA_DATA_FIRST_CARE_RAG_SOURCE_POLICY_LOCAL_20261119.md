# Aqua · 结构化数据优先与 G3 外站补证本地最小闭环（2026-11-19）

## 决策
用户确认四项长期原则：物种以许可允许的专业结构化数据为主；Care知识优先复用现有专业知识和授权数据集，只有缺具体条件/结果才追出版社原文；LLM负责意图、检索、上下文和解释；独立Reviewer只对新事实关系、身份适用性和高风险操作进行有边界审核。该决策不撤销RAG的LLM-first普通低风险条件解释，不给药物、湿电气、混养或物理操作新增许可。

## 已发现并修复的最早偏差
原本地脚本在同时开启AQUA_G3_DYNAMIC_PUBLISHER_CANARY与AQUA_G3_DOCUMENT_FIRST_CANARY且首次USER提问时，**先**调用discoverAquaG3DynamicPublisherCandidates，**后**运行本地原文+Care知识索引和独立Writer/Reviewer。这条顺序导致“收到新问题”被当成网页补证触发器，尚无证据表明本地数据存在关系缺口。

修复范围仅G3 opt-in：首先运行当前本地原文、结构化字段检索与Care文档提示下的正式证据任务；读取completion/status/sourceGapReason。只有仍未完成且明确无verified passages，或现有来源被审核证实耗尽、缺用户所问的区分关系，且模型预算足够，才可启动单次原文补证。纯粹Reviewer错行/语义拒绝、已审核但缺安全下一步、已完成、本次有history的追问不自动搜网页。若补证取得新的publisher excerpt，再完整执行原SHA、四轴、条件/结果、操作安全审核；无增益时保留本地已审内容，避免“新模型草稿覆盖可信答复”。

## 代码和验证
- 新源码：`scripts/aqua-rag-m0-source-acquisition-gate.ts`（纯函数；无网络/模型）。
- 现有执行器：`scripts/aqua-rag-m0-typed-runner.ts`（只有显式本地可选G3外站流程受影响；Production默认未开启）。
- 测试：`scripts/test-aqua-g3-data-first-publisher-gate-20261119.ts` 9/9通过，覆盖已完成、Review拒绝非源缺口、原文耗尽才补证、预算等；原3来源独立审核负例仍PASS；`npm run -s check:api`、`npm run -s build:web` 与本次所改已跟踪文件的定向 `git diff --check -- <changed paths>` PASS。全工作区无范围 `git diff --check` 仍因本轮没有触碰的既有页面、旧Markdown和知识源文件的尾随空格/文件尾空行而 FAIL（exit 2）；不得为清除该报错扩大修改范围。

## 不可越过的边界
本次**不是**已将FishBase现存Parquet候选直接导入已审养护RAG。已有GBIF/COL XR结构化身份匹配、FishBase非商用研究表均不能单凭字段存在就签发混养许可。Care34/203未完成逐条科学签核。真实跨域4首答+4追问此前0/8 QA PASS，仍为G3 BLOCKED/M0 FAILED/Production BLOCKED。开启外站补源的真模型端到端、增益与成本、双设备React、完整结构化数据接入尚未完成。未经批准不推GitHub、不部署、不写生产数据库。
