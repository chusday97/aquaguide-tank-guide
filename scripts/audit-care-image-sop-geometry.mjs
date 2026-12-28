import fs from 'node:fs';
import crypto from 'node:crypto';
import sharp from 'sharp';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog.ts';

const items=[];
for(const guide of latestCareGuides){
 const paths=[{role:'cover',step:null,url:guide.coverUrl},...guide.steps.map(s=>({role:'step',step:s.step,url:s.imageUrl}))];
 for(const p of paths){
  const file='public'+p.url;
  const exists=fs.existsSync(file);
  const meta=exists?await sharp(file).metadata():{};
  const ratio=(meta.width&&meta.height)?meta.width/meta.height:null;
  const exact=p.role==='step'?meta.width===meta.height:meta.width*4===meta.height*3;
  items.push({guide:guide.id,role:p.role,step:p.step,path:p.url,exists,actualWidth:meta.width??null,actualHeight:meta.height??null,ratio,expectedRatio:p.role==='step'?'1:1':'3:4',exact,sha256:exists?crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'):null});
 }
}
const steps=items.filter(i=>i.role==='step'),covers=items.filter(i=>i.role==='cover');
const countSizes=arr=>Object.fromEntries([...new Set(arr.map(i=>i.actualWidth+'x'+i.actualHeight))].sort().map(v=>[v,arr.filter(i=>i.actualWidth+'x'+i.actualHeight===v).length]));
const summary={
 guides:latestCareGuides.length,total:items.length,
 steps:steps.length,validSquareSteps:steps.filter(i=>i.exact).length,invalidSteps:steps.filter(i=>!i.exact).length,
 covers:covers.length,validThreeFourCovers:covers.filter(i=>i.exact).length,nonExactCovers:covers.filter(i=>!i.exact).length,
 nearThreeFourCovers:covers.filter(i=>Math.abs(i.ratio-.75)<.01).length,
 stepSizeHistogram:countSizes(steps),coverSizeHistogram:countSizes(covers),
 missingFiles:items.filter(i=>!i.exists).length
};
const out={schemaVersion:1,date:'2026-11-03',authority:'STRUCTURAL_AUDIT_ONLY',userOriginalSOP:'34x(16:9 Triptych -> 3x1:1 via crop_panels.py, plus independent 3:4 cover)',summary,items};
const file='evals/visual-audit/AQUA_CARE_136_IMAGE_GEOMETRY_AUDIT_2026-11-03.json';
fs.writeFileSync(file,JSON.stringify(out,null,2)+'\n');
console.log('AQUA_IMAGE_GEOMETRY '+JSON.stringify({file,...summary}));
if(process.argv.includes('--release-gate') && (summary.invalidSteps>0||summary.nonExactCovers>0||summary.missingFiles>0)){
 console.error('AQUA_IMAGE_SOP_GEOMETRY_BLOCKED: expected 1:1 steps + 3:4 covers');
 process.exitCode=2;
}
