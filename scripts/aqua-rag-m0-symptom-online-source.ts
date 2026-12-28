/**
 * Generic, opt-in online evidence for NEW visible fish symptoms.
 * Reuses the existing source-search -> original page -> verbatim quote ->
 * host tier / direct-support gate. No question-specific illness templates.
 * Automated extraction does NOT confer independent veterinary sign-off.
 */
import type {AquariumQaNetworkRuntimeResult} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {resolveAquariumExternalSourceTrust} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {findUnauthorizedOpenTaskActions} from './aqua-rag-m0-open-task-authority';
export type SymptomEvidenceProjection={answer:string;sources:Array<{id:string;title:string;url:string;quote:string}>};
const actionText=/(?:加药|下药|投药|用药|药浴|盐浴|剂量|浓度|立即隔离|捞鱼|停泵|停氧|断电|升温|降温|换水.{0,8}(?:%|％|比例)|开机维修|拆机|用药治疗)/u;
const definitiveDiagnosis=/(?:肯定|确诊|一定|必然|确认|就是|证实).{0,15}(?:感染|病|病原|细菌|真菌|寄生虫)/u;
export function projectOriginalCheckedSymptomSources(
 question:string,network:AquariumQaNetworkRuntimeResult,
):SymptomEvidenceProjection|null{
 if(!question.trim()||network.runtime.outcome.status!=='supported'
  ||network.providerDiagnostics.status!=='completed')return null;
 const chosen=network.runtime.evidence.filter(e=>
  e.queryRelevance==='direct'&&e.claimSupport==='supports'
  &&e.sourceOrigin==='external_ephemeral'&&e.authorityUse==='citation_only'
  &&e.reviewStatus==='unknown'&&(e.sourceTier==='authoritative'||e.sourceTier==='trusted')
  &&['authoritative','trusted'].includes(resolveAquariumExternalSourceTrust(e.source).tier)
  &&e.evidenceText.length>=16&&e.claim.length>=8&&e.claim.length<=500
  &&!actionText.test(e.claim)&&!definitiveDiagnosis.test(e.claim)
  &&findUnauthorizedOpenTaskActions(e.claim).length===0
 ).filter((row,i,all)=>all.findIndex(x=>x.source.url===row.source.url)===i).slice(0,2);
 if(!chosen.length)return null;
 const sources=chosen.map(x=>({id:x.source.id,title:x.source.title,
  url:x.source.url,quote:x.evidenceText}));
 const statements=chosen.map((x,i)=>'- '+x.claim.replace(/\[S\d+\]/gu,'')
  +' [S'+(i+1)+']（一般资料，不是对这条鱼的确诊）');
 return{sources,answer:[
  '结论：这类鱼体异常可能有不同原因。以下只列出本次检索到原始网页段落支持的一般解释方向，不能据此认定你这条鱼患了哪种疾病。',
  '可核对的资料（非确诊）：\n'+statements.join('\n'),
  '下一步：记录异常的实际形态、分布部位以及范围是否扩大，观察呼吸和游姿是否出现新的变化；没有报告的症状不作为已有事实。',
  '需要及时求助的情况：出现呼吸困难、持续失衡、迅速恶化或多条鱼同时异常时，及时咨询水生动物兽医。',
  '来源说明：网页原始摘录通过自动匹配，中文解释和具体物种适用性尚待独立科学复核；不授予药物、隔离或其他治疗操作许可。',
 ].join('\n')};
}
