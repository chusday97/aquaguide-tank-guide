// Exact, read-only T0/T6 release-candidate provenance verifier.
// A successful scope check CANNOT grant Owner acceptance, image rights,
// Preview/Production authorization, remote push or strict Authority passage.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';


const fingerprint = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (root, ...args) => execFileSync('git', args, {
  cwd: root,
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
}).trim();
const safe = (root, name) =>
  typeof name === 'string' &&
  /^[a-zA-Z0-9_.\/-]+$/.test(name) &&
  !name.startsWith('/') &&
  !name.split('/').includes('..') &&
  resolve(root, name).startsWith(root + sep);
const exactSHA = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const exactHead = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);

export function verifyScopedReleaseManifest(manifestFile, manifestSHA256, authority) {
  const {
    BASELINE, AQUA_CHAT_TASK_IDS, verifyAquaChatTaskOwnership,
    verifyReceipt, validateStatic,
  } = authority;
  if (!isAbsolute(manifestFile || '') || !exactSHA(manifestSHA256)) {
    throw Error('SCOPE_MANIFEST_ABSOLUTE_PATH_AND_SHA_REQUIRED');
  }
  const raw = readFileSync(manifestFile);
  if (fingerprint(raw) !== manifestSHA256) throw Error('SCOPE_MANIFEST_SHA_MISMATCH');
  const manifest = JSON.parse(raw.toString('utf8'));
  if (manifest.schema !== 'AQUA_T0_EXACT_89728C05_RELEASE_SCOPE_OWNER_TRIAGE_V1') {
    throw Error('SCOPE_MANIFEST_SCHEMA_UNSUPPORTED');
  }
  if (manifest.releaseRestrictions?.releaseAuthorized !== false ||
      manifest.releaseRestrictions?.protectedPreviewGrant !== false ||
      manifest.releaseRestrictions?.productionApproval !== false) {
    throw Error('SCOPE_FALSE_RELEASE_AUTHORIZATION');
  }

  // Authority is read from the canonical main checkout, NOT the task worktree.
  const taskRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const authorityIndex = readFileSync(
    join(taskRoot, 'docs/PROJECT_FILE_AUTHORITY_INDEX.md'), 'utf8');
  const pin = authorityIndex.match(/Canonical local workspace:\s*\x60([^\x60]+)\x60/);
  if (!pin) throw Error('SCOPE_CANONICAL_PIN_MISSING');
  const canonical = realpathSync(pin[1]);
  if (canonical !== realpathSync(manifest.canonicalMain?.root || '/')) {
    throw Error('SCOPE_CANONICAL_ROOT_MISMATCH');
  }
  const baseline = JSON.parse(readFileSync(join(canonical, BASELINE), 'utf8'));
  const baseHead = baseline.head;
  if (!exactHead(baseHead) || manifest.canonicalMain.head !== baseHead ||
      baseline.root !== canonical || baseline.branch !== 'main' ||
      git(canonical, 'rev-parse', 'HEAD') !== baseHead ||
      git(canonical, 'branch', '--show-current') !== 'main') {
    throw Error('SCOPE_CANONICAL_HEAD_DRIFT');
  }
  const receiptIssues = verifyReceipt(canonical, baseline);
  if (receiptIssues.length) throw Error('SCOPE_CANONICAL_RECEIPT_INVALID:' + receiptIssues[0]);
  const requiredDocs = [
    'AGENTS.md', '.ai/BOOTSTRAP.md', '.ai/WORK_PROTOCOL.md',
    '.ai/CROSS_SESSION_START.md', 'docs/PROJECT_FILE_AUTHORITY_INDEX.md',
    'PRODUCT.md', 'RULES.md', 'CURRENT_STATE.md', 'BACKLOG.md',
    'DECISIONS.md', 'ACCEPTANCE.md', 'CONSTRAINTS.yaml', 'FROZEN.yaml',
    '.ai/ACTIVE_STAGE_CONTRACT.md',
  ];
  const docs = Object.fromEntries(requiredDocs.map(path => [
    path, existsSync(join(canonical, path))
      ? readFileSync(join(canonical, path), 'utf8')
      : undefined,
  ]));
  const authorityIssues = validateStatic(docs, canonical);
  if (authorityIssues.length) throw Error('SCOPE_AUTHORITY_INVALID:' + authorityIssues[0]);

  const candidate = realpathSync(manifest.releaseCandidate?.root || '/');
  const candidateHead = manifest.releaseCandidate?.head;
  if (!exactHead(candidateHead) || candidate === canonical ||
      git(candidate, 'rev-parse', '--show-toplevel') !== candidate ||
      git(candidate, 'rev-parse', 'HEAD') !== candidateHead ||
      git(candidate, 'status', '--porcelain=v1', '--untracked-files=all')) {
    throw Error('SCOPE_CANDIDATE_ROOT_HEAD_OR_CLEANLINESS_INVALID');
  }
  const changes = git(candidate, 'diff', '--name-status', '--no-renames',
    baseHead, candidateHead).split('\n').filter(Boolean);
  const paths = changes.map(line => {
    const match = /^([AM])\t([a-zA-Z0-9_.\/-]+)$/.exec(line);
    if (!match) throw Error('SCOPE_UNSUPPORTED_CHANGE:' + line.slice(0, 100));
    return match[2];
  });
  const entries = manifest.exactCandidatePaths;
  if (!paths.length || !Array.isArray(entries) || entries.length !== paths.length ||
      new Set(paths).size !== paths.length ||
      new Set(entries.map(x => x.path)).size !== entries.length ||
      entries.some(x => !paths.includes(x.path))) {
    throw Error('SCOPE_PATH_SET_MISMATCH');
  }

  const byPath = new Map(entries.map(x => [x.path, x]));
  let sameAsMain = 0, evidenceOnly = 0;
  const ownerCounts = {};
  for (const path of paths) {
    if (!safe(canonical, path) || !safe(candidate, path)) {
      throw Error('SCOPE_UNSAFE_PATH:' + path);
    }
    const source = join(candidate, path), target = join(canonical, path);
    if (!existsSync(source) || !lstatSync(source).isFile()) {
      throw Error('SCOPE_CANDIDATE_NOT_REGULAR_FILE:' + path);
    }
    const row = byPath.get(path);
    const actual = fingerprint(readFileSync(source));
    if (actual !== row.candidateSHA256) {
      throw Error('SCOPE_SOURCE_SHA_MISMATCH:' + path);
    }
    const applicable = AQUA_CHAT_TASK_IDS.filter(id =>
      verifyAquaChatTaskOwnership(id, [path]).length === 0);
    if (!applicable.length) throw Error('SCOPE_OWNER_UNASSIGNED:' + path);
    const owner = applicable.length === 1 ? applicable[0] : 'EVIDENCE_OR_SHARED';
    // The manifest is an independently SHA-pinned handoff artifact. It must
    // explicitly agree with the exact current path-owner resolver: an old
    // UNASSIGNED label is not an implicit Owner acceptance.
    if (row.owner !== owner) {
      throw Error('SCOPE_OWNER_MANIFEST_MISMATCH:' + path);
    }
    ownerCounts[owner] = (ownerCounts[owner] || 0) + 1;

    if (existsSync(target)) {
      if (!lstatSync(target).isFile() || fingerprint(readFileSync(target)) !== actual ||
          row.sameAsMain !== true) {
        throw Error('SCOPE_MAIN_BYTE_PARITY_FAILED:' + path);
      }
      sameAsMain++;
    } else {
      if (!path.startsWith('evals/') || !path.endsWith('.json') ||
          row.sameAsMain !== false || row.owner !== 'EVIDENCE_OR_SHARED') {
        throw Error('SCOPE_NON_EVIDENCE_CANDIDATE_ONLY:' + path);
      }
      JSON.parse(readFileSync(source, 'utf8'));
      evidenceOnly++;
    }
  }
  if (sameAsMain !== manifest.releaseCandidate.byteEqualMain ||
      evidenceOnly !== 4 ||
      evidenceOnly !== manifest.releaseCandidate.candidateOnlyEvidence?.length ||
      sameAsMain + evidenceOnly !== paths.length) {
    throw Error('SCOPE_SUMMARY_COUNTS_MISMATCH');
  }
  if (git(candidate, 'rev-parse', 'HEAD') !== candidateHead ||
      git(candidate, 'status', '--porcelain=v1', '--untracked-files=all') ||
      git(canonical, 'rev-parse', 'HEAD') !== baseHead) {
    throw Error('SCOPE_CONCURRENT_GIT_CHANGE');
  }
  return {
    gate: 'PASS_SCOPED_PROVENANCE_ONLY',
    verified: true,
    canonicalHead: baseHead,
    candidateHead,
    sourcePaths: sameAsMain,
    evidenceOnlyPaths: evidenceOnly,
    ownerCounts,
    strictGateWaived: false,
    sourceOrAuthorityWritten: false,
    formallyAcceptedOwners: false,
    imageRightsApproved: false,
    protectedPreviewAuthorized: false,
    productionAuthorized: false,
    releaseAuthorized: false,
    remotePushAuthorized: false,
  };
}


