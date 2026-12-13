/**
 * Aqua T1: reproducible FishBase 2025-04 STOCKS candidate facts (not care approvals).
 * Source: https://data.source.coop/cboettig/fishbase/fb/v25.04/parquet/stocks.parquet
 * Verified SHA256: f1a2dbf678544f14347045e3cc0efd10c01a33a484b98cb625f95d039d53e34c
 * FishBase.org Team, CC BY-NC 4.0, non-commercial attribution / per-species links.
 * Match: 2026 taxonomy accepted EXACT, unique Aqua record, unique source stock/range.
 * Each environment/reported range is NOT a captive target, minimum, T2 eligibility
 * or independent scientific reviewer approval.
 */
export const fishBaseStocksV2504SourceOnlyCandidates = {
  "sp_0013": {
    "scientificName": "Otocinclus vittatus",
    "fishBaseSpecCode": 50462,
    "fields": {
      "gh": {
        "min": 2.0,
        "max": 18.0,
        "refNo": 2059,
        "stockCode": 42166
      }
    }
  },
  "sp_0026": {
    "scientificName": "Hypostomus plecostomus",
    "fishBaseSpecCode": 3057,
    "fields": {
      "ph": {
        "min": 6.2,
        "max": 8.2,
        "refNo": 2060,
        "stockCode": 3253
      },
      "temperature": {
        "min": 20.0,
        "max": 28.0,
        "refNo": 2060,
        "stockCode": 3253
      }
    }
  },
  "sp_0042": {
    "scientificName": "Pseudorasbora parva",
    "fishBaseSpecCode": 4691,
    "fields": {
      "temperature": {
        "min": 5.0,
        "max": 22.0,
        "refNo": 2060,
        "stockCode": 4909
      }
    }
  },
  "sp_0112": {
    "scientificName": "Poropanchax normani",
    "fishBaseSpecCode": 2462,
    "fields": {
      "ph": {
        "min": 6.5,
        "max": 7.2,
        "refNo": 31267,
        "stockCode": 2656
      },
      "temperature": {
        "min": 22.0,
        "max": 26.0,
        "refNo": 2059,
        "stockCode": 2656
      }
    }
  },
  "sp_0118": {
    "scientificName": "Osteoglossum ferreirai",
    "fishBaseSpecCode": 8117,
    "fields": {
      "temperature": {
        "min": 24.0,
        "max": 30.0,
        "refNo": 1672,
        "stockCode": 8428
      }
    }
  },
  "sp_0122": {
    "scientificName": "Panaque nigrolineatus",
    "fishBaseSpecCode": 12216,
    "fields": {
      "gh": {
        "min": 2.0,
        "max": 15.0,
        "refNo": 13371,
        "stockCode": 12542
      },
      "ph": {
        "min": 6.5,
        "max": 7.5,
        "refNo": 13371,
        "stockCode": 12542
      },
      "temperature": {
        "min": 22.0,
        "max": 26.0,
        "refNo": 1672,
        "stockCode": 12542
      }
    }
  },
  "sp_0123": {
    "scientificName": "Pterygoplichthys gibbiceps",
    "fishBaseSpecCode": 12219,
    "fields": {
      "gh": {
        "min": 5.0,
        "max": 19.0,
        "refNo": 30491,
        "stockCode": 12545
      },
      "ph": {
        "min": 6.0,
        "max": 8.0,
        "refNo": 30491,
        "stockCode": 12545
      },
      "temperature": {
        "min": 23.0,
        "max": 27.0,
        "refNo": 1672,
        "stockCode": 12545
      }
    }
  },
  "sp_0475": {
    "scientificName": "Rhodeus ocellatus",
    "fishBaseSpecCode": 4784,
    "fields": {
      "gh": {
        "min": 10.0,
        "max": 15.0,
        "refNo": 2060,
        "stockCode": 5008
      },
      "temperature": {
        "min": 18.0,
        "max": 24.0,
        "refNo": 2060,
        "stockCode": 5008
      }
    }
  }
} as const;
