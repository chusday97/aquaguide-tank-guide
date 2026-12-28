# Aqua G3 陌生问题首答空答案：本地 Authority 验收（2026-11-17）

## Product / Controller 结论

**局部修复已实测，不能宣布 G3 完成。** 真实 ModelScope 新题出现的两类失败必须分开：①明明有四轴审核通过的来源事实，却在额外调用或一条坏 Reviewer 数据后丢失整个答案；②现有已核验英文来源确实不足以解释用户问题，严格审核正确拒绝所有候选。第一类已做通用工程修复；第二类现在至少能返回**未验证、无科学结论**的诚实资料缺口，不把未核验原因冒充成功。G3=BLOCKED，M0=FAILED，Production=HOLD。

本轮**只以本机** `/Users/chuchu/aquaguide-admin-content-v0` 的 `AGENTS.md` → `.ai/BOOTSTRAP.md` → 根层 `PRODUCT.md / RULES.md / CURRENT_STATE.md / BACKLOG.md / DECISIONS.md / ACCEPTANCE.md / CONSTRAINTS.yaml / FROZEN.yaml` 和 `.ai/WORK_PROTOCOL.md` 为 Authority。**不读取、不采纳 GitHub 上的进度**，不提交、推送、部署、修改生产库或覆盖 Gemini 已确认 UI。

## Engineering：已证明的第一处真实分歧

真实、全新鱼类问法 `blind_nov17_fish_new`：以前第 1 次 Writer 和独立 Reviewer 已接受两条有关鱼鳔/浮沉的英文 Publisher 主张，`taskLevel=complete_explanation`、`taskComplete=true`。但 `runAquaDocumentFirstShadow.complete()` 对普通“可能是什么原因”仍要求额外取得正反对照，仅因为没有完全符合专门问法“从哪来/怎么产生”，便发起第 2 次检索/模型调用。第二轮 ModelScope 网络请求抛 `TypeError`，被判成非 ModelScope 程序异常，连同已批准原子一起清空：**37.546 秒、HTTP200却收到SSE error `answer_contract_invalid`、空文本、0来源**。

另一个首答已证明的结构性失败：`reviewAquaG3RealWriterAtoms` 曾将一条 Reviewer 原文引用、字段或 ID 的失败 `throw` 成整个批次错误，连带丢失同一轮另一条有效、已审引用，导致偶发零答。实测同形态旧函数在新增回归会抛 `AQUA_G3_ATOMIC_ORIGINAL_QUOTE_UNGROUNDED`，改动后针对相同样本回归PASS。

## Engineering：小范围通用修改（未加鱼/植物/设备特例）
1. `scripts/aqua-g3-real-writer-single-atomic-review-20261117.ts`：Reviewer 逐原子 ID 校验。引用非 Publisher 原文、漏字段、伪造效果片段、ID 与 passage 错配等**只拒绝该条**，重复 ID 全部判无效；能独立核对的其他条继续传给现有程序四轴、Publisher SHA、主张权限、专业术语检查。顶层没有 `sourceClaims` 数组仍报错；被拒条没有权限，不得进入展示。
2. `scripts/aqua-rag-m0-document-first-shadow.ts`：只问WHY、已有独立明确支持**对应用户效果的直接因果来源**且任务完成、未请求比较/治疗/操作时，及时停止，不强制另一组正反观察。明确问“怎样区分/怎么办”仍保留区别证据门禁，不将未回答比较的情况标 Complete。
3. `apps/api/src/aquarium-qa-modelscope-provider.ts`：仅在 ModelScope HTTP fetch 边界把网络 `TypeError` 标成 `AQUA_MODELSCOPE_TRANSPORT_FAILURE`。后续补证网络失败时保留此前四轴审核过的原子（允许 PARTIAL），**第一次尚无获准原文时仍失败关门**；不能吞程序错误或自行生成来源。
4. `scripts/aqua-rag-m0-typed-runner.ts`：G3 无真实模型异常、只是在完整审后得到 `no_verified_passages` 且为低风险普通问题时，输出**没有可核验原因**的 `general_unverified` 状态：无[S1]、0 sources、无疾病推断/电器操作许可、不写入跨轮已审原因 ledger；真实模型/Review 调用异常仍由 SSE error 阻断。新增`g3_first_answer_evidence_gap_visible`只读诊断事件与`AQUA_G3_DOC_ATOMIC`计时标签。
5. `scripts/assay-aqua-g3-true-http-two-request-novel-20261117.ts` 只添加本地测试诊断与全新鱼、水草、气泵、过滤器提问；不开生产题库映射，不作为运行时模版。

## QA：回归与真实 ModelScope HTTP/SSE

