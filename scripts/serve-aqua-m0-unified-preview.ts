/** Isolated local preview of actual React CareQaPanel + unified M0 slice.
 * Never changes public routes, Production, Gemini UI or Git state.
 * AQUA_M0_UNIFIED_PREVIEW=1 node --import tsx scripts/serve-aqua-m0-unified-preview.ts
 */
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaUnifiedM0Runner} from './aqua-rag-m0-unified-slice';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {createAquaM0ModelFirstPilot} from './aqua-rag-m0-llm-first-pilot';

if(process.env.AQUA_M0_UNIFIED_PREVIEW!=='1'){
 console.error('EXPLICIT_AQUA_M0_PREVIEW_OPT_IN_REQUIRED');
 process.exitCode=3;
}else{
 // Opt-in only. The existing 3131 baseline is untouched by default.
 const typedPilot=process.env.AQUA_M0_TYPED_ANSWER_PILOT==='1';
 const modelFirstPilot=process.env.AQUA_M0_LLM_FIRST_PILOT==='1';
 if(modelFirstPilot&&Number(process.env.AQUA_M0_UNIFIED_PORT||3131)!==3133)
  throw Error('LLM_FIRST_LOCAL_PILOT_PORT_MUST_BE_3133');
 const trace=(row:{stage:string;detail?:unknown})=>console.log(
  modelFirstPilot?'AQUA_M0_LLM_FIRST_TRACE':
  typedPilot?'AQUA_M0_TYPED_TRACE':'AQUA_M0_UNIFIED_TRACE',JSON.stringify(row));
 const runner=modelFirstPilot
  ?createAquaM0ModelFirstPilot({onTrace:trace})
  :typedPilot?createAquaM0TypedRunner({onTrace:trace})
   :createAquaUnifiedM0Runner({onTrace:trace});
 // This explicitly opted-in localhost typed pilot is used for iterative
 // UI sessions on 3000; use a bounded but realistic local conversation cap.
 // Default legacy previews keep their existing small 12-request cap.
 const created=await createAquaV2FrontendPreviewApp({
  enabled:true,runner,maxPreviewRequests:modelFirstPilot?16:typedPilot?48:12,
 });
 const port=Number(process.env.AQUA_M0_UNIFIED_PORT||3131);
 const server=created.app.listen(port,'127.0.0.1',()=>{
  console.log('AQUA_M0_UNIFIED_REACT_PREVIEW=http://127.0.0.1:'+port+'/care');
  console.log('ISOLATED_LOCAL_ONLY_NOT_SCIENTIFICALLY_ACCEPTED_NOT_PRODUCTION');
 });
 const cleanup=async()=>{server.close();await created.close();};
 process.once('SIGTERM',()=>void cleanup());
 process.once('SIGINT',()=>void cleanup());
}
