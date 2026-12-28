import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog.ts';

// Candidate filenames identify the exact 79 changed steps. No time-window inference,
// no automatic approval from image existence or regenerated-file SHA.
const root='public/care-guides-handdrawn';
const candidateDir=path.join(root,'rebuild-candidates');
const output='evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json';
const problem={
 'covers/02_plant_dip_disinfection_cover.jpg':{severity:'P0',reason:'封面纵排文字错乱，水草隔离主题文字不可读；必须改成无文字插画'},
 'covers/05_temperature_drop_cover.jpg':{severity:'P0',reason:'封面纵排文字错乱，手伸入带电设备场景需安全审查；必须重画'},
 '14_cloudy_popeye_step_1_1x1.jpg':{severity:'P0',reason:'单独眼球形似人眼而非鱼眼，不能教人识别单眼/双眼混浊'},
 '04_cloudy_water_fix_step_3_1x1.jpg':{severity:'P0',reason:'主体为盆栽，未呈现复测水质/鱼状态，画图与步骤不一致'},
 '34_spine_deformity_scoliosis_step_2_1x1.jpg':{severity:'P0',reason:'主体为盆栽及食盆，未清晰展示鱼饲料/鱼体/生长记录'}
};
const attention={
 '21_routine_water_change_step_1_1x1.jpg':'画内含微小除氯文字，不能把小字当操作权威；避免以24小时静置替代氯胺处理',
 '31_needle_tail_in_fry_step_2_1x1.jpg':'画内出现0.2%等似药剂/盐度数字，与对应步骤仅要求由专业人员做湿片检查不一致',
 '04_cloudy_water_fix_step_2_1x1.jpg':'测试剂比色是核心操作，必须保证不能在图内伪造数值与结论',
 '29_whirling_disease_step_1_1x1.jpg':'旧图提示“降水位至15cm”，属于未审核具体处置；不属这批81张，但列为跨版本遗留P0'
};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const runtimePaths=new Map();
for(const guide of latestCareGuides){
 for(const step of guide.steps) runtimePaths.set(step.imageUrl,{guideId:guide.id,guideTitle:guide.title,stepIndex:step.step,stepTitle:step.title,stepHow:step.how});
 runtimePaths.set(guide.coverUrl,{guideId:guide.id,guideTitle:guide.title,stepIndex:null,stepTitle:guide.title,stepHow:guide.condition});
}
const names=fs.readdirSync(candidateDir).filter(x=>x.endsWith('__candidate_v2.jpg')).sort();
const targets=names.map(x=>x.replace('__candidate_v2.jpg','.jpg')).concat([
 'covers/02_plant_dip_disinfection_cover.jpg','covers/05_temperature_drop_cover.jpg'
]);
if(names.length!==79) throw Error('Expected 79 candidates, got '+names.length);
if(new Set(targets).size!==81) throw Error('Duplicate target paths');
const items=targets.map(relative=>{
 const absolute=path.join(root,relative),reference='/care-guides-handdrawn/'+relative;
 const guide=runtimePaths.get(reference);
 if(!guide) throw Error('Not referenced in current catalog: '+reference);
 const exists=fs.existsSync(absolute);
 const evidence=problem[relative];
 const candidate=relative.startsWith('covers/')?null:path.join(candidateDir,path.basename(relative).replace('.jpg','__candidate_v2.jpg'));
 const sha=exists?hash(fs.readFileSync(absolute)):null;
 return {
  path:reference,guideId:guide.guideId,guideTitle:guide.guideTitle,stepIndex:guide.stepIndex,
  stepTitle:guide.stepTitle,stepHow:guide.stepHow,
  sha256:sha,candidateMatchesCurrent:candidate&&exists&&fs.existsSync(candidate)?hash(fs.readFileSync(candidate))===sha:null,
  reviewStatus:evidence?'blocked_visual':'pending_review',severity:evidence?.severity??(attention[relative]?'P1':'P2'),
  issue:evidence?.reason??attention[relative]??'尚未经过图文语义、文本可读、移动端、风格统一和安全检查',
  canRelease:false,sourceOfTruth:'src/data/latestCareGuideCatalog.ts'
 };
});
const component=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
const unsafeApproval=/(?:export const isCareGuideStepImageApprovedForDisplay)[\s\S]{0,180}return true;/u.test(component);
const blocked=items.filter(x=>x.reviewStatus==='blocked_visual');
const out={schemaVersion:1,date:'2026-11-03',purpose:'Visual QC manifest; never an automatic scientific approval',
 summary:{total:items.length,blocked:blocked.length,pending:items.length-blocked.length,approved:0,missing:items.filter(x=>!x.sha256).length,unsafeRuntimeApprovalGate:unsafeApproval,canRelease:false},
 note:'画面可辨认、操作语义准确、文字可读、手机端显示和科学安全均需独立验收；变更sha后不能自动批准。',
 items};
fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');
console.log('CARE_IMAGE_MANIFEST '+JSON.stringify({output,...out.summary,blocked:blocked.map(x=>x.path)}));
if(process.argv.includes('--release-gate')){
 if(!out.summary.canRelease || unsafeApproval || out.summary.missing || out.summary.approved!==81){
  console.error('CARE_IMAGE_RELEASE_BLOCKED: incomplete independent review and/or unguarded runtime.');
  process.exitCode=2;
 }
}
