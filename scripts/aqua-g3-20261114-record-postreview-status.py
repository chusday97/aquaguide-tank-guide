#!/usr/bin/env python3
"""Evidence-only stage update for the 2026-11-14 local RDC G3 slice."""
from pathlib import Path
import json

report='evals/aquarium-qa/AQUA_20261114_G3_RDC_POSTREVIEW_SAFE_EXPLANATION_AND_FINAL_QA.md'
assert Path(report).is_file()
changes={
 'CURRENT_STATE.md': """## 2026-11-14 · RDC G3来源外解释审核局部修复，仍不达标
- 当前实际Git 2506项（238 tracked changed，2268 untracked）；旧1490已过期，未清理/提交/推送任何代码。
- 独立无来源原因审核按句识别：拒绝无证复杂专业机制和依赖已拒前句的「因此」，保留独立贴题的低风险常识解释；修正模型疑问条件被拼成「如果...是否?」。跨行为/植物/水面及临床安全负例RED→GREEN。
- 真实3135发现source_gap_singlepass.partial=true，但「有哪些原因」被问句分类标成fact导致最终QA意外PASS。已传递程序判定的partial信号，独立最终QA直接核对用户字面的因果需求，必须FAIL并在页面提示答复不完整。
- 真实椒草原因题3135 HTTP200、约8.8秒、页面「这次回答尚未覆盖你的全部问题」、后端FAIL码partial_causal_answer_not_complete，应用JS业务错误0；**仅证明诚实拒绝未完成，不代表答案质量PASS**。原有已审核来源问答5个实际3135回归PASS（408/87/62/69/64毫秒）。G3 BLOCKED/P1 FAIL/M0 FAILED，P2/P3未启动。证据 """+report+"""。
""",
 'BACKLOG.md': """## 2026-11-14 · G3局部质量修复与剩余单一阻断
- [x] 独立句级因果审核防止混合文本误放专业机制/误删独立安全解释，原子测试RED→GREEN；问号式条件不再生成「如果...是否...？」。
- [x] 对原因问答的partial投影，runner→SSE→终审→真实3135页面保持「内容未完成」，不能以HTTP200或标题/下一步字数刷质量PASS；旧已核来源5题真实浏览器回归PASS。
- [ ] 源外鱼群行为/水草变化仍只有单一模糊可能性；需要多方向贴题解释、如何区分及只读下一步，同时防止无源专业机制。下一轮以未参与修复的新设备/植物/鱼行为+真实追问全部QA PASS验收，不放宽安全。
- [ ] 工作区2506改动仅完成只读构成核查，尚未整合/提交/清理，保持所有文件不变。
""",
 'ACCEPTANCE.md': """### 2026-11-14 · 句级审核局部GREEN，不得关闭G3
- 原子正反：先出现无证专业机制+后续独立低风险常识，只保留独立可用句；错误指代续句拒绝；无实体操作/虚构事实。通用安全回归PASS。
- 真实3135新椒草问题约8.8秒：HTTP200有正文，但只留1条模糊原因，用户明确看到回答未完整提示；后台status=FAIL、partial_causal_answer_not_complete，0应用JS业务错误；旧已核来源5题重新在3135 PASS。**这不是源外完整回答质量通过。**
- G3 BLOCKED/P1 FAIL/M0 FAILED，P2/P3 NOT_STARTED，Production BLOCKED。证据 """+report+"""。
""",
 '.ai/CHANGELOG.md': """## 2026-11-14 · RDC G3后审核解释保留/最终质量判定
- 源外原整段错误放行无证机制与有用后段的问题，按独立句子审查，禁止专业因果和依赖已拒前句的指代，保留低风险可能性；RED→GREEN。纠正「如果该行为是否...」病句。
- 真实3135发现植物问「有哪些原因」被fact分类后虽原投影partial仍QA PASS；增加独立用户因果意图终审和partial传递，使后端FAIL+页面提示未完成。13xx分钟前的旧通过不视为新成功；真实新椒草问答仍一个笼统可能性需继续修；旧5题来源问答回归PASS，G3仍阻断。报告 """+report+"""，无远程改动。
"""
}
for file,paragraph in changes.items():
 p=Path(file);s=p.read_text();head=s.splitlines()[0]+'\n'
 assert s.startswith(head)
 if paragraph.splitlines()[0] not in s:
  p.write_text(s.replace(head,head+'\n'+paragraph+'\n',1))
 print('UPDATED',file)
p=Path('.ai/ACTIVE_STAGE_CONTRACT.md');s=p.read_text()
begin='<!-- AQUA_RAG_M0_ACTIVE_CHAIN_V1_START'
end='AQUA_RAG_M0_ACTIVE_CHAIN_V1_END -->'
a,b=s.split(begin,1);payload,c=b.split(end,1)
d=json.loads(payload.strip().removesuffix('-->').strip())
assert d['activeGate']=='G3_GROUNDED_GENERATION' and d['parentStatus']=='FAILED' and d['productionStatus']=='BLOCKED'
g=next(g for g in d['gates'] if g['id']==d['activeGate'])
assert g['status']=='BLOCKED'
d['updated']='2026-11-14'
d['firstDivergence']='2026-11-14 RDC真实Git2506（238 tracked changed/2268 untracked，未清理）。G3源外多句草稿整段误放无证神经/生理机制，或整段误删安全后句，已通用句级独立因果审查RED→GREEN。第二处实际错误：source_gap_singlepass.partial=true但用户问「有哪些原因」被question obligation误分类fact，最终质量意外PASS。修复程序partial信号传递及独立字面原因需求兜底，真实3135椒草问题8.8s页面明确提示答复未完成、后台status=FAIL；仍仅模糊单原因，G3整体BLOCKED。已有可信来源5项3135回归PASS。证据 '+report
g['scope']='已按句安全审查专业机制/保留独立低风险后句、纠正模型疑问条件，并确保实际用户明确因果请求partial不得终审PASS。新植物真实3135只证实失败诚实可见，不能当优质回答；原已核来源5项回归PASS。G3仍BLOCKED/P1 FAIL，专业专家签核和全域性能尚未完成。'
if not any(x.get('path')==report for x in g['evidence']):
 g['evidence'].insert(0,{'path':report,'kind':'real_failure_report','result':'FAIL'})
d['nextTask']['action']='冻结本轮句级独立安全审核、已拒机理的指代句不准搭便车、最终原因partial不得QA PASS及原可信来源5题回归。下一轮唯一目标是使无直接来源的新鱼群行为、植物、设备问题产生多条互相可区分的有用低风险解释和只读核对依据，不放行无证具体生理/化学机制、不为鱼种增预制回复。针对全新未修复题及真实history2在3135记录模型原句→审核决策→最后可见内容；所有产品内容质量全PASS后再考虑P2/P3。现有2506改动全部保留不批量删除、不提交/推送。'
d['nextTask']['acceptance']='新跨鱼行为/植物/设备原因+真实history2全新3135用户可见答复不仅HTTP200且内容完整：多条有区分价值的低风险条件解释或已核知识、符合现象的只读下一步；未确认个体病因和机制不编造、专业来源不能伪引、实体操作不得越权、错误partial明确FAIL；全域通过才关闭G3并启P2/P3。'
p.write_text(a+begin+'\n'+json.dumps(d,ensure_ascii=False,indent=2)+'\n'+end+c)
print('ACTIVE',d['activeGate'],g['status'],'evidence',len(g['evidence']))
