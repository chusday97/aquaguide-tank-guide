#!/usr/bin/env node
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {collectSnapshot} from './aqua-authority-preflight.mjs';
const root=mkdtempSync(join(tmpdir(),'aqua-porcelain-guard-fixture-'));
let passed=0;
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const w=(name,content)=>{const path=join(root,name);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,content)};
try{
 w('.ai/BOOTSTRAP.md','bootstrap first\n');
 w('.ai/BRANCH_STATUS.md','prior protected status\n');
 git('init','-b','main');git('config','user.email','fixture@example.invalid');
 git('config','user.name','Aqua Fixture');
 git('add','.');git('commit','-m','fixture-original');
 assert.equal(collectSnapshot(root).files.length,0);passed++;
 w('.ai/BOOTSTRAP.md','bootstrap modified\n');
 const raw=execFileSync('git',['status','--porcelain=v1','-z','--untracked-files=all'],{cwd:root,encoding:'utf8'});
 assert.ok(raw.startsWith(' M .ai/BOOTSTRAP.md'));passed++;
 let snapshot=collectSnapshot(root);
 assert.deepEqual(snapshot.files.map(x=>x.path),['.ai/BOOTSTRAP.md']);passed++;
 assert.equal(snapshot.files[0].status,' M');passed++;
 assert.equal(snapshot.files[0].sha256,createHash('sha256').update(readFileSync(join(root,'.ai/BOOTSTRAP.md'))).digest('hex'));passed++;
 w('.ai/BRANCH_STATUS.md','another protected change\n');
 snapshot=collectSnapshot(root);
 assert.deepEqual(snapshot.files.map(x=>x.path),['.ai/BOOTSTRAP.md','.ai/BRANCH_STATUS.md']);passed++;
 assert.equal(snapshot.files.some(x=>x.path.startsWith('ai/')),false);passed++;
 w('src/new-runtime-module.ts','export const marker=true;\n');
 snapshot=collectSnapshot(root);
 assert.equal(snapshot.files.length,3);passed++;
 assert.equal(snapshot.files.some(x=>x.path==='src/new-runtime-module.ts'&&x.status==='??'),true);passed++;
 console.log('AQUA_GIT_PORCELAIN_LEADING_SPACE_FIX_PASS',JSON.stringify({cases:passed,realGit:true,noMissingDot:true,trackedModifiedAndUntrackedCovered:true}));
} finally {rmSync(root,{recursive:true,force:true})}