// This is a read-only owner mapping PROPOSAL for the fixed 2026-12-13
// candidate, not a governance registration. Existing canonical owner decisions
// take priority for all paths other than these fifteen exact missing mappings.
const candidateProposedOwners = new Map([
  ['apps/admin-content/src/catalog.generated.json', 'T6'],
  ['apps/admin-content/src/species-groups.generated.json', 'T6'],
  ['package.json', 'T6'],
  ['scripts/release/care-image-publication-guard.ts', 'T6'],
  ['scripts/test-catalog-canonical-identity-architecture.ts', 'T1'],
  ['scripts/test-compatibility-service-authority.ts', 'T2'],
  ['scripts/test-core-flow-state-eval-v1.ts', 'T2'],
  ['scripts/test-core-flow-state-eval-v2.ts', 'T4'],
  ['scripts/test-knowledge-evidence-ceilings.ts', 'T3'],
  ['scripts/test-published-content-isolation.ts', 'T6'],
  ['scripts/verify-care-guide-types.mjs', 'T5'],
  ['scripts/verify-care-interactive-guide.mjs', 'T5'],
  ['src/modules/knowledge/speciesCarePresentation.ts', 'T1'],
  ['tsconfig.json', 'T6'],
  ['vite.config.ts', 'T6'],
]);

