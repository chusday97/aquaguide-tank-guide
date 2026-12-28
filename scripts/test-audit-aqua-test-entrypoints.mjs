import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { audit, classify } from './audit-aqua-test-entrypoints.mjs';

test('static test audit discovers command paths and missing relative imports without executing code', t => {
  const root = mkdtempSync(join(tmpdir(), 'aqua-audit-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    scripts: { 'test:one': 'node --import tsx scripts/test-aqua-v2-one.ts', 'test:gone': 'node scripts/test-missing.mjs' },
  }));
  writeFileSync(join(root, 'scripts/test-aqua-v2-one.ts'),
    "import './helper.js';\nimport './missing';\n// no run\n");
  writeFileSync(join(root, 'scripts/helper.js'), 'export const a=1;\n');
  writeFileSync(join(root, 'scripts/test-species-two.mjs'), 'export default 1;\n');
  const before = readFileSync(join(root, 'scripts/test-aqua-v2-one.ts'), 'utf8');
  const report = audit(root);
  assert.equal(report.tests.length, 2);
  assert.equal(report.tests.find(x => x.path.endsWith('one.ts')).rootCommands[0], 'test:one');
  assert.deepEqual(report.missingRootTargets.map(x => x.path), ['scripts/test-missing.mjs']);
  assert.deepEqual(report.missingRelativeImports.map(x => x.import), ['./missing']);
  assert.equal(report.tests.find(x => x.path.endsWith('two.mjs')).rootCommands.length, 0);
  assert.equal(readFileSync(join(root, 'scripts/test-aqua-v2-one.ts'), 'utf8'), before);
});

test('workspace script prefixes and JSON fixtures do not produce phantom missing JS paths', t => {
  const root = mkdtempSync(join(tmpdir(), 'aqua-audit-app-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, 'apps/admin-content/scripts'), { recursive: true });
  mkdirSync(join(root, 'evals/aquarium-qa'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {
    'test:admin': 'node apps/admin-content/scripts/test-admin.mjs',
    'eval:fixture': 'node scripts/eval.ts --fixture=evals/aquarium-qa/example-v1.json',
  } }));
  writeFileSync(join(root, 'apps/admin-content/scripts/test-admin.mjs'), 'console.log(1);\n');
  writeFileSync(join(root, 'scripts/eval.ts'), 'console.log(2);\n');
  writeFileSync(join(root, 'evals/aquarium-qa/example-v1.json'), '{}\n');
  assert.deepEqual(audit(root).missingRootTargets, [], 'valid paths must not be mangled');
  writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts: {
    'test:missing-admin': 'node apps/admin-content/scripts/test-gone.mjs',
    'eval:missing-fixture': 'node scripts/eval.ts --fixture=evals/aquarium-qa/missing.json',
  } }));
  assert.deepEqual(audit(root).missingRootTargets.map(x => x.path).sort(), [
    'apps/admin-content/scripts/test-gone.mjs', 'evals/aquarium-qa/missing.json',
  ]);
});

test('module grouping does not interpret static heuristics as execution permission', () => {
  assert.equal(classify('scripts/test-aquarium-qa-browser.mjs'), 'rag');
  assert.equal(classify('scripts/test-species-fit-engine.ts'), 'compatibility');
  assert.equal(classify('scripts/test-care-guide-render.mjs'), 'care');
});
