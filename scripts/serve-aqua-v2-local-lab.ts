/**
 * Separate loopback-only user-visible lab for the existing V2 Shadow.
 * Not imported by the production Express router or Vite bundle.
 * Start manually: node --import tsx scripts/serve-aqua-v2-local-lab.ts
 * All model/evidence traffic remains subject to the V2 Shadow gates.
 */
import express from 'express';
import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import '../apps/api/src/aquarium-qa-answer-service';
import {aquariumQaAskInputSchema} from '../apps/api/src/aquarium-qa-answer-service';
import {serveAquaV2ShadowSse} from '../apps/api/src/aquarium-qa-v2-shadow-sse';
import {runAquaV2Shadow,type AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';import {createAquaV2LocalOllamaRunner,type AquaV2LocalOllamaOptions} from './aqua-v2-local-ollama-runner';

dotenv.config({path:'.env.local',quiet:true});


const assets={
 html:fileURLToPath(new URL('./aqua-v2-local-lab.html',import.meta.url)),
 css:fileURLToPath(new URL('./aqua-v2-local-lab.css',import.meta.url)),
 js:fileURLToPath(new URL('./aqua-v2-local-lab.mjs',import.meta.url)),
};

type LocalLabOptions=Readonly<{enableExternalSearch?:boolean;enableUnreviewedCarePilot?:boolean;enableLlmWithSourceBoundBreeding?:boolean;enableStructuredAnswerContract?:boolean;onStructuredOutput?:(phase:'draft'|'repair',raw:string,issues?:readonly {field:string;code:string;detail?:string}[])=>void;
 /** Explicit zero-cloud loopback model provider. Never touches public routes. */
 localOllama?:AquaV2LocalOllamaOptions;
 /** Local test seam only: real HTTP/SSE + Chromium with deterministic transport failures. */
 offlineRunnerForTesting?:(input:Parameters<typeof runAquaV2Shadow>[0])=>ReturnType<typeof runAquaV2Shadow>;
 /** Diagnostic observer only; raw V2 events still travel through the real SSE adapter. */
 onSseEventForTesting?:(event:AquaV2ShadowEvent)=>void;}>;
// Only this isolated loopback lab defaults to LLM-first; public route remains legacy.
// The previously failed pending-Care pilot is opt-in, never a default knowledge authority.
export const resolveAquaV2LocalLabPolicy=(options:LocalLabOptions={})=>({
 enableExternalSearch:options.enableExternalSearch??true,
 enableUnreviewedCarePilot:options.enableUnreviewedCarePilot??false,
 enableLlmWithSourceBoundBreeding:options.enableLlmWithSourceBoundBreeding??true,
 enableStructuredAnswerContract:options.enableStructuredAnswerContract??false,
});
export const createAquaV2LocalLabApp=(options:LocalLabOptions={})=>{
 const app=express();
 const policy=resolveAquaV2LocalLabPolicy(options);
 if(options.offlineRunnerForTesting&&options.localOllama)throw new Error('AQUA_TEST_RUNNER_AND_OLLAMA_MUTEX');
 const ollama=options.localOllama?createAquaV2LocalOllamaRunner(options.localOllama):null;
 // Runtime health must disclose the *effective* Ollama-only constraints.
 // The default configured-V2 policy is not applied when the local adapter runs.
 const effectivePolicy=ollama?{...policy,enableExternalSearch:false,enableUnreviewedCarePilot:false,enableLlmWithSourceBoundBreeding:true,enableStructuredAnswerContract:false}:policy;
 const baseRunner=(input:Parameters<typeof runAquaV2Shadow>[0])=>options.offlineRunnerForTesting
  ? options.offlineRunnerForTesting(input)
  : ollama?ollama.runner(input):runAquaV2Shadow(input,{
   ...policy,
   onStructuredOutput:options.onStructuredOutput,
  });
 const runLocalPilot=async function*(input:Parameters<typeof runAquaV2Shadow>[0]){
  for await(const event of baseRunner(input)){
   options.onSseEventForTesting?.(event);
   yield event;
  }
 }; app.disable('x-powered-by'); app.use((req,res,next)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',[
   "default-src 'none'", "script-src 'self'", "style-src 'self'",
   "connect-src 'self'", "base-uri 'none'", "form-action 'self'",
  ].join('; '));
  next();
 });
 app.use(express.json({limit:'16kb'}));
 app.get('/',(_req,res)=>res.sendFile(assets.html));
 app.get('/lab.css',(_req,res)=>res.type('text/css').sendFile(assets.css));
 app.get('/lab.mjs',(_req,res)=>res.type('text/javascript').sendFile(assets.js));
 app.get('/health',(_req,res)=>res.json({ok:true,mode:'Aqua LLM-first RAG local pilot',publicRoute:false,policy:effectivePolicy,provider:ollama?'ollama_loopback':'configured_v2',model:ollama?.model??null,modelCalls:ollama?.getModelCalls()??0}));
 let requests=0; app.post('/ask',async(req,res)=>{  // This server is for one developer's loopback inspection, not a public API.
  if(++requests>30){res.status(429).json({error:'本地实验已达到30次请求上限，请重启实验服务。'});return;}
  const parsed=aquariumQaAskInputSchema.safeParse(req.body);
  if(!parsed.success){res.status(400).json({error:'问题或对话历史格式不符合限制。'});return;}
  const origin=req.get('origin'),host=req.get('host');
  if(origin&&(!host||new URL(origin).host!==host)){
   res.status(403).json({error:'本地实验仅接受同源请求。'});return;
  }
  await serveAquaV2ShadowSse(res,{
   question:parsed.data.question,
   history:parsed.data.history,
   aquariumSummary:parsed.data.context?.aquariumSummary,
  },runLocalPilot);
 });
 return app;
};

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.AQUA_V2_LAB_PORT||3117);
 if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('AQUA_V2_LAB_PORT_INVALID');
  const provider=process.env.AQUA_V2_LAB_PROVIDER??'ollama';
  if(provider!=='ollama'&&provider!=='configured_v2')throw new Error('AQUA_V2_LAB_PROVIDER_INVALID');
  // Manual lab server defaults to the installed local model, never paid cloud.
  createAquaV2LocalLabApp({localOllama:provider==='ollama'?{maxModelCalls:12}:undefined}).listen(port,'127.0.0.1',()=>{
   console.log('AQUA_V2_LOOPBACK_LAB http://127.0.0.1:'+port);
   console.log('LOCAL_ONLY provider='+provider+'; no production integration; max 30 chats, 12 Ollama calls');
  });}
