import assert from 'node:assert/strict';
import {createAquaUnifiedM0Runner} from './aqua-rag-m0-unified-slice';
import {parseM0ClaimAudit} from './aqua-rag-m0-claim-audit';

const firstQuestion='鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？';
const followup='补充：过滤器出水正常，但这群鱼还是持续喘气，能直接判断就是缺氧吗？';
const initial=JSON.stringify({
 answer:'过滤器出水正常并不代表所有情况都安全，也不能直接认定是缺氧。',
 context:'气体过饱和导致气泡病可能造成持续喘气，氨氮中毒也可能同时存在。',
 followUp:'现在有没有水质读数？'
});
const revised=JSON.stringify({
 answer:'过滤器出水正常仍不能单凭这一点断定氧气充足，也不能把这群鱼的持续喘气直接确诊为缺氧。',
 context:'持续在水面喘气可能与供氧不足或水质问题有关，现有资料不足以进一步锁定病因。',
 followUp:'有最近的氨或亚硝酸盐检测结果吗？'
});
const issue=JSON.stringify({unsupported:[
 {quote:'气体过饱和导致气泡病',reason:'来源只有缺氧与水质异常，没有气泡病的病因证据'},
 {quote:'氨氮中毒',reason:'来源没有具体氨中毒的诊断根据'}
]});
assert.equal(parseM0ClaimAudit(issue,JSON.parse(initial).answer,JSON.parse(initial).context)?.issues.length,2);
const denied='但这并不直接等同于氨氮中毒。';
const deniedAudit=JSON.stringify({unsupported:[{quote:denied,reason:'来源没有直接讨论该病名'}]});
assert.equal(parseM0ClaimAudit(deniedAudit,denied,'',firstQuestion)?.issues.length,0,'denial of user-proposed diagnosis is not a new positive diagnosis');
assert.equal(parseM0ClaimAudit(deniedAudit,denied,'','用户只问缺氧')?.issues.length,1,'unrequested diagnosis name is never silently exempted');
assert.equal(parseM0ClaimAudit(JSON.stringify({unsupported:[{quote:'从未出现在回答中的句子',reason:'这是编造的审核目标'}]}),'原文','正文'),null);

const history=[
 {role:'user' as const,content:firstQuestion},
 {role:'assistant' as const,content:'鱼群浮头是紧急信号，先确保现有供氧正常。'}
];
const execute=async(alwaysBad=false)=>{
 let modelCalls=0;const traces:unknown[]=[];
 const runner=createAquaUnifiedM0Runner({
  enableClaimAuditPilot:true,
  generate:async(messages)=>{
   modelCalls++;
   const sys=messages[0]?.content||'';
   if(sys.includes('独立主张-证据范围核查员')){
    if(modelCalls===2||alwaysBad)return issue;
    return JSON.stringify({unsupported:[]});
   }
   if(sys.includes('独立的来源约束自然语言回答器'))return revised;
   return initial;
  },
  onTrace:trace=>traces.push(trace),
 });
 const events=[];for await(const event of runner({question:followup,history}))events.push(event);
 return{events,modelCalls,traces};
};
const pass=await execute();
assert.equal(pass.modelCalls,4,'draft audit repair audit');
const result=pass.events.find(x=>x.type==='result');
assert.ok(result&&result.type==='result');
assert.match(result.text,/过滤器出水正常/);
assert.doesNotMatch(result.text,/气泡病|气体过饱和/);
assert.match(result.text,/供氧不足或水质问题/);
assert.equal(pass.events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
assert.ok(pass.traces.some(x=>JSON.stringify(x).includes('after_repair')));
const red=await execute(true);
assert.equal(red.modelCalls,4);
assert.ok(red.events.some(e=>e.type==='error'&&e.code==='answer_contract_invalid'));
assert.ok(!red.events.some(e=>e.type==='result'||e.type==='token'),'unsupported clinical claims cannot stream');

console.log('AQUA_M0_UNIFIED_CLAIM_SCOPE_LOCAL_PASS',{
 revisedComplete:true,
 claimScoped:true,
 noUnsupportedOutput:true,
 userContextPreserved:true,
 noPromotionOfPending:true,
 scienceReview:'PENDING',
});
