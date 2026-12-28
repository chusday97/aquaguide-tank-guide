/** G3 cross-turn USER-owned visible-result segmentation.
 * This module ONLY identifies verbatim candidate clauses for independent
 * Reviewer comparison. It neither supplies biological facts nor authorizes
 * positive/negative causal conclusions. No domain or species keyword table. */
export function extractAquaG3ReportedResultClauses(
 currentUser:string,priorUserFacts:readonly string[]=[]
):readonly string[]{
 const bare=currentUser.replace(/^(?:补充(?:说明)?|更新|刚才)[：:]?\s*/u,'');
 const clauses=bare.split(/[，,。；;？！?！\n]/u).map(x=>x.trim())
  .filter(x=>(x.match(/[\p{Script=Han}]/gu)?.length??0)>=4
   &&x.length<=85)
  // Segmentation may isolate an elapsed-time marker or a meta-question.
  // Neither is a physical result to compare with an English publisher
  // cause→outcome claim. Keep the user's actual observable clauses literal.
   .filter(x=>!/^(?:[一二三四五六七八九十两零\d]+(?:个)?(?:秒|分钟|小时|天|周|月|年)(?:前|后|内|左右)?|今天|昨天|前天|早上|晚上)$/u.test(x))
   .filter(x=>!/(?:这(?:个|些|几(?:个|项))|新(?:的)?)?(?:观察|现象|结果).{0,24}(?:更符合|更支持|更削弱|哪(?:一)?种|哪些解释|怎么判断|如何判断)|^(?:哪些|哪种|哪一个|哪一项).{0,22}(?:判断|解释|支持|削弱|排除|确定)/u.test(x))
  // A question, a planned/declined operation, or the fact that no
  // measurements were taken is not a newly observed physical result.
   .filter(x=>!/(?:怎么(?:看|理解|区分|判断)|如何(?:区分|判断|理解)|什么(?:原因|意思|影响|证据)|哪(?:些|种)(?:原因|解释|可能)|是否(?:可以|能够|足以)|能(?:否|不能)?(?:排除|确诊|说明|支持|削弱)|(?:支持|削弱|排除|证明|解释|判断|意味着|说明).{0,12}(?:什么|哪(?:些|种|个)|吗$)|该怎么|我(?:暂时)?不(?:想|打算)|(?:还没(?:有)?|没有|未曾)(?:测|核对|检测|记录)过?|无法确认|没法确认|吗$)/u.test(x))  .filter(x=>!priorUserFacts.some(p=>p.includes(x)));
 return[...new Set(clauses)].slice(0,5);
}
