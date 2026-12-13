/**
 * AquaGuide T1, 2026-12-11 — original-species references for 21 IDENTITY-HELD fish.
 * Exact original HTML SHA and per-field text proofs:
 * evals/AQUA_T1_291_HELD_PARENT21_SOURCE_FACT_EXTRACTION_20261211.json
 * IMPORTANT: Atlas source-only projection. Does NOT approve taxonomic identity,
 * strain requirements, field authority, T2 compatibility or stocking safety.
 * Do not import into Domain / Reviewer. Display with an identity-pending label.
 */
import type { Next25HouseholdCareCandidate } from './catalogHouseholdCareBatch25Candidates20261211';

const sources = Object.freeze({
  "convict_parent": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/",
    "sha": "14acdfc415f8e46b4cc9affa9aa2eb6db03ff543701e61929257c3897d05b289",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 5–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约15cm（非品系平均体长）"
      }
    ]
  },
  "koi": {
    "sourceScientificName": null,
    "publisher": "Stonehouse Aquatics",
    "url": "https://stonehouseaquatics.co.uk/fish-guides/koi/",
    "sha": "2136b9e0b6ce0a254a72b749d28ad67393428730e694262130a9032860a98829",
    "fields": [
      {
        "field": "temperature",
        "value": "10–22°C（锦鲤原种池养参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.5–8.0（锦鲤原种参考）"
      },
      {
        "field": "adult_size",
        "value": "成体通常可达60cm以上（原种参考）"
      },
      {
        "field": "tank_size",
        "value": "成年锦鲤应使用大型户外池塘，非小型鱼缸"
      },
      {
        "field": "group_size",
        "value": "原种宜群养，需确保池塘容量"
      }
    ]
  },
  "l191": {
    "sourceScientificName": null,
    "publisher": "Welsfans",
    "url": "https://www.suedamerikafans.de/en/wels-datenbank/welsart/?art=281",
    "sha": "333d03cf7a182b9743f280b66fbdde0334373f518e7bd1defa4b7e544003926f",
    "fields": [
      {
        "field": "temperature",
        "value": "24–29°C（原种专业参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.0"
      },
      {
        "field": "tank_size",
        "value": "来源建议缸长至少150cm（非升数）"
      }
    ]
  },
  "gold_darmo": {
    "sourceScientificName": null,
    "publisher": "Welsfans",
    "url": "https://www.suedamerikafans.de/en/wels-datenbank/welsart/?art=21",
    "sha": "b2da55bc83b43a339b8a74f033ac8fb7beda2d31508abbf50ae16097db98963e",
    "fields": [
      {
        "field": "temperature",
        "value": "25–29°C（原种专业参考）"
      },
      {
        "field": "ph",
        "value": "pH 5.5–7.5"
      },
      {
        "field": "tank_size",
        "value": "来源建议缸长至少150cm（非升数）"
      }
    ]
  },
  "bloodfin": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/aphyocharax-anisitsi/",
    "sha": "44949dae74f6d9124a3bc3913b8e52665fff0e6f7655b0074a71394f190f2bcf",
    "fields": [
      {
        "field": "temperature",
        "value": "18–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 3–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约5.5cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥60×30cm（非缸容升数）"
      }
    ]
  },
  "emperor_tetra": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/nematobrycon-palmeri/",
    "sha": "dbc2f10f81171dbcb470d1210fec961c6314e94ecc9fc39b783345f76b52b426",
    "fields": [
      {
        "field": "temperature",
        "value": "23–27°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 5.0–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 1–12 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约4.2cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥90×30cm（非缸容升数）"
      }
    ]
  },
  "giant_gourami": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/osphronemus-goramy/",
    "sha": "986f31e2293514c4845bb154758c5d9282d4ad3e472238f3d62dcfc8cf0e6c20",
    "fields": [
      {
        "field": "temperature",
        "value": "20–30°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.5–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 5–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约70cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥183×61cm（非缸容升数）"
      }
    ]
  },
  "red_phantom": {
    "sourceScientificName": "Megalamphodus sweglesi",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/megalamphodus-sweglesi/",
    "sha": "259ebc3f7b2d1a393700017f2581cb99b6671b00fcde33951b30eba48530f2ec",
    "fields": [
      {
        "field": "temperature",
        "value": "20–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 4.5–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 1–12 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约3.5cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥80×30cm（非缸容升数）"
      }
    ]
  },
  "red_zebra": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/maylandia-estherae/",
    "sha": "c897e216de6f9723c97bf27f4c98fad5d2da040f0d01db0ef6abd46a8d8f0deb",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.6–8.8（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 10–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约13.5cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥120×38cm（非缸容升数）"
      }
    ]
  },
  "electric_blue_hap": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/sciaenochromis-fryeri/",
    "sha": "42470eb75e66271d6fde78f0fc068c8c3f87bbb8bfd378d2941ea1cffc7434cf",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.6–8.8（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 10–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约20cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥150×45cm（非缸容升数）"
      }
    ]
  },
  "livingstonii": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/nimbochromis-livingstonii/",
    "sha": "15da545173d104b28d1ccbcd97fbbaadc752b5fbb74344d8ebc679ea0f6821ba",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.6–8.8（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 10–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约25cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥120×45cm（非缸容升数）"
      }
    ]
  },
  "blue_channa": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/channa-andrao/",
    "sha": "7ef9ae51c6777685f9f5bf62dd19eeb7d6b854f84fba1a9dd646d15b1be6613e",
    "fields": [
      {
        "field": "temperature",
        "value": "14–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 2–20 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约11cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥80×30cm（非缸容升数）"
      }
    ]
  },
  "glass_bloodfin": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/prionobrama-filigera/",
    "sha": "23762a0605bec97cee20c1b256c33a667c1e50c000060b8f5b28a003ad95e5cb",
    "fields": [
      {
        "field": "temperature",
        "value": "23–27°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 0–30 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约6cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥60×38cm（非缸容升数）"
      }
    ]
  },
  "polka_dot_ray": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/potamotrygon-leopoldi/",
    "sha": "f39c88f5902cbcf3052ecf2f9d8957d257bafc12c73d45cb632f1a9ee604cfac",
    "fields": [
      {
        "field": "temperature",
        "value": "20–29°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 0–5 dGH（原种参考）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥240×90cm（非缸容升数）"
      }
    ]
  },
  "medaka": {
    "sourceScientificName": null,
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/oryzias-latipes/",
    "sha": "c0c88aa9925b3fae8c8f05a77b1f2e6d40b01cf1e3494351a5b3aea0122203f8",
    "fields": [
      {
        "field": "temperature",
        "value": "16–22°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.5–8.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 5–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约3.6cm（非品系平均体长）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥45×30cm（非缸容升数）"
      }
    ]
  }
});
/** Additional original-species behaviour excerpts; matched to archived page SHA.
 * See evals/AQUA_T1_291_HELD_PARENT21_BEHAVIOUR_PROOFS_20261211.json.
 * No fish identity or compatibility approval granted by these observations. */
