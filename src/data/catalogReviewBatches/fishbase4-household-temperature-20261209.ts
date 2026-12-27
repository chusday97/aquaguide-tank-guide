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
    "conflictNotes": [
      "Original noncommercial FishBase CC BY-NC 4.0 numeric source; FishBase credit and backward link mandatory on public display; commercial use requires separate review.",
      "Original archived FishBase HTML SHA-256 3ac7e2e10a0574aef099a950f7c56010ac1d9b9f57a21d6bdc7b70026e33b783 taxon Boraras brigittae, literal Tropical temperature 25-28°C; source verified with exact name and independently reviewed Production UUID 4436cfb8-5e1d-4a12-8116-09b9afe86e19.",
      "Original independent Reviewer qwen3.5:9b validated source and narrow home-care condition; task d31618bde48e9a88e1290d2ebf68fc22b8384628680d64f0c7ef36c102fc9534, response batch SHA-256 7d8f670ffdfa9ca572d6d4c1cddc3b8ba32c3352f6f6f376bd5f0cda6dc7961b.",
      "Range is a CONSERVATIVE home operating reference within a wider independently checked household temperature range; not the full tolerance, breeding optimum or unconditional welfare guarantee. Age/stage not verified; do not treat this single temperature fact as PairRule support or as permission to add a fish to any tank."
    ],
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
    "conflictNotes": [
      "Original noncommercial FishBase CC BY-NC 4.0 numeric source; FishBase credit and backward link mandatory on public display; commercial use requires separate review.",
      "Original archived FishBase HTML SHA-256 c44f5f0425af507db7e02efc5d088410352334e47f399d7799eb04a2a9102df0 taxon Boraras maculatus, literal Tropical temperature 24-26°C; source verified with exact name and independently reviewed Production UUID c5151b88-56a2-43c0-9bdd-11ede91f4718.",
      "Original independent Reviewer qwen3.5:9b validated source and narrow home-care condition; task e39e176211986bd01c045dc9d157a441f59e36d0285facaf755f0945e20014a0, response batch SHA-256 7d8f670ffdfa9ca572d6d4c1cddc3b8ba32c3352f6f6f376bd5f0cda6dc7961b.",
      "Range is a CONSERVATIVE home operating reference within a wider independently checked household temperature range; not the full tolerance, breeding optimum or unconditional welfare guarantee. Age/stage not verified; do not treat this single temperature fact as PairRule support or as permission to add a fish to any tank."
    ],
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
    "conflictNotes": [
      "Original noncommercial FishBase CC BY-NC 4.0 numeric source; FishBase credit and backward link mandatory on public display; commercial use requires separate review.",
      "Original archived FishBase HTML SHA-256 45abea5026d1d53f3282748bfba2ac1283697731f1d0bfbded1c5525dede3c49 taxon Trigonostigma espei, literal Tropical temperature 23-28°C; source verified with exact name and independently reviewed Production UUID cdfb578c-8e70-49de-9804-d15e82cab381.",
      "Original independent Reviewer qwen3.5:9b validated source and narrow home-care condition; task af2d91976e215a4439ba26d7eb6c523f6c1a9122b2fa1f55cf60c7d1437aa1b3, response batch SHA-256 7d8f670ffdfa9ca572d6d4c1cddc3b8ba32c3352f6f6f376bd5f0cda6dc7961b.",
      "Range is a CONSERVATIVE home operating reference within a wider independently checked household temperature range; not the full tolerance, breeding optimum or unconditional welfare guarantee. Age/stage not verified; do not treat this single temperature fact as PairRule support or as permission to add a fish to any tank."
    ],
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
    "conflictNotes": [
      "Original noncommercial FishBase CC BY-NC 4.0 numeric source; FishBase credit and backward link mandatory on public display; commercial use requires separate review.",
      "Original archived FishBase HTML SHA-256 f83996a112f95e6db610ef58418f0e796174ad8c05dbc0a920b0a1af8b78450e taxon Trichopsis pumila, literal Tropical temperature 25-28°C; source verified with exact name and independently reviewed Production UUID 55d30555-2312-4f45-ad64-f15fee5dd6c3.",
      "Original independent Reviewer qwen3.5:9b validated source and narrow home-care condition; task aac9e9ef2588e12eccfa228b781cf7b31c0c5d90e8fc86406a82bd0530998c2b, response batch SHA-256 7d8f670ffdfa9ca572d6d4c1cddc3b8ba32c3352f6f6f376bd5f0cda6dc7961b.",
      "Range is a CONSERVATIVE home operating reference within a wider independently checked household temperature range; not the full tolerance, breeding optimum or unconditional welfare guarantee. Age/stage not verified; do not treat this single temperature fact as PairRule support or as permission to add a fish to any tank."
    ],
    "reviewedAt": "2026-12-09T11:35:35.129Z"
  }
];
