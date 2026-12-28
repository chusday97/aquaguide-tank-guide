/**
 * Real loopback HTTP/SSE + Ollama/KB/claim verification smoke (no mocks).
 * Run: node --import tsx scripts/validate-aqua-v2-local-http-sse-real.ts
 */
import assert from 'node:assert/strict';
import express from 'express';
import {serveAquaV2ShadowSse} from '../apps/api/src/aquarium-qa-v2-shadow-sse';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
type Message={role:'system'|'user'|'assistant';content:string};
const MODEL='qwen3.5:9b';
let modelCalls=0;
const callKinds:string[]=[];
const native=async(messages:Message[],kind:string,json=false,tokens=850)=>{
  modelCalls++;callKinds.push(kind);
  const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({model:MODEL,messages,stream:false,think:false,
      ...(json?{format:'json'}:{}),options:{temperature:0.1,num_predict:tokens}}),
    signal:AbortSignal.timeout(105000)});
  const payload=await response.json() as {message?:{content?:string}};
  if(!response.ok||!payload.message?.content?.trim())throw Error('OLLAMA_UNAVAILABLE_OR_EMPTY_'+response.status);
  return payload.message.content;
};
const assessEvidence=async(question:string,candidates:readonly {id:string;knowledgeId:string;topic:string;text:string}[])=>{
  if(!candidates.length)return [];
  const subset=candidates.slice(0,8).map(({id,knowledgeId,topic,text})=>({id,knowledgeId,topic,text}));
  const raw=await native([{role:'system',content:'严格判断检索候选与问题所问物种、具体属性是否直接相关。只输出JSON对象 {"relevant_ids":["S1"]}；不同属性不能入选，不确定则空。'},
    {role:'user',content:JSON.stringify({question,candidates:subset})}],'relevance',true,400);
  let ids:unknown;try{ids=(JSON.parse(raw) as {relevant_ids?:unknown}).relevant_ids}catch{return []}
  const allow=new Set(subset.map(x=>x.id));
  return Array.isArray(ids)?ids.filter((id):id is string=>typeof id==='string'&&allow.has(id)):[];
};
const verifyClaims=async(claims:readonly {segmentIndex:number;sourceId:string;text:string}[],
  sources:readonly {id:string;knowledgeId:string;text:string}[])=>{
  if(!claims.length)return [];
  const raw=await native([{role:'system',content:'严格逐句核实：只有source文本中连续至少8个字符的原文quote确实支持claim全部主张时才supported:true，不确定返回false。仅输出JSON {"checks":[{"segmentIndex":0,"sourceId":"S1","supported":false,"quote":""}]}。'},
    {role:'user',content:JSON.stringify({claims,sources:sources.map(({id,knowledgeId,text})=>({id,knowledgeId,text}))})}],
    'verify',true,550);
  let checks:unknown;try{checks=(JSON.parse(raw) as {checks?:unknown}).checks}catch{return []}
  return Array.isArray(checks)?checks.filter((v):v is {segmentIndex:number;sourceId:string;supported:boolean;quote:string}=>{
    if(!v||typeof v!=='object')return false;
    const x=v as Record<string,unknown>;
    return Number.isInteger(x.segmentIndex)&&typeof x.sourceId==='string'
      &&x.supported===true&&typeof x.quote==='string'&&x.quote.length>=8
      &&sources.some(s=>s.id===x.sourceId&&s.text.includes(x.quote as string));
  }):[];
};
const stream=async function*(messages:Message[]){yield await native(messages,'answer',false,1050)};
const app=express();app.use(express.json({limit:'16kb'}));
app.post('/__aqua_v2_local_model_first',async(req,res)=>{
  await serveAquaV2ShadowSse(res,req.body,
    input=>runAquaV2LocalModelFirst(input,{assessEvidence,verifyClaims,stream}));
});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const url='http://127.0.0.1:'+address.port+'/__aqua_v2_local_model_first';
const history:Array<{role:'user'|'assistant';content:string}>=[];
const turns:Array<{question:string;historyBefore:number;stages:string[];sourceIds:string[];
  citedSourceIds:string[];answer:string;mode:string;errors:string[]}>=[];

const ask=async(question:string)=>{
 const res=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question,history}),signal:AbortSignal.timeout(145000)});
 assert.equal(res.status,200);assert.match(res.headers.get('content-type')??'',/text\/event-stream/);
 const body=await res.text();
 const events:AquaV2ShadowEvent[]=body.split('\n\n').filter(Boolean).map(segment=>{
   const line=segment.split('\n').find(l=>l.startsWith('data: '));
   assert.ok(line,'missing SSE data');
   return JSON.parse(line.slice(6)) as AquaV2ShadowEvent;
 });
 const errors=events.filter(e=>e.type==='error').map(e=>e.code);
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.type==='result','must return final model answer: '+JSON.stringify(errors));
 const stages=events.filter(e=>e.type==='stage').map(e=>e.stage);
 assert.deepEqual(stages.slice(0,2),['retrieving','checking_sources']);
 assert.ok(stages.includes('generating')&&stages.includes('completed'));
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
 assert.ok(!body.includes('chain_of_thought')&&!body.includes('reasoning_tokens'));
 const sources=events.filter(e=>e.type==='sources').flatMap(e=>e.sources);
 turns.push({question,historyBefore:history.length,stages,sourceIds:sources.flatMap(s=>s.sourceIds),
   citedSourceIds:result.citedSourceIds,answer:result.text,mode:result.mode,errors});
 history.push({role:'user',content:question},{role:'assistant',content:result.text.slice(0,1200)});
 return result;
};
try{
 const a=await ask('红绿灯鱼的社交习性是什么？');
 assert.ok(a.citedSourceIds.includes('S1'),'reviewed fact citation must survive generation + verification');
 assert.ok(turns[0]!.sourceIds.includes('seriouslyfish-paracheirodon-innesi'));
 const b=await ask('迷你鹦鹉鱼为什么不产卵？');
 assert.equal(turns[1]!.historyBefore,2);
 assert.equal(b.citedSourceIds.length,0,'social source must not be treated as verified breeding mechanism');
 console.log('M2_REAL_LOOPBACK_SSE='+JSON.stringify({model:MODEL,modelCalls,callKinds,
   loopbackOnly:true,publicRouteUntouched:true,turns,result:'PASS'}));
}finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