const behaviourFields=Object.freeze({
  "convict_parent": [
    {
      "field": "group_size",
      "value": "原种通常成对饲养，繁殖期需给足空间"
    },
    {
      "field": "temperament",
      "value": "原种攻击性与领地性强，繁殖期尤其明显"
    }
  ],
  "bloodfin": [
    {
      "field": "group_size",
      "value": "原种建议至少6尾群游"
    },
    {
      "field": "temperament",
      "value": "原种较温和，但可能啄长鳍或行动缓慢的鱼"
    }
  ],
  "emperor_tetra": [
    {
      "field": "group_size",
      "value": "原种建议至少6尾，最好10尾及以上"
    },
    {
      "field": "temperament",
      "value": "原种通常温和、活跃"
    }
  ],
  "giant_gourami": [
    {
      "field": "temperament",
      "value": "原种会捕食小鱼，成体在空间不足时可能变得好斗"
    }
  ],
  "red_phantom": [
    {
      "field": "group_size",
      "value": "原种建议8–10尾以上，混合雌雄群游"
    },
    {
      "field": "temperament",
      "value": "原种整体温和"
    }
  ],
  "red_zebra": [
    {
      "field": "group_size",
      "value": "原种常用一雄多雌组合，需考虑领地和空间"
    },
    {
      "field": "temperament",
      "value": "原种相对强势，可能追逐其他慈鲷"
    }
  ],
  "electric_blue_hap": [
    {
      "field": "group_size",
      "value": "原种通常一雄配多雌，避免多雄争斗"
    },
    {
      "field": "temperament",
      "value": "原种体格强健，避免与太小或同色鱼混养"
    }
  ],
  "livingstonii": [
    {
      "field": "group_size",
      "value": "原种通常单养；繁殖时可一雄多雌"
    },
    {
      "field": "temperament",
      "value": "原种具有捕食性，可能吞食小鱼"
    }
  ],
  "blue_channa": [
    {
      "field": "group_size",
      "value": "原种成熟后通常成对或分别饲养，避免随意多雄混养"
    },
    {
      "field": "temperament",
      "value": "原种成熟期可能表现攻击性"
    }
  ],
  "glass_bloodfin": [
    {
      "field": "group_size",
      "value": "原种建议至少6–8尾群游"
    },
    {
      "field": "temperament",
      "value": "原种总体温和，同种雄鱼可能争斗"
    }
  ],
  "polka_dot_ray": [
    {
      "field": "group_size",
      "value": "原种单养或成对均需极大底面积"
    },
    {
      "field": "temperament",
      "value": "原种捕食性强，不适合与多数小型鱼混养"
    }
  ],
  "medaka": [
    {
      "field": "group_size",
      "value": "原种建议至少8尾群游"
    },
    {
      "field": "temperament",
      "value": "原种通常温和，但适宜水温条件不同于许多热带鱼"
    }
  ],
  "l191": [
    {
      "field": "group_size",
      "value": "专业编号来源建议小群养殖，也可以单养"
    }
  ],
  "gold_darmo": [
    {
      "field": "group_size",
      "value": "专业原种来源建议小群饲养，也允许单养"
    }
  ]
});

