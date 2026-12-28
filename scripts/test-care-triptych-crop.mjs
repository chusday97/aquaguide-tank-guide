import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import sharp from 'sharp';

const root=process.cwd();
const dir=fs.mkdtempSync(path.join(root,'evals/visual-audit/.triptych-qa-'));
const source=path.join(dir,'test-triptych.png');
const bad=path.join(dir,'not-triptych.png');
const candidateDir=path.join(dir,'crop');
const relative=path.relative(root,candidateDir);
try{
 const side=640;
 const pieces=[];
 for(let i=0;i<3;i++){
  const rgb=[[214,44,34],[42,181,67],[36,74,204]][i];
  const img=await sharp({create:{width:side,height:side,channels:3,background:{r:rgb[0],g:rgb[1],b:rgb[2]}}}).png().toBuffer();
  pieces.push({input:img,left:side*i,top:220});
 }
 await sharp({create:{width:1920,height:1080,channels:3,background:'#fdfcf9'}}).composite(pieces).png().toFile(source);
 await sharp({create:{width:1024,height:1024,channels:3,background:'#fff'}}).png().toFile(bad);
 const call=(src,extra=[])=>spawnSync('python3',['scripts/crop_panels.py',src,'--stem','care_qa','--output-dir',relative,...extra],{cwd:root,encoding:'utf8'});
 const dry=call(source,['--dry-run']);
 assert.equal(dry.status,0,dry.stderr);
 assert.match(dry.stdout,/"squareSide":640/);
 assert.ok(!fs.existsSync(candidateDir),'Dry-run must not write');
 const res=call(source);
 assert.equal(res.status,0,res.stderr);
 for(let i=1;i<=3;i++){
  const f=path.join(candidateDir,'care_qa_step_'+i+'_1x1.jpg');
  const m=await sharp(f).metadata();
  assert.deepEqual([m.width,m.height],[640,640]);
  const pixel=await sharp(f).extract({left:300,top:300,width:1,height:1}).raw().toBuffer();
  const expected=[[214,44,34],[42,181,67],[36,74,204]][i-1];
  for(let k=0;k<3;k++)assert.ok(Math.abs(pixel[k]-expected[k])<8,'Panel/color lost or swapped');
 }
 const second=call(source);
 assert.notEqual(second.status,0,'Never overwrite existing candidate files');
 const invalid=call(bad);
 assert.notEqual(invalid.status,0,'Reject wrong source aspect ratio');
 console.log('AQUA_TRIPTYCH_16_9_TO_THREE_1_1_PASS 1920x1080, 3 correct center-cropped 640x640, no overwrites, bad ratio blocked');
}finally{
 fs.rmSync(dir,{recursive:true,force:true}); // Only this script's own disposable uniquely-created fixture directory.
}
