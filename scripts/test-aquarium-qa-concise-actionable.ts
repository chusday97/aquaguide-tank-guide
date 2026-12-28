import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian as external} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>external(q,{fetchImpl:async()=>{throw Error('offline source');}}),
 generator:async()=>{throw Error('offline model');},
 knowledgeGapRecorder:async()=>undefined,
});
const cases=[
 {question:'迷你鹦鹉鱼不生娃',limit:370,needs:[/繁殖迹象/u,/清理.{0,8}洞|清理洞|洞壁/u,/追|赶/u,/拒食|受伤/u,/鱼卵/u,/鱼苗/u]},
 {question:'两条迷你鹦鹉鱼一直互相追逐不生娃',limit:275,needs:[/持续追逐/u,/躲|拒食/u,/安全隔离|隔离/u,/共同守洞|清理/u]},
 {question:'迷你鹦鹉鱼两条一起守着陶罐，但不生娃',limit:275,needs:[/共同|同一个/u,/陶罐/u,/清理|鱼卵/u,/赶|追|驱/u]},
 {question:'迷你鹦鹉鱼下了蛋但没有小鱼',limit:245,needs:[/已.{0,3}产卵|已经看到鱼卵/u,/卵.{0,14}变化|卵.{0,14}消失/u,/守护|干扰/u]},
 {question:'迷你鹦鹉鱼出现过鱼苗却不见了',limit:235,needs:[/鱼苗/u,/存活|后续/u,/过滤吸入口|藏/u]},
] as const;
for(const c of cases){
 const result=await ask(c.question);
 assert.equal(result.answerMode,null,c.question);
 assert.ok(result.answer.length<=c.limit,c.question+' too verbose: '+result.answer.length);
 assert.doesNotMatch(result.answer,/已经识别为|下面按可见迹象分阶段排查|不知道水温、pH也能先观察|该人工品系的具体繁殖条件尚未独立审核/u);
 for(const re of c.needs)assert.match(result.answer,re,c.question);
 assert.equal((result.answer.match(/追问：/gu)||[]).length,1,c.question);
 assert.ok(result.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
 assert.equal(result.grounding.externalEvidenceIds.length,0);
 assert.doesNotMatch(result.answer,/肯定不育|一定是公母配错|升到\\d+度|必须下药/u);
}
const urgent=await ask('迷你鹦鹉鱼互相追咬受伤不生娃');
assert.match(urgent.answer,/先安全隔开|立即制止/u);
assert.match(urgent.answer,/伤情|受伤/u);
const sourced=await ask('红绿灯鱼怎么繁殖');
assert.equal(sourced.answerMode,'kb_answer');
console.log('QA_CONCISE_ACTIONABLE=PASS five concise, distinct cases, exact source boundaries, urgent and reviewed controls');
