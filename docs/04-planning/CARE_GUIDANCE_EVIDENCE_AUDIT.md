# 养护指南动作与来源审计

最后验证：2026-10-27

## 结论

- 当前 canonical Care 为 34 篇 Antigravity Guides；203 条立即动作、禁止动作、观察/复查和下一步均已有显式候选来源绑定，但尚未完成人工/专家逐条签核。
- 8 类自查路径分别使用独立的立即动作、禁止动作和复查项。
- “水质浑浊”不再因缸内存在斗鱼而混入“增加躲避物”；躲避物只用于追咬、躲藏和领地问题。
- 安全换水改为先对新水除氯，不再把静置 24 小时当成可处理氯胺的通用方案。
- 死鱼处理删除未经诊断的自动药浴和主缸杀菌，改为移除、检查供氧/过滤/水质、隔离观察和必要时咨询水生动物兽医。

## 审核状态

| 状态 | 数量 | 说明 |
|---|---:|---|
| 已审核 | 0 | 只有显式登记审核人、审核时间和逐项核对的来源 ID 才能进入此状态。 |
| 待人工审核 | 203 条动作 | 页面显示候选来源；显式 candidate binding 与 AI 证据预审都不能替代专家逐项确认。 |

优先专项复核内容：

- 当前 **24 条 `review_required`** 高风险动作：药物、化学处理、剂量、治疗性温度/时长阈值优先于普通养护动作。
- `care_10`：白点病 Wave 1 已完成 AI 证据预审与内容纠偏；精确盐度/温度动作仍保持 `review_required`。
- `care_26` / `care_27`：Wave 2 已完成。没有把旧药方“审核通过”，而是删除缺乏直接权威支持的默认药浴/泻盐动作，改成诊断边界、环境支持、气泡病排查和专业检查后的针对治疗。
- 下一优先级：`care_13` 炸鳞/腹水，现仍同时包含 5 g/L 硫酸镁、28°C 和连续 5 天广谱抗菌药浴三类高风险主张。

其余动作仍处于待人工审核状态。AI 能用于查找、比对和发现冲突，但不得据此声称任何 action 已完成专家签核。

## 当前来源基线

- Merck Veterinary Manual：鱼类管理、水质、隔离、用药边界、日常健康与营养；并新增鱼类细菌病、眼病鉴别和水生系统气体过饱和/气泡病专项来源。
- FDA：Approved Aquaculture Drugs，用于约束 *Flavobacterium* 等水产药物的适应证、鱼种和给药途径边界，不把养殖鱼标签泛化成所有观赏鱼家庭药方。
- RSPCA：过滤、换水、除氯、温度和新缸循环。
- UF/IFAS Extension：海水缸基础管理、水生植物背景，以及白点病（Ich）疾病专文的诊断/治疗边界。

页面会在每条动作旁显示候选来源及审核状态，不用页尾泛化链接代替动作依据。只有专家完成逐项核对并写入显式审核登记后，状态才可变为“已审核”。

当前 binding integrity：203/203 canonical action ID 均绑定到精确 action text + candidate source IDs。`generate:care-evidence-bindings` 从 canonical action 直接重新执行 candidate discovery，不读取旧 binding 作为生成输入。运行时关键词匹配只用于发现 candidate；如果 Guide 文案变化、binding 缺失或绑定 source ID 无法解析，状态会降为 stale/heuristic，`audit:care-evidence` 必须失败，重新绑定前不得进入 `reviewed`。

## 自动门禁

```bash
npm run audit:care-evidence
npm run test:care-guidance
npm run test:care-guide-types
```

门禁检查：34 篇、203 条动作、203↔203 显式 binding 完整性、action text 一致性、来源 URL、显式审核登记、用户可见下一步、诊断路径串线、未经诊断的药浴/全缸杀菌文案，以及真实详情中的动作级来源链接。当前预期结果为 `0 reviewed / 203 pending`、25 条治疗动作 `review_required`。第 25 条为 `care_32:immediate:2` 甲硝唑药饵：此前药物识别正则漏掉 `甲硝唑 / metronidazole`，现已按既有“药物治疗必须显式 action review”规则 fail closed；这不代表该动作已获得事实审核。
