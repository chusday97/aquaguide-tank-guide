import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Original T1 Field Authority: four exact-species conservative temperature references.
 * FishBase CC BY-NC 4.0 for the CURRENT NONCOMMERCIAL project only.
 * Never infer pH/GH, all-care completion, life stage or positive mix decisions. */
const verifiedSources: CatalogEvidenceSource[] = [
  {
    "id": "fishbase-nc-home-temp-sp-0487-20261209",
    "title": "Boraras brigittae — FishBase species summary, Tropical temperature range",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Boraras-brigittae.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "fishbase-nc-home-temp-sp-0488-20261209",
    "title": "Boraras maculatus — FishBase species summary, Tropical temperature range",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Boraras-maculatus.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "fishbase-nc-home-temp-sp-0491-20261209",
    "title": "Trigonostigma espei — FishBase species summary, Tropical temperature range",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Trigonostigma-espei.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "fishbase-nc-home-temp-sp-0498-20261209",
    "title": "Trichopsis pumila — FishBase species summary, Tropical temperature range",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Trichopsis-pumila.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  }
];

export const fishbaseFourCareTempVerifiedSourceIds = verifiedSources.map(s => s.id);
export const fishbaseFourCareTempFieldReviews: CatalogFieldReview[] = [
  {
    "speciesId": "sp_0487",
    "field": "temperature",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 25,
      "max": 28
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-temp-sp-0487-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed temperature values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, life-stage needs, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T11:35:08.645Z"
  },
  {
    "speciesId": "sp_0488",
    "field": "temperature",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 24,
      "max": 26
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-temp-sp-0488-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed temperature values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, life-stage needs, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T11:35:17.017Z"
  },
  {
    "speciesId": "sp_0491",
    "field": "temperature",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 23,
      "max": 28
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-temp-sp-0491-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed temperature values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, life-stage needs, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T11:35:26.917Z"
  },
  {
    "speciesId": "sp_0498",
    "field": "temperature",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 25,
      "max": 28
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-temp-sp-0498-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed temperature values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, life-stage needs, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T11:35:35.129Z"
  }
];