export function assertRegisteredAuthorityContext(canonical, baseline, receipt, head, branch) {
  if (!baseline || !Array.isArray(baseline.files) ||
      baseline.root !== canonical || baseline.branch !== 'main' ||
      !exactHead(baseline.head) || head !== baseline.head || branch !== 'main' ||
      receipt?.root !== canonical || receipt?.branch !== baseline.branch || receipt?.head !== baseline.head ||
      receipt?.dirtyPaths !== baseline.files.length ||
      receipt?.dirtyBaselineSha256 !== fingerprint(JSON.stringify(baseline)) ||
      receipt?.published !== false || receipt?.status === '已发布')
    throw Error('SCOPE_CANONICAL_RECEIPT_INVALID');
}

export function assertRegisteredAuthorityBytes(relative, bytes, entries, committed) {
  if (!Array.isArray(entries) || entries.length > 1)
    throw Error('SCOPE_CANONICAL_AUTHORITY_ENTRY_DUPLICATE:' + relative);
  const entry = entries[0];
  const expected = entry ? entry.sha256 : committed && fingerprint(committed);
  if ((entry && (entry.kind !== 'file' || entry.bytes !== bytes.length)) ||
      !exactSHA(expected) || fingerprint(bytes) !== expected)
    throw Error('SCOPE_CANONICAL_OWNER_AUTHORITY_SHA_CHANGED:' + relative);
}

