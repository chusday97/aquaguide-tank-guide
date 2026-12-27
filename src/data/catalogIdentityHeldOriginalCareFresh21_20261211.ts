/**
 * AquaGuide T1 — 2026-12-11: 21 identity-held home fish, archived
 * original-species care for the atlas reference layer ONLY.
 * 15 HTML originals SHA-256 checked, 138 per-field excerpts with source links.
 * Excludes balloon/short-body adult-size assumptions, and disputed Heros/
 * Boehlkea/Geophagus trade identification. Historical genus aliases for
 * Hemichromis -> Rubricatochromis and Corydoras -> Osteogaster are sourced.
 * DO NOT import as taxonomic approval, Field Authority or T2 compatibility.
 * Source facts: evals/AQUA_T1_291_HELD21_PARENT_SOURCE_FIELD_PROOFS_20261211.json
 * IDs: evals/AQUA_T1_291_HELD21_TARGET_IDENTITY_MATCH_20261211.json
 */
import type { Next25HouseholdCareCandidate } from './catalogHouseholdCareBatch25Candidates20261211';

const sources=Object.freeze({
  "guppy": {
    "scientificName": "Poecilia reticulata",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/poecilia-reticulata/",
    "sha": "e253a2951ed801dd736663493731882aa37bebfa5a6d963329399fe83e860bbb",
    "fields": [
      {
        "field": "temperature",
        "value": "17–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.0–8.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 8–30 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约6cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少45×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种为群养鱼，建议合理配雌雄比例"
      },
      {
        "field": "temperament",
        "value": "原种通常温和、活跃"
      }
    ],
    "historicalTaxonAlias": null
  },
  "swordtail": {
    "scientificName": "Xiphophorus hellerii",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/xiphophorus-hellerii/",
    "sha": "2572ca1394da94bbf7250127531e620051b5107be38d9ee52d773e643fb9753c",
    "fields": [
      {
        "field": "temperature",
        "value": "16–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.0–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 10–25 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约14cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少120×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种宜群养，雄鱼在有限空间会形成等级关系"
      },
      {
        "field": "temperament",
        "value": "原种雄鱼可能争斗，应预留游泳空间"
      }
    ],
    "historicalTaxonAlias": null
  },
  "gold_tetra": {
    "scientificName": "Hemigrammus rodwayi",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/hemigrammus-rodwayi/",
    "sha": "eba27c999fcf36e59ee78c27e13eee7417bef930fb7f922e079d70e4d617056f",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 5.5–7.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 1–12 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约5.5cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少60×38cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种建议至少6尾，10尾以上更合适"
      },
      {
        "field": "temperament",
        "value": "原种温和、喜成群活动"
      }
    ],
    "historicalTaxonAlias": null
  },
  "jewel": {
    "scientificName": "Rubricatochromis bimaculatus",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/hemichromis-bimaculatus/",
    "sha": "f14a103df292baffc43dbecc6e79e0575523a7b52d74f4bd5fc69c8d716797c1",
    "fields": [
      {
        "field": "temperature",
        "value": "22–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–7.8（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 4–18 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约15cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少120×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种可配对，成对时需注意个体攻击与空间"
      },
      {
        "field": "temperament",
        "value": "原种繁殖期攻击性与领地性显著"
      }
    ],
    "historicalTaxonAlias": "Hemichromis bimaculatus"
  },
  "blue_acara": {
    "scientificName": "Andinoacara pulcher",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/andinoacara-pulcher/",
    "sha": "c91b933bd5a610f1246fee34922e8dbabcd36bf5dee4bee935bff7097c540fb7",
    "fields": [
      {
        "field": "group_size",
        "value": "原种可从6条幼鱼中自然配对，配对后分缸"
      },
      {
        "field": "temperament",
        "value": "原种相对温和，但成体会捕食能吞下的小型鱼"
      },
      {
        "field": "temperature",
        "value": "22–28°C（原种参考）"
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
        "value": "原种最大标准体长约15cm（球形品系不可直接套用）"
      }
    ],
    "historicalTaxonAlias": null
  },
  "lemon": {
    "scientificName": "Hyphessobrycon pulchripinnis",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/hyphessobrycon-pulchripinnis/",
    "sha": "22e8da02d2325d7a740dbcfd01a9870e7bf075335c0e263fe78ae667118a8fa6",
    "fields": [
      {
        "field": "temperature",
        "value": "20–28°C（原种参考）"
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
        "value": "原种最大标准体长约4cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少80×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种建议8–10尾以上混合雌雄群游"
      },
      {
        "field": "temperament",
        "value": "原种通常温和，群养更自然"
      }
    ],
    "historicalTaxonAlias": null
  },
  "molly": {
    "scientificName": "Poecilia sphenops",
    "publisher": "DSS Aquatics",
    "url": "https://dssaquatics.com/resources/species-profiles/poecilia-sphenops/",
    "sha": "ad72b35e618306478e2618649abd142aaf308dd0b67b3d6e6e005557579ae43c",
    "fields": [
      {
        "field": "temperature",
        "value": "21–28°C（原种家庭参考）"
      },
      {
        "field": "ph",
        "value": "pH 7.0–8.5（原种家庭参考）"
      },
      {
        "field": "gh",
        "value": "GH 15–30 dGH（原种家庭参考）"
      },
      {
        "field": "tank_size",
        "value": "原种小群建议20–30美制加仑"
      },
      {
        "field": "adult_size",
        "value": "原种雌鱼约4英寸、雄鱼约3英寸；球形品系另核"
      },
      {
        "field": "group_size",
        "value": "原种为群养活胎鱼，繁殖需控制雄雌比例"
      },
      {
        "field": "temperament",
        "value": "原种通常温和，适合相近硬水条件的鱼"
      }
    ],
    "historicalTaxonAlias": null
  },
  "firemouth": {
    "scientificName": "Thorichthys meeki",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/thorichthys-meeki/",
    "sha": "88b002f3d83b7215497eb1868cbe487dd5acf61cb0ac789b2f126465ef48a500",
    "fields": [
      {
        "field": "temperature",
        "value": "20–32°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.5–8.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 2–15 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约12cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少120×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种通常成对，繁殖时需预留领地"
      },
      {
        "field": "temperament",
        "value": "原种繁殖时具领地性"
      }
    ],
    "historicalTaxonAlias": null
  },
  "kuhli": {
    "scientificName": "Pangio kuhlii",
    "publisher": "DSS Aquatics",
    "url": "https://dssaquatics.com/resources/species-profiles/kuhli-loach/",
    "sha": "88ecb1089d00c30d04255f2ad7b540069c3d2fe43b72a3ffd4eb55cf9c366bc9",
    "fields": [
      {
        "field": "temperature",
        "value": "21–26°C（贸易复合群参考）"
      },
      {
        "field": "ph",
        "value": "pH 3.5–7.0（来源含野外范围，家庭饲养需谨慎）"
      },
      {
        "field": "gh",
        "value": "GH 0–8 dGH（原种贸易复合群参考）"
      },
      {
        "field": "adult_size",
        "value": "原种成体标准体长约10cm"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底≥60×30cm"
      },
      {
        "field": "group_size",
        "value": "原种贸易复合群建议至少5–6尾并设置躲避处"
      },
      {
        "field": "temperament",
        "value": "原种胆小、喜隐蔽，群养才更活跃"
      }
    ],
    "historicalTaxonAlias": null
  },
  "neon": {
    "scientificName": "Paracheirodon innesi",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/paracheirodon-innesi/",
    "sha": "72e4f4662f05f2cfa551c0a18aad1b271ef921d837e32b083d44c76c6cd30e36",
    "fields": [
      {
        "field": "temperature",
        "value": "21–25°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 4.0–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 1–12 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约3cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少60×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种建议至少8–10尾群游"
      },
      {
        "field": "temperament",
        "value": "原种通常温和"
      }
    ],
    "historicalTaxonAlias": null
  },
  "bronze_cory": {
    "scientificName": "Osteogaster aenea",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/corydoras-aeneus/",
    "sha": "9b8bee252eb48bde369b54cd09cbdae25dc89e99e207212e262139408ba8e0f3",
    "fields": [
      {
        "field": "temperature",
        "value": "21–27°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–8.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 2–15 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约7.5cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少80×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种建议至少4–6尾群养"
      },
      {
        "field": "temperament",
        "value": "原种通常温和、喜群体活动"
      }
    ],
    "historicalTaxonAlias": "Corydoras aeneus"
  },
  "apisto": {
    "scientificName": "Apistogramma cacatuoides",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/apistogramma-cacatuoides/",
    "sha": "c6d1f5458a746503152134bda889e5bc0f6ba26698885cbc3a726ead19606923",
    "fields": [
      {
        "field": "temperature",
        "value": "22–29°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 5.0–6.0（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 0–15 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种雄鱼最大标准体长约7.5cm、雌鱼约5cm（品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少60×30cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种适合成对，群养需更大水体"
      },
      {
        "field": "temperament",
        "value": "原种繁殖或护幼期间雌鱼可能具有强攻击性"
      }
    ],
    "historicalTaxonAlias": null
  },
  "channa": {
    "scientificName": "Channa aurantimaculata",
    "publisher": "Lotix Nature",
    "url": "https://lotixnature.org/en/species/channa-aurantimaculata",
    "sha": "d37707af64abf9395975dc5d02473a17cec7870a959f7573491bcc357e389a40",
    "fields": [
      {
        "field": "temperature",
        "value": "18–26°C（原种来源参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.5–7.5（原种来源参考）"
      },
      {
        "field": "gh",
        "value": "GH 5–15 dGH（原种来源参考）"
      },
      {
        "field": "adult_size",
        "value": "原种体长约25.3–36.2cm"
      },
      {
        "field": "tank_size",
        "value": "原种来源提供最低362L示例；雷龙需宽大加盖水体"
      },
      {
        "field": "group_size",
        "value": "来源列出原种可单养、成对或小群；实际混养需谨慎"
      }
    ],
    "historicalTaxonAlias": null
  },
  "peckoltia": {
    "scientificName": "Peckoltia compta",
    "publisher": "DSS Aquatics",
    "url": "https://dssaquatics.com/resources/species-profiles/peckoltia-compta/",
    "sha": "bbebf31f4f9f26b4ae3a3a3158dc02f4f819643a95c3dc47491915dfaa8790d4",
    "fields": [
      {
        "field": "temperature",
        "value": "24–28°C（L134 原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–7.4（L134 原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种成体约11–12cm"
      },
      {
        "field": "tank_size",
        "value": "原种参考约110L；实际以底面积和躲避洞穴为主"
      },
      {
        "field": "group_size",
        "value": "原种可以单养或小群，需设置独立躲避洞穴"
      },
      {
        "field": "temperament",
        "value": "原种总体较温和，但同类之间可能占领洞穴"
      }
    ],
    "historicalTaxonAlias": null
  },
  "oscar": {
    "scientificName": "Astronotus ocellatus",
    "publisher": "Seriously Fish",
    "url": "https://www.seriouslyfish.com/species/astronotus-ocellatus/",
    "sha": "9a8f9e5aa706c51baa938e3c8c9adf5a06f76bca0956d08bb07f54d1d4c48803",
    "fields": [
      {
        "field": "temperature",
        "value": "20–28°C（原种参考）"
      },
      {
        "field": "ph",
        "value": "pH 6.0–7.5（原种参考）"
      },
      {
        "field": "gh",
        "value": "GH 5–20 dGH（原种参考）"
      },
      {
        "field": "adult_size",
        "value": "原种最大标准体长约35cm（改良品系另核）"
      },
      {
        "field": "tank_size",
        "value": "原种建议缸底至少150×60cm（不是缸容升数）"
      },
      {
        "field": "group_size",
        "value": "原种可单养；成对或群养需更大空间"
      },
      {
        "field": "temperament",
        "value": "原种有捕食习性，不宜与体型过小鱼混养"
      }
    ],
    "historicalTaxonAlias": null
  }
});
export const heldFresh21ExpectedCatalog = Object.freeze({
  "sp_0245": {
    "catalogScientificName": "Poecilia reticulata var. Kohaku",
    "expectedRefTaxon": "Poecilia reticulata",
    "originalParentTaxon": "Poecilia reticulata",
    "sourceKey": "guppy",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0246": {
    "catalogScientificName": "Poecilia reticulata var. Albino Kohaku",
    "expectedRefTaxon": "Poecilia reticulata",
    "originalParentTaxon": "Poecilia reticulata",
    "sourceKey": "guppy",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0244": {
    "catalogScientificName": "Poecilia reticulata var. Yellow Grass",
    "expectedRefTaxon": "Poecilia reticulata",
    "originalParentTaxon": "Poecilia reticulata",
    "sourceKey": "guppy",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0158": {
    "catalogScientificName": "Xiphophorus hellerii var.",
    "expectedRefTaxon": "Xiphophorus hellerii",
    "originalParentTaxon": "Xiphophorus hellerii",
    "sourceKey": "swordtail",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0415": {
    "catalogScientificName": "Xiphophorus hellerii var. High Fin",
    "expectedRefTaxon": "Xiphophorus hellerii",
    "originalParentTaxon": "Xiphophorus hellerii",
    "sourceKey": "swordtail",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0212": {
    "catalogScientificName": "Hemigrammus rodwayi var.",
    "expectedRefTaxon": "Hemigrammus rodwayi",
    "originalParentTaxon": "Hemigrammus rodwayi",
    "sourceKey": "gold_tetra",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0339": {
    "catalogScientificName": "Hemigrammus rodwayi var. Gold",
    "expectedRefTaxon": "Hemigrammus rodwayi",
    "originalParentTaxon": "Hemigrammus rodwayi",
    "sourceKey": "gold_tetra",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0271": {
    "catalogScientificName": "Hemichromis bimaculatus var. Albino",
    "expectedRefTaxon": "Rubricatochromis bimaculatus",
    "originalParentTaxon": "Hemichromis bimaculatus",
    "sourceKey": "jewel",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0373": {
    "catalogScientificName": "Hemichromis bimaculatus var. Balloon",
    "expectedRefTaxon": "Rubricatochromis bimaculatus",
    "originalParentTaxon": "Hemichromis bimaculatus",
    "sourceKey": "jewel",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0372": {
    "catalogScientificName": "Andinoacara pulcher var. Balloon",
    "expectedRefTaxon": "Andinoacara pulcher",
    "originalParentTaxon": "Andinoacara pulcher",
    "sourceKey": "blue_acara",
    "fields": [
      "group_size",
      "temperament",
      "temperature",
      "ph",
      "gh"
    ]
  },
  "sp_0416": {
    "catalogScientificName": "Andinoacara pulcher var. Super Balloon",
    "expectedRefTaxon": "Andinoacara pulcher",
    "originalParentTaxon": "Andinoacara pulcher",
    "sourceKey": "blue_acara",
    "fields": [
      "group_size",
      "temperament",
      "temperature",
      "ph",
      "gh"
    ]
  },
  "sp_0141": {
    "catalogScientificName": "Hyphessobrycon pulchripinnis var.",
    "expectedRefTaxon": "Hyphessobrycon pulchripinnis",
    "originalParentTaxon": "Hyphessobrycon pulchripinnis",
    "sourceKey": "lemon",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0142": {
    "catalogScientificName": "Poecilia sphenops var.",
    "expectedRefTaxon": "Poecilia sphenops",
    "originalParentTaxon": "Poecilia sphenops",
    "sourceKey": "molly",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0211": {
    "catalogScientificName": "Thorichthys meeki var.",
    "expectedRefTaxon": "Thorichthys meeki",
    "originalParentTaxon": "Thorichthys meeki",
    "sourceKey": "firemouth",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0210": {
    "catalogScientificName": "Pangio kuhlii var.",
    "expectedRefTaxon": "Pangio kuhlii",
    "originalParentTaxon": "Pangio kuhlii",
    "sourceKey": "kuhli",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0206": {
    "catalogScientificName": "Paracheirodon innesi var. Diamond",
    "expectedRefTaxon": "Paracheirodon innesi",
    "originalParentTaxon": "Paracheirodon innesi",
    "sourceKey": "neon",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0232": {
    "catalogScientificName": "Corydoras aeneus var. Platinum",
    "expectedRefTaxon": "Osteogaster aenea",
    "originalParentTaxon": "Corydoras aeneus",
    "sourceKey": "bronze_cory",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0273": {
    "catalogScientificName": "Apistogramma cacatuoides var. Super Red",
    "expectedRefTaxon": "Apistogramma cacatuoides",
    "originalParentTaxon": "Apistogramma cacatuoides",
    "sourceKey": "apisto",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0285": {
    "catalogScientificName": "Channa aurantimaculata var. Gold",
    "expectedRefTaxon": "Channa aurantimaculata",
    "originalParentTaxon": "Channa aurantimaculata",
    "sourceKey": "channa",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "adult_size",
      "tank_size",
      "group_size"
    ]
  },
  "sp_0376": {
    "catalogScientificName": "Peckoltia compta var. Super Gold",
    "expectedRefTaxon": "Peckoltia compta",
    "originalParentTaxon": "Peckoltia compta",
    "sourceKey": "peckoltia",
    "fields": [
      "temperature",
      "ph",
      "adult_size",
      "tank_size",
      "group_size",
      "temperament"
    ]
  },
  "sp_0374": {
    "catalogScientificName": "Astronotus ocellatus var. Balloon",
    "expectedRefTaxon": "Astronotus ocellatus",
    "originalParentTaxon": "Astronotus ocellatus",
    "sourceKey": "oscar",
    "fields": [
      "temperature",
      "ph",
      "gh",
      "tank_size",
      "group_size",
      "temperament"
    ]
  }
});
export const heldOriginalSpeciesCareFresh21 = Object.freeze(Object.fromEntries(
  Object.entries(heldFresh21ExpectedCatalog).map(([speciesId,meta])=>{
    const source=sources[meta.sourceKey as keyof typeof sources];
    return [speciesId,Object.freeze({
      speciesId,catalogScientificName:meta.catalogScientificName,
      evidenceScope:'identity_held_original_species_context',
      sourceReview:'pending' as const,fieldAuthorityApproved:false as const,
      compatibilityEligible:false as const,
      fields:Object.freeze(source.fields.filter(f=>(meta.fields as readonly string[]).includes(f.field)).map(f=>Object.freeze({
        field:f.field,value:f.value,publisher:source.publisher,
        sourceUrl:source.url,sourcePageSHA256:source.sha,
        sourceScope:'original_species_or_related_form_context',
        sourceReview:'pending' as const,fieldAuthorityApproved:false as const,
        compatibilityEligible:false as const,
      }))),
    })];
  })
)) as Readonly<Record<string,Next25HouseholdCareCandidate>>;
