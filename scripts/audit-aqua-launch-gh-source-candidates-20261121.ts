/**
 * Research-only, licence-aware GH gaps in the frozen compatibility launch cohort.
 * This file NEVER feeds the runtime SpeciesKnowledge or positive PairRule gate.
 * Reviewers must inspect original sources, confirm taxon/life stage, licensing,
 * normalise dH vs dGH, and separately approve husbandry applicability.
 *
 * Usage: node --import tsx scripts/audit-aqua-launch-gh-source-candidates-20261121.ts
 *        node --import tsx scripts/audit-aqua-launch-gh-source-candidates-20261121.ts --write
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { selectCompatibilityLaunchCohort } from '../src/data/compatibility-launch-cohort';

type Discovery = {
  subjectScientificName: string;
  sourceUrl: string;
  publisher: string;
  sourceGH?: { min: number; max: number; unit: 'dH' | 'dGH'; context: string };
  sourceLicence: string;
  sourceScope: 'exact_species' | 'base_species_only' | 'variety_unresolved' | 'trade_label_unresolved';
  researchNote: string;
};

const SITE_LICENSE = 'FishBase 2026 publisher site and Source Cooperative versioned source: CC BY-NC 4.0 for non-commercial numeric excerpts with attribution and source backlink; commercial reuse requires separate permission. Old API docs say 3.0, and photographs/book text have separate rights.';
const UNKNOWN_LICENSE = 'Site-specific reuse permission for compiled aquarium-care records not confirmed; link for research only; do not copy catalog in bulk.';
const sources: Record<string, Discovery> = {
  sp_0013: {
    subjectScientificName: 'Otocinclus vittatus',
    sourceUrl: 'https://www.fishbase.se/summary/Otocinclus_vittatus.html',
    publisher: 'FishBase',
    sourceGH: { min: 2, max: 18, unit: 'dH', context: 'environment_dH_range_not_husbandry_optimum' },
    sourceLicence: SITE_LICENSE, sourceScope: 'exact_species',
    researchNote: 'FishBase Stockholm publisher page HTTP200, raw HTML SHA and versioned stocks.dHRef=2059 in W4 source bundle; original aquarium reference book page unavailable. Non-commercial FishBase factual reuse permitted with attribution/backlink, husbandry applicability still HOLD.',
  },
  sp_0016: {
    subjectScientificName: 'Mikrogeophagus ramirezi',
    sourceUrl: 'https://www.fishbase.org/summary/Mikrogeophagus-ramirezi',
    publisher: 'FishBase',
    sourceGH: { min: 5, max: 12, unit: 'dH', context: 'base_species_environment_not_gold_variant' },
    sourceLicence: SITE_LICENSE, sourceScope: 'base_species_only',
    researchNote: 'Gold colour form needs independently reviewed exact-variant husbandry applicability. Do not silently inherit base GH. Cultured vs wild sources differ.',
  },
  sp_0451: {
    subjectScientificName: 'Astronotus ocellatus',
    sourceUrl: 'https://www.fishbase.se/summary/Astronotus-ocellatus',
    publisher: 'FishBase',
    sourceGH: { min: 5, max: 19, unit: 'dH', context: 'environment_dH_range_not_husbandry_optimum' },
    sourceLicence: SITE_LICENSE, sourceScope: 'exact_species',
    researchNote: 'FishBase publisher mirror HTTP200 and HTML SHA, stocks.dHRef=30491 differs from TempRef=1672; underlying book page not read. Field is sourced but not approved as long-term captive GH.',
  },
  sp_0021: {
    subjectScientificName: 'Amatitlania nigrofasciata',
    sourceUrl: 'https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/',
    publisher: 'Seriously Fish',
    sourceGH: { min: 5, max: 25, unit: 'dGH', context: 'base_species_care_not_unresolved_trade_label' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'trade_label_unresolved',
    researchNote: 'Local catalog scientific name ends "var."; Mini parrot trade-name species/lineage ambiguous. Resolve exact identity before environmental reuse.',
  },
  sp_0049: {
    subjectScientificName: 'Channa asiatica',
    sourceUrl: 'https://www.aqua-pedia.com/en/species/channa-asiatica-chinese-snakehead',
    publisher: 'Aqua-Pedia',
    sourceGH: { min: 4, max: 15, unit: 'dGH', context: 'community_moderated_care_range_pending_crosscheck' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'exact_species',
    researchNote: 'Alternative source reports 5–20 dGH, not an identical reviewed range; publisher states community-assisted data may have errors. Do not auto-publish.',
  },
  sp_0224: {
    subjectScientificName: 'Channa argus',
    sourceUrl: 'https://www.seriouslyfish.com/species/channa-argus',
    publisher: 'Seriously Fish',
    sourceGH: { min: 5, max: 25, unit: 'dGH', context: 'base_species_care_not_platinum_variant' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'base_species_only',
    researchNote: 'Platinum morph is a separately reviewed catalog object; base care and strong predation/large-space restrictions remain independent.',
  },
  sp_0475: {
    subjectScientificName: 'Rhodeus ocellatus',
    sourceUrl: 'https://www.fishbase.org/summary/4784',
    publisher: 'FishBase',
    sourceGH: { min: 10, max: 15, unit: 'dH', context: 'environment_dH_range_not_husbandry_optimum' },
    sourceLicence: SITE_LICENSE, sourceScope: 'exact_species',
    researchNote: 'FishBase species-level environment dH, also visible on mirror marked "not for publication"; source-use permission and husbandry relevance require separate approval.',
  },
  sp_0459: {
    subjectScientificName: 'Neocaridina davidi',
    sourceUrl: 'https://aquainfo.nl/en/article/neocaridina-davidi-cherry-shrimp/',
    publisher: 'AquaInfo',
    sourceGH: { min: 4, max: 8, unit: 'dH', context: 'cultivated_neocaridina_care_not_all_wild_populations' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'base_species_only',
    researchNote: 'Invertebrate approval domain unavailable; other shrimp-keeping sources use much broader GH ranges. Do not treat one compiled number as optimum.',
  },
  sp_0001: {
    subjectScientificName: 'Neocaridina davidi',
    sourceUrl: 'https://akvaryumhobici.com/en/species/red-cherry-shrimp',
    publisher: 'Akvaryum Hobici',
    sourceGH: { min: 6, max: 15, unit: 'dGH', context: 'red_cherry_care_not_exact_breed_certification' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'base_species_only',
    researchNote: 'Red line identity and invertebrate decision domain remain separate; no cross-variety automatic authority.',
  },
  sp_0002: {
    subjectScientificName: 'Caridina cantonensis',
    sourceUrl: 'https://aquendium.com/species/crystal-red-shrimp/',
    publisher: 'Aquendium',
    sourceGH: { min: 1, max: 6, unit: 'dGH', context: 'crystal_red_line_care_not_unspecified_variety' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'variety_unresolved',
    researchNote: 'Catalog ends "var."; crystal-red profile cannot verify this unspecified variety identity; invertebrate scientific gate remains closed.',
  },
  sp_0428: {
    subjectScientificName: 'Vittina natalensis',
    sourceUrl: 'https://atlarium.bio/en/catalog/invertebrates/neritina-natalensis',
    publisher: 'Atlarium',
    sourceGH: { min: 8, max: 20, unit: 'dGH', context: 'trade_snail_care_taxon_mismatch_possible' },
    sourceLicence: UNKNOWN_LICENSE, sourceScope: 'trade_label_unresolved',
    researchNote: 'Local name Neritina natalensis vs current Vittina natalensis usage; verify exact trade snail, provenance and invertebrate domain.',
  },
  sp_0258: {
    subjectScientificName: 'Betta splendens',
    sourceUrl: 'https://www.fishbase.org/ComNames/CommonNameSearchList.php?CommonName=Combatente',
    publisher: 'FishBase',
    sourceGH: { min: 5, max: 19, unit: 'dH', context: 'base_species_environment_not_Koi_cultivar' },
    sourceLicence: SITE_LICENSE, sourceScope: 'base_species_only',
    researchNote: 'Koi colour variant differs from source exact taxon; inheritance for GH is not approved by a general fish identity bridge.',
  },
};
const eligibleFullSpecies: readonly string[] = ['sp_0013', 'sp_0451', 'sp_0475'];
const eligibleSet = new Set(eligibleFullSpecies);
const launch = selectCompatibilityLaunchCohort();
const hasReviewedGH = (fish: (typeof fishData)[number]) => {
  const env = getReviewedSpeciesKnowledgeForFish(fish)?.environment;
  return Boolean(env?.hardnessDgh && env.evidence?.reviewStatus === 'reviewed' && (env.evidence.sourceIds?.length ?? 0)>0);
};
const missing = launch.filter(fish => !hasReviewedGH(fish));
assert.equal(launch.length, 30);
assert.equal(missing.length, 12, 'GH coverage changed: review this research-only registry before reusing it.');
assert.deepEqual(missing.map(x => x.id).sort(), Object.keys(sources).sort(), 'Source leads must match every outstanding launch GH gap.');
const entries = missing.map(fish => {
  const lead = sources[fish.id]!;
  const exact = eligibleSet.has(fish.id);
  const lifeType = getLifeType(fish);
  const boundary = getCatalogIdentityBoundary(fish.id);
  const field = getCompatibilityCoreFieldCoverageRow(fish);
  assert(!hasReviewedGH(fish));
  if (exact) {
    assert.equal(lifeType, 'fish');
    assert.equal(fish.scientificName, lead.subjectScientificName);
    assert.equal(lead.sourceScope, 'exact_species');
    assert.equal(lead.publisher, 'FishBase');
  }
  return {
    catalogId: fish.id, catalogName: fish.name, catalogScientificName: fish.scientificName,
    lifeType, identityReadiness: field.identityReadiness,
    identityHoldCode: boundary?.code ?? null,
    reviewedGhAtAudit: false,
    reviewPriority: exact ? 'P0_exact_species_source_permission_and_husbandry'
      : lifeType!=='fish' ? 'HOLD_invertebrate_domain_and_source'
      : boundary ? 'HOLD_species_or_variant_identity'
      : 'HOLD_variant_inheritance_or_source_scope',
    candidate: { ...lead, sourcePageFetchStatus: exact
      ? 'publisher_mirror_http_200_raw_html_SHA_and_dHRef_in_aqua_fishbase_three_gh_source_lineage_20261121_json'
      : 'not_independently_verified_for_this_exact_catalog_variant',
      originalContentSha256: null, factRecordSha256: createHash('sha256').update(
        JSON.stringify({catalogId:fish.id,sourceUrl:lead.sourceUrl,sourceGH:lead.sourceGH})
      ).digest('hex') },
    allowedInRuntimeKnowledge: false,
    approvedForPublicRepublishing: false,
    approvedAsPositiveCompatibilityProof: false,
    independentFieldReviewerStatus: 'PENDING',
  };
});
const summary = {
  launchEntries: launch.length, launchFish: launch.filter(fish=>getLifeType(fish)==='fish').length,
  launchInvertebrates: launch.filter(fish=>getLifeType(fish)==='invertebrate').length,
  missingGhCount: entries.length,
  missingGhFishCount: entries.filter(x=>x.lifeType==='fish').length,
  missingGhInvertebrateCount: entries.filter(x=>x.lifeType==='invertebrate').length,
  exactTaxonNumericFishBaseCandidates: entries.filter(x=>x.reviewPriority.startsWith('P0_')).length,
  otherResearchOnlyHolds: entries.filter(x=>!x.reviewPriority.startsWith('P0_')).length,
  reviewedFieldPromotions: 0, approvedPositiveRules: 0,
  entriesApprovedForRuntime: 0, entriesApprovedForPublication: 0,
};
assert.equal(summary.missingGhFishCount,8);
assert.equal(summary.missingGhInvertebrateCount,4);
assert.equal(summary.exactTaxonNumericFishBaseCandidates,3);
const audit = {
  schemaVersion: 1, auditDate: '2026-11-21',
  scope: 'Aqua-launch-30-GH-source-candidate-research-only',
  sourceNotes: [
    'FishBase 2026 current publisher site CC BY-NC 4.0 permits non-commercial numbers with attribution and source backlink; old API 3.0 text does not supersede the 2026 site; original books/photos have separate rights.',
    'FishBase versioned stocks.dHRef identifies aquarium books for three exact taxa; these FishBase-reported water ranges still do not independently prove long-term captive husbandry GH, so no field promotion.',
    'Aquarist Atlas official API docs list temperature/pH but not guaranteed GH; its compilation cannot be mirrored or republished without permission.',
    'Secondary hobby-site ranges require rights, precise taxon/variant, life-stage and direct primary-source relevance reviews.',
    'Fish-compatibility domain does not automatically extend to shrimp/snails.',
    'No third-party raw page text or images are reproduced in this research manifest.',
  ],
  summary, entries, appliedSpeciesKnowledgePatches: [], positivePairRulePatches: [],
  userPersonalTankValidated: false, physicalIphoneSafariValidated: false,
};
if (process.argv.includes('--write')) {
  const path = fileURLToPath(new URL('../evaluation/product/aqua-w3-gh-source-candidates-20261121.json', import.meta.url));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(audit,null,2)+'\n');
}
console.log('AQUA_LAUNCH_GH_RESEARCH_SOURCE_AUDIT_PASS',JSON.stringify(summary));
export { audit };
