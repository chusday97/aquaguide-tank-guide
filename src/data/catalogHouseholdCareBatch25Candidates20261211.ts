/**
 * AquaGuide T1 / 2026-12-11: next 25 household-fish source candidates.
 * Snapshot: evals/AQUA_T1_291_NEXT25_VALIDATED_SOURCE_ONLY_BATCH_20261211.json
 * These are short paraphrased publisher facts and original-species context,
 * not an approved care threshold, cultivar identity, compatibility rule or
 * Production release. Two unmatched varieties intentionally have zero facts.
 * Raw HTML stays in private evaluation originals; only attribution URL/SHA ship.
 */
export type Next25HouseholdCareCandidate = Readonly<{
  speciesId:string;
  catalogScientificName:string;
  evidenceScope:string;
  sourceReview:'pending';
  fieldAuthorityApproved:false;
  compatibilityEligible:false;
  fields:readonly Readonly<{
    field:'temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament';
    value:string;
    publisher:string;
    sourceUrl:string;
    sourcePageSHA256:string;
    sourceScope:string;
    sourceReview:'pending';
    fieldAuthorityApproved:false;
    compatibilityEligible:false;
  }>[];
}>;
export const sourceOnlyNext25Batch20261211:Readonly<Record<string,Next25HouseholdCareCandidate>> = Object.freeze({
  "sp_0289": {
    "speciesId": "sp_0289",
    "catalogScientificName": "Danio rerio var. Glo Red",
    "evidenceScope": "color_cohort",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0290": {
    "speciesId": "sp_0290",
    "catalogScientificName": "Danio rerio var. Glo Green",
    "evidenceScope": "color_cohort",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0291": {
    "speciesId": "sp_0291",
    "catalogScientificName": "Danio rerio var. Glo Orange",
    "evidenceScope": "color_cohort",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0363": {
    "speciesId": "sp_0363",
    "catalogScientificName": "Danio rerio var. Glo Purple",
    "evidenceScope": "color_cohort",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0364": {
    "speciesId": "sp_0364",
    "catalogScientificName": "Danio rerio var. Glo Pink",
    "evidenceScope": "color_cohort",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0419": {
    "speciesId": "sp_0419",
    "catalogScientificName": "Danio rerio var. Glo Orange Longfin",
    "evidenceScope": "longfin_color_cohort_not_separately_measured",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–24°C",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–8",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议约20加仑长缸，非统一强制最小值",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "建议至少5–6尾同种群游",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "活跃群游；群体过小可能咬鳍",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/zebra-danio",
        "sourcePageSHA256": "e35beaeb3fe5ffb6a8c1ff43d685613f27cd4f602a038d13c59df07fdcbd7904",
        "sourceScope": "color_cohort_parent_care",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0196": {
    "speciesId": "sp_0196",
    "catalogScientificName": "Sahyadria denisonii var. Gold",
    "evidenceScope": "gold_morph_identity_parent_water",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–25°C",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.8",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约14cm",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议300L长缸，注意缸长",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "至少6尾",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "相对温和、快速群游",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0215": {
    "speciesId": "sp_0215",
    "catalogScientificName": "Sahyadria denisonii var. Longfin",
    "evidenceScope": "longfin_trade_url_blocked_parent_only",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–25°C",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.8",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约14cm",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议300L长缸，注意缸长",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "至少6尾",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "相对温和、快速群游",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0253": {
    "speciesId": "sp_0253",
    "catalogScientificName": "Sahyadria denisonii var. Red Line",
    "evidenceScope": "base_species_shared",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "18–25°C",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.8",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约14cm",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源建议300L长缸，注意缸长",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "至少6尾",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "相对温和、快速群游",
        "publisher": "AquaLog",
        "sourceUrl": "https://www.aqualog.space/care/denison-barb",
        "sourcePageSHA256": "0847759c5d737fe6bc586c021a3aaac571800b69e19d128bfa9ff803cf2161f4",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0104": {
    "speciesId": "sp_0104",
    "catalogScientificName": "Scleropages formosus var. Red",
    "evidenceScope": "base_species_shared",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "24–30°C",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 2–12 dGH",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体参考约70cm",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "成鱼来源建议至少1200L",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "家庭缸通常单养",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "具捕食性、对同种有攻击性",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0242": {
    "speciesId": "sp_0242",
    "catalogScientificName": "Scleropages formosus var. Albino",
    "evidenceScope": "named_variant_direct",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "75–86°F，约24–30°C",
        "publisher": "App-aquatic",
        "sourceUrl": "https://app-aquatic.com/species/albino-arowana/",
        "sourcePageSHA256": "a475b72fe082ca07bce02c2d102f946a4c8a574056ad7a6cc9ab27753bddc17e",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "App-aquatic",
        "sourceUrl": "https://app-aquatic.com/species/albino-arowana/",
        "sourcePageSHA256": "a475b72fe082ca07bce02c2d102f946a4c8a574056ad7a6cc9ab27753bddc17e",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "该来源列最大90cm，属最大值非平均成体",
        "publisher": "App-aquatic",
        "sourceUrl": "https://app-aquatic.com/species/albino-arowana/",
        "sourcePageSHA256": "a475b72fe082ca07bce02c2d102f946a4c8a574056ad7a6cc9ab27753bddc17e",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源列至少238美制加仑，仅该来源口径",
        "publisher": "App-aquatic",
        "sourceUrl": "https://app-aquatic.com/species/albino-arowana/",
        "sourcePageSHA256": "a475b72fe082ca07bce02c2d102f946a4c8a574056ad7a6cc9ab27753bddc17e",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "攻击性，需大型单养环境",
        "publisher": "App-aquatic",
        "sourceUrl": "https://app-aquatic.com/species/albino-arowana/",
        "sourcePageSHA256": "a475b72fe082ca07bce02c2d102f946a4c8a574056ad7a6cc9ab27753bddc17e",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0283": {
    "speciesId": "sp_0283",
    "catalogScientificName": "Scleropages formosus var. Super Red",
    "evidenceScope": "base_species_shared",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "24–30°C",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 2–12 dGH",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体参考约70cm",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "成鱼来源建议至少1200L",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "家庭缸通常单养",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "具捕食性、对同种有攻击性",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0284": {
    "speciesId": "sp_0284",
    "catalogScientificName": "Scleropages formosus var. Silver Platinum",
    "evidenceScope": "platinum_not_proven_silver_platinum",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "24–30°C",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 2–12 dGH",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体参考约70cm",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "成鱼来源建议至少1200L",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "家庭缸通常单养",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "具捕食性、对同种有攻击性",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0407": {
    "speciesId": "sp_0407",
    "catalogScientificName": "Scleropages formosus var. Blood Red A",
    "evidenceScope": "grade_not_directly_verified",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "24–30°C",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 2–12 dGH",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体参考约70cm",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "成鱼来源建议至少1200L",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "家庭缸通常单养",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "具捕食性、对同种有攻击性",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0408": {
    "speciesId": "sp_0408",
    "catalogScientificName": "Scleropages formosus var. Gold Head",
    "evidenceScope": "grade_not_directly_verified",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "24–30°C",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6–7.5",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 2–12 dGH",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体参考约70cm",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "成鱼来源建议至少1200L",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "家庭缸通常单养",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "具捕食性、对同种有攻击性",
        "publisher": "Akvaryum Hobici",
        "sourceUrl": "https://akvaryumhobici.com/en/species/asian-arowana",
        "sourcePageSHA256": "152c4801c7bc546b4883c3cfdf5de6da562452406e656c131b4394951de7d25f",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0168": {
    "speciesId": "sp_0168",
    "catalogScientificName": "Poecilia latipinna var. Gold",
    "evidenceScope": "named_variant_direct",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "22–28°C",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "sourcePageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 7.0–8.5",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "sourcePageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 10–25 dGH",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "sourcePageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约10cm",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "sourcePageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "一般较温和",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "sourcePageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0209": {
    "speciesId": "sp_0209",
    "catalogScientificName": "Poecilia latipinna var. Blood",
    "evidenceScope": "blood_red_trade_identity_url_blocked",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "72–82°F，约22–28°C",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/molly-fish-care-sheet",
        "sourcePageSHA256": "f6745a7a87c7bd66e9eb9c81c118353cc2efd0da659e4ad04e517480e2e00524",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 7.5–8.5",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/molly-fish-care-sheet",
        "sourcePageSHA256": "f6745a7a87c7bd66e9eb9c81c118353cc2efd0da659e4ad04e517480e2e00524",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0237": {
    "speciesId": "sp_0237",
    "catalogScientificName": "Poecilia latipinna var. High Fin Red",
    "evidenceScope": "high_fin_red_trade_identity_not_verified",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "72–82°F，约22–28°C",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/molly-fish-care-sheet",
        "sourcePageSHA256": "f6745a7a87c7bd66e9eb9c81c118353cc2efd0da659e4ad04e517480e2e00524",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 7.5–8.5",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/molly-fish-care-sheet",
        "sourcePageSHA256": "f6745a7a87c7bd66e9eb9c81c118353cc2efd0da659e4ad04e517480e2e00524",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0292": {
    "speciesId": "sp_0292",
    "catalogScientificName": "Poecilia latipinna var. Gold Balloon",
    "evidenceScope": "named_variant_direct",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "20–28°C",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "sourcePageSHA256": "4d9edda0020f790e5580a9d19c936dee8f26900146bad87852c63b6e6525aa8a",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 7.0–8.5",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "sourcePageSHA256": "4d9edda0020f790e5580a9d19c936dee8f26900146bad87852c63b6e6525aa8a",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 15–35 dGH",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "sourcePageSHA256": "4d9edda0020f790e5580a9d19c936dee8f26900146bad87852c63b6e6525aa8a",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "tank_size",
        "value": "来源以缸底≥76×38cm表示，不转换为升数",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "sourcePageSHA256": "4d9edda0020f790e5580a9d19c936dee8f26900146bad87852c63b6e6525aa8a",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0171": {
    "speciesId": "sp_0171",
    "catalogScientificName": "Tanichthys albonubes var. Albino",
    "evidenceScope": "identity_hold_direct_morph_care_not_found",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": []
  },
  "sp_0172": {
    "speciesId": "sp_0172",
    "catalogScientificName": "Tanichthys albonubes var. Longfin",
    "evidenceScope": "named_variant_direct",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "14–22°C",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.5",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约4cm",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "来源建议10尾及以上",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "温和群游",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "named_variant",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0361": {
    "speciesId": "sp_0361",
    "catalogScientificName": "Tanichthys albonubes var.",
    "evidenceScope": "trade_name_longfin_unsuffixed_taxonomy",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "14–22°C",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.5",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "adult_size",
        "value": "成体约4cm",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "group_size",
        "value": "来源建议10尾及以上",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "temperament",
        "value": "温和群游",
        "publisher": "Aquatic Bliss",
        "sourceUrl": "https://aquaticbliss.uk/product/white-cloud-mountain-minnow/",
        "sourcePageSHA256": "89f21a2cb89cc3cf42c9c0a92133a8365cd1a7a0a49b6abc90abfe05b0f40145",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0426": {
    "speciesId": "sp_0426",
    "catalogScientificName": "Tanichthys albonubes var. Polar",
    "evidenceScope": "identity_hold_direct_morph_care_not_found",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": []
  },
  "sp_0348": {
    "speciesId": "sp_0348",
    "catalogScientificName": "Carassius auratus var. Tigerhead",
    "evidenceScope": "lionhead_analogy_parent_water_only",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "65–75°F，约18–24°C",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/goldfish-care-sheet",
        "sourcePageSHA256": "e0e47ed63d1eab8285f69277f9b62e0960d36f01add68d2aad57929e088a01d8",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.5",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/goldfish-care-sheet",
        "sourcePageSHA256": "e0e47ed63d1eab8285f69277f9b62e0960d36f01add68d2aad57929e088a01d8",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  },
  "sp_0385": {
    "speciesId": "sp_0385",
    "catalogScientificName": "Carassius auratus var. White Gold",
    "evidenceScope": "white_gold_color_identity_not_verified",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "fields": [
      {
        "field": "temperature",
        "value": "65–75°F，约18–24°C",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/goldfish-care-sheet",
        "sourcePageSHA256": "e0e47ed63d1eab8285f69277f9b62e0960d36f01add68d2aad57929e088a01d8",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.5",
        "publisher": "PetMD",
        "sourceUrl": "https://www.petmd.com/fish/goldfish-care-sheet",
        "sourcePageSHA256": "e0e47ed63d1eab8285f69277f9b62e0960d36f01add68d2aad57929e088a01d8",
        "sourceScope": "original_species_or_related_form_context",
        "sourceReview": "pending",
        "fieldAuthorityApproved": false,
        "compatibilityEligible": false
      }
    ]
  }
});