export const heldOriginalCareExpectedCatalog = Object.freeze({
  "sp_0021": {
    "catalogScientificName": "Amatitlania nigrofasciata var.",
    "sourceKey": "convict_parent",
    "expectedRefTaxon": "Amatitlania nigrofasciata"
  },
  "sp_0147": {
    "catalogScientificName": "Amatitlania nigrofasciata var. Blue",
    "sourceKey": "convict_parent",
    "expectedRefTaxon": "Amatitlania nigrofasciata"
  },
  "sp_0148": {
    "catalogScientificName": "Amatitlania nigrofasciata var. White",
    "sourceKey": "convict_parent",
    "expectedRefTaxon": "Amatitlania nigrofasciata"
  },
  "sp_0222": {
    "catalogScientificName": "Amatitlania nigrofasciata var. Jellybean",
    "sourceKey": "convict_parent",
    "expectedRefTaxon": "Amatitlania nigrofasciata"
  },
  "sp_0163": {
    "catalogScientificName": "Cyprinus carpio var. Kohaku",
    "sourceKey": "koi",
    "expectedRefTaxon": "Cyprinus carpio"
  },
  "sp_0182": {
    "catalogScientificName": "Panaque sp. L191",
    "sourceKey": "l191",
    "expectedRefTaxon": "Panaque sp. L191"
  },
  "sp_0282": {
    "catalogScientificName": "Parancistrus aurantiacus var. Gold",
    "sourceKey": "gold_darmo",
    "expectedRefTaxon": "Parancistrus aurantiacus"
  },
  "sp_0208": {
    "catalogScientificName": "Aphyocharax anisitsi var. Balloon",
    "sourceKey": "bloodfin",
    "expectedRefTaxon": "Aphyocharax anisitsi"
  },
  "sp_0340": {
    "catalogScientificName": "Aphyocharax anisitsi var. Balloon",
    "sourceKey": "bloodfin",
    "expectedRefTaxon": "Aphyocharax anisitsi"
  },
  "sp_0235": {
    "catalogScientificName": "Nematobrycon palmeri var. Platinum",
    "sourceKey": "emperor_tetra",
    "expectedRefTaxon": "Nematobrycon palmeri"
  },
  "sp_0248": {
    "catalogScientificName": "Osphronemus goramy var. Gold",
    "sourceKey": "giant_gourami",
    "expectedRefTaxon": "Osphronemus goramy"
  },
  "sp_0255": {
    "catalogScientificName": "Hyphessobrycon sweglesi var. Longfin",
    "sourceKey": "red_phantom",
    "expectedRefTaxon": "Hyphessobrycon sweglesi"
  },
  "sp_0263": {
    "catalogScientificName": "Maylandia estherae var. Albino",
    "sourceKey": "red_zebra",
    "expectedRefTaxon": "Maylandia estherae"
  },
  "sp_0264": {
    "catalogScientificName": "Sciaenochromis fryeri var. White",
    "sourceKey": "electric_blue_hap",
    "expectedRefTaxon": "Sciaenochromis fryeri"
  },
  "sp_0265": {
    "catalogScientificName": "Nimbochromis livingstonii var.",
    "sourceKey": "livingstonii",
    "expectedRefTaxon": "Nimbochromis livingstonii"
  },
  "sp_0286": {
    "catalogScientificName": "Channa andrao var. Super Blue",
    "sourceKey": "blue_channa",
    "expectedRefTaxon": "Channa andrao"
  },
  "sp_0412": {
    "catalogScientificName": "Channa andrao var. Red",
    "sourceKey": "blue_channa",
    "expectedRefTaxon": "Channa andrao"
  },
  "sp_0358": {
    "catalogScientificName": "Prionobrama filigera var.",
    "sourceKey": "glass_bloodfin",
    "expectedRefTaxon": "Prionobrama filigera"
  },
  "sp_0409": {
    "catalogScientificName": "Potamotrygon leopoldi var. Albino",
    "sourceKey": "polka_dot_ray",
    "expectedRefTaxon": "Potamotrygon leopoldi"
  },
  "sp_0410": {
    "catalogScientificName": "Potamotrygon leopoldi var. Eclipse",
    "sourceKey": "polka_dot_ray",
    "expectedRefTaxon": "Potamotrygon leopoldi"
  },
  "sp_0474": {
    "catalogScientificName": "Oryzias latipes var.",
    "sourceKey": "medaka",
    "expectedRefTaxon": "Oryzias latipes"
  }
});
export const heldOriginalSpeciesCareBatch21 = Object.freeze(Object.fromEntries(
  Object.entries(heldOriginalCareExpectedCatalog).map(([speciesId, meta]) => {
    const source = sources[meta.sourceKey as keyof typeof sources];
    return [speciesId,Object.freeze({
      speciesId,
      catalogScientificName:meta.catalogScientificName,
      evidenceScope:'identity_held_original_species_context',
      sourceReview:'pending' as const,fieldAuthorityApproved:false as const,compatibilityEligible:false as const,
      fields:Object.freeze([...source.fields, ...((behaviourFields as Readonly<Record<string,readonly {field:string;value:string}[]>>)[meta.sourceKey] || [])].map(f=>Object.freeze({        field:f.field,value:f.value,publisher:source.publisher,sourceUrl:source.url,
        sourcePageSHA256:source.sha,sourceScope:'original_species_or_related_form_context',
        sourceReview:'pending' as const,fieldAuthorityApproved:false as const,compatibilityEligible:false as const,
      }))),
    })];
  })
)) as Readonly<Record<string,Next25HouseholdCareCandidate>>;
