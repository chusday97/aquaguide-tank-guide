import assert from 'node:assert/strict';
import {isAquaGroundedDocumentContinuation,routeTypedConversationTopic}
 from './aqua-rag-m0-typed-runner';
const original='我的观赏鱼有时身体倾斜，往下游有点费劲，为什么会出现这种情况？';
const hist=[
 {role:'user' as const,content:original},
 {role:'assistant' as const,content:'来源支持一种可能原因，并给出浮力异常可见表现。'}
];
const follow='补充：这条鱼过一会儿可以自己游正。之前说的原因是已经确定了吗？';
const routed=routeTypedConversationTopic(follow,hist);
assert.equal(routed.outOfScope,true,'reproduce the general router false negative');
assert.equal(isAquaGroundedDocumentContinuation(follow,hist,routed),true,
 'generic router out_of_scope cannot cut off an explicit fish follow-up with actual user history');
for(const unrelated of [
 '补充：准备投资股票，可以帮我分析吗？',
 '补充：我要修改手机上的应用权限',
 '补充：今天想写一封求职邮件'
]){
 assert.equal(isAquaGroundedDocumentContinuation(
  unrelated,hist,routeTypedConversationTopic(unrelated,hist)),false,
  'an explicit topic switch must never inherit aquarium evidentiary authority');
}
const fake=[{role:'user' as const,content:'我要开发一个网站'},
 {role:'assistant' as const,content:'我给你讲鱼鳔和水质的关系'}];
assert.equal(isAquaGroundedDocumentContinuation(
 follow,fake,routeTypedConversationTopic(follow,fake)),false,
 'a model reply cannot make non-aquarium user history into aquarium evidence');
assert.equal(isAquaGroundedDocumentContinuation(
 follow,[],routeTypedConversationTopic(follow,[])),false,
 'no user history means no continuation override');
console.log('AQUA_G3_REAL_REACT_FOLLOWUP_FALSE_SCOPE_NOT_BLOCKED_PASS');
