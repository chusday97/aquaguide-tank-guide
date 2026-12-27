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
    "conflictNotes": [
      "Original source is FishBase CC BY-NC 4.0, current noncommercial-only use; publisher credit and official source backlink required. Future commercial use needs separate clearance.",
      "Exact FishBase original HTML SHA-256 c44f5f0425af507db7e02efc5d088410352334e47f399d7799eb04a2a9102df0, verbatim pH range pH range: 5.0 - 6.0, validated against Production identity UUID c5151b88-56a2-43c0-9bdd-11ede91f4718 and the original Qwen independent Reviewer one-way request f27c435f433fb66f3c11f5d3c81cf1362c1946175adffcaad0833e1be5fd459d.",
      "Independent household-range secondary comparison used only to cross-check plausibility, not copied or licensed for republication; source-review batch SHA-256 edcaa6cbffe86edb0f6873e38fe5f1a3f8cd7742df08977b559c097cce9a1b5a.",
      "These endpoints are a CONSERVATIVE narrow household operating reference, NOT a complete pH tolerance range, breeding optimum, life-stage guarantee, or positive compatibility evidence."
    ],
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
    "conflictNotes": [
      "Original source is FishBase CC BY-NC 4.0, current noncommercial-only use; publisher credit and official source backlink required. Future commercial use needs separate clearance.",
      "Exact FishBase original HTML SHA-256 45abea5026d1d53f3282748bfba2ac1283697731f1d0bfbded1c5525dede3c49, verbatim pH range pH range: 6.0 - 6.5, validated against Production identity UUID cdfb578c-8e70-49de-9804-d15e82cab381 and the original Qwen independent Reviewer one-way request 208291a67dc980e7b79ef89506488ea7355cbc6ab7b6d8b5b97bbdf9ba804600.",
      "Independent household-range secondary comparison used only to cross-check plausibility, not copied or licensed for republication; source-review batch SHA-256 edcaa6cbffe86edb0f6873e38fe5f1a3f8cd7742df08977b559c097cce9a1b5a.",
      "These endpoints are a CONSERVATIVE narrow household operating reference, NOT a complete pH tolerance range, breeding optimum, life-stage guarantee, or positive compatibility evidence."
    ],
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
    "conflictNotes": [
      "Original source is FishBase CC BY-NC 4.0, current noncommercial-only use; publisher credit and official source backlink required. Future commercial use needs separate clearance.",
      "Exact FishBase original HTML SHA-256 f83996a112f95e6db610ef58418f0e796174ad8c05dbc0a920b0a1af8b78450e, verbatim pH range pH range: 6.0 - 7.0, validated against Production identity UUID 55d30555-2312-4f45-ad64-f15fee5dd6c3 and the original Qwen independent Reviewer one-way request e014e296f192f96caa8a7e7317b119127495d93af562e6f56ab67a5dc6702abf.",
      "Independent household-range secondary comparison used only to cross-check plausibility, not copied or licensed for republication; source-review batch SHA-256 edcaa6cbffe86edb0f6873e38fe5f1a3f8cd7742df08977b559c097cce9a1b5a.",
      "These endpoints are a CONSERVATIVE narrow household operating reference, NOT a complete pH tolerance range, breeding optimum, life-stage guarantee, or positive compatibility evidence."
    ],
    "reviewedAt": "2026-12-09T12:10:56.966Z"
  }
];
