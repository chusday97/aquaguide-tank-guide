import assert from 'node:assert/strict';
import {
  mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync,
  symlinkSync, rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  parseMediaSafePreview, quarantinePreviewSpeciesMedia, unapprovedSpeciesAssetRoots,
} from './release/species-media-safe-preview-guard.ts';

const cases = [];
const ok = (label, fn) => { fn(); cases.push(label); };
const root = mkdtempSync(join(tmpdir(), 'aqua-preview-quarantine-'));
const output = join(root, 'dist');
const original = join(root, 'public');
try {
  mkdirSync(original);
  mkdirSync(output);
  const keepSource = join(original, 'sp_0010.png');
  writeFileSync(keepSource, 'keep real species original in source');
  const files = unapprovedSpeciesAssetRoots.map(dir => {
    const folder = join(output, dir);
    mkdirSync(folder, { recursive: true });
    const file = join(folder, 'sp_0010.webp');
    writeFileSync(file, 'unapproved');
    return file;
  });
  mkdirSync(join(output, 'responsive', 'care'), { recursive: true });
  const care = join(output, 'responsive', 'care', 'approved.webp');
  writeFileSync(care, 'care separate approval path');
  const index = join(output, 'index.html');
  writeFileSync(index, '<html>safe</html>');
  const placeholder = join(output, 'image-placeholder.svg');
  writeFileSync(placeholder, '<svg/>');

  ok('default build never quarantines files', () => {
    assert.equal(parseMediaSafePreview({}), false);
    assert.ok(files.every(existsSync));
  });
  ok('only both paired opt-in flags enable quarantine', () => {
    assert.equal(parseMediaSafePreview({
      AQUA_MEDIA_SAFE_PREVIEW: '1', VITE_AQUA_MEDIA_SAFE_PREVIEW: '1',
    }), true);
  });
  ok('one-sided server flag fails', () => assert.throws(
    () => parseMediaSafePreview({ AQUA_MEDIA_SAFE_PREVIEW: '1' }),
    /FLAGS_MUST_BOTH_BE_ONE/,
  ));
  ok('one-sided client flag fails', () => assert.throws(
    () => parseMediaSafePreview({ VITE_AQUA_MEDIA_SAFE_PREVIEW: '1' }),
    /FLAGS_MUST_BOTH_BE_ONE/,
  ));
  ok('invalid flag fails', () => assert.throws(
    () => parseMediaSafePreview({ AQUA_MEDIA_SAFE_PREVIEW: 'true' }),
    /FLAG_INVALID/,
  ));
  ok('even paired flags reject Vercel production', () => assert.throws(
    () => parseMediaSafePreview({
      AQUA_MEDIA_SAFE_PREVIEW: '1', VITE_AQUA_MEDIA_SAFE_PREVIEW: '1',
      VERCEL_ENV: 'production',
    }), /CANNOT_DEPLOY_TO_PRODUCTION/,
  ));
  ok('paired flags allow Vercel preview only', () => assert.equal(
    parseMediaSafePreview({
      AQUA_MEDIA_SAFE_PREVIEW: '1', VITE_AQUA_MEDIA_SAFE_PREVIEW: '1',
      VERCEL_ENV: 'preview',
    }), true,
  ));
  ok('refuse outputs outside project', () => assert.throws(
    () => quarantinePreviewSpeciesMedia(root, original),
    /OUTPUT_IS_SOURCE_DIRECTORY/,
  ));
  ok('strictly quarantine all unapproved fish and Care asset roots', () => {
    const receipt = quarantinePreviewSpeciesMedia(root, output);
    assert.equal(receipt.removedRoots.length, unapprovedSpeciesAssetRoots.length);
    assert.ok(files.every(file => !existsSync(file)));
  });
  ok('preserve project input source, HTML and placeholder; quarantine unsigned Care', () => {
    assert.equal(readFileSync(keepSource, 'utf8'), 'keep real species original in source');
    assert.equal(existsSync(care), false, 'unsigned Care media must be quarantined');
    assert.equal(readFileSync(index, 'utf8'), '<html>safe</html>');
    assert.equal(readFileSync(placeholder, 'utf8'), '<svg/>');
  });
  ok('quarantine is repeatable and does nothing once removed', () =>
    assert.equal(quarantinePreviewSpeciesMedia(root, output).removedRoots.length, 0));

  const symlinkPath = join(output, 'species-image-overrides');
  const unrelated = join(root, 'unrelated');
  mkdirSync(unrelated);
  const precious = join(unrelated, 'do-not-delete.txt');
  writeFileSync(precious, 'protected unrelated');
  symlinkSync(unrelated, symlinkPath);
  ok('refuse symlink instead of walking outside output', () => {
    assert.throws(
      () => quarantinePreviewSpeciesMedia(root, output),
      /EXPECTED_DIRECTORY|SYMLINKED_DIRECTORY/,
    );
    assert.equal(readFileSync(precious, 'utf8'), 'protected unrelated');
  });
  rmSync(symlinkPath);
  console.log('AQUA_T6_IMAGELESS_PREVIEW_GUARD_QA', JSON.stringify({
    cases: cases.length, passed: cases, sourceUnchanged: true,
    previewOnly: true, noMediaReleaseGrant: true,
  }));
} finally {
  rmSync(root, { recursive: true, force: true });
}
