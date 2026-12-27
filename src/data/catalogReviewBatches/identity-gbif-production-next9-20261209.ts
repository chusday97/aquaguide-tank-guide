import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Original Field Authority: reviewed identity only. Same Production UUID and
 * independently verified GBIF source that the original Reviewer validated.
 * NO husbandry facts are approved or inherited. */
const verifiedIdentitySources: CatalogEvidenceSource[] = [
  {
    "id": "gbif-strict-accepted-2366590-20261209",
    "title": "Boraras maculatus — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2366590",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2366593-20261209",
    "title": "Boraras urophthalmoides — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2366593",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2366584-20261209",
    "title": "Boraras merah — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2366584",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2367616-20261209",
    "title": "Trigonostigma espei — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2367616",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2363249-20261209",
    "title": "Microdevario kubotai — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2363249",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2362708-20261209",
    "title": "Danio margaritatus — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2362708",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2362710-20261209",
    "title": "Danio erythromicron — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2362710",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-2411747-20261209",
    "title": "Pseudomugil gertrudae — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/2411747",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  },
  {
    "id": "gbif-strict-accepted-5211204-20261209",
    "title": "Trichopsis pumila — GBIF Backbone Taxonomy exact accepted species",
    "publisher": "GBIF Secretariat",
    "url": "https://www.gbif.org/species/5211204",
    "sourceType": "professional_association",
    "reviewStatus": "reviewed"
  }
];

export const gbifProductionNext9VerifiedSourceIds = verifiedIdentitySources.map(source => source.id);

export const gbifProductionNext9IdentityFieldReviews: CatalogFieldReview[] = [
  {
    "speciesId": "sp_0488",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Boraras maculatus",
      "baseSpeciesKey": "Boraras maculatus",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2366590-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0488 UUID c5151b88-56a2-43c0-9bdd-11ede91f4718 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2366590 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 567a055579a60b1dce3c8991017e5033a78849eeb479b29017da42c0eed91eda; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:14:26.247Z"
  },
  {
    "speciesId": "sp_0489",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Boraras urophthalmoides",
      "baseSpeciesKey": "Boraras urophthalmoides",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2366593-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0489 UUID f6306097-b1c7-4e10-80a4-27a6c317b658 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2366593 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 4b7e8d4cb5c106681b15ab5f83536cf911acf5fa609250fa59ed28c4571d85d0; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:15:08.571Z"
  },
  {
    "speciesId": "sp_0490",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Boraras merah",
      "baseSpeciesKey": "Boraras merah",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2366584-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0490 UUID 883cf368-83a4-48b4-9bea-54d5440b84bf at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2366584 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task fa38aefce787b3ccbde5d7ff04d80ead37d6d8d768a752325f5de6b21b9ac4ab; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:15:22.444Z"
  },
  {
    "speciesId": "sp_0491",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Trigonostigma espei",
      "baseSpeciesKey": "Trigonostigma espei",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2367616-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0491 UUID cdfb578c-8e70-49de-9804-d15e82cab381 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2367616 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 04658d3c8e5920fcdd485eb4856ca63a8d3c8fe8a868d6b541ff576f010a7d05; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:15:36.449Z"
  },
  {
    "speciesId": "sp_0492",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Microdevario kubotai",
      "baseSpeciesKey": "Microdevario kubotai",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2363249-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0492 UUID 613eac9d-6205-4aae-8f2c-8c76da9360c3 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2363249 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 353b2379decb3834cc3c1327f1c1b009537b5ba8e581dd8468462837c1fb5c84; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:15:49.708Z"
  },
  {
    "speciesId": "sp_0493",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Danio margaritatus",
      "baseSpeciesKey": "Danio margaritatus",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2362708-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0493 UUID 7fd1d20b-3742-4d1d-90fd-88cda9d2bcf5 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2362708 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task abb06c3e9f62857e7ae981c92e101c66fb3a945303a3c5f5c27e8e4e9f5ba427; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:16:03.786Z"
  },
  {
    "speciesId": "sp_0494",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Danio erythromicron",
      "baseSpeciesKey": "Danio erythromicron",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2362710-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0494 UUID e53b0957-9df6-4eda-bff5-5b01ccd6df13 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2362710 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task f67616799c9f23d5fcf25d7b67057cd33e1eec2ff6e587f9cbf1257fd8f0ecc1; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:16:16.485Z"
  },
  {
    "speciesId": "sp_0495",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Pseudomugil gertrudae",
      "baseSpeciesKey": "Pseudomugil gertrudae",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-2411747-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0495 UUID 98236f03-9eaa-41b8-b647-b3e2c69223e9 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 2411747 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 4cde0b7c6ad054bc3d887572b4ea9258d4ef8ec6116b476be5c23ba65ee57ab5; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:16:29.691Z"
  },
  {
    "speciesId": "sp_0498",
    "field": "identity",
    "usageScope": "husbandry_decision",
    "proposedValue": {
      "scientificName": "Trichopsis pumila",
      "baseSpeciesKey": "Trichopsis pumila",
      "variantKey": null
    },
    "status": "reviewed",
    "resolution": "supported",
    "confidence": "high",
    "citationIds": [
      "gbif-strict-accepted-5211204-20261209"
    ],
    "conflictNotes": [
      "Exact original Production species record sp_0498 UUID 55d30555-2312-4f45-ad64-f15fee5dd6c3 at version 1; does not identify physical specimens or trade strain.",
      "GBIF accepted exact species backbone usageKey 5211204 from immutable archived source SHA 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a; GBIF CC BY 4.0 attribution.",
      "Original independent Reviewer qwen3.5:9b: taxonomySupport=supported, catalogObjectBinding=supported, one-way task 0fe69f8bf05996c4dae546d8106100643a241ebb2e22942f41b9cbfc57fd8bad; source receipts SHA b2c1a3ab3927019f2c7b82cdad345dc76f1eb79fc2bfe0d28444657b3815086f.",
      "Separate Field Authority signs only scientific taxon identity; water, temperature, pH, GH, adult size, minimum tank, shoaling, temperament, diet, stocking and PairRules remain unapproved."
    ],
    "reviewedAt": "2026-12-09T11:16:42.942Z"
  }
];