定向边界（mock 只测失败隔离和控制流，**不冒充科学签核**）：
- `scripts/test-aqua-g3-atomic-partial-review-fault-containment-20261117.ts` PASS：一个坏原子不会删除另一个有效原子；缺漏/重复ID/伪引用/伪效果没有来源资格、错误结构仍 fail-closed。
- `scripts/test-aqua-g3-first-answer-early-stop-20261117.ts` PASS：直接WHY一次Writer/一次独立Review可完成；明确要求对照却无区分资料则Partial；审后网络故障保留已审核事实，零审核故障仍报错。
- `scripts/test-aqua-g3-modelscope-transport-20261117.ts` PASS：模拟 fetch TypeError 转为受控Provider错误，不进行真实网络。
- `scripts/test-aqua-g3-no-source-first-answer-visible-20261117.ts` PASS：无符合的Publisher ID时停止额外调用，真实UI事件带未核验文字，0引用，0危险建议，不写受审ledger。
- `npm run -s check:api` PASS；`node scripts/audit-workspace-entrypoints.mjs --smoke rag-g3` **53/53 PASS**；`npm run -s build:web` PASS（6.36秒，有大bundle警告）；`node scripts/aqua-rag-m0-chain-audit.mjs --check` governance PASS，明确仍 `M0=FAILED / G3=BLOCKED / Production=BLOCKED`。

真实本地 ModelScope `Qwen/Qwen3.5-35B-A3B` 及 localhost SSE 的全新题：
| 真实题型 | 修前 | 修后 | 真实判定 |
|---|---|---|---|
| 新鱼失衡/下潜困难 `blind_nov17_fish_new` | 37.546秒；第一轮两条Reviewer通过后被第二轮网络错误清空，0答 | **24.195秒、2调用、HTTP200、PetMD+VetoFish两来源**；独立4轴直接cause被Review通过，`completeForQuestion=true` | 零答路径被实际消除一次；machine QA因缺额外nextStep仍FAIL。另一真实复测：首答30.928秒、3模型、两来源非空，`taskComplete=false`；追问6.348秒、同源有界unresolved，两次HTTP200，但次轮机器QA无用下一步FAIL |
| 新过滤器碎屑/水浑 `blind_nov17_filter_new` | 不作为已证明相同原因样本 | **21.382秒、2调用、Aquarium Co-Op原文、非空** | 只有条件性解释；`status:partial`，机器QA缺有价值区分，不能标完整 |
| 新水草黄叶/薄叶 `blind_nov17_plant_new` | 不作为已证明同因样本 | **30.322秒、4调用、BucePlant独立审核迹象，非空** | 原文支持可能融叶的迹象，但非个体WHY机制；`status:partial`、机器QA缺有用下一步，不能当确定缺肥原因 |
| 新气泵嗡嗡声但泡量没变 `blind_nov17_aeration_new` | **34.926秒、4调用、Reviewer 0批准、SSE错误空答** | **35.048秒、4调用、HTTP200、62字诚实资料缺口、0来源、`general_unverified`** | 用户不再遇空白，但用户问的WHY**没有解决**，机器QA明确FAIL |

### 原因边界及剩余缺口
- 可信英文 Publisher 本地索引仅 **17** 个有效片段。气泵真正对应的JBL旧证据只有 `their vibrations cause them to move around a bit and then bang against the cabinet or other objects.`，缺明确原文主语、不能通过严格四轴；把“噪音会令鱼紧张”或“过滤器积污导致效率下降”当气泵嗡嗡响原因被审核正确拒绝。**不能放松审核来伪造答案。**
- 动态问答偶发多次调用仍需优化。水草/气泵跨领域用户任务没有完整可信因果原文。当前**没有用正式 React 页面逐题完成手机/桌面实际用户回归**；本轮真实HTTP/SSE不等于正式产品全过。
- 首答 P0 **局部修复PASS、真实跨领域产品验收 FAIL**。不得将 `HTTP200`、四道题均有字或机器质量评分当G3整体通过。
- 后续只从**本地现存可信来源**补齐条件、真正因果与可观察差异，或在用户同意下扩充可验证Publisher资料；优化结构与非必要重试；正式React/SSE 390px/1440px 真实新题与多轮质检。无来源则标未完成；不要每次再追加模板“不一定”。

## 本地 Authority 落盘原则
本报告是可追溯验证证据；最新执行状态以根层 `CURRENT_STATE.md`、`BACKLOG.md`、`DECISIONS.md`、`ACCEPTANCE.md` 和 `.ai/ACTIVE_STAGE_CONTRACT.md` 为准，代码修改同步记录 `.ai/CHANGELOG.md`。无需也禁止用远端GitHub commit或README历史状态覆盖当前本机事实。**没有 Git stage、commit、push、部署或Production写入；没有改动Gemini UI。**
