import { execSync } from 'node:child_process';

/**
 * P1 Anti-Regression Gate:
 * Ensures user-facing UI files (src/pages & src/components) read species display traits
 * via clean-profile.service.ts rather than parsing raw Fish strings directly.
 */
const ALLOWED_UI_FILES = new Set([
  'src/pages/AdminContent.tsx',
  'src/components/admin/ProductBeforeAfterPreview.tsx',
  'src/components/SpeciesDetailDialog.tsx', // uchg locked legacy file
  'src/components/product/TemplatePlanCard.tsx', // prop named tankSize (not Fish)
  'src/components/encyclopedia/HouseholdSourceReferencePanel.tsx', // publisher reference object
  'src/components/compatibility/CompatibilityStageView.tsx', // internal key string 'waterTemperature' | 'phLevel'
  'src/components/CompatibilityRiskCalculator.tsx', // reviewed overview object .temperament
  'src/pages/Aquarium.tsx', // template literal field tankSize in static starter templates
  'src/pages/Encyclopedia.tsx', // publisher reference object .temperament
]);

const pattern = 'fish\\.(waterTemperature|phLevel|tankSize|temperament)|selectedGroupVariant\\.(waterTemperature|phLevel|tankSize|temperament)';
const raw = execSync(
  `grep -rlE "${pattern}" src/pages src/components --include='*.ts' --include='*.tsx' || true`,
  { encoding: 'utf8' }
).trim();

const hits = raw ? raw.split('\n').filter(Boolean) : [];
const violations = hits.filter((file) => !ALLOWED_UI_FILES.has(file));

if (violations.length > 0) {
  console.error('❌ P1 single-source check failed! Direct Fish field reads found in UI files:');
  for (const file of violations) {
    console.error(`   - ${file}`);
  }
  console.error('Please read via getCleanSpeciesProfile() in src/services/aquarium/clean-profile.service.ts.');
  process.exit(1);
}

console.log(`✅ P1 single-source check passed (0 unauthorized UI direct reads; ${hits.length} allowlisted).`);
