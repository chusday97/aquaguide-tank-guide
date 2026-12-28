import assert from 'node:assert/strict'
import {buildAquaV2ContextualRetrievalQuery as rewrite} from '../apps/api/src/aquarium-qa-v2-dialogue-query'
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow'
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline'
const u=(content:string)=>({role:'user' as const,content})
const a=(content:string)=>({role:'assistant' as const,content})
const q1='迷你鹦鹉鱼为什么不产卵？'
const q2='两条已经一起守罐了，但一直没有见到卵。'
const q3='我昨天看到了鱼卵，今天不见了，那现在该怎么做？'
assert.equal(rewrite(q1,[]),q1)
assert.equal(rewrite(q2,[u(q1),a('先观察')]),'迷你鹦鹉鱼；'+q2)
assert.equal(rewrite(q3,[u(q1),a('先观察'),u(q2),a('那先区分是否真的产卵')]),'迷你鹦鹉鱼；'+q3)
assert.equal(rewrite('那它怎么样？',[u(q1),a('孔雀鱼的情况可能不同')]),'迷你鹦鹉鱼；那它怎么样？','assistant-invented species cannot be used')
assert.equal(rewrite('孔雀鱼最近不吃食怎么办？',[u(q1),a('上一轮回答')]),'孔雀鱼最近不吃食怎么办？','explicit new species')
assert.equal(rewrite('我的过滤器出水变小怎么办？',[u(q1),a('上一轮回答')]),'我的过滤器出水变小怎么办？','standalone new aquatic topic')
assert.equal(rewrite('那我想写一份旅游攻略',[u(q1),a('上一轮回答')]),'那我想写一份旅游攻略','unrelated topic')
assert.equal(rewrite('那它呢？',[u(q1),a('上一轮回答'),u('我想写简历'),a('好的')]),'那它呢？','cannot jump across unrelated topics')
assert.equal(rewrite(q3,[u(q1)]),q3,'must require completed prior turn')
let query=''
const events=[]
for await(const e of runAquaV2Shadow({question:q3,history:[u(q1),a('...'),u(q2),a('...')]},{
 retrieve:(q)=>{query=q;return []},assessEvidence:async()=>[],
 stream:async function*(){yield '之前已经看到鱼卵，现只能谨慎解释它为什么消失。'},
}))events.push(e)
assert.equal(query,'迷你鹦鹉鱼；'+q3,'actual RAG retriever must receive continued subject')
assert.equal(events.find(e=>e.type==='result')?.type,'result')
// Real Qwen 3-turn browser failure 2026-11-07: turn2 retrieved Sewellia,
// turn3 retrieved Danio even though the user's species remained neon tetra.
const n1='红绿灯鱼的社交习性是什么？'
const n2='我已经有五条了，鱼缸空间不大，是不是应该马上再买三条？'
const n3='如果暂时不加鱼，我先观察什么能降低风险？'
const h2=[u(n1),a('根据现有资料，红绿灯鱼建议成群饲养。')]
const h3=[...h2,u(n2),a('先结合鱼缸空间判断，不宜盲目加鱼。')]
assert.equal(rewrite(n2,h2),'红绿灯鱼；'+n2,'stocking follow-up must inherit user-confirmed species')
assert.equal(rewrite(n3,h3),'红绿灯鱼；'+n3,'subsequent elliptical follow-up must not lose species via intermediate generic text')
for(const q of [rewrite(n2,h2),rewrite(n3,h3)]){
 const results=runAquariumKeywordBaseline(q).results.slice(0,10)
 assert.ok(results.some(hit=>hit.unit.id==='species:sp_0431:socialBehavior'),
  'follow-up retrieval must retain actual neon-tetra reviewed social knowledge')
 assert.ok(!results.slice(0,5).some(hit=>hit.unit.id==='species:sp_0045:socialBehavior'),
  'another species must not outscore the established subject in leading candidates')
}
assert.equal(rewrite('我的过滤器出水变小怎么办？',h2),'我的过滤器出水变小怎么办？',
 'standalone filter-maintenance query cannot inherit unrelated fish-specific scope')
assert.equal(rewrite('我的鱼缸今天水变绿了',h2),'我的鱼缸今天水变绿了',
 'water-care topic must not silently inherit unrelated social-behavior evidence')
assert.equal(rewrite('孔雀鱼最近不吃食怎么办？',h2),'孔雀鱼最近不吃食怎么办？',
 'explicit new species always wins')
// Validate the *actual V2 candidate allowlist*, not only the query string.
// A reviewed fact belonging to a different fish must not occupy the first
// five source slots during these neon-tetra follow-ups.
for(const [currentQuestion,history] of [[n2,h2],[n3,h3]] as const){
 let candidateIds:string[]=[]
 for await(const event of runAquaV2Shadow({question:currentQuestion,history:[...history]}, {
  enableExternalSearch:false,assessEvidence:async(_q,candidates)=>{
   candidateIds=candidates.map(x=>x.knowledgeId)
   return []
  },verifyClaims:async()=>[],
  stream:async function*(){yield '先结合现有鱼群和鱼缸条件观察，不要盲目调整。'},
 })){
  assert.notEqual(event.type,'error','retrieval-only V2 smoke must not raise an error')
 }
 assert.ok(candidateIds.includes('species:sp_0431:socialBehavior'),
  'actual V2 model evidence slots must include the correct fish and attribute')
 assert.ok(candidateIds.every(id=>!id.startsWith('species:')||id.startsWith('species:sp_0431:')),
  'reviewed source slots cannot silently switch to a different species')
}
console.log('AQUA_V2_DIALOGUE_QUERY_CONTEXT_REGRESSION_PASS')
