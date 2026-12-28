import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [source, stem, outputDir, maybeDry] = process.argv.slice(2);
if(!source || !stem || !outputDir) {
 console.error('Usage: node scripts/crop_triptych_panels.mjs SOURCE STEM OUTPUT_DIR [--dry-run]');
 process.exit(1);
}
if(!/^[A-Za-z0-9][A-Za-z0-9_-]{1,110}$/.test(stem)) throw Error('Invalid stem');
if(maybeDry !== undefined && maybeDry !== '--dry-run') throw Error('Unknown option');
const dryRun = maybeDry === '--dry-run';
const {width:w, height:h} = await sharp(source).metadata();
if(!w || !h || w<900 || h<500 || Math.abs(w/h - 16/9)>0.025) {
 throw Error('Expected 16:9 source image >=900x500; actual '+w+'x'+h);
}
// In a 16:9 source, a 3x1 strip of FULL-HEIGHT squares is impossible.
// Each of the three square panels occupies width/3 and is centered
// vertically inside the source, leaving equal top/bottom white padding.
const side = Math.floor(w/3);
if(side>h) throw Error('Cannot fit centered square panels inside image');
const top = Math.floor((h-side)/2);
const rectangles = [0,1,2].map((i)=>{
 const left=Math.round((i+0.5)*w/3-side/2);
 return {left,top,width:side,height:side};
});
const files = [1,2,3].map(i=>path.join(outputDir,stem+'_step_'+i+'_1x1.jpg'));
for(const dest of files){
 if(fs.existsSync(dest)) throw Error('Refusing to overwrite existing image: '+dest);
}
const plan = {source,sourceSize:[w,h],layout:'three_centered_squares_in_16_9_canvas',squareSide:side,rectangles,outputs:files,dryRun};
if(dryRun){console.log('AQUA_TRIPTYCH_CROP_PLAN '+JSON.stringify(plan));process.exit(0)}
fs.mkdirSync(outputDir,{recursive:true});
for(let i=0;i<3;i++){
 await sharp(source).extract(rectangles[i]).jpeg({quality:92,chromaSubsampling:'4:4:4'}).toFile(files[i]);
 const meta=await sharp(files[i]).metadata();
 if(meta.width!==meta.height||meta.width!==side) throw Error('Square postcondition failed for '+files[i]);
}
console.log('AQUA_TRIPTYCH_CROP_PASS '+JSON.stringify(plan));
