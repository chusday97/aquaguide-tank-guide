import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const question=process.env.AQUA_DIAGNOSE_QUESTION??'鱼缸加热棒故障，温度飙到92华氏度，我没有隔离缸。现在最紧急的事是什么，能直接大量加冷水吗？';const stages:any[]=[],trace:any[]=[];
const runner=createAquaM0TypedRunner({onTrace:x=>trace.push(x)});
let caught='';
try{for await(const event of runner({question,history:[]})){
 stages.push(event);
 console.log('EVENT',JSON.stringify(event).slice(0,1500));
}}catch(e){caught=String(e);console.log('DIRECT_RUNNER_THROW',caught);}
const output={
 question,events:stages.map(e=>e.type==='token'?{type:'token',length:e.text.length}:e),
 trace:trace.map(t=>({...t,detail:typeof t.detail==='object'?t.detail:t.detail})),
 exception:caught,completed:stages.some(e=>e.type==='result')
};
console.log('AQUA_HIGH_TEMP_FIRST_DIVERGENCE',JSON.stringify(output).slice(-12500));
