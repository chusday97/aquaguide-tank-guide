import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const input='evals/aquarium-qa/AQUA_CARE_07_19_24_CURRENT_SHA_79_SCIENCE_REVIEW_PACKET_20261111.json';
const data=JSON.parse(readFileSync(input,'utf8'));
const rows=data.rows.filter((r:any)=>r.reviewerPriority==='high');
assert.equal(rows.length,23);
const out=[
 '# Aqua Care 高风险主张：独立专业审核工作清单',
 '',
 '当前本地指南版本，非审核通过清单。以下23条均未取得专业签核、材料商业授权或执行操作许可。',
 '',
 '审核对象：绿水UV与电气、过滤设备维护、白便与疾病诊断/用药。',
 '请具备相关专业资格的审核者逐条检查原始全文的上下文、系统/鱼种适用范围、来源版本与版权许可；机器判断不可充当专家审核。',
 '完成科学审核也不直接授权加药、加鱼或带电操作，仍需独立安全规则。',
 '',
 '## 签核字段规范',
 '',
 '逐条记录审核人员真实身份及资质、审核日期、文案SHA、独立原文段落定位、支持/部分支持/不支持判断、必要修订、适用鱼种和设备、版权许可、操作规则的另行审查状态。缺失字段不能默认填通过。',
 ''
];
for(const topic of ['care_07','care_19','care_24']){
 const title=topic==='care_07'?'绿水与UV设备':topic==='care_19'?'过滤器与滤材':'白便、疾病诊断和用药';
 const list=rows.filter((x:any)=>x.topicId===topic);
 out.push('## '+title+'（'+list.length+'条）','');
 for(const c of list){
  out.push('### '+c.claimId,'',
   '- 当前中文主张：'+c.revisedAtomicStatement,
   '- 需确认的条件：'+(c.sourceGapOrRestriction??'原文范围与适用条件待核验'),
   '- 引用候选：'+(c.evidence.length?c.evidence.map((v:any)=>'['+v.id+']('+v.url+') SHA '+v.originalBodySha256.slice(0,14)+'…').join('；'):'无对应已核对原文，需补证'),
   '- 当前文案SHA：'+c.currentActionSha256,
   '- 审核结果：待评估；审核者：待签；时间：待填；许可：待确认；执行授权：否',
   '');
 }
}
out.push('## 其余优先队列','','17条操作、79个候选主张中，另有'+(79-rows.length)+'条普通优先级待完成逐条科学审查，均为HOLD。','',
 '机器审核源数据：'+input);
writeFileSync('evals/aquarium-qa/AQUA_CARE_79_HIGH_RISK_EXPERT_SIGNOFF_CHECKLIST_20261111.md',out.join('\n')+'\n');
console.log('AQUA_HIGH_RISK_23_EXPERT_HANDOFF_PREPARED_NOT_SIGNED',
 JSON.stringify({claims:rows.length,topicCounts:Object.fromEntries(['care_07','care_19','care_24'].map(t=>[t,rows.filter((r:any)=>r.topicId===t).length]))}));