export async function loadCurrentCanonicalReadOnlyAuthority() {
  const taskRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const index = readFileSync(join(taskRoot, 'docs/PROJECT_FILE_AUTHORITY_INDEX.md'), 'utf8');
  const pin = index.match(/Canonical local workspace:\s*\x60([^\x60]+)\x60/);
  if (!pin) throw Error('SCOPE_CANONICAL_WORKSPACE_PIN_MISSING');
  const canonical = realpathSync(pin[1]);
  const modulePath = join(canonical, 'scripts/aqua-authority-preflight.mjs');
  // Authenticate current registered bytes before importing executable Authority.
  // This is provenance verification, never an Authority update or release grant.
  const baseline = JSON.parse(readFileSync(join(canonical, '.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json'), 'utf8'));
  const receipt = JSON.parse(readFileSync(join(canonical, '.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'), 'utf8'));
  assertRegisteredAuthorityContext(canonical, baseline, receipt,
    git(canonical, 'rev-parse', 'HEAD'), git(canonical, 'branch', '--show-current'));
  for (const relative of ['scripts/aqua-authority-preflight.mjs', 'scripts/local-development-authority.mjs']) {
    const path = join(canonical, relative);
    if (!lstatSync(path).isFile() || realpathSync(path) !== path)
      throw Error('SCOPE_CANONICAL_AUTHORITY_FILE_INVALID:' + relative);
    const entries = baseline.files.filter(f => f.path === relative);
    const committed = entries.length === 0
      ? execFileSync('git', ['show', baseline.head + ':' + relative], { cwd: canonical })
      : undefined;
    assertRegisteredAuthorityBytes(relative, readFileSync(path), entries, committed);
  }
  const trusted = await import(pathToFileURL(modulePath).href);
  const receiptIssues = trusted.verifyReceipt(canonical, baseline);
  if (receiptIssues.length) throw Error('SCOPE_CANONICAL_RECEIPT_INVALID:' + receiptIssues[0]);
  const { checkLocalDevelopment } = await import(pathToFileURL(join(canonical, 'scripts/local-development-authority.mjs')).href);
  const local = checkLocalDevelopment({root:canonical, canonicalRoot:canonical, baselineHead:baseline.head,
    expectedFiles:Object.fromEntries(baseline.files.map(f => [f.path,f]))});
  if (!local.ok) throw Error('SCOPE_CANONICAL_PROTECTED_CHANGE:' + local.issues[0]);
  const ownerOf = (taskId, paths) => {
    if (!Array.isArray(paths)) return ['SCOPE_INVALID_OWNER_REQUEST'];
    const errors = [];
    for (const path of paths) {
      const owner = candidateProposedOwners.get(path);
      if (owner) {
        if (taskId !== owner) errors.push('SCOPE_OWNER_PROPOSAL_MISMATCH:' + path);
      } else errors.push(...trusted.verifyAquaChatTaskOwnership(taskId, [path]));
    }
    return errors;
  };
  return { ...trusted, verifyAquaChatTaskOwnership: ownerOf, canonicalOwnerResolver: trusted.verifyAquaChatTaskOwnership, canonicalRoot: canonical, baseline, receipt, checkLocalDevelopment };
}

