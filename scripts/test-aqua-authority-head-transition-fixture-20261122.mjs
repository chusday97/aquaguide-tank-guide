#!/usr/bin/env node
// Isolated Git fixture validates a one-commit HEAD transition with real baseline/receipt.
// No writes to Aqua's canonical root; it uses only a synthetic repository in /private/tmp.
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, cpSync, rmSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const source = process.cwd();
const canonical = process.env.AQUA_CANONICAL_ROOT || '/Users/chuchu/aquaguide-admin-content-v0';
const fixture = realpathSync(mkdtempSync(join(tmpdir(), 'aqua-git-head-proof-')));
const recoveryDir = realpathSync(mkdtempSync(join(tmpdir(), 'aqua-head-recovery-proof-')));
const scriptPath = 'scripts/aqua-authority-preflight.mjs';
const files = [
 'AGENTS.md','.ai/BOOTSTRAP.md','.ai/WORK_PROTOCOL.md','.ai/CROSS_SESSION_START.md',
 'docs/PROJECT_FILE_AUTHORITY_INDEX.md','PRODUCT.md','RULES.md','CURRENT_STATE.md',
 'BACKLOG.md','DECISIONS.md','ACCEPTANCE.md','CONSTRAINTS.yaml','FROZEN.yaml',
 '.ai/ACTIVE_STAGE_CONTRACT.md', scriptPath
];
const git = (...args) => execFileSync('git', args, {cwd:fixture,encoding:'utf8'}).trim();
const sha = s => createHash('sha256').update(s).digest('hex');
const run = (...args) => {
 const res = spawnSync('node', [scriptPath, ...args, ...(args.includes('--preflight') ? ['--strict'] : [])], {cwd:fixture,encoding:'utf8',timeout:25000});
 return {code:res.status,stdout:res.stdout,stderr:res.stderr};
};
const write = (path, text) => {
 mkdirSync(dirname(join(fixture,path)), {recursive:true});
 writeFileSync(join(fixture,path),text);
};
let passed = 0;
const mustPass = (label, ...args) => {
 const r=run(...args);
 assert.equal(r.code,0,label+': '+r.stderr.slice(-700));
 console.log('PASS',label);passed++;
 return r;
};
const mustReject = (label, ...args) => {
 const r=run(...args);
 assert.notEqual(r.code,0,label+': '+r.stdout.slice(-700));
 console.log('PASS rejection',label,r.stderr.trim().slice(-125));passed++;
 return r;
};
try {
 for(const rel of files) {
  const from=join(rel===scriptPath?source:canonical,rel);let content=readFileSync(from,'utf8');
  if(rel==='docs/PROJECT_FILE_AUTHORITY_INDEX.md')
   content=content.replaceAll('/Users/chuchu/aquaguide-admin-content-v0',fixture);
  write(rel,content);
 }
 write('evals/head-fixture-evidence.txt','isolated no-real-user-data QA\n');
 git('init','-b','main');
 git('config','user.name','Aqua Fixture Test');
 git('config','user.email','aqua-fixture@example.invalid');
 git('add','.');
 git('commit','-m','synthetic fixture root');
 const initial=git('rev-parse','HEAD');
 mustPass('initialize derived baseline','--seal','--initialize',
  '--evidence=evals/head-fixture-evidence.txt','--scope=fixture-bootstrap',
  '--next=test-one-commit','--status=待验收');
 mustPass('preflight initial','--preflight');
 write('src/feature.txt','new reviewed feature\n');
 write('src/unrelated.txt','a deliberately preserved independent dirty file\n');
 mustPass('register two synthetic dirty paths','--seal',
  '--allow-changed=src/feature.txt;src/unrelated.txt',
  '--evidence=evals/head-fixture-evidence.txt','--scope=fixture-before-commit',
  '--next=commit-only-feature','--status=待验收');
 mustPass('preflight before commit','--preflight');
 const previous=git('rev-parse','HEAD');
 assert.equal(previous,initial);
 git('add','src/feature.txt');
 git('commit','-m','reviewed feature only');
 const head=git('rev-parse','HEAD');
 assert.notEqual(head,previous);
 mustReject('baseline detects new HEAD','--preflight');
 const common=[
  '--from-head='+previous,'--to-head='+head,
  '--allow-changed=src/feature.txt','--allow-committed=src/feature.txt',
  '--evidence=evals/head-fixture-evidence.txt',
  '--evidence-sha256='+sha(readFileSync(join(fixture,'evals/head-fixture-evidence.txt'))),
  '--recovery-dir='+recoveryDir,
  '--scope=fixture-one-commit',
  '--next=verify-reloaded-receipt','--status=待验收'
 ];
 mustReject('old reseal rejects HEAD change','--seal','--allow-changed=src/feature.txt',
  '--evidence=evals/head-fixture-evidence.txt','--scope=disallowed',
  '--next=none');
 const oldBaseline=readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json'));
 mustReject('wrong old parent','--seal-head-transition',...common.map(s=>s.startsWith('--from-head=')?'--from-head='+'f'.repeat(40):s));
 mustReject('disallow extra commit paths','--seal-head-transition',
  ...common.map(s=>s.startsWith('--allow-committed=')?'--allow-committed=src/unrelated.txt':s));
 mustReject('cannot wildcard dirty approvals','--seal-head-transition',
  ...common.map(s=>s.startsWith('--allow-changed=')?'--allow-changed=*':s));
 mustReject('evidence SHA must match','--seal-head-transition',
  ...common.map(s=>s.startsWith('--evidence-sha256=')?'--evidence-sha256='+'0'.repeat(64):s));
 mustReject('missing exact evidence','--seal-head-transition',
  ...common.filter(s=>!s.startsWith('--evidence-sha256=')));
 mustReject('missing external recovery directory','--seal-head-transition',
  ...common.filter(s=>!s.startsWith('--recovery-dir=')));
 const originalReceipt = readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'));
 const falsifiedReceipt = JSON.parse(originalReceipt.toString());
 falsifiedReceipt.head = '0'.repeat(40);
 writeFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'),
   JSON.stringify(falsifiedReceipt)+'\n');
 mustReject('forged prior receipt HEAD blocked','--seal-head-transition',...common);
 writeFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'),originalReceipt);
 assert.equal(readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json')).toString(),
  oldBaseline.toString(),'rejected transitions must not alter the baseline');
 const success=mustPass('one exact commit HEAD transition','--seal-head-transition',...common);
 assert.match(success.stdout,/SEALED_HEAD_TRANSITION_LOCAL/);
 const receipt=JSON.parse(readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json')));
 assert.equal(receipt.headTransition.fromHead,previous);
 assert.equal(receipt.headTransition.toHead,head);
 assert.deepEqual(receipt.headTransition.committedPaths,['src/feature.txt']);
 const backup = receipt.headTransition.externalRecoveryArchive;
 const recoveryManifest = JSON.parse(readFileSync(join(backup,'recovery-manifest.json')));
 assert.equal(recoveryManifest.oldHead,previous);
 assert.equal(recoveryManifest.newHead,head);
 assert.equal(recoveryManifest.preserved.length,2);
 assert.equal(readFileSync(join(backup,'previous-dirty-baseline.json')).toString(),
   oldBaseline.toString(),'external backup must match old baseline exactly');
 console.log('PASS external pre-mutation baseline+receipt backup');passed++;
 assert.equal(receipt.dirtyPaths,1,'unrelated Dirty remains registered without any write');
 mustPass('postcommit preflight remains PASS','--preflight');
 const acceptedReceiptPath = join(fixture,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json');
 const acceptedReceiptBytes = readFileSync(acceptedReceiptPath);
 const forgedNewReceipt = JSON.parse(acceptedReceiptBytes.toString());
 forgedNewReceipt.head = 'f'.repeat(40);
 writeFileSync(acceptedReceiptPath,JSON.stringify(forgedNewReceipt)+'\n');
 mustReject('forged new receipt HEAD must block preflight','--preflight');
 writeFileSync(acceptedReceiptPath,acceptedReceiptBytes);
 mustPass('original receipt recovers exact valid preflight','--preflight');
 assert.equal(readFileSync(join(fixture,'src/unrelated.txt'),'utf8'),
 'a deliberately preserved independent dirty file\n');
 console.log('PASS unrelated Dirty preserved');passed++;
 // Unauthorized concurrent dirty change after receipt must trigger BLOCK.
 write('src/unrelated.txt','concurrent writer changed the protected Dirty\n');
 mustReject('unapproved concurrent mutation remains BLOCK','--preflight');
 write('src/unrelated.txt','a deliberately preserved independent dirty file\n');
 mustPass('preflight recovers after restoring exact synthetic Dirty','--preflight');
 // An extra committed path not in the allowlist must fail while keeping baseline intact.
 const savedBaseline=readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json'));
 write('src/feature.txt','second edited feature\n');
 write('src/unreviewed.txt','not approved\n');
 git('add','src/feature.txt','src/unreviewed.txt');
 git('commit','-m','unapproved extra file');
 const extraHead=git('rev-parse','HEAD');
 const commonExtra=[
  '--from-head='+head,'--to-head='+extraHead,
  '--allow-changed=src/unreviewed.txt',
  '--allow-committed=src/feature.txt',
  '--evidence=evals/head-fixture-evidence.txt',
  '--evidence-sha256='+sha(readFileSync(join(fixture,'evals/head-fixture-evidence.txt'))),
  '--scope=fixture-extra-commit','--next=reject-unreviewed','--status=待验收'
 ];
 mustReject('new unreviewed commit path BLOCK','--seal-head-transition',...commonExtra);
 assert.deepEqual(readFileSync(join(fixture,'.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json')),
 savedBaseline);
 console.log('AQUA_HEAD_TRANSITION_FIXTURE_PASS',JSON.stringify({passed,originalHead:previous,
  approvedHead:head,unapprovedExtraHead:extraHead,baselinePreserved:true,productionWrites:0}));
} finally {
 rmSync(fixture,{recursive:true,force:true});
 rmSync(recoveryDir,{recursive:true,force:true});
}
