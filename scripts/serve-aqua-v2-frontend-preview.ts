/**
 * Local opt-in preview of the ACTUAL existing React CareQaPanel with V2.
 * Does not change vite.config.ts, CareQaPanel, public router or Production.
 *
 * Launch only with:
 *   AQUA_LOCAL_QA_V2_FRONTEND=1 node --import tsx scripts/serve-aqua-v2-frontend-preview.ts
 * Local: http://127.0.0.1:3121/care
 */
import express from 'express';
import type {Express} from 'express';
import {createServer as createViteServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {resolve as resolvePath} from 'node:path';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import {mountAquaV2CarePreviewBridge,type PreviewRunner} from './aqua-v2-legacy-preview-sse';
import {mountAquaV2ClarificationPreview,type AquaClarificationPlanner} from './aqua-v2-clarification-preview';

export const createAquaV2FrontendPreviewApp=async (options:{
 enabled?:boolean;runner?:PreviewRunner;withVite?:boolean;
 maxPreviewRequests?:number;
 clarificationPlanner?:AquaClarificationPlanner;
 onLegacyEventForTesting?:Parameters<typeof mountAquaV2CarePreviewBridge>[1]['onLegacyEventForTesting'];})=>{
 const app:Express=express();
 app.disable('x-powered-by');
 app.use((_req,res,next)=>{
  res.setHeader('x-aqua-preview','local-experimental-not-production');
  res.setHeader('cache-control','no-store');
  next();
 });
 const enabled=options.enabled===true;
 // Local-only response: the latest file bytes, not the stale Git HEAD or Vite start time.
 // No source, secrets, filesystem paths or user data are sent to the browser.
 if(enabled && options.withVite!==false){
  const repoRoot=resolvePath(fileURLToPath(new URL('../',import.meta.url)));
  const currentFiles=[
   'src/App.tsx','src/components/CompatibilityRiskCalculator.tsx',
   'src/pages/Compatibility.tsx','src/pages/Encyclopedia.tsx',
   'src/pages/Aquarium.tsx','src/services/compatibility/compatibility-authority-guard.ts',
  ];
  app.get('/__aqua_local_preview_version',(_req,res)=>{
   try{
    const hash=createHash('sha256');
    for(const relativePath of currentFiles){
     hash.update(relativePath);hash.update(readFileSync(join(repoRoot,relativePath)));
    }
    res.setHeader('cache-control','no-store');
    res.json({kind:'local-worktree',revision:hash.digest('hex').slice(0,12)});
   }catch{
    res.status(503).json({error:'LOCAL_VERSION_UNAVAILABLE'});
   }
  });
 }
 let ollama:{runner:PreviewRunner}|null=null;
 if(enabled&&!options.runner)ollama=createAquaV2LocalOllamaRunner({maxModelCalls:12});
 const bridgeEnabled=mountAquaV2CarePreviewBridge(app,{
  enabled,runner:options.runner??ollama?.runner??(async function*(){throw new Error('NO_ENABLED_RUNNER');}),
   maxRequests:options.maxPreviewRequests??12,
   onLegacyEventForTesting:options.onLegacyEventForTesting, });
 // Dev-only, fail-open intake: option selection feeds the original RAG query,
 // not a canned reply. The public API is not mounted or modified.
 mountAquaV2ClarificationPreview(app,{enabled,plan:options.clarificationPlanner,maxRequests:12});
 const vite=options.withVite===false?null:await createViteServer({
  configFile:fileURLToPath(new URL('../vite.config.ts',import.meta.url)),
  appType:'spa',
  server:{middlewareMode:true,hmr:false,host:'127.0.0.1'},
  logLevel:'error',
 });
 if(vite)app.use(vite.middlewares);
 return {app,bridgeEnabled,close:async()=>{await vite?.close();}};
};

if(process.argv[1]&&resolvePath(process.argv[1])===fileURLToPath(import.meta.url)){ if(process.env.AQUA_LOCAL_QA_V2_FRONTEND!=='1'){
  console.error('AQUA_LOCAL_PREVIEW_DISABLED: explicit AQUA_LOCAL_QA_V2_FRONTEND=1 required');
  process.exitCode=3;
 }else{
  const port=Number(process.env.AQUA_LOCAL_QA_V2_PORT||3121);
  if(!Number.isInteger(port)||port<1024||port>65535)throw Error('AQUA_LOCAL_PREVIEW_BAD_PORT');
  const created=await createAquaV2FrontendPreviewApp({enabled:true});
  const listener=created.app.listen(port,'127.0.0.1',()=>{
   console.log('AQUA_CARE_QA_V2_LOCAL_FRONTEND_PREVIEW=http://127.0.0.1:'+port+'/care');
   console.log('PUBLIC_API_LEGACY_UNCHANGED; LOCAL_QA_BRIDGE_ON; MAX_PREVIEW_QA_REQUESTS=12');
  });
  const stop=async()=>{await created.close();listener.close();};
  process.once('SIGINT',()=>void stop());
  process.once('SIGTERM',()=>void stop());
 }
}
