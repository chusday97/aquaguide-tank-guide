import assert from 'node:assert/strict';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const sample=['孔雀鱼头部变大，嘴巴张大','水草老叶黄了，新叶正常，可能是什么原因？','鱼缸过滤器出水变弱，可能哪里出了问题？'];
for(const question of sample){
 let prompt='',last='';
 for await(const e of runAquaV2Shadow({question},{
  retrieve:()=>[],assessEvidence:async()=>[],
  stream:async function*(messages){
   prompt=messages[0].content;
   yield '**初步判断：**先区分持续异常还是短暂表现。\n\n**可能原因：**\n- **可能性一：**如果伴随呼吸急促，考虑水环境或鳃部问题。\n- **可能性二：**如果仅局部肿胀，考虑口部损伤。\n- **可能性三：**如果很快恢复且正常吃食，可能是短暂行为。\n\n**怎么区分：**观察是否持续张嘴。';
  }
 })){
  if(e.type==='result')last=e.text;
 }
  assert.ok(prompt.includes('用户问原因、变化、异常或可能性时')&&prompt.includes('1–2个解释方向')&&prompt.includes('可见线索'),'current prompt must prioritize conditional causes and observable discriminators before generic actions'); assert.ok(!prompt.includes('第一句直接回答；再简述原因和最优先的1-2个操作'),'must remove instruction that forces action-list regardless of intent');
 assert.ok(last.includes('可能原因'),'safe candidate explanations should not be deleted');
}
const factual='红绿灯鱼至少需要几条一起养？';
let factualPrompt='';
for await(const _ of runAquaV2Shadow({question:factual},{
 retrieve:()=>[],assessEvidence:async()=>[],
 stream:async function*(messages){factualPrompt=messages[0].content;yield '**直接回答：**建议在条件允许的适合鱼缸中保持合适群体。'}
})){}
assert.ok(factualPrompt.includes('事实数量')||factualPrompt.includes('事实型'),'factual question should not force cause hypotheses');
console.log('V2_CAUSE_FIRST_INTENT_ROUTING_CONTRACT_PASS');
