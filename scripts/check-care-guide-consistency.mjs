#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CATALOG_FILE = path.join(ROOT, 'src/data/latestCareGuideCatalog.ts');
const BATCH_FILES = [
  'src/data/householdCareGuidesBatchA.ts',
  'src/data/householdCareGuidesBatchB.ts',
  'src/data/householdCareGuidesBatchC.ts',
];

function loadCatalogGuides() {
  const src = fs.readFileSync(CATALOG_FILE, 'utf8');
  const match = src.match(/export const latestCareGuides[^=]*=\s*(\[[\s\S]*\])\s*as\s+LatestCareGuide\[\]/);
  if (!match) {
    throw new Error(`Could not parse latestCareGuides from ${CATALOG_FILE}`);
  }
  return eval(match[1]);
}

function loadHouseholdCopies() {
  const copies = [];
  for (const rel of BATCH_FILES) {
    const abs = path.join(ROOT, rel);
    const txt = fs.readFileSync(abs, 'utf8');
    for (const block of txt.split(/\n  \{\n    id:/).slice(1)) {
      const id = (block.match(/^\s*['"](care_\d+)['"]/) || [])[1];
      if (!id) continue;
      const title = (block.match(/title:\s*['"]([^"']+)['"]/) || [])[1] || '';
      const summary = (block.match(/summary:\s*\n?\s*['"]([^"']+)['"]/) || [])[1] || '';
      const steps = [];
      const re =
        /step:\s*(\d+),[\s\S]*?title:\s*['"]([^"']+)['"],[\s\S]*?titleEn:\s*['"]([^"']+)['"],[\s\S]*?how:\s*['"]([^"']+)['"],[\s\S]*?howEn:\s*['"]([^"']+)['"]/g;
      let m;
      while ((m = re.exec(block)) !== null) {
        steps.push({
          step: Number(m[1]),
          title: m[2],
          titleEn: m[3],
          how: m[4],
          howEn: m[5],
        });
      }
      copies.push({ id, file: rel, title, summary, steps });
    }
  }
  return copies;
}

const errors = [];
const warnings = [];

// 1. Validate catalog image references & uniqueness per guide
const catalogGuides = loadCatalogGuides();
const allImageRefs = new Set();
for (const g of catalogGuides) {
  for (const key of ['imageUrl', 'coverUrl']) {
    if (g[key]) {
      allImageRefs.add(g[key]);
      const fullPath = path.join(ROOT, 'public', g[key]);
      if (!fs.existsSync(fullPath)) {
        errors.push(`[${g.id}] Missing ${key} asset: ${g[key]}`);
      }
    }
  }
  const stepImages = new Set();
  for (const s of g.steps || []) {
    if (!s.imageUrl) {
      errors.push(`[${g.id} S${s.step}] Missing step imageUrl`);
      continue;
    }
    allImageRefs.add(s.imageUrl);
    const fullPath = path.join(ROOT, 'public', s.imageUrl);
    if (!fs.existsSync(fullPath)) {
      errors.push(`[${g.id} S${s.step}] Missing step image asset: ${s.imageUrl}`);
    }
    if (stepImages.has(s.imageUrl)) {
      errors.push(`[${g.id} S${s.step}] Duplicate step image within same guide: ${s.imageUrl}`);
    }
    stepImages.add(s.imageUrl);
  }
}

// 2. Validate household copy consistency (ZH title vs how, ZH vs EN, duplicates, trigger closure)
const copies = loadHouseholdCopies();
const copyIds = new Set(copies.map((c) => c.id));
for (const g of catalogGuides) {
  if (!copyIds.has(g.id)) {
    warnings.push(`[${g.id}] Missing household copy override in BatchA/B/C`);
  }
}

for (const g of copies) {
  if (g.steps.length !== 3) {
    errors.push(`[${g.id}] Expected 3 steps in ${g.file}, found ${g.steps.length}`);
  }

  for (const s of g.steps) {
    // Title promise -> body action
    if (/求助|诊断|咨询|兽医|鱼店/.test(s.title) && !/求助|诊断|咨询|兽医|鱼店|专业/.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] Title mentions 求助/诊断 but ZH how omits it: "${s.title}"`);
    }
    if (/拍照|录像|视频/.test(s.title) && !/拍|视频|照片|录/.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] Title mentions 拍照/录像 but ZH how omits it: "${s.title}"`);
    }
    if (/隔离/.test(s.title) && !/隔离|分开|单独|育苗盒|隔板/.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] Title mentions 隔离 but ZH how omits it: "${s.title}"`);
    }
    if (/调暗|关灯/.test(s.title) && !/调暗|关灯|关鱼缸灯|关掉强光|微弱/.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] Title mentions 调暗/关灯 but ZH how omits it: "${s.title}"`);
    }
    if (/换水/.test(s.title) && !/换水|换掉|换入|换\s*1\//.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] Title mentions 换水 but ZH how omits it: "${s.title}"`);
    }

    // EN safety action -> ZH alignment
    if (/seek help|urgent help|vet|advice|diagnos/i.test(s.howEn) && !/求助|诊断|咨询|兽医|鱼店|专业/.test(s.how)) {
      errors.push(`[${g.id} S${s.step}] EN howEn includes help/diagnosis but ZH how omits it`);
    }
  }

  // Repeated explicit partial water-change instruction across multiple steps
  const wcSteps = g.steps
    .filter((s) => /换掉?\s*1\/[2345]|换入\s*1\/[2345]|换\s*1\/[2345]|小换水/.test(s.how))
    .map((s) => `S${s.step}`);
  if (wcSteps.length >= 2) {
    errors.push(`[${g.id}] Multiple steps repeat water-change action (${wcSteps.join(', ')})`);
  }

  // Summary mentions recent water-change trigger -> at least one step must verify it
  if (/刚换过水/.test(g.summary) && !g.steps.some((s) => /刚换过水/.test(s.how))) {
    errors.push(`[${g.id}] Summary mentions 刚换过水 trigger but no step checks it`);
  }
}

console.log(
  `Care guide consistency check: ${catalogGuides.length} catalog guides, ${copies.length} household copies, ${allImageRefs.size} unique image refs.`,
);

if (warnings.length) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.warn(`  ⚠ ${w}`);
}

if (errors.length) {
  console.error(`FAIL (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  ❌ ${e}`);
  process.exit(1);
}

console.log('✅ Care guide consistency gate passed (0 errors).');
