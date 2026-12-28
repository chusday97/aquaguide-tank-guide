#!/usr/bin/env node
/**
 * Aqua test-entry audit: read-only, no test execution, no generated files.
 * Examples:
 *   node scripts/audit-aqua-test-entrypoints.mjs
 *   node scripts/audit-aqua-test-entrypoints.mjs --module rag --unregistered
 *   node scripts/audit-aqua-test-entrypoints.mjs --verify
 *   node scripts/audit-aqua-test-entrypoints.mjs --json
 *
 * Static edges and risk hints are triage indicators, not proof of reachability
 * or side effects. In particular, no live/browser/DB test is launched here.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT_EXTS = new Set(['.ts', '.tsx', '.mjs', '.js', '.cjs', '.py', '.sh']);
const TEST_NAME = /^(?:test[-_]|assert[-_]|verify[-_])/;
// Scan complete repo-relative file tokens. Do not match a nested `scripts/`
// inside `apps/admin-content/scripts/`, or turn `.json` into `.js`.
const PATH_REF = /(?<![\w./-])(?:apps\/[\w.-]+\/scripts|scripts|evaluation|evals)\/[\w./-]+\.(?:tsx?|mjs|cjs|json|js|py|sh)(?![\w.-])/g;
const STATIC_IMPORT_REF = /^\s*(?:import|export)\s+(?:[^\n;]*?\s+from\s+)?['"](\.{1,2}\/[^'"\n]+)['"]/gm;
const DYNAMIC_IMPORT_REF = /\bimport\s*\(\s*['"](\.{1,2}\/[^'"\n]+)['"]\s*\)/g;
const toPosix = value => value.split(sep).join('/');

function walk(base) {
  if (!existsSync(base)) return [];
  const files = [];
  for (const entry of readdirSync(base, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const item = join(base, entry.name);
    if (entry.isDirectory()) files.push(...walk(item));
    else if (entry.isFile() && SCRIPT_EXTS.has(extname(entry.name))) files.push(item);
  }
  return files.sort();
}

export function classify(path) {
  const p = path.toLowerCase();
  if (/aqua-v2|aquarium-qa|aqua-rag|care-qa|qa-v2|aqua-m0|aquarium-m0/.test(p)) return 'rag';
  if (/compatibility|compat-|tank-compatibility|species-fit/.test(p)) return 'compatibility';
  if (/species|taxonomy|taxon|fish-data|catalog/.test(p)) return 'species';
  if (/care|guide|illustration|image/.test(p)) return 'care';
  if (/browser|ui|layout|responsive|page|navigation/.test(p)) return 'ui';
  return 'other';
}

function relativeImportMissing(root, source, reference) {
  const stem = resolve(dirname(join(root, source)), reference);
  const candidates = [stem, ...['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.py'].map(ext => stem + ext),
    ...['index.ts', 'index.tsx', 'index.js', 'index.mjs'].map(file => join(stem, file))];
  return !candidates.some(existsSync);
}

function gitStatus(root) {
  try {
    const raw = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'],
      { cwd: root, encoding: 'utf8', maxBuffer: 12 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });      
    const rows = raw.split('\0').filter(Boolean);
    const files = [];
    for (let i = 0; i < rows.length; i++) {
      const entry = rows[i], code = entry.slice(0, 2), path = entry.slice(3);
      files.push({ path, code });
      if (/R|C/.test(code) && rows[i + 1]) i++; // rename/copy has one extra NUL-terminated path
    }
    return files;
  } catch { return null; }
}

export function audit(root = DEFAULT_ROOT) {
  const scripts = walk(join(root, 'scripts'));
  const scriptPaths = scripts.map(file => toPosix(relative(root, file)));
  const pkgPath = join(root, 'package.json');
  const commands = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')).scripts ?? {} : {};
  const byRootCommand = new Map(), byCaller = new Map();
  const packageReferences = [];
  for (const [command, invocation] of Object.entries(commands)) {
    const seen = new Set(invocation.match(PATH_REF) ?? []);
    for (const ref of seen) {
      if (!byRootCommand.has(ref)) byRootCommand.set(ref, []);
      byRootCommand.get(ref).push(command);
      packageReferences.push({ command, path: ref });
    }
  }
  const missingRelativeImports = [];
  const riskHints = [
    ['browser', /playwright|puppeteer|chromium|firefox|webkit/i],
    ['network_candidate', /fetch\s*\(|https?:\/\/|MAAS|DASHSCOPE|BAILIAN|OPENAI_API_KEY/i],
    ['database_candidate', /supabase|DATABASE_URL|postgres|prisma/i],
    ['file_mutation_candidate', /writeFile|appendFile|rmSync|unlinkSync|renameSync/i],
  ];
  const testRows = [];
  for (const [i, file] of scripts.entries()) {
    const path = scriptPaths[i];
    const source = readFileSync(file, 'utf8');
    for (const ref of new Set(source.match(PATH_REF) ?? [])) {
      if (ref === path) continue;
      if (!byCaller.has(ref)) byCaller.set(ref, []);
      byCaller.get(ref).push(path);
    }
    if (!TEST_NAME.test(file.split(sep).at(-1))) continue;
    const missing = [];
    // Static import declarations are a hard check. Dynamic imports may be
    // assembled at runtime or appear inside fixture strings: report as hints.
    for (const [, ref] of source.matchAll(STATIC_IMPORT_REF)) {
      if (relativeImportMissing(root, path, ref)) missing.push(ref);
    }
    const dynamicCandidates = [...source.matchAll(DYNAMIC_IMPORT_REF)]
      .map(([, ref]) => ref).filter(ref => relativeImportMissing(root, path, ref));
    for (const ref of new Set(missing)) missingRelativeImports.push({ path, import: ref });
    testRows.push({
      path, module: classify(path),
      rootCommands: byRootCommand.get(path) ?? [],
      riskHints: riskHints.filter(([, pattern]) => pattern.test(source)).map(([label]) => label),
      missingRelativeImports: [...new Set(missing)],
      dynamicImportCandidates: [...new Set(dynamicCandidates)],
    });
  }
  for (const row of testRows) row.scriptCallers = [...new Set(byCaller.get(row.path) ?? [])].sort();
  const missingRootTargets = [...new Map(packageReferences
    .filter(({ path }) => !existsSync(join(root, path)))
    .map(({ path, command }) => [path, { path, commands: byRootCommand.get(path) ?? [command] }])).values()]
    .sort((a, b) => a.path.localeCompare(b.path));
  const groupCounts = {};
  for (const row of testRows) {
    const item = groupCounts[row.module] ??= { total: 0, direct: 0, withoutDirect: 0, withoutStaticCaller: 0 };
    item.total++;
    if (row.rootCommands.length) item.direct++;
    else {
      item.withoutDirect++;
      if (!row.scriptCallers.length) item.withoutStaticCaller++;
    }
  }
  const status = gitStatus(root);
  const dirtyGroups = {};
  for (const item of status ?? []) {
    if (!/^(src|apps)\//.test(item.path)) continue;
    const parts = item.path.split('/');
    const key = parts[0] === 'apps' ? parts.slice(0, 2).join('/') : parts.slice(0, 2).join('/');
    const bucket = dirtyGroups[key] ??= { total: 0, untracked: 0, modified: 0, deleted: 0, paths: [] };
    bucket.total++;
    bucket[item.code === '??' ? 'untracked' : item.code.includes('D') ? 'deleted' : 'modified']++;
    bucket.paths.push(item.path);
  }
  return {
    scope: 'read_only_static_inventory_not_test_acceptance',
    scriptFiles: scriptPaths.length,
    tests: testRows,
    rootCommandCount: Object.keys(commands).length,
    groups: groupCounts,
    missingRootTargets,
    missingRelativeImports,
    git: status ? {
      total: status.length,
      untracked: status.filter(x => x.code === '??').length,
      deleted: status.filter(x => x.code.includes('D')).length,
      modified: status.filter(x => x.code !== '??' && !x.code.includes('D')).length,
      dirtyGroups,
    } : null,
  };
}

function output(result, args) {
  const filtered = result.tests.filter(item =>
    (!args.includes('--module') || item.module === args[args.indexOf('--module') + 1])
    && (!args.includes('--unregistered') || !item.rootCommands.length));
  if (args.includes('--json')) {
    process.stdout.write(JSON.stringify({ ...result, tests: filtered }, null, 2) + '\n');
    return;
  }
  console.log('Aqua test entrypoints — static read-only audit');
  console.log(JSON.stringify({
    scripts: result.scriptFiles,
    tests: result.tests.length,
    listed: filtered.length,
    rootCommands: result.rootCommandCount,
    withoutDirect: result.tests.filter(x => !x.rootCommands.length).length,
    withoutDirectOrScriptCaller: result.tests.filter(x => !x.rootCommands.length && !x.scriptCallers.length).length,
    missingRootTargets: result.missingRootTargets,
    missingRelativeImports: result.missingRelativeImports.slice(0, 25),
    missingRelativeImportCount: result.missingRelativeImports.length,
    groups: result.groups,
    git: result.git && { total: result.git.total, untracked: result.git.untracked,
      modified: result.git.modified, deleted: result.git.deleted,
      dirtyGroups: Object.fromEntries(Object.entries(result.git.dirtyGroups)
        .map(([k, v]) => [k, { total: v.total, untracked: v.untracked, modified: v.modified, deleted: v.deleted }])) },
  }, null, 2));
  if (args.includes('--list') || args.includes('--unregistered')) {
    for (const item of filtered) console.log([item.module, item.path,
      item.rootCommands.length ? item.rootCommands.join(',') : 'NO_ROOT_ENTRY',
      item.scriptCallers.length ? 'called_by=' + item.scriptCallers.length : 'NO_STATIC_CALLER',
      item.riskHints.join(',')].join('\t'));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--module') && !args[args.indexOf('--module') + 1]) {
    console.error('--module requires a module name'); process.exitCode = 64;
  } else {
    const result = audit();
    output(result, args);
    if (args.includes('--verify') && (result.missingRootTargets.length || result.missingRelativeImports.length)) {
      console.error('BLOCKED: unresolved static references require review (no auto rewrite)');
      process.exitCode = 2;
    }
  }
}
