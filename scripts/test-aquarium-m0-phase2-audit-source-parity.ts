import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fishData} from '../src/data/fishData';
import {getPhase2Authority,getBestPhase2AuthorityField} from '../src/modules/knowledge/phase2AuthorityRegistry';

const changedEvidence=['sp_0475','sp_0431','sp_0013','sp_0447'];
for(const id of changedEvidence){
 const runtime=getPhase2Authority(id)?.feeding;
 const firstReviewed=getBestPhase2AuthorityField(id,'feeding');
 assert.equal(runtime?.status,'reviewed_supported');
 assert.equal(firstReviewed?.status,'reviewed_supported');
 assert.notDeepEqual(runtime?.citationIds,firstReviewed?.citationIds,
   'loss of a formerly distinct precedence situation: re-review audit fixture '+id);
}
assert.deepEqual(getPhase2Authority('sp_0475')?.feeding?.citationIds,
  ['suisan-rhodeus-ocellatus-feeding-1985']);
assert.deepEqual(getBestPhase2AuthorityField('sp_0475','feeding')?.citationIds,
  ['j-morph-rhodeus-ocellatus-husbandry-2021']);

const temp=fs.mkdtempSync(path.join(os.tmpdir(),'aqua-m0-phase2-source-audit-'));
const out=path.join(temp,'field-report.json');
try{
 execFileSync(process.execPath,['--import','tsx','scripts/audit-source-family-field-precedent.ts'],{
  cwd:process.cwd(),env:{...process.env,AQUA_SOURCE_FAMILY_REPORT_PATH:out},
  stdio:'pipe',timeout:100000,maxBuffer:5*1024*1024,
 });
 const report=JSON.parse(fs.readFileSync(out,'utf8'));
 for(const field of ['feeding','care'] as const){
  const reported=[...new Set(report.precedent_rows
   .filter((x:{field:string})=>x.field===field)
   .flatMap((x:{source_ids:string[]})=>x.source_ids))].sort();
  const runtime=[...new Set(fishData.flatMap(fish=>{
   const entry=getPhase2Authority(fish.id)?.[field];
   return entry?.status==='reviewed_supported'?entry.citationIds:[];
  }))].sort();
  assert.deepEqual(reported,runtime,
    'source-family audit must use SAME source IDs as current phase2 runtime for '+field);
 }
 console.log('M0_PHASE2_AUDIT_SOURCE_PARITY=PASS four supported citation-precedence discrepancies prevented from misleading the audit; no runtime authority edits');
}finally{
 fs.rmSync(temp,{recursive:true,force:true});
}