// Read-only provenance check for the current isolated MVP candidate; no grant is emitted.
export function verifyRecordedCandidateScope(manifestFile, manifestSHA256, candidateRoot, authority) {
  if (!isAbsolute(manifestFile || '') || !exactSHA(manifestSHA256))
    throw Error('SCOPE_MANIFEST_ABSOLUTE_PATH_AND_SHA_REQUIRED');
  const raw = readFileSync(manifestFile);
  if (fingerprint(raw) !== manifestSHA256) throw Error('SCOPE_MANIFEST_SHA_MISMATCH');
  const m = JSON.parse(raw);
  if (m.kind !== 'AQUA_T0_ATLAS486_PREVIEW_USER_DECISION_SCOPE_20261216')
    throw Error('SCOPE_MANIFEST_SCHEMA_UNSUPPORTED');
  const prior = m.supersedingCandidate, follow = m.mvpCalendarSingleFileFollowup;
  const d = follow || prior, limits = m.strictLimits;
  if (!prior || ![m.releaseRestrictions, prior, d].every(x =>
    x?.releaseAuthorized === false && x?.protectedPreviewGrant === false && x?.productionApproval === false))
    throw Error('SCOPE_FALSE_RELEASE_AUTHORIZATION');
  if (m.SSORequired !== true || !['SSOProtectedPreview','neverDeployProduction','neverPublishUnsignedImages',
    'neverChangeScienceOrMixing','neverMergeToMainOrProduction','doNotTouchOtherWorktreeFiles'].every(k => limits?.[k] === true) ||
    limits?.buildEnv?.AQUA_MEDIA_SAFE_PREVIEW !== '1' || limits?.buildEnv?.VITE_AQUA_MEDIA_SAFE_PREVIEW !== '1' ||
    limits?.buildEnv?.VERCEL_ENV !== 'preview')
    throw Error('SCOPE_RELEASE_LIMITS_MISMATCH');
  const {canonicalRoot:canonical,baseline,receipt,checkLocalDevelopment,canonicalOwnerResolver,AQUA_CHAT_TASK_IDS,verifyReceipt,validateStatic} = authority;
  assertRegisteredAuthorityContext(canonical,baseline,receipt,git(canonical,'rev-parse','HEAD'),git(canonical,'branch','--show-current'));
  if (verifyReceipt(canonical,baseline).length) throw Error('SCOPE_CANONICAL_RECEIPT_INVALID');
  const base=m.exactSourceScope?.canonicalBase?.commit, ready=m.sourceCommit, head=d.commit;
  if (base!==baseline.head || ![base,ready,head,prior.commit,prior.parent,d.parent].every(exactHead) ||
      prior.parent!==m.releaseCandidateSourceCommit ||
      (follow && (follow.parent!==prior.commit || follow.catalogFrozen!==prior.catalogEntries)))
    throw Error('SCOPE_CANONICAL_OR_CANDIDATE_BASE_MISMATCH');
  if (!isAbsolute(candidateRoot||'')) throw Error('SCOPE_CANDIDATE_ROOT_REQUIRED');
  const candidate=realpathSync(candidateRoot);
  if (candidate===canonical || git(candidate,'rev-parse','--show-toplevel')!==candidate ||
      git(candidate,'rev-parse','HEAD')!==head || git(candidate,'status','--porcelain=v1','--untracked-files=all') ||
      git(candidate,'rev-list','--parents','-n','1',head)!==head+' '+d.parent ||
      git(candidate,'rev-list','--parents','-n','1',prior.commit)!==prior.commit+' '+prior.parent)
    throw Error('SCOPE_CANDIDATE_ROOT_HEAD_OR_CLEANLINESS_INVALID');
  const local=checkLocalDevelopment({root:candidate,canonicalRoot:canonical,baselineHead:base,expectedFiles:{}});
  if (!local.ok) throw Error('SCOPE_CANDIDATE_PROTECTED_CHANGE:'+local.issues[0]);
  const docsPaths=['AGENTS.md','.ai/BOOTSTRAP.md','.ai/WORK_PROTOCOL.md','.ai/CROSS_SESSION_START.md',
    'docs/PROJECT_FILE_AUTHORITY_INDEX.md','PRODUCT.md','RULES.md','CURRENT_STATE.md','BACKLOG.md','DECISIONS.md',
    'ACCEPTANCE.md','CONSTRAINTS.yaml','FROZEN.yaml','.ai/ACTIVE_STAGE_CONTRACT.md'];
  const docs=Object.fromEntries(docsPaths.map(p=>[p,existsSync(join(canonical,p))?readFileSync(join(canonical,p),'utf8'):undefined]));
  const staticIssues=validateStatic(docs,canonical);
  if (staticIssues.length) throw Error('SCOPE_AUTHORITY_INVALID:'+staticIssues[0]);
  const verifyRange=(from,to,expected)=>{
    execFileSync('git',['merge-base','--is-ancestor',from,to],{cwd:candidate});
    const diff=execFileSync('git',['diff','--name-status','--no-renames',from,to],{cwd:candidate,maxBuffer:32*1024*1024});
    const rows=diff.toString('utf8').trim().split('\n').filter(Boolean);
    if(!expected||rows.length!==expected.count||fingerprint(diff)!==expected.sha256NameStatus)
      throw Error('SCOPE_EXACT_DIFF_MISMATCH:'+from+'..'+to);
    const paths=rows.map(row=>{const x=/^([AM])\t([a-zA-Z0-9_.\/-]+)$/.exec(row);
      if(!x||!safe(candidate,x[2])||!safe(canonical,x[2]))throw Error('SCOPE_UNSUPPORTED_CHANGE:'+row);return x[2]});
    if(new Set(paths).size!==paths.length)throw Error('SCOPE_PATH_SET_MISMATCH');
    return {base:from,head:to,count:paths.length,sha256:fingerprint(diff),paths};
  };
  const priorRanges=[verifyRange(prior.parent,prior.commit,prior.exactIncrement),
    verifyRange(ready,prior.commit,prior.readyPreviewDelta),verifyRange(base,prior.commit,prior.canonicalDelta)];
  if(m.exactSourceScope.readyPreviewDelta.count!==priorRanges[1].count ||
     m.exactSourceScope.readyPreviewDelta.sha256!==priorRanges[1].sha256 ||
     m.exactSourceScope.canonicalBase.count!==priorRanges[2].count ||
     m.exactSourceScope.canonicalBase.sha256!==priorRanges[2].sha256)
    throw Error('SCOPE_APPROVED_PATH_SET_DRIFT');
  const ranges=follow?[verifyRange(d.parent,head,d.exactIncrement),verifyRange(ready,head,d.readyPreviewDelta),
    verifyRange(base,head,d.canonicalDelta)]:priorRanges;
  if(follow && (ranges[0].count!==1 || ranges[0].paths[0]!==d.exactIncrement.path ||
     fingerprint(execFileSync('git',['show',head+':'+d.exactIncrement.path],{cwd:candidate,maxBuffer:32*1024*1024}))!==d.exactIncrement.sourceSha256))
    throw Error('SCOPE_FOLLOWUP_SOURCE_MISMATCH');
  const differences=[],absent=[],unassigned=[],files=[];
  for(const path of ranges[2].paths){
    const file=join(candidate,path),target=join(canonical,path);
    const mode=git(candidate,'ls-tree',head,'--',path).split(' ')[0];
    if(!['100644','100755'].includes(mode)||!lstatSync(file).isFile()||realpathSync(file)!==file)
      throw Error('SCOPE_CANDIDATE_NOT_REGULAR_FILE:'+path);
    const actual=fingerprint(readFileSync(file));
    const committed=fingerprint(execFileSync('git',['show',head+':'+path],{cwd:candidate,maxBuffer:32*1024*1024}));
    if(actual!==committed)throw Error('SCOPE_SOURCE_SHA_MISMATCH:'+path);
    const owners=AQUA_CHAT_TASK_IDS.filter(id=>canonicalOwnerResolver(id,[path]).length===0);
    if(!owners.length)unassigned.push(path);
    if(!existsSync(target))absent.push(path);
    else if(!lstatSync(target).isFile()||realpathSync(target)!==target||fingerprint(readFileSync(target))!==actual)differences.push(path);
    files.push({path,sha256:actual,owners});
  }
  const finalBaseline=JSON.parse(readFileSync(join(canonical,authority.BASELINE),'utf8'));
  const finalReceipt=JSON.parse(readFileSync(join(canonical,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'),'utf8'));
  if(fingerprint(JSON.stringify(finalBaseline))!==fingerprint(JSON.stringify(baseline)) ||
      fingerprint(JSON.stringify(finalReceipt))!==fingerprint(JSON.stringify(receipt)) ||
      git(candidate,'rev-parse','HEAD')!==head||git(candidate,'status','--porcelain=v1','--untracked-files=all')||
      git(canonical,'rev-parse','HEAD')!==base)
    throw Error('SCOPE_CONCURRENT_GIT_OR_AUTHORITY_CHANGE');
  return {gate:'BLOCK_TECHNICAL_ACCEPTANCE_PENDING',scopeGate:'PASS_EXACT_COMMIT_SCOPE_ONLY',
    candidateHead:head,ranges:ranges.map(({paths,...row})=>row),verifiedFileCount:files.length,files,
    canonicalByteDifferences:differences,canonicalAbsent:absent,unassignedOwners:unassigned,
    strictGateWaived:false,sourceOrAuthorityWritten:false,formallyAcceptedOwners:false,imageRightsApproved:false,
    protectedPreviewAuthorized:false,productionAuthorized:false,releaseAuthorized:false,remotePushAuthorized:false};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const get = key => process.argv.find(x => x.startsWith('--' + key + '='))?.slice(key.length + 3);
    const helpers = await loadCurrentCanonicalReadOnlyAuthority();
    const result = get('candidate-root')
      ? verifyRecordedCandidateScope(get('manifest'), get('sha256'), get('candidate-root'), helpers)
      : verifyScopedReleaseManifest(get('manifest'), get('sha256'), helpers);
    console.log(JSON.stringify(result));
    if (result.gate.startsWith('BLOCK')) process.exitCode = 2;
  } catch (error) {
    console.error(JSON.stringify({
      gate: 'BLOCK_SCOPED_PROVENANCE_ONLY', releaseAuthorized: false,
      issue: error.message,
    }));
    process.exitCode = 2;
  }
}
