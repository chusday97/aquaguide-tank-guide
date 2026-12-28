import assert from 'node:assert/strict';
import {resolveAquaProductSupport} from './aqua-rag-m0-product-support';
import {taskRoutes} from '../src/services/navigation/task-routes';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
assert.equal(resolveAquaProductSupport('混养怎么看')?.route,taskRoutes.compatibility.home);
assert.equal(resolveAquaProductSupport('养护指南在哪个页面')?.route,taskRoutes.care.home);
assert.equal(resolveAquaProductSupport('怎么把鱼加入我的鱼缸')?.route,taskRoutes.aquarium.home);
assert.equal(resolveAquaProductSupport('物种图鉴怎么用')?.route,taskRoutes.encyclopedia.browse);
assert.equal(resolveAquaProductSupport('我的鱼缸现在有几条鱼？')?.intent,'private_data_denied');
assert.equal(resolveAquaProductSupport('我收藏了哪些物种？')?.intent,'private_data_denied');
const catalog=resolveAquaProductSupport('图鉴里有没有收录极火虾？');
assert.equal(catalog?.intent,'public_catalog_lookup');
assert.ok(catalog?.route?.includes('sp_0001'));
assert.ok(catalog?.answer.includes('目录存在不等于养护字段已获专家审核'));
assert.equal(resolveAquaProductSupport('我现在养了哪些鱼？')?.intent,'private_data_denied');
assert.equal(resolveAquaProductSupport('我的收藏里有没有极火虾？')?.intent,'private_data_denied');
const missing=resolveAquaProductSupport('图鉴是否收录一条并不存在的神秘鱼123？');
assert.equal(missing?.intent,'public_catalog_lookup');
assert.ok(missing?.answer.includes('不能据此断言数据库没有'));
for(const input of [
 '我的鱼缸水发白是什么原因？','鱼缸过滤器声音大怎么办？',
 '水草叶片发黄是什么原因？','鱼缸如何用药？','加药要多少剂量？'
])assert.equal(resolveAquaProductSupport(input),null,'care risk must retain RAG/safety router: '+input);
assert.equal(resolveAquaProductSupport('孔雀鱼和灯鱼可以混养吗，怎么看？'),null,
 'mix verdict cannot be replaced with a feature navigation answer');
const unknown=resolveAquaProductSupport('怎么找你们没开发的自动卖鱼功能');
assert.equal(unknown,null,'unknown feature never synthesized');
const prior=process.env.AQUA_PRODUCT_HELPDESK_CANARY;
process.env.AQUA_PRODUCT_HELPDESK_CANARY='1';
let modelCalls=0;
try{
 const runner=createAquaM0TypedRunner({generate:async()=>{modelCalls++;throw Error('unexpected model');}});
 const ask=async(question:string)=>{
  const rows=[];for await(const event of runner({question,history:[],context:{selectedSpeciesIds:[]} } as any))rows.push(event);
  return rows;
 };
 const feature=await ask('混养在哪里查看？');
 assert.ok(feature.some(e=>e.type==='result'&&e.text.includes(taskRoutes.compatibility.home)));
 assert.equal(modelCalls,0);
 const data=await ask('我的鱼缸里现在有几条鱼？');
 assert.ok(data.some(e=>e.type==='result'&&e.text.includes('不能直接查询或猜测')));
 assert.equal(modelCalls,0,'no user-record query or model guessing');
 const catalogEvents=await ask('图鉴里有没有收录极火虾？');
 assert.ok(catalogEvents.some(e=>e.type==='result'&&e.text.includes('sp_0001')));
 assert.equal(modelCalls,0);
 console.log('AQUA_SMART_HELPDESK_REAL_ROUTE_AND_PRIVATE_FAIL_CLOSED_PASS');
}finally{if(prior===undefined)delete process.env.AQUA_PRODUCT_HELPDESK_CANARY;
 else process.env.AQUA_PRODUCT_HELPDESK_CANARY=prior;}
