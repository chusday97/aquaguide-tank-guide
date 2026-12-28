import fs from 'node:fs';
import { fishData } from '../src/data/fishData';

const debt = JSON.parse(fs.readFileSync('docs/species_authority_debt_queue.json', 'utf8'));
const byId = new Map(fishData.map(item => [item.id, item]));
const targets = debt.source_replacement_research_targets.targets as Array<{
  scientific_name: string;
  common_name: string;
  species_ids: string[];
  targeted_fields?: string[];
}>;

const categoryTargets = (category: string) => targets.filter(target => byId.get(target.species_ids[0])?.category === category);

const jellyTargets = categoryTargets('水母');
const turtleTargets = categoryTargets('龟类');
const coralTargets = categoryTargets('珊瑚/海水无脊椎');
const invertebrateTargets = categoryTargets('虾螺蟹');

const jellyDirectRearing = new Set([
  'Aurelia aurita',
  'Aurelia coerulea',
  'Cotylorhiza tuberculata',
  'Phyllorhiza punctata',
]);

const coralGenusStudySafe = new Set([
  'Plerogyra sinuosa',
  'Euphyllia glabrescens',
]);

const result = {
  generated_at: new Date().toISOString(),
  mode: 'dry_run_only_no_runtime_projection',
  policy: [
    'A class/genus default candidate is not runtime authority until a separate guarded projection contract is implemented and tested.',
    'Counts below measure reusable research evidence, not fields already promoted to reviewed_supported.',
    'Scientific-name spelling or taxonomy ambiguity blocks genus projection.',
    'Generic system husbandry may define field semantics without proving an exact species numeric optimum.',
  ],
  categories: {
    turtle: {
      target_count: turtleTargets.length,
      class_baseline_candidates: {
        social_caution: {
          candidate_count: turtleTargets.length,
          source: 'merck_reptile_husbandry',
          safe_fact_scope: 'Most nonbreeding aquatic turtles are best maintained singly; feeding/resource competition and trauma are recognized risks.',
          promotion_status: 'guarded_candidate_not_auto',
          reason: 'Merck uses most rather than universal; exact species exceptions must remain possible.',
        },
        environment: {
          candidate_count: turtleTargets.filter(t => t.scientific_name === 'Trachemys scripta elegans').length,
          species_ids: turtleTargets.filter(t => t.scientific_name === 'Trachemys scripta elegans').flatMap(t => t.species_ids),
          source: 'merck_selected_reptile_husbandry_table',
          promotion_status: 'exact_species_candidate',
          reason: 'Red-eared slider is explicitly listed with habitat, thermal/light and diet data.',
        },
        feeding: {
          candidate_count: turtleTargets.filter(t => t.scientific_name === 'Trachemys scripta elegans').length,
          species_ids: turtleTargets.filter(t => t.scientific_name === 'Trachemys scripta elegans').flatMap(t => t.species_ids),
          source: 'merck_selected_reptile_husbandry_table',
          promotion_status: 'exact_species_candidate',
        },
        space: {
          candidate_count: 0,
          source: 'merck_reptile_space_table',
          promotion_status: 'requires_aquatic_mode_classification',
          reason: 'The Merck space formula differs by chelonian group; current catalog debt does not yet carry a reviewed purely-aquatic/terrapin classification for every target.',
        },
      },
      species_specific_followup_count: Math.max(0, turtleTargets.length - turtleTargets.filter(t => t.scientific_name === 'Trachemys scripta elegans').length),
    },
    jellyfish: {
      target_count: jellyTargets.length,
      class_baseline_candidates: {
        social_need: {
          candidate_count: jellyTargets.length,
          source: 'aza_jellyfish_care_manual_2025',
          safe_fact_scope: 'Jellyfish are not social animals.',
          promotion_status: 'strong_class_candidate',
          caveat: 'Mixed-species and size-matching rules still require exception-aware handling; Rhizostomeae are called out as exceptions to typical same-species display practice.',
        },
        system_space_semantics: {
          candidate_count: jellyTargets.length,
          source: 'aza_jellyfish_care_manual_2025',
          safe_fact_scope: 'Flow-safe exhibit geometry, bubble/intake protection and sufficient bell movement are the relevant class-level space constraints.',
          promotion_status: 'semantic_baseline_only',
          caveat: 'No universal minimum liters are inferred.',
        },
      },
      species_or_genus_rearing_candidates: jellyTargets
        .filter(target => jellyDirectRearing.has(target.scientific_name))
        .map(target => ({
          scientific_name: target.scientific_name,
          species_ids: target.species_ids,
          source: 'frontiers_jelly_rearing_2022',
          eligible_fields: ['feeding', 'environment', 'space'],
          promotion_status: 'candidate_requires_exact_value_review',
        })),
      direct_rearing_candidate_count: jellyTargets.filter(target => jellyDirectRearing.has(target.scientific_name)).length,
      species_specific_followup_count: jellyTargets.filter(target => !jellyDirectRearing.has(target.scientific_name)).length,
    },
    shrimp_snail_crab: {
      target_count: invertebrateTargets.length,
      class_baseline_candidates: {},
      projection_policy: 'exact_species_or_field_safe_taxon_evidence_only',
      safe_semantic_baseline: {
        space: 'Use body size, substrate/burrowing needs, land-water geometry and direct enclosure evidence; never infer generic fish-style liters from category.',
        social: 'Use direct predation/cannibalism/aggression/coexistence evidence; fish schooling or minimum-group semantics do not auto-project.',
      },
      exact_species_precedent: [
        {
          scientific_name: 'Anentome helena',
          source_ids: ['usfws-anentome-helena-erss-2018', 'jeb-anentome-helena-predation-2022', 'plos-anentome-helena-feeding-specialisation-2022'],
          eligible_fields: ['feeding', 'environment', 'space'],
          excluded_fields: ['social'],
        },
        {
          scientific_name: 'Caridina multidentata',
          source_ids: ['jstage-caridina-multidentata-reproduction-2024', 'jstage-caridina-multidentata-larval-diet-2020'],
          eligible_fields: ['environment', 'feeding'],
          restriction: 'larval feeding must not be projected into adult routine feeding',
        },
      ],
      remaining_exact_species_followup_count: invertebrateTargets.length,
    },
    coral_marine_invertebrate: {
      target_count: coralTargets.length,
      system_baseline: {
        source: 'public_aquarium_coral_husbandry_book',
        promotion_status: 'system_semantics_only',
        reason: 'Public-aquarium husbandry can guide lighting/water/placement research but does not itself prove exact-species numeric values for all heterogeneous targets.',
      },
      genus_study_candidates: coralTargets
        .filter(target => coralGenusStudySafe.has(target.scientific_name))
        .map(target => ({
          scientific_name: target.scientific_name,
          species_ids: target.species_ids,
          source: 'vietnam_lps_culture_study',
          eligible_fields: ['feeding', 'environment', 'social'],
          promotion_status: 'candidate_requires_field_value_review',
        })),
      genus_study_candidate_count: coralTargets.filter(target => coralGenusStudySafe.has(target.scientific_name)).length,
      blocked_taxonomy_or_spelling: coralTargets
        .filter(target => target.scientific_name === 'Euphyllia divisas')
        .map(target => ({
          scientific_name: target.scientific_name,
          species_ids: target.species_ids,
          reason: 'Catalog spelling does not exactly match the studied Euphyllia divisa identity; do not project genus evidence until taxonomy is reconciled.',
        })),
      remaining_heterogeneous_followup_count: coralTargets.length - coralTargets.filter(target => coralGenusStudySafe.has(target.scientific_name)).length,
    },
  },
};

fs.writeFileSync('evaluation/product/class-default-authority-dry-run.v1.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({
  output: 'evaluation/product/class-default-authority-dry-run.v1.json',
  turtle: result.categories.turtle,
  jellyfish: {
    targets: result.categories.jellyfish.target_count,
    socialClassCandidates: result.categories.jellyfish.class_baseline_candidates.social_need.candidate_count,
    directRearingCandidates: result.categories.jellyfish.direct_rearing_candidate_count,
    speciesSpecificFollowup: result.categories.jellyfish.species_specific_followup_count,
  },
  coral: {
    targets: result.categories.coral_marine_invertebrate.target_count,
    genusStudyCandidates: result.categories.coral_marine_invertebrate.genus_study_candidate_count,
    taxonomyBlocked: result.categories.coral_marine_invertebrate.blocked_taxonomy_or_spelling.length,
  },
  invertebrate: {
    targets: result.categories.shrimp_snail_crab.target_count,
    projectionPolicy: result.categories.shrimp_snail_crab.projection_policy,
    precedentCount: result.categories.shrimp_snail_crab.exact_species_precedent.length,
  },
}, null, 2));
