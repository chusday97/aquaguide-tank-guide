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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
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
    "conflictNotes": ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
    "reviewedAt": "2026-12-09T11:16:42.942Z"
  }
];