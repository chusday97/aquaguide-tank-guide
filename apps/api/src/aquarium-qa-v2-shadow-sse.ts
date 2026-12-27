/**
 * Local-only SSE adapter for V2 SHADOW.
 * Intentionally NOT registered under apps/api/src/routes/index.ts.
 * Stages are observable pipeline events, NOT private reasoning.
 */
import type {Response} from 'express';
import {runAquaV2Shadow,type AquaV2ShadowInput,type AquaV2ShadowEvent} from './aquarium-qa-v2-shadow';

type Runner=(input:AquaV2ShadowInput)=>AsyncIterable<AquaV2ShadowEvent>;
export async function serveAquaV2ShadowSse(
 response:Response,input:AquaV2ShadowInput,runner:Runner=runAquaV2Shadow,
){
 response.status(200);
 response.setHeader('content-type','text/event-stream; charset=utf-8');
 response.setHeader('cache-control','no-store, no-transform');
 response.setHeader('x-accel-buffering','no');
 response.flushHeaders?.();
 let disconnected=false;
 response.on('close',()=>{disconnected=true;});
 try{
  for await(const event of runner(input)){
   if(disconnected||response.writableEnded)break;
   response.write('event: '+event.type+'\n');
   response.write('data: '+JSON.stringify(event)+'\n\n');
  }
 }catch{
  if(!disconnected&&!response.writableEnded)response.write(
   'event: error\ndata: {"type":"error","code":"model_stream_failed"}\n\n');
 }finally{
  if(!disconnected&&!response.writableEnded)response.end();
 }
}
