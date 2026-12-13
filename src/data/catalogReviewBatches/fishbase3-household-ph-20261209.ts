import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Original Field Authority: three reviewed FishBase conservative pH ranges.
 * Noncommercial CC BY-NC 4.0 only; no broad aquarium tolerance implied.
 * Do not use a single pH fact as positive compatibility. */
const verifiedSources: CatalogEvidenceSource[] = [
  {
    "id": "fishbase-nc-home-ph-sp-0488-20261209",
    "title": "Boraras maculatus — FishBase species summary, pH range; noncommercial CC BY-NC 4.0",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Boraras-maculatus.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "fishbase-nc-home-ph-sp-0491-20261209",
    "title": "Trigonostigma espei — FishBase species summary, pH range; noncommercial CC BY-NC 4.0",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Trigonostigma-espei.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "fishbase-nc-home-ph-sp-0498-20261209",
    "title": "Trichopsis pumila — FishBase species summary, pH range; noncommercial CC BY-NC 4.0",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Trichopsis-pumila.html",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  }
];
export const fishbaseThreeHomePhVerifiedSourceIds = verifiedSources.map(s => s.id);
export const fishbaseThreeHomePhFieldReviews: CatalogFieldReview[] = [
  {
    "speciesId": "sp_0488",
    "field": "ph",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 5,
      "max": 6
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-ph-sp-0488-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed pH values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, breeding conditions, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T12:10:36.868Z"
  },
  {
    "speciesId": "sp_0491",
    "field": "ph",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 6,
      "max": 6.5
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-ph-sp-0491-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed pH values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, breeding conditions, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T12:10:46.651Z"
  },
  {
    "speciesId": "sp_0498",
    "field": "ph",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "min": 6,
      "max": 7
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "medium",
    "citationIds": [
      "fishbase-nc-home-ph-sp-0498-20261209"
    ],
    "conflictNotes": ["FishBase CC BY-NC 4.0, noncommercial-only. The reviewed pH values are a narrow household reference; include source attribution and backlink. They do not establish full tolerance, breeding conditions, or permission to stock or mix fish."],
    "reviewedAt": "2026-12-09T12:10:56.966Z"
  }
];