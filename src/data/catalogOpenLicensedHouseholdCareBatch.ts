/**
 * Aqua T1: Open-license and attribution-backed existing freshwater fish care references.
 * Source A: Aqua Life MIT licensed handbook, pinned commit 7ebd216280255d199bcb195ca816c2169099f120;
 * Source B: Aquacellum 508-species free developer API, attribution to individual species URLs required.
 * Only pre-existing 291 freshwater catalog IDs, no new species. Original-species
 * varieties are labeled base_species_only, without scientific or T2 permission.
 * This is a snapshot of user-facing publisher REFERENCE facts, not approved tank thresholds.
 */
export const openLicensedHouseholdCareBatch = {
  "sp_0019": {
    "scientificName": "Pterophyllum altum",
    "sourceScientificName": "Pterophyllum altum",
    "sourceScope": "exact_species",
    "values": {
      "group_size": "来源建议同种约 4–6 尾；繁殖期成对领地性增强（家庭参考，非最低许可）",
      "tank_size": "另一家庭养护来源建议 450 L、至少 150 cm 缸长，并强调高度和群体空间（参考建议，非已审核安全最小值；CC BY-NC-SA 4.0）"
    },
    "fieldSources": {
      "group_size": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterophyllum-altum/en.mdx",
        "sourcePageSHA256": "94b6e98b92fd9e8734a9bae577158f95753be44c73121bfb29ec8024eae9b9b5",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "tank_size": {
        "publisher": "Aquarium Logbuch",
        "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cichlids.json",
        "sourcePageSHA256": "d5fef6a4d42eca377a0a7bfebe1b9db903cb6c2f1366c93476fdb3d73833d00d",
        "sourceLicense": "CC BY-NC-SA 4.0",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },  "sp_0112": {
    "scientificName": "Poropanchax normani",
    "sourceScientificName": "Poropanchax normani",
    "sourceScope": "exact_species",
    "values": {
      "gh": "2–15 dGH（Aquarius 项目家庭养护来源参考；非混养批准阈值）",
      "group_size": "来源建议同种约 8 尾群养（mode_vie: banc；非独立审核最低数）",
      "temperament": "来源性格标签：温和（pacifique）；仍需核对体型与水质兼容",
      "tank_size": "来源列出缸容参考约 50 L；对应群养实际空间需进一步核验（非已审最小缸容）"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aquarius Project",
        "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
        "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "group_size": {
        "publisher": "Aquarius Project",
        "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
        "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperament": {
        "publisher": "Aquarius Project",
        "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
        "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "tank_size": {
        "publisher": "Aquarius Project",
        "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
        "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      }
    },
    "sourceCommit": "9e7e7128734d0a1685fe8767f24938ee1c1c2fd1"
  },
  "sp_0120": {
    "scientificName": "Gymnotus carapo",
    "sourceScientificName": "Gymnotus carapo",
    "sourceScope": "exact_species",
    "values": {
      "gh": "5–15 dGH（专业家庭养护资料参考；不是混养排除阈值）",
      "temperature": "23–28°C（专业家庭养护来源参考）",
      "ph": "6.0–8.0（专业家庭养护来源参考）",
      "group_size": "来源建议单养；同种具有领地性，注意夜间捕食小型鱼（非可混养许可）",
      "temperament": "独居、领地性较强，夜间可能捕食可入口小鱼（来源行为描述）"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/gymnotus-carapo/_info.json",
        "sourcePageSHA256": "37aab12d3df7683bc44181537aea505b2e0c36e50124f62415a6bfd8babe2298",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperature": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/gymnotus-carapo/_info.json",
        "sourcePageSHA256": "37aab12d3df7683bc44181537aea505b2e0c36e50124f62415a6bfd8babe2298",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "ph": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/gymnotus-carapo/_info.json",
        "sourcePageSHA256": "37aab12d3df7683bc44181537aea505b2e0c36e50124f62415a6bfd8babe2298",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "group_size": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/gymnotus-carapo/en.mdx",
        "sourcePageSHA256": "61c7c620387b36915870f7ce6b23d6c6663bd8d590f03a73e772d8ac89976b23",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperament": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/gymnotus-carapo/en.mdx",
        "sourcePageSHA256": "61c7c620387b36915870f7ce6b23d6c6663bd8d590f03a73e772d8ac89976b23",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0122": {
    "scientificName": "Panaque nigrolineatus",
    "sourceScientificName": "Panaque nigrolineatus",
    "sourceScope": "exact_species",
    "values": {
      "group_size": "来源建议单养；仅在大水体时考虑多个个体，注意大型底栖鱼领地争夺",
      "temperament": "一般较温和，但可能与大型底栖异型争夺躲藏处（来源行为描述）",
      "tank_size": "Aquacellum 建议至少 125 美制加仑（约 473 L）；仍需按成体体长和活动空间核算"
    },
    "fieldSources": {
      "group_size": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/en.mdx",
        "sourcePageSHA256": "f2d41a4ca248dfb5d89539bcdc8752127cf6b93f1ab071101f3bd30478577526",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperament": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/en.mdx",
        "sourcePageSHA256": "f2d41a4ca248dfb5d89539bcdc8752127cf6b93f1ab071101f3bd30478577526",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "tank_size": {
        "publisher": "Aquacellum",
        "sourceUrl": "https://aquadex.fish/species/panaque-nigrolineatus",
        "sourcePageSHA256": "1e9df4d4a19e6b63c6660a6e74245a91f9aec220bbaff79117a08f377ae6cfeb",
        "sourceLicense": "ATTRIBUTION_REQUIRED",
        "sourceReview": "pending",
        "sourceScope": "exact_species",
        "sourceRecordId": 10189
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0123": {
    "scientificName": "Pterygoplichthys gibbiceps",
    "sourceScientificName": "Pterygoplichthys gibbiceps",
    "sourceScope": "exact_species",
    "values": {
      "temperament": "对中大型温和鱼通常平和；与其他大型异型可能因躲藏处发生领地冲突（来源行为描述）",
      "tank_size": "Aquacellum 建议至少 125 美制加仑（约 473 L）；不是独立审核的终生最低值"
    },
    "fieldSources": {
      "temperament": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterygoplichthys-gibbiceps/en.mdx",
        "sourcePageSHA256": "6d58daa0917fc89d6fa4cc2044f8067c4f773cc0ebc824b94548b3c614e18e39",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "tank_size": {
        "publisher": "Aquacellum",
        "sourceUrl": "https://aquadex.fish/species/pterygoplichthys-gibbiceps",
        "sourcePageSHA256": "1e9df4d4a19e6b63c6660a6e74245a91f9aec220bbaff79117a08f377ae6cfeb",
        "sourceLicense": "ATTRIBUTION_REQUIRED",
        "sourceReview": "pending",
        "sourceScope": "exact_species",
        "sourceRecordId": 12219
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0129": {
    "scientificName": "Zacco platypus",
    "sourceScientificName": "Zacco platypus",
    "sourceScope": "exact_species",
    "values": {
      "gh": "5–15 dGH（家庭养护参考）",
      "temperature": "18–24°C（冷水鱼家庭养护参考；需关注高温）",
      "ph": "6.0–7.5（家庭养护来源参考）",
      "group_size": "来源建议同种 6–8 尾；按成体活动和群游空间配置（未获独立审核）",
      "temperament": "不以主动攻击为主，但游速快、抢食能力强；小鱼虾可能被吞食（来源行为描述）",
      "tank_size": "来源建议同种 6–8 尾群约 200 L 起、缸长至少 120 cm；不能将幼鱼 80 L 当作群体成年最低值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/_info.json",
        "sourcePageSHA256": "2d60c872181d1a58c63e278c7390f85212dd80f36addfb41f3f5b6470215bc8b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperature": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/_info.json",
        "sourcePageSHA256": "2d60c872181d1a58c63e278c7390f85212dd80f36addfb41f3f5b6470215bc8b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "ph": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/_info.json",
        "sourcePageSHA256": "2d60c872181d1a58c63e278c7390f85212dd80f36addfb41f3f5b6470215bc8b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "group_size": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/en.mdx",
        "sourcePageSHA256": "f964354c1a846f4d7099f7d70f405e3c3f279d6cd5f1ed5d9064c79883449821",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "temperament": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/en.mdx",
        "sourcePageSHA256": "f964354c1a846f4d7099f7d70f405e3c3f279d6cd5f1ed5d9064c79883449821",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      },
      "tank_size": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/en.mdx",
        "sourcePageSHA256": "f964354c1a846f4d7099f7d70f405e3c3f279d6cd5f1ed5d9064c79883449821",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "exact_species"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0063": {
    "scientificName": "Carassius auratus var. Ranchu",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0064": {
    "scientificName": "Carassius auratus var. Oranda",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0065": {
    "scientificName": "Carassius auratus var.",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0066": {
    "scientificName": "Carassius auratus var.",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0067": {
    "scientificName": "Carassius auratus var.",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0068": {
    "scientificName": "Carassius auratus var.",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0149": {
    "scientificName": "Carassius auratus var. Panda",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0150": {
    "scientificName": "Carassius auratus var. Oranda",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0162": {
    "scientificName": "Carassius auratus var.",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0180": {
    "scientificName": "Carassius auratus var. Telescopes",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0215": {
    "scientificName": "Sahyadria denisonii var. Longfin",
    "sourceScientificName": "Sahyadria denisonii",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Sahyadria denisonii GH 参考 5–15 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/sahyadria-denisonii/_info.json",
        "sourcePageSHA256": "dca5bedd1610b623c6ab61ff6944d39b9b8b02414678ba87f3ba2b0610928eba",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0253": {
    "scientificName": "Sahyadria denisonii var. Red Line",
    "sourceScientificName": "Sahyadria denisonii",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Sahyadria denisonii GH 参考 5–15 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/sahyadria-denisonii/_info.json",
        "sourcePageSHA256": "dca5bedd1610b623c6ab61ff6944d39b9b8b02414678ba87f3ba2b0610928eba",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0348": {
    "scientificName": "Carassius auratus var. Tigerhead",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0349": {
    "scientificName": "Carassius auratus var. Calico Ranchu",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0350": {
    "scientificName": "Carassius auratus var. Black Oranda",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0351": {
    "scientificName": "Carassius auratus var. Butterfly Tail",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0385": {
    "scientificName": "Carassius auratus var. White Gold",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0386": {
    "scientificName": "Carassius auratus var. Black Moor",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  },
  "sp_0387": {
    "scientificName": "Carassius auratus var. Panda Butterfly",
    "sourceScientificName": "Carassius auratus",
    "sourceScope": "base_species_only",
    "values": {
      "gh": "原种 Carassius auratus GH 参考 5–19 dGH；当前改良品系适用性未单独核实，不参与混养阈值"
    },
    "fieldSources": {
      "gh": {
        "publisher": "Aqua Life",
        "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/carassius-auratus/_info.json",
        "sourcePageSHA256": "01e3fbed0f3f54c0134dbce9d42a30e6bcbe683e2f9c0bede5cafea9609ed47b",
        "sourceLicense": "MIT",
        "sourceReview": "pending",
        "sourceScope": "base_species_only"
      }
    },
    "sourceCommit": "7ebd216280255d199bcb195ca816c2169099f120"
  }
} as const;

/**
 * 20 exact-binomial HOME-CARE upgrades for formerly placeholder/wild context
 * source-only Atlas cells. Never delete old original source; T1 consumer stores
 * per-field superseded context and keeps T2 eligibility false. Licenses pinned.
 */
export const sourceOnlyHouseholdCareContextUpgrades = {
  "sp_0013": {
    "scientificName": "Otocinclus vittatus",
    "sourceScope": "exact_species",
    "fields": {
      "gh": {
        "value": "6–15 dGH（家庭养护来源参考；旧 FishBase 野外环境记录另存）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/otocinclus-vittatus/_info.json",
          "sourcePageSHA256": "01c1e39dce4ebdc2fa9ab60cf5823b3bc8a89669cd8e0cdab660384e288b9f09",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0112": {
    "scientificName": "Poropanchax normani",
    "sourceScope": "exact_species",
    "fields": {
      "temperature": {
        "value": "22–26°C（Aquarius Project 家庭水温参考，非混养阈值）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
          "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "ph": {
        "value": "pH 6.0–7.5（家庭养护来源参考；旧野外记录另存）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
          "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "adult_size": {
        "value": "成体约 3.5 cm（家庭养护来源估计；不同于野外最大记录）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/poropanchax-normani.json",
          "sourcePageSHA256": "838cdba0bde2b7018d899789dc0ac633f94b2b1afdb2d8ceba7b1c0993f25ad8",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0122": {
    "scientificName": "Panaque nigrolineatus",
    "sourceScope": "exact_species",
    "fields": {
      "temperature": {
        "value": "24–28°C（家庭养护来源参考，非混养阈值）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/_info.json",
          "sourcePageSHA256": "48e4e3916a96db14c3b1ac25b6d123364079f4999578d68a81477d1a8dbd64df",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "ph": {
        "value": "pH 6.0–7.5（家庭养护来源参考；不作独立安全批准）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/_info.json",
          "sourcePageSHA256": "48e4e3916a96db14c3b1ac25b6d123364079f4999578d68a81477d1a8dbd64df",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "gh": {
        "value": "2–15 dGH（家庭养护来源参考；不作混养阈值）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/_info.json",
          "sourcePageSHA256": "48e4e3916a96db14c3b1ac25b6d123364079f4999578d68a81477d1a8dbd64df",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "adult_size": {
        "value": "来源成体体长约 30–43 cm（仍须考虑大型底栖鱼活动空间；原科研最大值另存）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/panaque-nigrolineatus/_info.json",
          "sourcePageSHA256": "48e4e3916a96db14c3b1ac25b6d123364079f4999578d68a81477d1a8dbd64df",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0123": {
    "scientificName": "Pterygoplichthys gibbiceps",
    "sourceScope": "exact_species",
    "fields": {
      "temperature": {
        "value": "22–28°C（家庭养护来源参考，非混养阈值）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterygoplichthys-gibbiceps/_info.json",
          "sourcePageSHA256": "5e761bafef10cdc8381e824691d3b9f1f6871d2b57007428c9edb26b1bba9cda",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "ph": {
        "value": "pH 6.5–7.8（家庭养护来源参考）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterygoplichthys-gibbiceps/_info.json",
          "sourcePageSHA256": "5e761bafef10cdc8381e824691d3b9f1f6871d2b57007428c9edb26b1bba9cda",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "gh": {
        "value": "4–20 dGH（家庭养护来源参考，非混养阈值）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterygoplichthys-gibbiceps/_info.json",
          "sourcePageSHA256": "5e761bafef10cdc8381e824691d3b9f1f6871d2b57007428c9edb26b1bba9cda",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      },
      "adult_size": {
        "value": "来源成体体长约 35–50 cm（大型鱼；切勿据此直接采用偏小缸容）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/pterygoplichthys-gibbiceps/_info.json",
          "sourcePageSHA256": "5e761bafef10cdc8381e824691d3b9f1f6871d2b57007428c9edb26b1bba9cda",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0129": {
    "scientificName": "Zacco platypus",
    "sourceScope": "exact_species",
    "fields": {
      "adult_size": {
        "value": "来源成体体长约 12–15 cm（家庭养护估计；旧最大野外记录另存）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/zacco-platypus/_info.json",
          "sourcePageSHA256": "2d60c872181d1a58c63e278c7390f85212dd80f36addfb41f3f5b6470215bc8b",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0472": {
    "scientificName": "Thayeria boehlkei",
    "sourceScope": "exact_species",
    "fields": {
      "ph": {
        "value": "pH 6.0–7.5（家庭养护来源补全；原来源未给 pH）",
        "source": {
          "publisher": "Aqua Life",
          "sourceUrl": "https://github.com/Nepsha1986/handbook-freshwater-fish/blob/7ebd216280255d199bcb195ca816c2169099f120/content/thayeria-boehlkei/_info.json",
          "sourcePageSHA256": "cbe4e9c818940bae620372088ef8e700efa9122214056798e19abe208a651826",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0045": {
    "scientificName": "Sewellia lineolata",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "性格标签：总体温和（Aquarius Project：pacifique；同缸仍需核对空间与水流条件）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/sewellia-lineolata.json",
          "sourcePageSHA256": "a012f51f6f1b231c30252ea081447803ac3322430a861461d2063c24e373483d",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0057": {
    "scientificName": "Altolamprologus calvus",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "具有领地性（Aquarius Project：territorial；配对及繁殖期需注意冲突）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/altolamprologus-calvus.json",
          "sourcePageSHA256": "ba4310bedd4f7e6475dc4b25bfe001ee6032ff2e9a4af5c4a9acf3b4242e28b3",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0060": {
    "scientificName": "Sphaerichthys osphromenoides",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "性格标签：温和（Aquarius Project：pacifique；非自动混养许可）",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/sphaerichthys-osphromenoides.json",
          "sourcePageSHA256": "031ad153d69d1b67706c26edf6b4297817565933a89238d88ebef7ee10a9cd0c",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0062": {
    "scientificName": "Moenkhausia sanctaefilomenae",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "总体较温和，群体过小时可能啄鳍；建议足够同种群体（来源行为提示）",
        "source": {
          "publisher": "Aquacellum",
          "sourceUrl": "https://aquadex.fish/species/moenkhausia-sanctaefilomenae",
          "sourcePageSHA256": "166b52f92b4422c0a3b787aaeb38b39c468ce6a37f8568cd6f6256ae4ec4599a",
          "sourceLicense": "ATTRIBUTION_REQUIRED",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0106": {
    "scientificName": "Erpetoichthys calabaricus",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "有捕食性（Aquarius Project：prédateur）；避免与可能被吞食的小型鱼混养",
        "source": {
          "publisher": "Aquarius Project",
          "sourceUrl": "https://github.com/TheGreatArthur/aquariusproject/blob/9e7e7128734d0a1685fe8767f24938ee1c1c2fd1/backend/data/fish/erpetoichthys-calabaricus.json",
          "sourcePageSHA256": "04cd53043245ea56cb3ac0a20b2e97359a0bd39d597891c9ef00edaea0092bb4",
          "sourceLicense": "MIT",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  },
  "sp_0438": {
    "scientificName": "Xiphophorus hellerii",
    "sourceScope": "exact_species",
    "fields": {
      "temperament": {
        "value": "雄鱼可能争斗；小缸不宜同时养多只雄鱼（来源行为警示）",
        "source": {
          "publisher": "Aquacellum",
          "sourceUrl": "https://aquadex.fish/species/xiphophorus-hellerii",
          "sourcePageSHA256": "568b87012d28a4accd49c312490ecf16e5be1ff2ec78abf8f54625f9c2fb2a48",
          "sourceLicense": "ATTRIBUTION_REQUIRED",
          "sourceReview": "pending",
          "sourceScope": "exact_species"
        }
      }
    }
  }
} as const;

/** Seven documented color/cultivar/fin variants, NOT household thresholds. */
export const documentedCultivarParentContext20261210 = {
  "sp_0063": {
    "scientificName": "Carassius auratus var. Ranchu",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "carassius-auratus-ranchu",
    "documentedKind": "cultivar",
    "parentScientificName": "Carassius auratus",
    "originalVarietyName": "Carassius auratus 'Ranchu'",
    "originalVariantSource": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该金鱼品系的身体和尾鳍形态可能改变饲养需要；注意快慢游动品系竞争摄食，原种水质与缸容仍非品系审核值。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0064": {
    "scientificName": "Carassius auratus var. Oranda",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "carassius-auratus-oranda",
    "documentedKind": "cultivar",
    "parentScientificName": "Carassius auratus",
    "originalVarietyName": "Carassius auratus 'Oranda'",
    "originalVariantSource": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该金鱼品系的身体和尾鳍形态可能改变饲养需要；注意快慢游动品系竞争摄食，原种水质与缸容仍非品系审核值。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0150": {
    "scientificName": "Carassius auratus var. Oranda",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "carassius-auratus-oranda",
    "documentedKind": "cultivar",
    "parentScientificName": "Carassius auratus",
    "originalVarietyName": "Carassius auratus 'Oranda'",
    "originalVariantSource": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该金鱼品系的身体和尾鳍形态可能改变饲养需要；注意快慢游动品系竞争摄食，原种水质与缸容仍非品系审核值。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0171": {
    "scientificName": "Tanichthys albonubes var. Albino",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "tanichthys-albonubes-albino",
    "documentedKind": "color",
    "parentScientificName": "Tanichthys albonubes",
    "originalVarietyName": "Tanichthys albonubes 'Albino'",
    "originalVariantSource": "https://www.seriouslyfish.com/species/tanichthys-albonubes",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "原始品系来源仅提示参考原种条件；品系专属养护阈值未验证。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0259": {
    "scientificName": "Betta splendens var. Halfmoon",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "betta-splendens-halfmoon",
    "documentedKind": "fin_form",
    "parentScientificName": "Betta splendens",
    "originalVarietyName": "Betta splendens 'Halfmoon'",
    "originalVariantSource": "https://www.aquarium-dietzenbach.de/descriptions_betta_splendens",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该尾鳍品系的基本养护背景可查原种；具体水流、活动空间与个体差异仍需单独核对。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0260": {
    "scientificName": "Betta splendens var. Crowntail",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "betta-splendens-crowntail",
    "documentedKind": "fin_form",
    "parentScientificName": "Betta splendens",
    "originalVarietyName": "Betta splendens 'Crowntail'",
    "originalVariantSource": "https://www.aquarium-dietzenbach.de/descriptions_betta_splendens",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该尾鳍品系的基本养护背景可查原种；具体水流、活动空间与个体差异仍需单独核对。",
    "strictHouseholdFieldsCounted": 0
  },
  "sp_0386": {
    "scientificName": "Carassius auratus var. Black Moor",
    "publisher": "Aquarium Logbuch",
    "sourceUrl": "https://github.com/DrGanmon/aquarium-logbuch/blob/2bf646513c522a013fbaed6b9a8433c2b84c8b/src/config/species/cultivated-forms.json",
    "sourcePageSHA256": "5fc35b6f0c9dd693e59bee4a6d85c1e83009b15bd8fb025fa1614cfbeed90a99",
    "license": "CC BY-NC-SA 4.0",
    "sourceRecordId": "carassius-auratus-black-moor",
    "documentedKind": "cultivar",
    "parentScientificName": "Carassius auratus",
    "originalVarietyName": "Carassius auratus 'Black Moor'",
    "originalVariantSource": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
    "applicability": "variant_identity_only_parent_care_context_not_verified_cultivar_thresholds",
    "homeCareNote": "该金鱼品系的身体和尾鳍形态可能改变饲养需要；注意快慢游动品系竞争摄食，原种水质与缸容仍非品系审核值。",
    "strictHouseholdFieldsCounted": 0
  }
} as const;

/** 5 fishkeeping families: source-only targeted morph risks and 14 direct GloFish danio care facts. */
export const sourceOnlyPriorityFamilyVarietyGuidance20261211 = {
  "sp_0016": {
    "catalogScientificName": "Mikrogeophagus ramirezi var. Gold",
    "parentScientificName": "Mikrogeophagus ramirezi",
    "family": "ram",
    "scope": "documented_named_gold_ram_color_form",
    "careNote": "Aquatic Arts 同名金波子专页支持原先五项字段，所列 KH 2–15 为碳酸盐硬度，不可转成 GH；Garnelaxia 另一同名 Gold Ram 养护原件单独提供 GH 2–10 dGH 和成对饲养建议。商家出售包装数量不能当群游最小数。选育金色花纹不意味着独立生理阈值，已核验数据优先。",
    "primarySource": {
      "publisher": "Aquatic Arts",
      "url": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
      "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "temperament",
      "gh",
      "group_size"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "金波子商家来源写平均成体约5cm；不将销售时2.5–3.8cm当作成体。",
        "publisher": "Aquatic Arts",
        "sourceUrl": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
        "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "来源建议一对金波子至少20美制加仑（约76L），多只需更大成熟缸；不是混养已批准硬下限。",
        "publisher": "Aquatic Arts",
        "sourceUrl": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
        "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "金波子来源建议26–30°C，较偏好约28°C或更暖且稳定的水体；不证明金色选育品系有不同生理阈值。",
        "publisher": "Aquatic Arts",
        "sourceUrl": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
        "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "金波子来源建议 pH 6.0–7.0，养殖个体可能适应稳定的本地水质；不是已验证的独立耐受边界。",
        "publisher": "Aquatic Arts",
        "sourceUrl": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
        "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "通常相对温和，但繁殖时有领地性、雌鱼护卵；不适合与虾苗等容易被捕食的小型脆弱动物混养。",
        "publisher": "Aquatic Arts",
        "sourceUrl": "https://aquaticarts.com/products/german-gold-ram-dwarf-cichlid-mikrogeophagus-ramirezi-var-gold-locally-bred",
        "originalPageSHA256": "d5e8a6e474def599d27f086a6e101e9455f81beedacb3ef940bf24667235d9c9",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "金波子专门品系来源建议总硬度 GH 2–10 dGH；此处是 GH，不是原 Aquatic Arts 页面所列 KH 2–15 dKH，且不取代原种已核验安全阈值。",
        "publisher": "Garnelaxia",
        "sourceUrl": "https://www.garnelaxia.at/Gold-Ram-Cichlid-Mikrogeophagus-ramirezi-Gold",
        "originalPageSHA256": "9b519b37271c8901a9aeb27c75023338070349e63f839f4f0513fef65be42609",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "Garnelaxia 金波子专门养护页建议成对饲养；较小水族箱通常只安排一对，繁殖时可能出现同种领地冲突。此处是成对建议，不是强制群游最低数量。",
        "publisher": "Garnelaxia",
        "sourceUrl": "https://www.garnelaxia.at/Gold-Ram-Cichlid-Mikrogeophagus-ramirezi-Gold",
        "originalPageSHA256": "9b519b37271c8901a9aeb27c75023338070349e63f839f4f0513fef65be42609",
        "sourceScope": "documented_named_ram_color_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0063": {
    "catalogScientificName": "Carassius auratus var. Ranchu",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "兰寿为短身、无背鳍的金鱼品系。应注意游动能力与竞争摄食；现有金鱼原种温度、硬度和缸容仍只是背景参考。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["tank_size","adult_size","temperature","ph","gh","group_size","temperament"],
    "varietyHouseholdFields": {
      "tank_size": {
        "value": "兰寿专门养护页建议约 140 L 与至少 3 英尺缸长；是来源建议，非已批准的硬下限。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=76",
        "originalPageSHA256": "c4455c23cf9342fd2e61e2b75b94a2fdfc48976887e06e83058762aff10ff589",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "adult_size": {
        "value": "该兰寿养护页记录最大体长约 20 cm；最大值不等于每尾的典型成鱼长度。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=76",
        "originalPageSHA256": "c4455c23cf9342fd2e61e2b75b94a2fdfc48976887e06e83058762aff10ff589",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "兰寿专门养护页提供 20–24°C 的家庭养护水温参考；注意水温稳定。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=76",
        "originalPageSHA256": "c4455c23cf9342fd2e61e2b75b94a2fdfc48976887e06e83058762aff10ff589",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "该兰寿养护页列出 pH 6.5–8.5 的来源参考，非混养硬阈值。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=76",
        "originalPageSHA256": "c4455c23cf9342fd2e61e2b75b94a2fdfc48976887e06e83058762aff10ff589",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "该兰寿养护页列出 GH 6–16 dGH 的来源参考，非混养硬阈值。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=76",
        "originalPageSHA256": "c4455c23cf9342fd2e61e2b75b94a2fdfc48976887e06e83058762aff10ff589",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "兰寿可单养；有足够空间和过滤时，可与其他缓游型金鱼结伴，来源偏好2尾及以上。这不是强制群游数或小缸放养许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "3598aab78fc085c9e49fe29b5f6109c379ef373ebd0e51258fe4167d3f5f4912",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "兰寿整体温和、短身无背鳍、游速较慢，容易被快游或咬鳍鱼抢食、碰伤；适合同等游速的观赏型金鱼。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "3598aab78fc085c9e49fe29b5f6109c379ef373ebd0e51258fe4167d3f5f4912",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    },
    "secondarySource": {
      "publisher": "Bristol Aquarists Society",
      "url": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
      "originalPageSHA256": "7e567b51df4473307e4245d4f4b1ed9532874d1e94de10614f9afa3bbd6254bb",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    }
  },
  "sp_0064": {
    "catalogScientificName": "Carassius auratus var. Oranda",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "Oranda 型金鱼具有头部肉瘤和较深体形；保持清洁水质并留意头部与尾鳍受伤，原种缸容不等于该品系的专属最低值。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["adult_size","tank_size","temperature","ph","gh","group_size","temperament"],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "Oranda 类养护来源成体约 15–20 cm（含尾鳍）；泰狮商品细分未单独测量。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "Oranda 类家庭养护建议单尾约 20 美制加仑（76 L）起；是出版方建议而非科学批准的硬下限。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "Oranda 类参考水温 18–23°C，避免急剧波动；不是混养阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "Oranda 类养护参考 pH 7.0–8.0；未用作硬性排除边界。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Oranda 类养护参考 GH 6–18 dGH；未用作硬性排除边界。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "Oranda 类可以单养；来源倾向条件允许时 2 尾及以上，但不是强制最低群游数量。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "Oranda 类通常性格温和、游速较慢；需留意快游鱼竞争食物和头部肉瘤。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    },
    "secondarySource": {
      "publisher": "Bristol Aquarists Society",
      "url": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
      "originalPageSHA256": "7e567b51df4473307e4245d4f4b1ed9532874d1e94de10614f9afa3bbd6254bb",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    }
  },
  "sp_0150": {
    "catalogScientificName": "Carassius auratus var. Oranda",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "记录学名为 Oranda 类，但“短尾狮头”的交易细分未独立核实；优先关注头部与鳍部状态，不把其它 Oranda 的体形数值直接复制过来。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [],
    "secondarySource": {
      "publisher": "Bristol Aquarists Society",
      "url": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
      "originalPageSHA256": "7e567b51df4473307e4245d4f4b1ed9532874d1e94de10614f9afa3bbd6254bb",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    }
  },
  "sp_0066": {
    "catalogScientificName": "Carassius auratus var.",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "鹤顶红与 Redcap Oranda 的白身红顶形态相符；商品名称匹配不等于正式学名审核。",
    "primarySource": {
      "publisher": "Fishkeeping.co.uk",
      "url": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
      "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "鹤顶红金鱼",
      "morphNameEn": "Redcap Oranda",
      "publisher": "Fishkeeping.co.uk",
      "standardUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
      "standardPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
      "reviewScope": "named_fancy_goldfish_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "最大可达约 20 cm，来源并非平均体长。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "专门来源建议约 140 L 且缸长至少 3 英尺。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "Redcap Oranda 参考水温 20–24°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "Redcap Oranda 参考 pH 6.5–8.5。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Redcap Oranda 参考 GH 6–16 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "Oranda 养护来源允许单养、条件允许推荐两尾以上；红顶原页描述其与同类合群。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "红顶 Oranda 通常温和，留意头部肉瘤感染、慢游竞争食物。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=74",
        "originalPageSHA256": "216bc20d2ef1c509266d14b1137847cabd106ad974afbb425f3120ecac7eafcd",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0067": {
    "catalogScientificName": "Carassius auratus var.",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "珠鳞金鱼与专业品系标准 Pearlscale 的凸珠状鳞片和圆身体形相符，完成贸易形态名来源匹配；正式学名登记仍待补，养护建议不是混养许可。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["adult_size","tank_size","temperature","ph","gh","group_size","temperament"],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "珠鳞金鱼",
      "morphNameEn": "Pearlscale",
      "publisher": "The Goldfish Society of America",
      "standardUrl": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "standardPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "reviewScope": "named_fancy_goldfish_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "珠鳞／Pearlscale 养护页描述成体约 10–15 cm（含尾），极少数可更大；本站品系学名仍待补完。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "珠鳞／Pearlscale 养护页建议单尾约 76 L 起；仅对应同名贸易品系，不构成入缸最低许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "珠鳞／Pearlscale 养护页提供 20–23°C 家庭水温参考；目录品系身份仍待核。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "珠鳞／Pearlscale 养护页提供 pH 7.0–8.0 来源参考；非混养硬阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "珠鳞／Pearlscale 养护页提供 GH 6–18 dGH 来源参考；非混养硬阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "珠鳞／Pearlscale 可单养，来源称同条件允许时 2 尾及以上较好；非硬性群游要求。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "珠鳞／Pearlscale 通常温和、慢游，凸鳞和圆身体形需保护，避免与激烈竞食的鱼同养。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/pearlscale-goldfish/",
        "originalPageSHA256": "1ec42887d88a5782924f426cc8f0e4833f8bed83a3bb5c5aaf0bb5d404aff5b5",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    },
    "secondarySource": {
      "publisher": "Bristol Aquarists Society",
      "url": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
      "originalPageSHA256": "7e567b51df4473307e4245d4f4b1ed9532874d1e94de10614f9afa3bbd6254bb",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    }
  },
  "sp_0068": {
    "catalogScientificName": "Carassius auratus var.",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "水泡金鱼与专业品系标准 Bubble-Eye 的眼下成对液囊形态相符，完成贸易形态名来源匹配；学名登记仍待补，应避免尖锐布景，不代表科学混养批准。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["adult_size","tank_size","temperature","ph","gh","group_size","temperament"],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "水泡金鱼",
      "morphNameEn": "Bubble-Eye",
      "publisher": "The Goldfish Society of America",
      "standardUrl": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "standardPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "reviewScope": "named_fancy_goldfish_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "水泡眼／Bubble Eye 养护页描述成体约 8–13 cm（含尾）；目录品系学名仍待补完。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "水泡眼／Bubble Eye 养护页建议单尾约 76 L 起；应特别考虑无尖角布景和慢游空间，非硬性许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "水泡眼／Bubble Eye 养护页提供 18–23°C 家庭水温参考；目录品系身份仍待核。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "水泡眼／Bubble Eye 养护页提供 pH 7.0–8.0 来源参考；非混养硬阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "水泡眼／Bubble Eye 养护页提供 GH 6–18 dGH 来源参考；非混养硬阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "水泡眼／Bubble Eye 可单养，来源称条件允许时 2 尾及以上较好；非硬性群游要求。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "水泡眼／Bubble Eye 性格温和但视力及游动较弱，眼下囊泡易受尖锐饰物和快速同缸鱼伤害。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/bubble-eye-goldfish/",
        "originalPageSHA256": "43ab4c2046a61fa801a1f63f963471531ecd0f70f6431c9d3f1fbf8c48154c61",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    },
    "secondarySource": {
      "publisher": "Bristol Aquarists Society",
      "url": "https://www.bristol-aquarists.org.uk/goldfish/goldfish.htm",
      "originalPageSHA256": "7e567b51df4473307e4245d4f4b1ed9532874d1e94de10614f9afa3bbd6254bb",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    }
  },
  "sp_0386": {
    "catalogScientificName": "Carassius auratus var. Black Moor",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "黑龙睛原先Fishkeeping已提供5项直接养护字段，本批仅补Tropical Fish and Aquariums同名黑龙睛群体和性格2项。Fishkeeping原缸容建议约140L和成体约20cm，而另一来源为单尾76L起步；应保留差异、优先足够大的缓游缸，不覆盖既有科学审核数值。",
    "primarySource": {
      "publisher": "Fishkeeping.co.uk",
      "url": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
      "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/black-moor-goldfish/",
      "originalPageSHA256": "a03e68e5a4456a5651b4c0d9d5914a40ec40d59241fdcd6186f9a1f25ebba18e",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["tank_size","adult_size","temperature","ph","gh","group_size","temperament"],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "tank_size": {
        "value": "黑摩尔专门养护页建议约 140 L 与至少 3 英尺缸长；不是已审核的最低放养标准。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
        "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "adult_size": {
        "value": "该黑摩尔养护页记录最大体长约 20 cm；不表示家庭个体必然达到此长度。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
        "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "该黑摩尔养护页列出 18–22°C 家庭养护水温参考，保持稳定优先。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
        "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "该黑摩尔养护页列出 pH 6.5–8.0 的来源区间，不作为混养阈值。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
        "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "该黑摩尔养护页列出 GH 6–16 dGH 的来源区间，不作为混养阈值。",
        "publisher": "Fishkeeping.co.uk",
        "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=50",
        "originalPageSHA256": "36dfd6eadbe3badaa4794175f9af28a5656b80f7b5cc3cddaadd5f3042f119b3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养；黑龙睛同名养护页偏好在空间允许时与其他缓游金鱼结伴（2尾及以上），但这不是强制群游的安全下限。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/black-moor-goldfish/",
        "originalPageSHA256": "a03e68e5a4456a5651b4c0d9d5914a40ec40d59241fdcd6186f9a1f25ebba18e",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "黑龙睛性格温和但眼睛突出、视力较弱，游速慢，容易被快游鱼抢食及被尖锐饰物损伤，应与缓游型金鱼搭配。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/black-moor-goldfish/",
        "originalPageSHA256": "a03e68e5a4456a5651b4c0d9d5914a40ec40d59241fdcd6186f9a1f25ebba18e",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0259": {
    "catalogScientificName": "Betta splendens var. Halfmoon",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "named_longfin_form_care",
    "careNote": "半月/长鳍斗鱼需要稳定、过滤完善的水体，应避开强水流和容易刮伤长鳍的摆设。蓝蝴蝶/大耳/白金等商业细分仍需单独确认；雄鱼关系与温度不能凭鳍型推断。",
    "primarySource": {
      "publisher": "Fellow Creatures",
      "url": "https://www.fellowcreatures.org/animals/betta",
      "originalPageSHA256": "0590ab98db74f077208e608b5bb010566a43e84e706da9000c0383acd36e853d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["adult_size","tank_size","group_size","temperament"],
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "半月鳍型斗鱼来源成鱼长度：雄鱼约 7–7.5 cm、雌鱼约 5–6.5 cm（含长鳍）；具体蓝蝴蝶花色未单独测定。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "半月斗鱼养护页建议单尾至少 5 美制加仑（约 19 L），10 加仑（约 38 L）更易维持稳定；非已批准最小水体。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "半月斗鱼雄鱼建议单独饲养，不与另一雄性斗鱼同缸；其它种类仍须检查是否适合。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "半月斗鱼雄鱼有领地性；长鳍易成为啃咬目标，适用温和水流与不伤鳍装饰。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0261": {
    "catalogScientificName": "Betta splendens var. Dumbo Halfmoon",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "named_longfin_form_care",
    "careNote": "Dumbo Ear 专门来源将 Dumbo Halfmoon 作为别名；数值是大耳类参考，不代表复合鳍型有独立阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
      "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "Dumbo 大耳类成体参考约 6–7.5 cm，大耳半月组合无单独上限。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 19 L 起，优选更大有过滤加热的缸，不作为已审最低值。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 24–28°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 6.5–7.5。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 4–12 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "雄鱼单养，不建议两只雄鱼同缸。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "大耳半月雄鱼具有领地性，鳍大需温和水流且防刮伤。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dumbo-betta/",
        "originalPageSHA256": "761141ee8f35fcb4d439b467c1742589592fcd4167b85aff64ef46e0f3e84a88",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0389": {
    "catalogScientificName": "Betta splendens var. Platinum",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "named_longfin_form_care",
    "careNote": "Halfmoon 专门养护页直接列出 Platinum Halfmoon 白金半月组合；共同养护阈值来自半月鳍型，不为白金花色额外杜撰范围。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
      "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "白金半月斗鱼参考半月鳍型：雄鱼约 7–7.5 cm，雌鱼约 5–6.5 cm。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "来源建议至少约 19 L，较推荐约 38 L 稳定加热过滤缸；非已审核最小值。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 6.5–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 4–12 dGH。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "雄鱼通常单养，不推荐把多个雄鱼放入一个鱼缸。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "雄鱼有领地性，半月型大鳍需避免强水流和尖锐摆件。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/halfmoon-betta/",
        "originalPageSHA256": "dfdeca41ed6746e68aea6c496bd53c076c0057b685775db8a2ffdc8514d459ae",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0260": {
    "catalogScientificName": "Betta splendens var. Crowntail",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "named_crowntail_form_care",
    "careNote": "狮王/皇冠尾型属于长鳍斗鱼照护范畴；水流宜温和并注意鳍条损伤，红黑/红白商业花色不等于独立科学分类。",
    "primarySource": {
      "publisher": "Fellow Creatures",
      "url": "https://www.fellowcreatures.org/animals/betta",
      "originalPageSHA256": "0590ab98db74f077208e608b5bb010566a43e84e706da9000c0383acd36e853d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": ["adult_size","tank_size","group_size","temperament"],
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "狮王／皇冠尾斗鱼来源成体约 2–3 英寸（5–7.6 cm）；未单独测定红黑花色。",
        "publisher": "Tropicflow",
        "sourceUrl": "https://tropicflow.com/blogs/blog/crowntail-betta-care-tank-setup-fin-care-and-lifespan",
        "originalPageSHA256": "f1bb1bc395190f0602003eab29640bd51e47600fce9a6eec0e1171688e0cba78",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "皇冠尾斗鱼养护资料建议单尾缸至少 5 美制加仑（约 19 L）；不是科学审核后的最低水量。",
        "publisher": "Tropicflow",
        "sourceUrl": "https://tropicflow.com/blogs/blog/crowntail-betta-care-tank-setup-fin-care-and-lifespan",
        "originalPageSHA256": "f1bb1bc395190f0602003eab29640bd51e47600fce9a6eec0e1171688e0cba78",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "皇冠尾斗鱼的来源建议雄鱼单养，避免与其他雄鱼争斗。",
        "publisher": "Tropicflow",
        "sourceUrl": "https://tropicflow.com/blogs/blog/crowntail-betta-care-tank-setup-fin-care-and-lifespan",
        "originalPageSHA256": "f1bb1bc395190f0602003eab29640bd51e47600fce9a6eec0e1171688e0cba78",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "皇冠尾斗鱼具有领地行为，雄鱼相遇可能追逐、打斗；水流和装饰应兼顾鳍部保护。",
        "publisher": "Tropicflow",
        "sourceUrl": "https://tropicflow.com/blogs/blog/crowntail-betta-care-tank-setup-fin-care-and-lifespan",
        "originalPageSHA256": "f1bb1bc395190f0602003eab29640bd51e47600fce9a6eec0e1171688e0cba78",
        "sourceScope": "documented_named_betta_fin_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0390": {
    "catalogScientificName": "Betta splendens var. Kohaku Crown",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "named_crowntail_form_care",
    "careNote": "狮王/皇冠尾型属于长鳍斗鱼照护范畴；水流宜温和并注意鳍条损伤，红黑/红白商业花色不等于独立科学分类。",
    "primarySource": {
      "publisher": "Fellow Creatures",
      "url": "https://www.fellowcreatures.org/animals/betta",
      "originalPageSHA256": "0590ab98db74f077208e608b5bb010566a43e84e706da9000c0383acd36e853d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": []
  },
  "sp_0152": {
    "catalogScientificName": "Danio rerio var. GloFish",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0289": {
    "catalogScientificName": "Danio rerio var. Glo Red",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0290": {
    "catalogScientificName": "Danio rerio var. Glo Green",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0291": {
    "catalogScientificName": "Danio rerio var. Glo Orange",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0363": {
    "catalogScientificName": "Danio rerio var. Glo Purple",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0364": {
    "catalogScientificName": "Danio rerio var. Glo Pink",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0419": {
    "catalogScientificName": "Danio rerio var. Glo Orange Longfin",
    "parentScientificName": "Danio rerio",
    "family": "danio",
    "scope": "direct_fluorescent_danio_group_and_tank_reference",
    "careNote": "荧光斑马鱼仍按 Danio rerio 群游鱼管理；颜色不同可以组成同种群体。厂家说明基本温度、水质与非荧光型一致；长鳍型的鳍条/水流细节尚未获得单独限值。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
      "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "group_size",
      "tank_size"
    ],
    "secondarySource": {
      "publisher": "GloFish official FAQ",
      "url": "https://www.glofish.com/learning-center/get-educated/glofish-faqs.aspx",
      "originalPageSHA256": "aca5fed9eac54f2090947446987a21d6429e7eb483ce4a467d1af94b6c89a22d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "group_size": {
        "value": "家庭养护来源建议至少 6 尾同种斑马鱼群游；不同荧光颜色可以同组（不是独立科学批准的最低值）",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "GloFish 斑马鱼活跃且群游；专业养护来源建议约 20 美制加仑（约 76 L）起提供活动空间，不应直接把商家小套缸当成最佳长期配置",
        "publisher": "Aquarium Co-Op",
        "sourceUrl": "https://www.aquariumcoop.com/blogs/aquarium/glofish",
        "originalPageSHA256": "aa99587dcd06a07be4c999d5030769d2c8d4af2d7de4b8cdc953a85a9b77c89a",
        "sourceScope": "documented_fluorescent_danio_cohort",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0104": {
    "catalogScientificName": "Scleropages formosus var. Red",
    "parentScientificName": "Scleropages formosus",
    "family": "arowana",
    "scope": "color_lineage_identity_background_only",
    "careNote": "红色系/超级红是亚洲龙鱼 Scleropages formosus 的颜色型背景；交易评级（如A级、血红）不能直接证明血统，也不会改变需大空间的成体饲养条件。这里没有新增品系专属水质数值。",
    "primarySource": {
      "publisher": "Seriously Fish",
      "url": "https://www.seriouslyfish.com/species/scleropages-formosus/",
      "originalPageSHA256": "0cfdb2de4457a1e1fc2a7dc1593713d0df070316cc013ef7ec5c3a503af3d39d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": []
  },
  "sp_0283": {
    "catalogScientificName": "Scleropages formosus var. Super Red",
    "parentScientificName": "Scleropages formosus",
    "family": "arowana",
    "scope": "color_lineage_identity_background_only",
    "careNote": "红色系/超级红是亚洲龙鱼 Scleropages formosus 的颜色型背景；交易评级（如A级、血红）不能直接证明血统，也不会改变需大空间的成体饲养条件。这里没有新增品系专属水质数值。",
    "primarySource": {
      "publisher": "Seriously Fish",
      "url": "https://www.seriouslyfish.com/species/scleropages-formosus/",
      "originalPageSHA256": "0cfdb2de4457a1e1fc2a7dc1593713d0df070316cc013ef7ec5c3a503af3d39d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": []
  },
  "sp_0407": {
    "catalogScientificName": "Scleropages formosus var. Blood Red A",
    "parentScientificName": "Scleropages formosus",
    "family": "arowana",
    "scope": "color_lineage_identity_background_only",
    "careNote": "红色系/超级红是亚洲龙鱼 Scleropages formosus 的颜色型背景；交易评级（如A级、血红）不能直接证明血统，也不会改变需大空间的成体饲养条件。这里没有新增品系专属水质数值。",
    "primarySource": {
      "publisher": "Seriously Fish",
      "url": "https://www.seriouslyfish.com/species/scleropages-formosus/",
      "originalPageSHA256": "0cfdb2de4457a1e1fc2a7dc1593713d0df070316cc013ef7ec5c3a503af3d39d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": []
  },
  "sp_0176": {
    "catalogScientificName": "Pterophyllum scalare var. Marble",
    "parentScientificName": "Pterophyllum scalare",
    "family": "angelfish",
    "scope": "documented_marble_color_form_background",
    "careNote": "大理石神仙鱼已获得同名 Marble 色型的家庭养护来源，可展示具体水温、水质、体高、缸体和行为建议；属于来源层，不代表花色产生独立物种或科学混养许可。",
    "primarySource": {
      "publisher": "Aquarium Co-Op",
      "url": "https://www.aquariumcoop.com/blogs/aquarium/angelfish-care-guide",
      "originalPageSHA256": "fc1117e961aeeeaaaf8b8ea552c4d86f3357e27a527f1213f83763de84f463ec",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "strictMetricEligible": true,
    "countedPracticalFieldIds": ["adult_size","tank_size","temperature","ph","gh","group_size","temperament"],
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "大理石神仙鱼品系养护页记录成体约长 13–15 cm、高 18–20 cm（含鳍）；实际应考虑体高与缸高。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "大理石神仙鱼养护页建议约 114 L、缸高至少 45 cm；为来源参考，不是经批准的最低放养许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "大理石神仙鱼专门养护页提供 24–28°C 的家庭水温参考；仍须保持水质稳定。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "大理石神仙鱼养护页提供 pH 6.0–7.5 的家庭参考区间，不成为 T2 硬阈值。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "大理石神仙鱼养护页给出 GH 3–12 dGH 的养护参考，不用于混养自动许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "大理石神仙鱼来源允许单养，条件充分时建议 4 尾及以上；繁殖配对及领地性需另行管理。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "大理石神仙鱼可能有领地性，繁殖期更明显，成鱼可能吞食体型很小的同缸生物。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/marble-angelfish/",
        "originalPageSHA256": "19b8449154de8b660ca2617b2f7ecb2082c868bc3e845f7a5fa45995d1fc4e05",
        "sourceScope": "documented_named_angelfish_marble_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0240": {
    "catalogScientificName": "Pterophyllum scalare var. Platinum Longfin",
    "parentScientificName": "Pterophyllum scalare",
    "family": "angelfish",
    "scope": "documented_named_angelfish_veil_form",
    "careNote": "Platinum Veil 明确对应白金长鳍神仙；按长鳍品系来源参考，白金花色不创造独立的水质阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
      "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "白金长鳍神仙参考 Veiltail 成鱼长 13–15 cm、连鳍高度 20–25 cm。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "长鳍神仙来源建议约 170 L、缸高至少 50 cm；这是参考建议非已审最低缸容。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 6.0–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 3–12 dGH。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养；来源偏好条件足够时 4 尾以上，繁殖期需留意领地性。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "长鳍可能遭到咬鳍鱼伤害；繁殖期有一定领地性，可能吞食特别小的鱼虾。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0272": {
    "catalogScientificName": "Pterophyllum scalare var. Black Longfin",
    "parentScientificName": "Pterophyllum scalare",
    "family": "angelfish",
    "scope": "documented_named_angelfish_veil_form",
    "careNote": "Black Veil／Black Veiltail 是长鳍神仙来源明确记载的黑色长鳍形态；数值对应长鳍品系而非黑色独立水质阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
      "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "黑色长鳍／Black Veil 成鱼参照同名长鳍型长 13–15 cm、连鳍高度 20–25 cm。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "长鳍神仙参考缸容约 170 L、缸高至少 50 cm；非已审最低放养许可。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 6.0–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 3–12 dGH。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养；来源偏好空间足够时 4 尾以上，繁殖期领地行为需单独处理。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "黑色长鳍神仙较易被咬鳍，繁殖期可能争地盘，也可能吞食很小的同缸鱼虾。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/veil-angelfish/",
        "originalPageSHA256": "0a911fb80917f2eea9e9d4c0c2dbad86787dea6691b8c0ca7f434eb6fea4213c",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0065": {
    "catalogScientificName": "Carassius auratus var.",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "蝶尾是 Butterfly Telescope 型金鱼，眼睛和宽尾脆弱；仅匹配商品品系形态，正式学名仍待补。",
    "primarySource": {
      "publisher": "The Goldfish Society of America",
      "url": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "originalPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "蝶尾金鱼",
      "morphNameEn": "Butterfly Telescopes",
      "publisher": "The Goldfish Society of America",
      "standardUrl": "https://www.caoac.ca/post/the-goldfish-society-of-america-s-basic-breeds-guidelines",
      "standardPageSHA256": "5a96da354077256a53cb7ed9c51e89839e9cc3b26a0f8662e3e19f3fd6cf7064",
      "reviewScope": "named_fancy_goldfish_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "成体约 13–20 cm（含尾），源于同名家庭品系参考。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 76 L 起，属于出版方建议而非科学许可。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 18–23°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 7.0–8.0。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 6–18 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养，条件允许建议同类 2 尾及以上；非群游硬要求。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "温和而慢游，保护眼部和尾鳍，防止争食和碰撞。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0180": {
    "catalogScientificName": "Carassius auratus var. Telescopes",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "龙睛对应 Telescope Eye 形态；优先防眼部损伤与同缸争食。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
      "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "成体约 15–20 cm（含尾）。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 76 L 起，属于出版方建议而非科学许可。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 18–23°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 7.0–8.0。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 6–18 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养，条件允许建议同类 2 尾及以上；非群游硬要求。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "温和但眼部脆弱、视力较差，避免尖锐装饰及高速同伴。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/telescope-goldfish/",
        "originalPageSHA256": "b24cea59bca01399aa210cd64fae39067b270f44ba31e797338d2f2385a37440",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0351": {
    "catalogScientificName": "Carassius auratus var. Butterfly Tail",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "专门蝶尾养护页展示红白色型；该数据是蝶尾品系共用家庭养护建议，不是红白独立阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
      "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "红白蝶尾参考 Butterfly Tail 成体约 13–20 cm；颜色没有独立体型标准。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 76 L 起，属于出版方建议而非科学许可。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 18–23°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 7.0–8.0。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 6–18 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养，条件允许建议同类 2 尾及以上；非群游硬要求。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "温和而慢游，保护眼部和尾鳍，防止争食和碰撞。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0387": {
    "catalogScientificName": "Carassius auratus var. Panda Butterfly",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "蝶尾养护页明确记载 Panda 黑白色型；极品属于商家营销表述，不是生物分级。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
      "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "熊猫蝶尾参考 Butterfly Tail 成体约 13–20 cm；交易等级不影响体长。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 76 L 起，属于出版方建议而非科学许可。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 18–23°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 7.0–8.0。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 6–18 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养，条件允许建议同类 2 尾及以上；非群游硬要求。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "温和而慢游，保护眼部和尾鳍，防止争食和碰撞。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/butterfly-goldfish/",
        "originalPageSHA256": "e8fa3a2106628331187b1508cd885c0c4b9fedd4f0c6b4f2746d91eadfa3056a",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0350": {
    "catalogScientificName": "Carassius auratus var. Black Oranda",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "Oranda 专门养护页收录 Black Oranda；黑色可能褪色，不代表不同水质需求。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
      "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "Black Oranda 对应的 Oranda 成体约 15–20 cm，黑色无独立体长标准。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 76 L 起，属于出版方建议而非科学许可。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "Oranda 通用水温参考 18–23°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 7.0–8.0。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 6–18 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养，条件允许建议同类 2 尾及以上；非群游硬要求。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "Black Oranda 头部肉瘤需要维护，通常温和慢游。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/oranda-goldfish/",
        "originalPageSHA256": "e1d9dcd92e67bbbf5725164d3fdc898aa562309d949d3ae5d1a44c555739e11b",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0258": {
    "catalogScientificName": "Betta splendens var. Koi",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "documented_koi_color_form_care",
    "careNote": "专门 Koi 斗鱼养护页支持锦鲤色型参考；糖果色是交易细分，并无独立阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/koi-betta/",
      "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "成体约 5–7.5 cm（含鳍），来源为该品系形态参考。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "单尾约 19 L 起，优选更大有过滤加热的缸，不作为已审最低值。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭水温参考 24–28°C。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭 pH 参考 6.5–7.5。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "家庭 GH 参考 4–12 dGH。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "雄鱼单养，不建议两只雄鱼同缸。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "雄鱼有领地性，对同类雄鱼可能强烈攻击，其他混养也需谨慎。（公开养护参考，非已审核混养阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/koi-betta/",
        "originalPageSHA256": "80f5e97e11d084c54868b4a06534faba572b7f7b59b8e45d0aa6b6b68f4aecd9",
        "sourceScope": "documented_named_betta_color_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0388": {
    "catalogScientificName": "Pterophyllum scalare var. Super Red",
    "parentScientificName": "Pterophyllum scalare",
    "family": "angelfish",
    "scope": "documented_named_angelfish_red_devil_form",
    "careNote": "Red Devil Angelfish 专门养护页说明 Super Red 红色型属于 P. scalare，不是美洲 Red Devil Cichlid；数据仅适用于神仙鱼红色形态。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
      "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "红魔神仙鱼成体约长 13–15 cm、连鳍高度约 18–20 cm。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "红魔神仙鱼来源建议约 114 L、缸高至少 45 cm；非已审放养许可。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 6.0–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 3–12 dGH。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养；条件足够时同类 4 尾及以上可作参考，但产卵期仍可能争领地。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "红魔神仙鱼属于 P. scalare 红色型，领地性在繁殖期可能增强，体型特别小的鱼虾可能成为猎物。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/angelfish/red-devil-angelfish/",
        "originalPageSHA256": "9dcbb90df145bebcc2eb85b124890aa6591617d5e04fdd051a69424efa618af7",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0349": {
    "catalogScientificName": "Carassius auratus var. Calico Ranchu",
    "parentScientificName": "Carassius auratus",
    "family": "goldfish",
    "scope": "specific_morph_care_warning",
    "careNote": "Ranchu 专门养护页明确介绍 Calico Ranchu／五花兰寿；采用同一兰寿品系参考值，不声称花色独立水质要求。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
      "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "五花兰寿参照同名 Calico Ranchu 所属兰寿品系，成体约 13–18 cm（含尾）。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "来源建议单尾兰寿约 76 L 起；此为养护参考，不是正式放养阈值。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 18–23°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 7.0–8.0。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 6–18 dGH。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可以单养，来源倾向空间充足时同类 2 尾以上；不是硬性群游数量。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "五花兰寿通常温和、慢游，圆身和头瘤需要避免快鱼争食与粗糙装饰伤害。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/goldfish/ranchu-goldfish/",
        "originalPageSHA256": "0176006edc4f417a4201824bb475e917974d78d761609a538723851a441904d3",
        "sourceScope": "documented_fancy_goldfish_breed",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0262": {
    "catalogScientificName": "Betta splendens var. Dragon",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "documented_dragon_scale_plakat_form",
    "careNote": "Dragon Scale 页面明确介绍蓝龙鳞片和多数短鳍 Plakat；Plakat 页面直接列出 dragon plakat。蓝龙将军的共同参考不等于单一血统专属阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
      "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "secondarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/plakat-betta/",
      "originalPageSHA256": "fdef3aa0c27ccf2b059e0cc5c840512814f4386432f1371705dc94315421bf5a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "将军短鳍型参照 Plakat 成体约 5–7 cm；龙鳞来源记录 6–7.5 cm（含鳍），复合形态无独立上限。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/plakat-betta/",
        "originalPageSHA256": "fdef3aa0c27ccf2b059e0cc5c840512814f4386432f1371705dc94315421bf5a",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "龙鳞／将军斗鱼来源建议单雄约 19 L 的稳定加热过滤空间；非科学放养批准。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "家庭养护水温参考 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "家庭养护 pH 参考 6.5–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "龙鳞／短鳍参考 GH 3–12 dGH；未批准供混养规则使用。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "通常一缸只养一条成年雄鱼，避免雄鱼互斗。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "雄鱼有领地性，龙鳞可能遮蔽眼部；短鳍有较强跳跃和游动能力，缸盖及观察尤为重要。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0391": {
    "catalogScientificName": "Betta splendens var. Blue Dragon",
    "parentScientificName": "Betta splendens",
    "family": "betta",
    "scope": "documented_dragon_scale_plakat_form",
    "careNote": "Blue Dragon 蓝龙鳞色与短鳍 Plakat 的组合在两个专门养护页均有提及；只引用共同形态要求，不冒充独立血统审批。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
      "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "secondarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/betta/plakat-betta/",
      "originalPageSHA256": "fdef3aa0c27ccf2b059e0cc5c840512814f4386432f1371705dc94315421bf5a",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "蓝龙将军参照短鳍 Plakat 成体约 5–7 cm，龙鳞来源另记 6–7.5 cm（含鳍），并非蓝龙专属数值。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/plakat-betta/",
        "originalPageSHA256": "fdef3aa0c27ccf2b059e0cc5c840512814f4386432f1371705dc94315421bf5a",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "蓝龙短鳍将军参考单雄约 19 L 起，水体需过滤加热；非经批准下限。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "参考水温 24–28°C。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "参考 pH 6.5–7.5。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "参考 GH 3–12 dGH；非自动混养判断阈值。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "成年雄鱼一般单养，避免两雄冲突。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "蓝龙将军雄鱼可能有明显领地性，应留意龙鳞盖眼、跳缸及与其他雄鱼争斗。（出版社家庭养护参考，非 T2 正式阈值。）",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/betta/dragon-scale-betta/",
        "originalPageSHA256": "0c7200566382333aeb230538cc2d242a97805e5f67a7bc26ddb9efe739c22cf6",
        "sourceScope": "documented_named_betta_dragon_plakat_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0145": {
    "catalogScientificName": "Poecilia reticulata var. Dumbo",
    "parentScientificName": "Poecilia reticulata",
    "family": "guppy",
    "scope": "direct_named_guppy_morph_household_care",
    "careNote": "Dumbo Ear Guppy 同名大耳品系已由专业家庭养护页确认；大胸鳍可能使游泳速度较慢。来源数值非科学批准或独立混养许可。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
      "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "成体约 1.5–6 cm；雄鱼约 1.5–3.5 cm，雌鱼 3–6 cm。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "来源建议 ≥38 L（10 美制加仑）小群养护，非安全许可下限。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "22–28°C（Dumbo Ear 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "pH 7.0–8.0（Dumbo Ear 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "8–15 dGH（Dumbo Ear 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "建议 6 尾或更多；原来源至少 3 尾起，并建议保持合理雌雄比例。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "总体温和，但雄鱼可能频繁追逐雌鱼；大耳鳍型游速较慢，避免强水流或争食同伴。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/dumbo-ear-guppy/",
        "originalPageSHA256": "d6b0d3f05647b3fcae16918db01a32e161fadaad10b29f6f0580122734f9caa5",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0170": {
    "catalogScientificName": "Poecilia reticulata var. Full Black",
    "parentScientificName": "Poecilia reticulata",
    "family": "guppy",
    "scope": "direct_named_guppy_morph_household_care",
    "careNote": "Moscow Guppy 专页明确将 Black Moscow 称为 Full Black Guppy 商品品系；使用 Moscow 这一可辨识色型的家庭养护建议，不推定纯黑色有不同水质阈值。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
      "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "成体约 3–6 cm；雄鱼通常 3–4 cm，雌鱼 4–6 cm。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "来源建议 ≥38 L（10 美制加仑）小群养护；不作为科学放养许可。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "22–28°C（Black Moscow 所属 Moscow 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "pH 7.0–8.0（Black Moscow 所属 Moscow 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "8–15 dGH（Black Moscow 所属 Moscow 品系家庭养护参考）。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "建议 6 尾或更多；来源至少 3 尾起，避免雄鱼持续追逐少量雌鱼。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "总体温和，雄鱼常追逐雌鱼；长期近交的展示血系可能较敏感，保持水质稳定。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/livebearers/moscow-guppy/",
        "originalPageSHA256": "51b327c84048c624ea5264ff5ec94bc77086910d6315f1c15e469a8d86462007",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0143": {
    "catalogScientificName": "Poecilia reticulata var.",
    "parentScientificName": "Poecilia reticulata",
    "family": "guppy",
    "scope": "direct_named_guppy_morph_household_care",
    "careNote": "Red Grass Guppy 对应本目录红草尾贸易品系，品系正式学名仍未完整登记。Coral Guppies 原页商品栏 pH 7.2–8.2 与正文 6.8–7.8 有冲突，严格来源参考不自动审批。Sài Gòn Cá Cảnh 同名 Red Grass 原件新增成年体长4.5–5.5cm、GH6–15 dGH与卖家最低缸容20–35L；家庭仍以普通孔雀鱼更保守的≥40L规划。不能把销售包装或较小鱼缸当作安全要求。",
    "primarySource": {
      "publisher": "Coral Guppies",
      "url": "https://coralguppies.com/guppy/red-grass-guppy",
      "originalPageSHA256": "4f46475d1ad2b3f4b3fa72749ae91b4c53db08bd4b1c1c910032555ae4fe30bc",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "Guppy Guide",
      "url": "https://guppyguide.com/red-grass-guppy",
      "originalPageSHA256": "50bc8343c3a76789ca1cfd4935d153a57e4407522fa5e9e1c1ce48dd86382fa2",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "temperature",
      "ph",
      "temperament",
      "adult_size",
      "tank_size",
      "gh"
    ],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "红草尾孔雀鱼",
      "morphNameEn": "Red Grass Guppy",
      "publisher": "Coral Guppies",
      "standardUrl": "https://coralguppies.com/guppy/red-grass-guppy",
      "standardPageSHA256": "4f46475d1ad2b3f4b3fa72749ae91b4c53db08bd4b1c1c910032555ae4fe30bc",
      "reviewScope": "named_guppy_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "temperature": {
        "value": "红草尾孔雀鱼 Red Grass 专门养护页建议 24–28°C；原种已核验温度仍为主值，不因花色改变。",
        "publisher": "Coral Guppies",
        "sourceUrl": "https://coralguppies.com/guppy/red-grass-guppy",
        "originalPageSHA256": "4f46475d1ad2b3f4b3fa72749ae91b4c53db08bd4b1c1c910032555ae4fe30bc",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "Red Grass 专页养护正文建议 pH 6.8–7.8；同一页面商品参数栏为 pH 7.2–8.2，两处不一致。作为待审来源建议，不覆盖原种家庭参考。",
        "publisher": "Coral Guppies",
        "sourceUrl": "https://coralguppies.com/guppy/red-grass-guppy",
        "originalPageSHA256": "4f46475d1ad2b3f4b3fa72749ae91b4c53db08bd4b1c1c910032555ae4fe30bc",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "红草尾孔雀鱼为温和、活跃、具社交性的观赏孔雀鱼；应与体型相近、性格温和且不咬鳍的鱼同缸。",
        "publisher": "Coral Guppies",
        "sourceUrl": "https://coralguppies.com/guppy/red-grass-guppy",
        "originalPageSHA256": "4f46475d1ad2b3f4b3fa72749ae91b4c53db08bd4b1c1c910032555ae4fe30bc",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "adult_size": {
        "value": "Red Grass 专门家庭养护原件记录成体4.5–5.5cm，而非鱼店出售时的2.5cm幼鱼尺寸。",
        "publisher": "Sài Gòn Cá Cảnh",
        "sourceUrl": "https://saigoncacanh.com/san-pham/ca-bay-mau-red-grass-poecilia-reticulata/",
        "originalPageSHA256": "eb1242e7019b637ce5b5df2da9bec215010c6a444824d7321655f9c62e69ae4f",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "家庭小群建议≥40L（采用更保守的原种基准）；红草尾专门原件提出最低缸容20–35L，这属于较小的商家参考，不作为长期安全放养下限。",
        "publisher": "Sài Gòn Cá Cảnh",
        "sourceUrl": "https://saigoncacanh.com/san-pham/ca-bay-mau-red-grass-poecilia-reticulata/",
        "originalPageSHA256": "eb1242e7019b637ce5b5df2da9bec215010c6a444824d7321655f9c62e69ae4f",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Red Grass Guppy 同名专门养护原件明确列出总硬度 GH 6–15 dGH；它是来源建议，不代表红草尾具有不同于普通孔雀鱼的独立耐受阈值。",
        "publisher": "Sài Gòn Cá Cảnh",
        "sourceUrl": "https://saigoncacanh.com/san-pham/ca-bay-mau-red-grass-poecilia-reticulata/",
        "originalPageSHA256": "eb1242e7019b637ce5b5df2da9bec215010c6a444824d7321655f9c62e69ae4f",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0144": {
    "catalogScientificName": "Poecilia reticulata var.",
    "parentScientificName": "Poecilia reticulata",
    "family": "guppy",
    "scope": "direct_named_guppy_morph_household_care",
    "careNote": "Blue Grass Guppy 同名来源 Kings of the Aquarium 支持原先六项家庭养护参考，其 GH 只有中等偏硬的定性描述；BuyGuppy 的独立蓝草尾品系商品养护原件给出 GH 8–12 dGH。因此两者按字段区分，GH 不再靠原种推断；来源参考不等于不同品系的科学耐受极限。",
    "primarySource": {
      "publisher": "Kings of the Aquarium",
      "url": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
      "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "group_size",
      "temperament",
      "gh"
    ],
    "strictMetricEligible": true,
    "documentedTradeMorphAlias": {
      "catalogNameZh": "蓝草尾孔雀鱼",
      "morphNameEn": "Blue Grass Guppy",
      "publisher": "Kings of the Aquarium",
      "standardUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
      "standardPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
      "reviewScope": "named_guppy_trade_morph_only",
      "fieldAuthorityApproved": false
    },
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "蓝草尾孔雀鱼专门养护页记录成体通常约 3–5 cm，随雌雄与品系血统有所不同。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "该蓝草尾品系专页建议小群至少约 40 L、应具备成熟过滤；不是已经批准的放养安全下限。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "蓝草尾来源建议家庭水温 23–26°C；出版方的饲养建议不代表蓝尾花色改变生理阈值。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "蓝草尾来源给出 pH 7.0–8.0 家庭建议，不作为独立的品系耐受极限。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "混养性别群体时，来源建议 1 尾雄鱼搭配 2–3 尾雌鱼减少追逐，并非所有单性群的强制数量。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "蓝草尾通常温和，避免与咬鳍或捕食性鱼类混养；成鱼可能捕食新生小鱼，应提供水草遮蔽。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/blue-grass-guppy",
        "originalPageSHA256": "afdcab8ca2ba5a20a341994870eb0865e23c808c7f3047eff5e33f93e622b5bf",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Blue Grass Guppy 专门商家养护页面明确列出总硬度 GH 8–12 dGH；该数值是来源参考，不意味着蓝草尾有区别于原种的独立生理阈值。",
        "publisher": "BuyGuppy",
        "sourceUrl": "https://buyguppy.com/products/blue-grass-guppy",
        "originalPageSHA256": "f788a74ce77c68ad22c25f6592d52afbc7d783f5a1a0a3361aac19bb81381c6b",
        "sourceScope": "documented_named_guppy_strain",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0178": {
    "catalogScientificName": "Pterophyllum scalare var. Panda",
    "parentScientificName": "Pterophyllum scalare",
    "family": "angelfish",
    "scope": "documented_named_angelfish_panda_form",
    "careNote": "Kings of the Aquarium 的同名 Angelfish Panda 页面与 PJS Tropical Fish 的 Angelfish Panda 页面均以 Pterophyllum scalare 对应熊猫神仙。Kings 来源建议 26–28°C、pH 6.8–7.8、成年成体社区约210L；PJS 来源给出 76–82°F、pH 7.8–8.6、最小30 gallons。不同来源 pH/缸容条件存在明显差异，必须保留原种共享水质主参考与已核验事实优先级；两者均无明确独立 GH 数值，GH 不计入本条六字段。",
    "primarySource": {
      "publisher": "Kings of the Aquarium",
      "url": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
      "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "PJS Tropical Fish",
      "url": "https://pjstropicalfish.com/product/angelfish-panda/",
      "originalPageSHA256": "773a145cf6ab20055e3919e5070cd4f9a57676885f88961f944b32ece592865b",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "熊猫神仙专门养护页成体通常体长约 15 cm、连鳍体高 20 cm 或以上；规划鱼缸时需要额外关注高度。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "同名 Panda 神仙专门养护页建议成年社区缸约 210 L 或更大、缸高至少 50 cm；另一同名商家给出约 30 gallons，条件和口径不同，非统一安全下限。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "熊猫神仙来源家庭建议 26–28°C；这是出版方推荐范围，不证明 Panda 花色有不同于普通神仙鱼的温度耐受性。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "熊猫神仙来源建议 pH 6.8–7.8；另一同名商家给出 pH 7.8–8.6，来源建议不一致，不能将花色视为水质差异的科学证据。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "熊猫神仙可单养，也可在足够空间和合适搭配下成对饲养；多只需要更大的高缸及繁殖期领地分隔。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "通常半领地性；配对繁殖时可能明显争地盘，避免咬鳍鱼及容易被吞食的小型同缸生物。",
        "publisher": "Kings of the Aquarium",
        "sourceUrl": "https://www.kingsoftheaquarium.com.au/product-page/angelfish-panda-veil-tail",
        "originalPageSHA256": "89431146ef7283ece9916cde76e1e64a5ea60b1d1267a67f79e9bc28769973fc",
        "sourceScope": "documented_named_angelfish_variety_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0229": {
    "catalogScientificName": "Gyrinocheilus aymonieri var. Albino",
    "parentScientificName": "Gyrinocheilus aymonieri",
    "family": "algae_eater",
    "scope": "documented_named_albino_algae_eater_care",
    "careNote": "Coral Reef Aquatics 和 Pet Zone 均直接命名 Albino Chinese Algae Eater (Gyrinocheilus aymonieri)，与白化金苔鼠商品品系匹配；白化仅体色，不能宣称有独立生理耐受极限。Coral Reef 列成年最大12英寸、75–82°F、pH6–8、GH5–20dGH；Pet Zone 列72–79°F、pH6.5–7.5、最低30美制加仑、小中缸最多1尾。30加仑≈114L不是成体长期安全下限，按普通成体更保守≥250L长缸考虑。成年领地性强，可攻击神仙/七彩，不应作为小缸清藻工具。仅来源参考不用于T2。",
    "primarySource": {
      "publisher": "Coral Reef Aquatics",
      "url": "https://www.coralreefaquatics.co.uk/store/product/186_livestock/187_tropicals/196_sharks-and-loaches/2089_albino-chinese-algae-eater--gyrinocheilus-aymonieri/",
      "originalPageSHA256": "4c056d7c56151c3c0d2fd8b9f72d2ec830e26e00a986e5b105cc5675f2560e72",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "Pet Zone Tropical Fish",
      "url": "https://www.petzonesd.com/blogalbino-chinese-algae-eater/",
      "originalPageSHA256": "850a2abec28b895f2923d61e419678e0198ce482258d71055ab10c8837924167",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "白化金苔鼠商家同名页列成年最大12英寸（约30cm）；不能用销售幼鱼体长规划鱼缸。",
        "publisher": "Coral Reef Aquatics",
        "sourceUrl": "https://www.coralreefaquatics.co.uk/store/product/186_livestock/187_tropicals/196_sharks-and-loaches/2089_albino-chinese-algae-eater--gyrinocheilus-aymonieri/",
        "originalPageSHA256": "4c056d7c56151c3c0d2fd8b9f72d2ec830e26e00a986e5b105cc5675f2560e72",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "成年白化金苔鼠按原种更保守的≥250L长缸规划。Pet Zone 同名白化品系卖家给最低30美制加仑（约114L），这不是约30cm成鱼长期安全下限。",
        "publisher": "Pet Zone Tropical Fish",
        "sourceUrl": "https://www.petzonesd.com/blogalbino-chinese-algae-eater/",
        "originalPageSHA256": "850a2abec28b895f2923d61e419678e0198ce482258d71055ab10c8837924167",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "Coral Reef 白化金苔鼠专页建议75–82°F（约24–28°C）；Pet Zone 另建议72–79°F（约22–26°C）。已核验原种范围优先，不因白化体色推断独立耐受区间。",
        "publisher": "Coral Reef Aquatics",
        "sourceUrl": "https://www.coralreefaquatics.co.uk/store/product/186_livestock/187_tropicals/196_sharks-and-loaches/2089_albino-chinese-algae-eater--gyrinocheilus-aymonieri/",
        "originalPageSHA256": "4c056d7c56151c3c0d2fd8b9f72d2ec830e26e00a986e5b105cc5675f2560e72",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "白化金苔鼠专页给pH 6.0–8.0；另一同名商家给6.5–7.5，属于不同来源建议。",
        "publisher": "Coral Reef Aquatics",
        "sourceUrl": "https://www.coralreefaquatics.co.uk/store/product/186_livestock/187_tropicals/196_sharks-and-loaches/2089_albino-chinese-algae-eater--gyrinocheilus-aymonieri/",
        "originalPageSHA256": "4c056d7c56151c3c0d2fd8b9f72d2ec830e26e00a986e5b105cc5675f2560e72",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "白化金苔鼠同名商品原件明确列总硬度GH 5–20 dGH（不是KH），仅来源建议，非白化品系独立生理阈值。",
        "publisher": "Coral Reef Aquatics",
        "sourceUrl": "https://www.coralreefaquatics.co.uk/store/product/186_livestock/187_tropicals/196_sharks-and-loaches/2089_albino-chinese-algae-eater--gyrinocheilus-aymonieri/",
        "originalPageSHA256": "4c056d7c56151c3c0d2fd8b9f72d2ec830e26e00a986e5b105cc5675f2560e72",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可单养；Pet Zone 明确建议中小鱼缸最多放1尾白化金苔鼠以减少领地冲突，未提供大型缸的强制群游数量。",
        "publisher": "Pet Zone Tropical Fish",
        "sourceUrl": "https://www.petzonesd.com/blogalbino-chinese-algae-eater/",
        "originalPageSHA256": "850a2abec28b895f2923d61e419678e0198ce482258d71055ab10c8837924167",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "幼鱼常啃藻，但约10–13cm后成年个体常变得领地性强，会吸附神仙、七彩等慢游扁平鱼并损伤黏液层，不宜小缸当清藻工具。",
        "publisher": "Pet Zone Tropical Fish",
        "sourceUrl": "https://www.petzonesd.com/blogalbino-chinese-algae-eater/",
        "originalPageSHA256": "850a2abec28b895f2923d61e419678e0198ce482258d71055ab10c8837924167",
        "sourceScope": "documented_named_albino_algae_eater_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0156": {
    "catalogScientificName": "Trichopodus trichopterus var. Platinum",
    "parentScientificName": "Trichopodus trichopterus",
    "family": "gourami",
    "scope": "documented_named_platinum_gourami_form",
    "careNote": "Aquario 对应白金蓝曼龙白金选育品系：成体13–15cm、≥150L、23–28°C、pH6–8、GH5–19dGH，繁殖和同种雄鱼会争地盘；TankBud同名资料建议成对或小群，给出较小115L起步值。已核验24–30°C主值优先，不能由白金体色推断独立生理阈值。",
    "primarySource": {
      "publisher": "Aquario",
      "url": "https://aquario.me/fish/platinum-gourami",
      "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "TankBud",
      "url": "https://tankbud.com/species/platinum-gourami",
      "originalPageSHA256": "63e7e85194af26446ac206db524d8f8e3f9997a87c7630033507f9203608d39d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "白金蓝曼龙同名专页给成体约13–15cm，按成熟鱼而非商家幼鱼尺寸规划。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "该品系专门家养页建议≥150L，留足水面及躲藏；另一同名来源起步115L，家庭以更宽裕缸容规划。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "白金蓝曼龙来源建议23–28°C；另一同名来源24–30°C。品系并无证实的独立耐受边界，已核验值优先。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "白金蓝曼龙专门养护页建议pH 6.0–8.0，保持稳定比追求单一点值重要。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "白金蓝曼龙专门养护页明确给总硬度GH 5–19 dGH，不是KH。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "可成对或小群；TankBud白金蓝曼龙同名养护页提醒成熟雄鱼可能争地盘，应留遮挡和空间，不能当成强制群游最低数量。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/platinum-gourami",
        "originalPageSHA256": "63e7e85194af26446ac206db524d8f8e3f9997a87c7630033507f9203608d39d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "白金蓝曼龙通常较温和，但繁殖及雄鱼间可能有明显领地冲突，不要与胆小慢游鱼盲目混养。",
        "publisher": "Aquario",
        "sourceUrl": "https://aquario.me/fish/platinum-gourami",
        "originalPageSHA256": "dd58d747b7e30a26468ece8814b03222b4e32dc91f76e81245bce8f3c5265a4d",
        "sourceScope": "documented_named_platinum_gourami_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0172": {
    "catalogScientificName": "Tanichthys albonubes var. Longfin",
    "parentScientificName": "Tanichthys albonubes",
    "family": "white_cloud",
    "scope": "documented_named_longfin_white_cloud_form",
    "careNote": "TankBud明确将Longfin White Cloud Minnow识别为Tanichthys albonubes长鳍变种，原件建议14–22°C、pH6–7.5、体长4cm、≥38L、至少6尾、温和群游。家庭更保守≥55L建议借用普通白云金丝鱼的养护规划，不把它计为品系原件；无长鳍品系GH数值，严禁重复计入。",
    "primarySource": {
      "publisher": "TankBud",
      "url": "https://tankbud.com/species/longfin-white-cloud-minnow",
      "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "长鳍白云金丝鱼专页成体约4cm，需给长鳍留下舒展空间。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "家庭群养保守建议≥55L较长缸（普通白云金丝鱼条件）；专门长鳍品系商家页给最低38L，不能自动当作六尾长期安全下限。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "长鳍白云金丝鱼同名家庭页建议14–22°C，偏冷凉，不应长期高温。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "长鳍白云金丝鱼同名家庭页建议pH 6.0–7.5，保持水质稳定。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "长鳍白云金丝鱼专门页建议至少6尾群游，需配足够缸长。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "长鳍白云金丝鱼总体温和，但长鳍可能受咬鳍鱼或尖锐造景损伤，水流也不宜过强。",
        "publisher": "TankBud",
        "sourceUrl": "https://tankbud.com/species/longfin-white-cloud-minnow",
        "originalPageSHA256": "092fd184114fb3399d8909247326c1413f4fba8ce167b20657ed5f32f5fb8911",
        "sourceScope": "documented_named_white_cloud_fin_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0207": {
    "catalogScientificName": "Gymnocorymbus ternetzi var. White",
    "parentScientificName": "Gymnocorymbus ternetzi",
    "family": "tetra",
    "scope": "documented_named_white_skirt_color_form",
    "careNote": "Tropical Fish and Aquariums明确白裙鱼为Gymnocorymbus ternetzi人工白色体色品系，专页建议成年5–6.5cm、≥76L/六尾、22–27°C、pH6–7.5、GH4–12dGH、群游≥6最好8，缺群时可能咬鳍；Shoal & Stem来源有20–26°C和GH5–18的不同建议。已核验20–26°C和GH5–20dGH保留优先。",
    "primarySource": {
      "publisher": "Tropical Fish and Aquariums",
      "url": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
      "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "Shoal & Stem",
      "url": "https://shoalandstem.com/species/white-skirt-tetra",
      "originalPageSHA256": "90c2963b165d95bc6793d835767245367db62e6282c75184b03f55acd7a1d883",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "countedPracticalFieldIds": [
      "adult_size",
      "tank_size",
      "temperature",
      "ph",
      "gh",
      "group_size",
      "temperament"
    ],
    "strictMetricEligible": true,
    "varietyHouseholdFields": {
      "adult_size": {
        "value": "白裙鱼专门家养页给成体约5–6.5cm，不按出售幼鱼尺寸规划。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "白裙鱼专页建议至少76L养六尾，八尾及以上更建议约114L长缸，保证群游空间。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "temperature": {
        "value": "白裙鱼同名来源建议22–27°C，另一独立来源20–26°C，已核验值仍优先。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "白裙鱼同名家庭来源建议pH 6.0–7.5，保持稳定水质。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "白裙鱼同名来源建议总硬度GH 4–12 dGH（另一页5–18 dGH），不是KH；原已审范围优先。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "白裙鱼建议至少6尾，最好8尾以上；少量或拥挤时更容易出现咬鳍及压力。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "白裙鱼多为活跃的半温和群游鱼，但小群可能啃咬其他鱼长鳍，避免慢游长鳍缸友。",
        "publisher": "Tropical Fish and Aquariums",
        "sourceUrl": "https://tropicalfishandaquariums.com/tetras/white-skirt-tetra/",
        "originalPageSHA256": "55269ba2bfa260ce56f4f30765832a7e9a7d3ca8d62ce170d58c6e2344048f3d",
        "sourceScope": "documented_named_tetra_color_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0146": {
    "catalogScientificName": "Mikrogeophagus ramirezi var. Platinum",
    "parentScientificName": "Mikrogeophagus ramirezi",
    "family": "ram",
    "scope": "documented_named_platinum_ram_form",
    "careNote": "Newtown和Roxy均明确Platinum Ram为Mikrogeophagus ramirezi选育白金体色品系；Newtown 75L、26–30°C、pH6–7、成体5–7cm、温和但繁殖时领地性；Roxy GH3–8dGH、成年6–7.5cm、配对行为。这些是同名家庭参考，不是已审核混养阈值。",
    "primarySource": {
      "publisher": "Newtown Aquarium AU",
      "url": "https://newtownaquarium.com.au/products/platinum-ram",
      "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "secondarySource": {
      "publisher": "Roxy Aquarium",
      "url": "https://roxyaquarium.com.au/product/platinum-ram/",
      "originalPageSHA256": "bb80c134023b9b5765aee9242f820bcd3c46a23d04faf2d5c7d2ee317e6df94b",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "strictMetricEligible": true,
    "countedPracticalFieldIds": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ],
    "varietyHouseholdFields": {
      "temperature": {
        "value": "白金波子专页推荐26–30°C，维持恒定水温，非独立审批的安全阈值。",
        "publisher": "Newtown Aquarium AU",
        "sourceUrl": "https://newtownaquarium.com.au/products/platinum-ram",
        "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "Newtown白金波子建议pH6.0–7.0，Roxy另一同名来源5.5–7.0。",
        "publisher": "Newtown Aquarium AU",
        "sourceUrl": "https://newtownaquarium.com.au/products/platinum-ram",
        "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Roxy白金波子专页建议总硬度GH 3–8 dGH（不是KH）。",
        "publisher": "Roxy Aquarium",
        "sourceUrl": "https://roxyaquarium.com.au/product/platinum-ram/",
        "originalPageSHA256": "bb80c134023b9b5765aee9242f820bcd3c46a23d04faf2d5c7d2ee317e6df94b",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "adult_size": {
        "value": "Newtown白金波子成年约5–7cm，Roxy另一同名专页约6–7.5cm；不可使用出售幼鱼体长。",
        "publisher": "Newtown Aquarium AU",
        "sourceUrl": "https://newtownaquarium.com.au/products/platinum-ram",
        "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "Newtown白金波子专页建议≥75L，配置水草、开放沙地和躲藏区；非单独审批的安全容量。",
        "publisher": "Newtown Aquarium AU",
        "sourceUrl": "https://newtownaquarium.com.au/products/platinum-ram",
        "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "白金波子可成对，Roxy专页说明配对行为及繁殖期领地性；不表示强制群游至少两尾。",
        "publisher": "Roxy Aquarium",
        "sourceUrl": "https://roxyaquarium.com.au/product/platinum-ram/",
        "originalPageSHA256": "bb80c134023b9b5765aee9242f820bcd3c46a23d04faf2d5c7d2ee317e6df94b",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "白金波子通常温和，但配对繁殖时会产生领地行为，应与温和缸友搭配。",
        "publisher": "Newtown Aquarium AU",
        "sourceUrl": "https://newtownaquarium.com.au/products/platinum-ram",
        "originalPageSHA256": "025c3573ec0fdd43ad650f064ee448aec382a8b3cf97056bf0edb6e3e31b6990",
        "sourceScope": "documented_named_platinum_ram_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0168": {
    "catalogScientificName": "Poecilia latipinna var. Gold",
    "parentScientificName": "Poecilia latipinna",
    "family": "molly",
    "scope": "documented_named_gold_sailfin_molly_form",
    "careNote": "Golls明确Gold Sailfin Molly (Poecilia latipinna)，成体最大约10cm、水温22–28°C、pH7–8.5、GH10–25dGH，社交、温和。此来源未标数值最低缸容或强制群养尾数，不重复计入原种资料。",
    "primarySource": {
      "publisher": "Golls Aquatics",
      "url": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
      "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "strictMetricEligible": true,
    "countedPracticalFieldIds": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "temperament"
    ],
    "varietyHouseholdFields": {
      "temperature": {
        "value": "金玛丽（Gold Sailfin Molly）同名养护页推荐22–28°C，水温稳定。",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "documented_named_gold_sailfin_molly_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "金玛丽同名养护页推荐pH7.0–8.5，偏碱水质。",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "documented_named_gold_sailfin_molly_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "Golls金玛丽专页明确给总硬度GH10–25 dGH，非KH。",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "documented_named_gold_sailfin_molly_form",
        "fieldAuthorityApproved": false
      },
      "adult_size": {
        "value": "Gold Sailfin Molly成体最大约10cm，应为帆形背鳍和游泳留空间。",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "documented_named_gold_sailfin_molly_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "金玛丽性格温和、社交活跃，适合同样偏硬水的温和鱼；原页未给最少群养尾数。",
        "publisher": "Golls Aquatics",
        "sourceUrl": "https://www.gollsaquatics.com/livestock/p/gold-sailfin-molly-poecilia-latipinna",
        "originalPageSHA256": "115855e84c29181654f21dfdb9b8e7d9b6a5d31f6ee80195c4a2e5c746efffed",
        "sourceScope": "documented_named_gold_sailfin_molly_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0171": {
    "catalogScientificName": "Tanichthys albonubes var. Albino",
    "parentScientificName": "Tanichthys albonubes",
    "family": "white_cloud",
    "scope": "documented_named_albino_white_cloud_form",
    "careNote": "Cloning Aqua Pets明确Albino White Cloud Mountain Minnow，建议18–22°C、pH6–8、至少六尾温和群游。卖家Single是商品单尾出售，不是独养；GH、成年体长和缸容没有合格独立数值，未计入。",
    "primarySource": {
      "publisher": "Cloning Aqua Pets",
      "url": "https://www.cloningaquapets.com/products/albino-mountain-minnows-tetra-planted-tank-fish-single",
      "originalPageSHA256": "cb073dfef1cc88beca8e44a676f41b949c3b1161158ead2a4a1350c417293c77",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "strictMetricEligible": true,
    "countedPracticalFieldIds": [
      "temperature",
      "ph",
      "group_size",
      "temperament"
    ],
    "varietyHouseholdFields": {
      "temperature": {
        "value": "白玉金丝鱼同名专页推荐18–22°C，应避免长期高温。",
        "publisher": "Cloning Aqua Pets",
        "sourceUrl": "https://www.cloningaquapets.com/products/albino-mountain-minnows-tetra-planted-tank-fish-single",
        "originalPageSHA256": "cb073dfef1cc88beca8e44a676f41b949c3b1161158ead2a4a1350c417293c77",
        "sourceScope": "documented_named_albino_white_cloud_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "白玉金丝鱼同名专页推荐pH6.0–8.0，保持稳定。",
        "publisher": "Cloning Aqua Pets",
        "sourceUrl": "https://www.cloningaquapets.com/products/albino-mountain-minnows-tetra-planted-tank-fish-single",
        "originalPageSHA256": "cb073dfef1cc88beca8e44a676f41b949c3b1161158ead2a4a1350c417293c77",
        "sourceScope": "documented_named_albino_white_cloud_form",
        "fieldAuthorityApproved": false
      },
      "group_size": {
        "value": "白玉金丝鱼专页建议≥6尾群游减少压力；页面Single是售卖单只而非推荐独养。",
        "publisher": "Cloning Aqua Pets",
        "sourceUrl": "https://www.cloningaquapets.com/products/albino-mountain-minnows-tetra-planted-tank-fish-single",
        "originalPageSHA256": "cb073dfef1cc88beca8e44a676f41b949c3b1161158ead2a4a1350c417293c77",
        "sourceScope": "documented_named_albino_white_cloud_form",
        "fieldAuthorityApproved": false
      },
      "temperament": {
        "value": "白玉金丝鱼温和、活跃群游，适合同温度的小型和平鱼。",
        "publisher": "Cloning Aqua Pets",
        "sourceUrl": "https://www.cloningaquapets.com/products/albino-mountain-minnows-tetra-planted-tank-fish-single",
        "originalPageSHA256": "cb073dfef1cc88beca8e44a676f41b949c3b1161158ead2a4a1350c417293c77",
        "sourceScope": "documented_named_albino_white_cloud_form",
        "fieldAuthorityApproved": false
      }
    }
  },
  "sp_0292": {
    "catalogScientificName": "Poecilia latipinna var. Gold Balloon",
    "parentScientificName": "Poecilia latipinna",
    "family": "molly",
    "scope": "documented_named_gold_balloon_molly_form",
    "careNote": "Akvaariokeidas直接标注Poecilia latipinna Balloon Molly Gold，对应目录球形金玛丽；水温20–28°C、pH7–8.5、GH15–35dGH、最低缸底76×38cm。标注2.5–3cm是销售体长，不能当成体；球形体态健康风险单独注明，不错误称为好斗。",
    "primarySource": {
      "publisher": "Akvaariokeidas",
      "url": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
      "originalPageSHA256": "93b8bee21464400a339bbf60c785a7489c241db518d7aee3e4d06ba5534c3978",
      "rights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
      "license": "SOURCE_FACTS_ONLY_WITH_ATTRIBUTION"
    },
    "variantCareApproved": false,
    "compatibilityEligible": false,
    "strictMetricEligible": true,
    "countedPracticalFieldIds": [
      "temperature",
      "ph",
      "gh",
      "tank_size"
    ],
    "varietyHouseholdFields": {
      "temperature": {
        "value": "球形金玛丽同名原件建议20–28°C，避免骤变。",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "originalPageSHA256": "93b8bee21464400a339bbf60c785a7489c241db518d7aee3e4d06ba5534c3978",
        "sourceScope": "documented_named_gold_balloon_molly_form",
        "fieldAuthorityApproved": false
      },
      "ph": {
        "value": "球形金玛丽同名原件建议pH7.0–8.5，偏碱水质。",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "originalPageSHA256": "93b8bee21464400a339bbf60c785a7489c241db518d7aee3e4d06ba5534c3978",
        "sourceScope": "documented_named_gold_balloon_molly_form",
        "fieldAuthorityApproved": false
      },
      "gh": {
        "value": "球形金玛丽同名原件明确总硬度GH15–35 dGH，非KH。",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "originalPageSHA256": "93b8bee21464400a339bbf60c785a7489c241db518d7aee3e4d06ba5534c3978",
        "sourceScope": "documented_named_gold_balloon_molly_form",
        "fieldAuthorityApproved": false
      },
      "tank_size": {
        "value": "球形金玛丽同名原件要求缸底≥76×38cm；不换算成升数。2.5–3cm是商品出售体长而非成鱼。",
        "publisher": "Akvaariokeidas",
        "sourceUrl": "https://akvaariokeidas.fi/en/mollit/29486-poecilia-latipinna-ballon-molly-gold-25-3-cm.html",
        "originalPageSHA256": "93b8bee21464400a339bbf60c785a7489c241db518d7aee3e4d06ba5534c3978",
        "sourceScope": "documented_named_gold_balloon_molly_form",
        "fieldAuthorityApproved": false
      }
    }
  }
} as const;

/** Only these 4 catalog IDs with exact named household care HTML + SHA evidence.
 * Unreviewed publisher reference, not Field Authority, production or compatibility thresholds.
 */
export const sourceOnlyExactFamilyHouseholdCare20261211 = {
  "sp_0121": {
    "speciesId": "sp_0121",
    "catalogScientificName": "Peckoltia compta",
    "nameZh": "豹纹斑马异型 L134",
    "publisher": "Tropical Fish and Aquariums",
    "sourceUrl": "https://tropicalfishandaquariums.com/plecos/leopard-frog-pleco/",
    "originalPageSHA256": "3ab58f163727fa3a71e655f61846682eb5492bac5f3f690fa50ec6bef86d31ad",
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "careNote": "学名与 L134 专门养护来源精确匹配；不把 FishBase 野外最大体长当作家庭平均值。",
    "values": {
      "adult_size": "家庭养护成体约 9–10 cm，不等于野外最大纪录。",
      "tank_size": "来源建议单尾 ≥76 L；小群建议 ≥151 L，每尾留独立洞穴（非安全审批值）。",
      "temperature": "26–29°C（家庭养护参考）。",
      "ph": "pH 6.0–7.5（家庭养护参考）。",
      "gh": "2–12 dGH（家庭养护参考）。",
      "group_size": "可单养；有足够底面积及每尾独立洞穴时，可考虑 3 尾及以上。",
      "temperament": "总体温和，雄鱼守洞穴可能争地盘；宜有水流与高溶氧。"
    }
  },
  "sp_0202": {
    "speciesId": "sp_0202",
    "catalogScientificName": "Scobinancistrus aureatus",
    "nameZh": "黄金美洲豹异型 L014",
    "publisher": "Tropical Fish and Aquariums",
    "sourceUrl": "https://tropicalfishandaquariums.com/plecos/sunshine-pleco/",
    "originalPageSHA256": "e07d04a274c224c8f513bc7754d45618f66b72ab20323fd5cefe9b40ece039c4",
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "careNote": "L014 学名精确对应专门养护页，较大成体及底栖领域性不能省略。",
    "values": {
      "adult_size": "成年约 23–30 cm，属大型底栖异型。",
      "tank_size": "来源列最小约 284 L，实际更推荐单尾 ≥473 L 及足够底面积、高水流（非已审安全下限）。",
      "temperature": "26–30°C（家庭养护参考）。",
      "ph": "pH 6.0–7.5（家庭养护参考）。",
      "gh": "2–12 dGH（家庭养护参考）。",
      "group_size": "可单养；成熟后可能对其他底栖异型争地盘，不适合小缸多尾。",
      "temperament": "对同类及其他底栖鱼具有领地性，需要强流动、高溶氧和躲藏空间。"
    }
  },
  "sp_0118": {
    "speciesId": "sp_0118",
    "catalogScientificName": "Osteoglossum ferreirai",
    "nameZh": "黑龙鱼",
    "publisher": "Tropical Fish and Aquariums",
    "sourceUrl": "https://tropicalfishandaquariums.com/arowana/black-arowana/",
    "originalPageSHA256": "e4ff5e6e53e6953637f57f3abf8f1ae0ec37e887c0c3875018787ff65b41d2d5",
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "careNote": "专门来源最低列表与单尾长期建议存在 946L/1514L 差异；建议按较大值规划，不能伪称科学安全下限。",
    "values": {
      "adult_size": "成体约 61–81 cm，不可按幼鱼体长配置长期鱼缸。",
      "tank_size": "长期养护建议 ≥1514 L；同一来源最低表列 946 L，建议按更大空间规划并使用牢固盖板。",
      "temperature": "24–29°C（专门家庭养护参考）。",
      "ph": "pH 5.5–6.8（专门家庭养护参考）。",
      "gh": "1–8 dGH（专门家庭养护参考）。",
      "group_size": "推荐单养，成年个体对同类不友好，不能按群游鱼配置。",
      "temperament": "大型上层肉食鱼，会吞食小鱼且极易跳缸；不适合普通家庭鱼缸。"
    }
  },
  "sp_0117": {
    "speciesId": "sp_0117",
    "catalogScientificName": "Osteoglossum bicirrhosum",
    "nameZh": "银龙鱼",
    "publisher": "Tropical Fish and Aquariums",
    "sourceUrl": "https://tropicalfishandaquariums.com/arowana/silver-arowana/",
    "originalPageSHA256": "7b2f0a0c3014463c1506ef1d557a201660bbcf0060f908bc4456492e99ebf6cc",
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false,
    "careNote": "原目录来源缺少精确家庭养护身份范围；新增银龙鱼专门原件。认真区分同页 946L 低限及 1514L 长期建议，并注明大多数普通家庭不适合。",
    "values": {
      "adult_size": "成体约 61–91 cm，不能以幼鱼售价或身长判断适用性。",
      "tank_size": "长期养护建议 ≥1514 L；同一来源最低表列 946 L，需大缸底面积和牢固防跳盖板。",
      "temperature": "24–28°C（专门家庭养护参考）。",
      "ph": "pH 6.0–7.0（专门家庭养护参考）。",
      "gh": "2–10 dGH（专门家庭养护参考）。",
      "group_size": "来源推荐单养；成体与同类可能互斗，不能按一般群游鱼处理。",
      "temperament": "大型上层捕食者，会吞食可入口小鱼且易跳缸；普通家庭水族箱难以长期容纳。"
    }
  }
} as const;

/** Exact household care sources; preserve genuinely missing GH or social requirements. 
 * These are publisher reference values, not scientific or T2 approvals.
 */
export const sourceOnlyExactHouseholdCareBatch20261211 = {
  "sp_0127": {
    "speciesId": "sp_0127",
    "catalogScientificName": "Botia almorhae",
    "nameZh": "巴基斯坦鼠",
    "publisher": "Fishkeeping",
    "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=200",
    "originalPageSHA256": "7bdedb214400c20b03e76e370587620a1aa570c456dea1343372ff2b895b1a70",
    "careNote": "养护来源同时列出 Botia almorhae 和 B. lochata，鱼市贸易身份仍需按具体个体核对。来源250L/120cm长缸；AquaLog另有200L/至少5尾建议，不能将两者假定为相同养护条件。",
    "values": {
      "adult_size": "最大体长约15cm（原页 Maximum Size，非成年平均）。",
      "tank_size": "群体缸建议≥250L、缸长≥120cm，底砂和藏身处不可省略。",
      "temperature": "20–28°C（家庭养护参考）。",
      "ph": "pH 6.0–7.5（家庭养护参考）。",
      "gh": "2–12 dGH（家庭养护参考）。",
      "group_size": "来源建议至少4尾同养；其他来源建议≥5尾，须避免等级压制造成弱势鱼缺食。",
      "temperament": "通常较温和，但可能咬长鳍鱼，会捕食螺，群体有社会等级，需多个洞穴。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0122": {
    "speciesId": "sp_0122",
    "catalogScientificName": "Panaque nigrolineatus",
    "nameZh": "金线绿皮异型 L190",
    "publisher": "AquaLog",
    "sourceUrl": "https://www.aqualog.space/care/royal-pleco",
    "originalPageSHA256": "995ea75f90911db50ca320d4ed6675d0b31efe1a53bd755f28e25e054f6ccb4c",
    "careNote": "专门L190大型异型家养来源。AquaLog≥570L、Aquendium约400L，因条件与口径不同，本批显示较保守建议；并非已批准的最低安全阈值。",
    "values": {
      "adult_size": "成体约40cm（大型木食底栖异型）。",
      "tank_size": "来源建议单尾≥570L，需大型沉木、充分底面积和强过滤；另一来源约400L。",
      "temperature": "24–29°C（家庭养护参考）。",
      "ph": "pH 6.5–7.8（家庭养护参考）。",
      "gh": "4–20 dGH（家庭养护参考）。",
      "group_size": "来源建议单养（最低群体1尾），与其他大型异型可能争底层领地。",
      "temperament": "领地性较强，尤其对体型接近的底栖鱼；需要沉木、足够底面积和高过滤负载。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0123": {
    "speciesId": "sp_0123",
    "catalogScientificName": "Pterygoplichthys gibbiceps",
    "nameZh": "大帆女王异型 L165",
    "publisher": "AquaLog",
    "sourceUrl": "https://www.aqualog.space/care/sailfin-pleco",
    "originalPageSHA256": "0598f5c8bf186b92ef97de7dcd13fe4cf04c1fc6716cc1c912cccad45455fdb4",
    "careNote": "大型大帆异型家养来源。AquaLog建议≥760L而Aquendium约450L，保留该差异并展示保守建议；不是所有家庭鱼缸适用的安全下限。",
    "values": {
      "adult_size": "成体约45cm，幼体售卖时的尺寸不能代替成体。",
      "tank_size": "来源建议单尾≥760L，需大底面积和高负载过滤；另一来源约450L。",
      "temperature": "23–29°C（家庭养护参考）。",
      "ph": "pH 6.5–8.0（家庭养护参考）。",
      "gh": "4–25 dGH（家庭养护参考）。",
      "group_size": "来源建议单养（最低群体1尾），多尾需更大底面积及躲藏处。",
      "temperament": "对大型稳健缸友一般较温和，但排泄量大、成体体型大，可能与其他大型异型争领地。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0441": {
    "speciesId": "sp_0441",
    "catalogScientificName": "Gyrinocheilus aymonieri",
    "nameZh": "金苔鼠",
    "publisher": "Fishkeeping",
    "sourceUrl": "https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=126",
    "originalPageSHA256": "9d57b3a01f5e94ca222e462af8347c3783562111ca832a939d3032b1999fab97",
    "careNote": "专门家庭养护页强调成体领地性及吸附其他鱼的风险；没有明确最低群游数，不把‘成年攻击同类’推导成数值已审核的单养规定。",
    "values": {
      "adult_size": "最大体长约28cm（原页 Maximum Size）。",
      "tank_size": "来源建议≥250L、缸长≥48英寸（约122cm），需良好过滤和藏身处。",
      "temperature": "22–26°C（家庭养护参考）。",
      "ph": "pH 6.0–8.0（家庭养护参考）。",
      "gh": "5–20 dGH（家庭养护参考）。",
      "temperament": "幼鱼常被当作清藻工具出售；成体可能攻击、吸附缸友且对同类领地性强，不适合普通小缸混养。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0112": {
    "speciesId": "sp_0112",
    "catalogScientificName": "Poropanchax normani",
    "nameZh": "蓝眼灯",
    "publisher": "J&K Aquatics",
    "sourceUrl": "https://jnk-aquatics.co.uk/products/livestock/normans-lampeye-ml",
    "originalPageSHA256": "69a2051423b51f01054ae4f3f73314fa5f3ea213762cbb62bddc5f0a64b6013d",
    "careNote": "专门来源只给≥60cm最低缸长，不给最低升数，不能将60cm变成60L；GH只有≤15dGH上限，未提供下界。",
    "values": {
      "adult_size": "最大体长约4cm（来源 Maximum Size）。",
      "temperature": "22–26°C（家庭养护参考）。",
      "ph": "pH 6.5–7.5（家庭养护参考）。",
      "gh": "≤15 dGH（来源仅给上限，无可信最低数值）。",
      "group_size": "来源建议至少6尾同群，需足够的上层游泳空间。",
      "temperament": "温和、群居的上中层小型鱼；宜与体型相近、不会追咬的安静缸友同缸。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0026": {
    "speciesId": "sp_0026",
    "catalogScientificName": "Hypostomus plecostomus",
    "nameZh": "清道夫",
    "publisher": "AquaLog",
    "sourceUrl": "https://www.aqualog.space/care/common-pleco",
    "originalPageSHA256": "9c13d258b3437139c9cc85b43190814f53945ebc95175ec5310cfd4e8d61a5f9",
    "careNote": "‘清道夫’商品名也用于其他异型鱼；本数据只对应该学名。AquaLog≥700L而Aquendium约400L，两者建议口径不同。",
    "values": {
      "adult_size": "成体约45cm，不按幼鱼销售尺寸规划。",
      "tank_size": "来源建议单尾≥700L，需要强过滤和充足底面积；另有出版方约400L建议，不等于长期安全阈值。",
      "temperature": "22–30°C（专门家庭养护建议）。",
      "ph": "pH 6.5–8.0（家庭养护参考）。",
      "gh": "4–20 dGH（家庭养护参考）。",
      "group_size": "来源建议单养（最低群体1尾），多尾需要更大的领地空间。",
      "temperament": "成体有领地性，可能吸附或伤害游得慢的鱼；高排泄量，不适合小缸作清藻工具。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0039": {
    "speciesId": "sp_0039",
    "catalogScientificName": "Pseudogastromyzon fangi",
    "nameZh": "方氏拟腹吸鳅",
    "publisher": "TankBud",
    "sourceUrl": "https://tankbud.com/species/fangs-hillstream-loach",
    "originalPageSHA256": "c23f6ee9b6431ce7f6dfecd384f772bae21828cd0f64bc1b7f11b22d91fac2db",
    "careNote": "该同名家庭养护页支持六项，GH未给可直接使用的完整数值。Loaches Online给出硬度中等、最大12dH，但不能将其误当TankBud所写的完整GH适宜范围。",
    "values": {
      "adult_size": "来源成体约10cm（大型个体估计，并非刚购入幼体体长）。",
      "tank_size": "群体缸来源建议≥95L，以长底缸、平石藻膜、高溶氧和强水流为重。",
      "temperature": "18–24°C（专门溪流缸家庭养护参考）。",
      "ph": "pH 6.5–7.5（家庭养护参考）。",
      "group_size": "来源建议至少5尾同种群养，需多个觅食石面避免争抢。",
      "temperament": "一般温和；雄鱼可能争夺岩石位置，需高溶氧、稳定水流和充足躲藏。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0129": {
    "speciesId": "sp_0129",
    "catalogScientificName": "Zacco platypus",
    "nameZh": "宽鳍鱲",
    "publisher": "Aquario",
    "sourceUrl": "https://aquario.me/fish/common-zacco",
    "originalPageSHA256": "1072bfb01d1387977d4a2c43e52d9654ed9c37281d8821fcfd968fa3d621c417",
    "careNote": "两个同名家庭养护站对体长、缸容和是否应群养的推荐不一致，未计最低群体数量。Aquario建议≥200L，Fishkeep建议≥375L与长缸及群游；按冷凉溪流鱼保守规划。",
    "values": {
      "adult_size": "来源成体约13cm；另一家养指南约18cm，勿按小型灯科鱼处理。",
      "tank_size": "来源建议≥200L的冷凉高流速长缸；另一个家养来源建议≥375L及约150cm长缸，条件不完全相同。",
      "temperature": "18–22°C（冷水溪流养护参考）；另一来源15–20°C。",
      "ph": "pH 6.5–7.5（家庭养护参考）。",
      "gh": "5–15 dGH（来源家庭养护建议）；另一来源约3.03–8.96dGH。",
      "temperament": "游速快，成鱼可能捕食更小的鱼，不适合慢游鱼或高温热带群落。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0475": {
    "speciesId": "sp_0475",
    "catalogScientificName": "Rhodeus ocellatus",
    "nameZh": "高体鳑鲏",
    "publisher": "TankBud",
    "sourceUrl": "https://tankbud.com/species/rosy-bitterling",
    "originalPageSHA256": "f80ec23cffa85b85d2d9302ce4be9606e15f68839458d5400e3dc28837093411",
    "careNote": "TankBud同名家养页给6项；Fishkeep所列GH10–15部分依赖野外观测推算，不作为家庭GH新增字段。繁殖可能依赖活体淡水蚌，勿随意添加或放生。",
    "values": {
      "adult_size": "成体约8cm（家庭养护体型参考）。",
      "tank_size": "来源建议群养缸≥80L，需水草和冷凉富氧的长底缸。",
      "temperature": "18–24°C（家庭养护建议，避免长期26°C以上高温）。",
      "ph": "pH 6.5–7.5（家庭养护参考）。",
      "group_size": "来源建议至少6尾同种群养，繁殖季雄鱼可能争夺展示区。",
      "temperament": "通常温和，适合冷凉水小型群落；繁殖期雄鱼可能追逐同类。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0120": {
    "speciesId": "sp_0120",
    "catalogScientificName": "Gymnotus carapo",
    "nameZh": "圭亚那裸背电鳗（条纹刀鱼）",
    "publisher": "Seriously Fish",
    "sourceUrl": "https://www.seriouslyfish.com/species/gymnotus-carapo/",
    "originalPageSHA256": "9e9dc3de3f5a0bc7a5460559e4784d13cc1fb24f51b1fdbb2cdbb876588d1df5",
    "careNote": "Seriously Fish 精确 Gymnotus carapo 家庭养护页，最低180×60×60cm约648L、最大600mm SL、22–28°C、pH6.0–7.5、GH2–15、通常单养、夜间捕食。另有 Fishkeep 把野外观测值拟合成水族范围，不采用那份推算值。",
    "values": {
      "adult_size": "最大体长约60cm标准长（SL，不含尾鳍），不能使用销售幼体尺寸。",
      "tank_size": "建议至少180×60×60cm、约648L成熟大型缸（更大更好），需要大量暗处躲藏和稳定过滤。",
      "temperature": "22–28°C（家庭养护指南建议）。",
      "ph": "pH 6.0–7.5（家庭养护参考）。",
      "gh": "2–15 dGH（家庭养护参考）。",
      "group_size": "通常建议单养；同种之间有强领地冲突，多尾需要远超常规鱼缸空间。",
      "temperament": "夜行捕食性鱼，会吞食可入口的小鱼；与同种有领地冲突，需谨慎用铜剂药物。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0042": {
    "speciesId": "sp_0042",
    "catalogScientificName": "Pseudorasbora parva",
    "nameZh": "麦穗鱼",
    "publisher": "Einrichtungsbeispiele",
    "sourceUrl": "https://www.einrichtungsbeispiele.de/zierfische/asien-australien/pseudorasbora-parva-slnk.html",
    "originalPageSHA256": "220d67de10fb9806498c23f17c14cceb2d12373dce5c7bf04188bbdac3b685fb",
    "careNote": "德国专业鱼缸专页，建议最低300L/长120cm、pH6.5–7.5、GH2–15dGH、最大12cm。5–24°C为宽季节可饲养范围，约30°C短期耐受不是最佳恒温，不用于混养。缺乏独立最低群体数和性格枚举；Water Kiwoogi 的5+为模拟器结果，不计入本条。勿随意放生可能造成外来入侵。",
    "values": {
      "adult_size": "最大体长约12cm（来源最大值，非平均成鱼尺寸）。",
      "tank_size": "来源建议室内鱼缸≥300L、长度≥120cm，池塘配置另行考虑。",
      "temperature": "5–24°C（来源给宽季节饲养范围，并非适宜恒温点；短时约30°C不作推荐）。",
      "ph": "pH 6.5–7.5（家庭养护指南参考）。",
      "gh": "2–15 dGH（家庭养护指南参考）。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0051": {
    "speciesId": "sp_0051",
    "catalogScientificName": "Acrossocheilus fasciatus",
    "nameZh": "光唇鱼（Railway Barb）",
    "publisher": "Lotix Nature",
    "sourceUrl": "https://lotixnature.org/en/species/acrossocheilus-fasciatus",
    "originalPageSHA256": "982ebe05dd2423b7443bd90f3d66db98cfd6737006cec6a7d69d6af7324c070f",
    "careNote": "Lotix建议18–26°C、≥192L、同种≥5；TankBud另外建议16–24°C、六尾群体≥300L。对于家庭群养应优先采用较长、至少300L、强水流高溶氧的成熟缸；两个来源性格标签不完全一致，保留相应条件。",
    "values": {
      "adult_size": "来源成体约13.4–19.2cm，是大型溪流鱼，不按小型灯鱼空间估算。",
      "tank_size": "Lotix建议≥192L；TankBud对六尾小群建议≥300L。群养宜优先按较长的约300L高水流缸规划。",
      "temperature": "Lotix家养建议18–26°C，另一同学名来源16–24°C。避免持续高温、低溶氧。",
      "ph": "pH 6.5–7.5（专门家庭养护建议）。",
      "gh": "5–15 dGH（同学名家养资料数值，不是野外采样）。",
      "group_size": "Lotix建议至少5尾；TankBud建议至少6尾，应结合缸长与底层资源规划。",
      "temperament": "通常比较温和但游速快、抢食积极；来源分类标签称半攻击性而正文称温和，避免慢游或胆小缸友。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0040": {
    "speciesId": "sp_0040",
    "catalogScientificName": "Cobitis sinensis",
    "nameZh": "中华花鳅（Chinese Spiny Loach）",
    "publisher": "Lotix Nature",
    "sourceUrl": "https://lotixnature.org/en/species/cobitis-sinensis",
    "originalPageSHA256": "a92e04c6d4ba697a26d8a24d7f15a5311e71ed8e839c120c0145e888bef7f47f",
    "careNote": "Lotix同种家庭养护建议18–26°C、≥153L、群体≥3、pH6.5–7.5、GH5–15。TankBud另建议15–24°C、≥160L，并表示可单养或群养；来源建议之间的差异保留。饲养要用细沙底及足够底部空间。",
    "values": {
      "adult_size": "来源成体约10.7–15.3cm，按成鱼规划沙底与钻沙空间。",
      "tank_size": "Lotix推荐≥153L；同学名TankBud建议≥160L，还需长底面积与细沙。",
      "temperature": "Lotix家养建议18–26°C，TankBud为15–24°C；该鱼偏冷凉，不应套用高温热带鱼条件。",
      "ph": "pH 6.5–7.5（家庭养护来源建议）。",
      "gh": "5–15 dGH（来源明确GH，不是KH）。",
      "group_size": "Lotix建议至少3尾且大群更稳定；另一来源认为可单养，故这是家养建议而非强制安全下限。",
      "temperament": "温和的底栖钻沙鱼，需用细沙避免受伤，并与同温度的温和鱼混养。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  },
  "sp_0047": {
    "speciesId": "sp_0047",
    "catalogScientificName": "Tachysurus fulvidraco",
    "nameZh": "黄颡鱼（昂刺鱼）",
    "publisher": "Aquario",
    "sourceUrl": "https://aquario.me/fish/squeaking-orinoco-catfish",
    "originalPageSHA256": "c3b13b76303e17711314a5e03e8a026bd7c0163c3f159de3cbcbfb394f802b4e",
    "careNote": "Aquario网页学名与目录精确相符，但英文通用名写成Squeaking Orinoco Catfish，地理含义可疑；不推断地理产地。Aquario建议成体34cm、500L、16–27°C、pH6–7.5、GH5–19、可单养或大缸组养。Lotix建议345L及16–25°C，ScotCat描述同种领地冲突。",
    "values": {
      "adult_size": "成体约34cm，是大型底栖鲶鱼，不能按幼鱼体型规划。",
      "tank_size": "Aquario对1–2尾建议≥500L，需沙底、大躲避空间和强过滤；另有同种家养来源给≥345L。",
      "temperature": "16–27°C（专门家庭养护指南），另一来源建议16–25°C。",
      "ph": "pH 6.0–7.5（专门家庭养护参考）。",
      "gh": "5–19 dGH（明确为GH的家庭养护来源）。",
      "group_size": "可单养；在很大的缸里可少量与同种共养，但可能争底层领地，不属于强制群游鱼。",
      "temperament": "夜间活动，可能吞食体型小的缸友；同种繁殖期可能具有领地攻击性，不适合小型社区缸。"
    },
    "sourceScope": "exact_species_household_care",
    "publisherRights": "RIGHTS_NOT_ASSERTED_FACTS_ONLY",
    "sourceReview": "pending",
    "fieldAuthorityApproved": false,
    "compatibilityEligible": false
  }
} as const;

/** Display-level FAMILY care-water defaults for one species, not cultivar-specific facts.
 * All three original care pages are locally archived with their own SHA-256.
 * The tolerance range of fancy goldfish (4–25°C) is NOT the recommended range (15–23°C).
 * These values are NOT scientific Field Authority, T2 thresholds, or strict catalog coverage.
 * Keep morph size/tank/group/behaviour facts and verified scientific facts independent.
 */
export const sharedFamilyHouseholdWater20261211 = {
  'Poecilia reticulata': {
    publisher: 'AquaLog',
    sourceUrl: 'https://www.aqualog.space/care/guppy',
    originalPageSHA256: '85dc7788473ba237bdf26531a442dd9dc3ea26acea3afbed5a7749e8c1f5f3d6',
    origin: 'exact_home_care_species',
    values: {temperature:'22–28°C',ph:'pH 7.0–8.5',gh:'8–25 dGH'},
    recommendedVsTolerated: 'home_care_recommended_not_tolerance',
    notes: '普通孔雀鱼家庭养护建议，不能证明草尾、大耳或纯黑花色有独立硬阈值。',
  },
  'Pterophyllum scalare': {
    publisher: 'AquaLog',
    sourceUrl: 'https://www.aqualog.space/care/angelfish',
    originalPageSHA256: 'ca19ba144bd1ee5f393f26f85485f5fece2f0a4c37b1ce7344344a654ac8917b',
    origin: 'exact_home_care_species',
    values: {temperature:'24–30°C',ph:'pH 6.0–7.5',gh:'3–15 dGH'},
    recommendedVsTolerated: 'home_care_recommended_not_tolerance',
    notes: '普通神仙鱼 P. scalare 的家庭建议，不适用于埃及神仙 P. altum。',
  },
  fancyGoldfish: {
    publisher: 'Ornamental Aquatic Trade Association (OATA)',
    sourceUrl: 'https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-coldwater-fish/how-to-look-after-fancy-goldfish/',
    originalPageSHA256: '0b25b817c44ef314328b6544b06bbd5bd7fcfdb9ee5fef5e07e822ebbfdf0942',
    origin: 'defined_fancy_goldfish_form_group',
    values: {temperature:'15–23°C',ph:'pH 6.5–8.5',gh:'8–18 dGH'},
    recommendedVsTolerated: 'optimal_home_temperature_not_4_to_25_c_tolerance',
    notes: '仅短体、双尾的观赏型金鱼。OATA 列 4–25°C 为宽耐受，15–23°C 为适宜；草金/单尾不能套用。',
  },
} as const;
const documentedFancyGoldfishFormIds20261211: ReadonlySet<string> = new Set([
  'sp_0063','sp_0064','sp_0065','sp_0066','sp_0067','sp_0068',
  'sp_0150','sp_0180','sp_0348','sp_0349','sp_0350','sp_0351','sp_0386','sp_0387',
]);
/** Applies only as an attributed UI fallback. Never count these as direct cultivar fields. */
export const getSharedFamilyHouseholdWaterReference = (
  fish:{id:string;scientificName:string;identityReadyForCareReference:boolean},
  field:'temperature'|'ph'|'gh',
) => {
  if (!fish.identityReadyForCareReference) return null;
  const species=(fish.scientificName||'').trim();
  const base = species==='Poecilia reticulata'||species.startsWith('Poecilia reticulata var.')
    ? sharedFamilyHouseholdWater20261211['Poecilia reticulata']
    :species==='Pterophyllum scalare'||species.startsWith('Pterophyllum scalare var.')
      ? sharedFamilyHouseholdWater20261211['Pterophyllum scalare']
      :species.startsWith('Carassius auratus var.')&&documentedFancyGoldfishFormIds20261211.has(fish.id)
        ? sharedFamilyHouseholdWater20261211.fancyGoldfish
        :null;
  return base ? {
    value:base.values[field],publisher:base.publisher,url:base.sourceUrl,
    originalPageSHA256:base.originalPageSHA256,
    sourceScope:base.origin,
    evidenceMeaning:base.recommendedVsTolerated,
    note:base.notes,
    fieldAuthorityApproved:false as const,
    compatibilityEligible:false as const,
    strictMetricEligible:false as const,
  }:null;
};


