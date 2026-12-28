# Aqua G3 · 四领域真实来源适用性与两轮用户验收（2026-11-20）

## 本轮结论
**工程审核交接局部PASS，真实用户任务整体FAIL。** 未宣称来源召回15/15等于回答正确，也未把HTTP200或普通页面质量评分替代独立专业Reviewer。四个新的自然问题（疾病/混养/水质/养护），分别带一项实际用户新观察；使用真实本地 SSE、百炼混合检索、ModelScope Qwen、现有SHA原文，不注入Writer/Reviewer答案，不重试相同问题。四项首答验收0/4，严格两轮验收0/4；其中首答未通过时，新观察仅算诊断性History2，不计有效合格链。

## (1) 字段级审核诊断
### 原始水质比较正例
- 问法：「我刚洗完过滤棉，鱼缸的水就像兑了牛奶一样发白，但鱼没有浮头。怎么判断是滤材碎屑还是细菌性浑浊？」
- 原Reviewer四轴支持3条事实，但 `sourceEffectProofAdmitted=false` 造成对比任务未完成。进一步源代码证据：旧 `AQUA_G3_DOC_REVIEW` 返回四轴和USER效果证明，却**不返回 `alternativeCoverage` 字段**。仅开旧的双侧环境开关不能生成这一字段；只有独立原子Reviewer `AQUA_G3_DOC_ATOMIC` 提供条件-原文引用-用户备选侧绑定。此为确定的审核合同交接缺口，而非扩大知识不足或盲目提示词。
- 在本地百炼双canary+ModelScope且用户明确要求两种备选原因时，DocumentFirst现自动切到现有独立原子Reviewer，并在同一调用中审核源事实、用户效果、两侧适用性；Shadow端沿用原SHA+四轴+危险操作权限并加严两侧必须各有独立合格主张；只有两个真实可审核侧都通过才满足其任务比较要求。未对默认正式API或其他任务启用。新增合同 `scripts/test-aqua-g3-cloud-comparison-handoff-20261120.ts` PASS：30条现有SHA专业来源、1 Writer＋1独立原子Reviewer、两侧受审、无额外传统Reviewer；**模型输出是注入的合同fixture，不计真人问答PASS**。
- 第一次双侧实测因误引用未导入的 `extractAquaG3ComparedSides` 报ReferenceError，已修正TypedRunner import；随后同题严格**单次**网络实测出现约22秒TimeoutError、无Writer/Reviewer结果，未用重复请求刷成功率。

### 全新水质真题：命中证据不等于可用对比
- 首答：「鱼缸突然像罩薄雾，能看到小点漂浮，鱼正常，怎么判断悬浮颗粒还是细菌引起？」
- 实际耗时59.165秒；真实Writer1＋独立原子Reviewer1。Reviewer `c1`（Aqueon老缸细菌过度增殖）原文支持＋直接USER水浑浊结果，`sourceEffectProofAdmitted=true`，并为“细菌引起”提供精确原文条件。
- `c2`（Aqueon新缸微生物）Reviewer标四轴支持，但效果仅 `specific_function`，最终 `sourceEffectProofAdmitted=false`；仍属细菌同侧。
- `c3`（Aquarium Co-Op可见颗粒）Reviewer标四轴支持、直接同类现象，并为“悬浮颗粒”提供精确原文条件 `If there are specks or particles in the water`；**最终程序未将c3放入approved**，导致已审两侧覆盖只有细菌一侧。`c3`下游拒绝具体原因未保存在第一次诊断日志，当前不能凭“Reviewer说支持”猜测为校验错误，也不能放宽原文审核。后续新评测已补全 `draftEvidence`、`originalSpan` 和 `rejected[]` 的字段级留存。
- 首答最后只保留一条细菌解释，PARTIAL；新增观察“小点少了、整体薄雾仍在”后18.587秒返回泛解释，**无新独立源关系审核**，不能判断支持／削弱方向。

## (2) 四领域真人问法：第一轮＋新增观察
| 领域 | 首答耗时与结果 | 新观察耗时与结果 | 独立审核/阻断 |
|---|---|---|---|
| 疾病 | 28.730s，HTTP200、页面质量PASS，**但G3独立审核0次，产品FAIL** | 49.130s，PARTIAL | 新观察的1条因果事实获原文支持但仅背景关系；另一原子主张未收到有效Reviewer决定。机器质量分不能当科学签核 |
| 混养 | 21.765s，`answer_contract_invalid`、空结果 | 23.439s，HTTP200但没有专业来源或独立审核，产品FAIL | 不得把一般捕食知识直接签发两鱼混养许可；系统没有放行加鱼 |
| 水质 | 59.165s，PARTIAL | 18.587s，PARTIAL | 详见上方c1/c2/c3条件-效果-最终审核断点 |
| 养护 | 59.112s，PARTIAL | 21.520s，`answer_contract_invalid`、空结果 | 首答1条因 `publisher_modality_not_strong_enough_for_claim` 拒绝；2条原文事实保留但不能解释“适应变化 vs 调整养护”两个备选侧 |

首答 **0/4通过**；合格两轮 **0/4通过**。疾病首答虽机器质量PASS，未经过独立G3审核，不能计真实验收。混养与养护各有一次生成契约错误，需凭失败路径继续定位，不能一概归责模型或超时。

实际原始数据（脚本以独占写方式存盘，不覆盖历史）：
- `evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_DISEASE_20261120.json`
- `evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_MIXING_20261120.json`
- `evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_WATER_20261120.json`
- `evals/aquarium-qa/AQUA_G3_NOVEL_SOURCE_APPLICABILITY_CARE_20261120.json`

## (3) 实际修改范围与继续门禁
- 修改 `scripts/aqua-rag-m0-typed-runner.ts`：添加旧逻辑使用但缺失的比较侧解析器import，消除 `ReferenceError`。
- 修改 `scripts/aqua-g3-real-writer-single-atomic-review-20261117.ts`、`scripts/aqua-rag-m0-document-first-runtime.ts`、`scripts/aqua-rag-m0-document-first-shadow.ts`：仅本地双canary的明确两备选比较，自动使用1次独立原子Reviewer并要求两个原文独立支持的侧，保持旧Reviewer、其它任务行为和所有审核门禁。
- 新建上述合同测试和四领域真实SSE验收入口 `scripts/assay-aqua-g3-source-applicability-4-domain-two-turn-20261120.ts`。
- 审核合同回归：`test-aqua-g3-atomic-reviewer-alternative-side`、`test-aqua-g3-reviewed-two-alternatives`、`test-aqua-g3-condition-contrast-review-handoff`、`test-aqua-g3-cloud-comparison-handoff` PASS（合同结果不计模型效果），API类型检查PASS。
- **未完成**：查明c3的具体程序化拒绝字段，修复确证错误的源→审核交接；修复真实History2增量审核，验证新信息能否改变判断；排除两次`answer_contract_invalid`；全新盲测及真实React页面独立验证到PASS。不能取消相关性审核或把通用原文升为个体诊断。
- 严守：无n8n V5/generation14更改、无Git reset/clean/stash/commit/push、无数据库迁移、无OAuth/Runner/registry更改、无正式API/UI部署。
