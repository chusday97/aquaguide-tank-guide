import type { CatalogEvidenceSource } from '../../packages/contracts/src';

/** Identity candidates only. Existing reviewed field authority is NOT inherited. */
export type PendingHouseholdSpeciesIdentityCandidate = {
  candidateKey: string;
  catalogSpeciesId: null;
  acceptedScientificName: string;
  candidateChineseDisplayName: string | null;
  scientificAliasesToNormalize: string[];
  suggestedLegacyCategory: string;
  identityStatus: 'unmatched';
  reviewStatus: 'draft';
  fieldAuthorityStatus: 'not_reviewed';
  evidenceScope: 'taxonomic_identity_only';
  publicDisplayEligible: false;
  compatibilityEligible: false;
  careFields: {
    temperatureC: null; ph: null; ghDgh: null; adultLengthCm: null;
    minimumTankLiters: null; groupSize: null; behavior: null; diet: null;
  };
  identitySourceCandidates: CatalogEvidenceSource[];
};

/** The existing source contract has no taxonomy-only enum; its sourceType
 * stays curated_husbandry for compatibility, but this scope is IDENTITY ONLY. */
const identitySourceSeeds: Array<{
  scientificName: string;
  chineseDisplayName: string | null;
  aliases: string[];
  category: string;
  publisher: string;
  url: string;
}> = [
  {
    "scientificName": "Boraras brigittae",
    "chineseDisplayName": "辣椒灯",
    "aliases": [
      "Rasbora urophthalma brigittae"
    ],
    "category": "灯科鱼",
    "publisher": "California Academy of Sciences",
    "url": "https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?genus=Boraras&tbl=species"
  },
  {
    "scientificName": "Boraras maculatus",
    "chineseDisplayName": null,
    "aliases": [
      "Rasbora maculata"
    ],
    "category": "灯科鱼",
    "publisher": "FishBase",
    "url": "https://fishbase.se/summary/10879"
  },
  {
    "scientificName": "Boraras urophthalmoides",
    "chineseDisplayName": null,
    "aliases": [
      "Rasbora urophthalma"
    ],
    "category": "灯科鱼",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/boraras-urophthalmoides.html"
  },
  {
    "scientificName": "Boraras merah",
    "chineseDisplayName": null,
    "aliases": [],
    "category": "灯科鱼",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Boraras-merah.html"
  },
  {
    "scientificName": "Trigonostigma espei",
    "chineseDisplayName": "小三角灯",
    "aliases": [
      "Rasbora espei"
    ],
    "category": "灯科鱼",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/trigonostigma-espei.html"
  },
  {
    "scientificName": "Microdevario kubotai",
    "chineseDisplayName": "绿晶灯",
    "aliases": [
      "Microrasbora kubotai"
    ],
    "category": "灯科鱼",
    "publisher": "FishBase",
    "url": "https://www.fishbase.org/summary/58581"
  },
  {
    "scientificName": "Danio margaritatus",
    "chineseDisplayName": "银河斑马",
    "aliases": [
      "Celestichthys margaritatus"
    ],
    "category": "鱼类",
    "publisher": "FishBase",
    "url": "https://fishbase.org/summary/Danio_margaritatus.html"
  },
  {
    "scientificName": "Danio erythromicron",
    "chineseDisplayName": null,
    "aliases": [
      "Microrasbora erythromicron",
      "Celestichthys erythromicron"
    ],
    "category": "鱼类",
    "publisher": "FishBase",
    "url": "https://fishbase.org/summary/Danio_erythromicron.html"
  },
  {
    "scientificName": "Pseudomugil gertrudae",
    "chineseDisplayName": null,
    "aliases": [],
    "category": "鱼类",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Pseudomugil-gertrudae.html"
  },
  {
    "scientificName": "Hoplisoma habrosum",
    "chineseDisplayName": null,
    "aliases": [
      "Corydoras habrosus"
    ],
    "category": "鲶鱼/异型",
    "publisher": "California Academy of Sciences",
    "url": "https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?spid=24946"
  },
  {
    "scientificName": "Hoplisoma sterbai",
    "chineseDisplayName": "斯特拜鼠",
    "aliases": [
      "Corydoras sterbai"
    ],
    "category": "鲶鱼/异型",
    "publisher": "California Academy of Sciences",
    "url": "https://researcharchive.calacademy.org/research/ichthyology/catalog/fishcatget.asp?spid=4911"
  },
  {
    "scientificName": "Trichopsis pumila",
    "chineseDisplayName": null,
    "aliases": [
      "Trichopsis pumilus"
    ],
    "category": "慈鲷/斗鱼",
    "publisher": "FishBase",
    "url": "https://www.fishbase.se/summary/Trichopsis_pumila.html"
  },
  {
    "scientificName": "Poecilia wingei",
    "chineseDisplayName": "安德勒孔雀鱼",
    "aliases": [],
    "category": "胎生鳉",
    "publisher": "GBIF",
    "url": "https://www.gbif.org/taxon/4KSG7"
  },
  {
    "scientificName": "Trichogaster lalius",
    "chineseDisplayName": "丽丽鱼",
    "aliases": [],
    "category": "慈鲷/斗鱼",
    "publisher": "GBIF",
    "url": "https://www.gbif.org/taxon/58CG7"
  }];

export const pendingHouseholdSpeciesIdentityCandidates: PendingHouseholdSpeciesIdentityCandidate[] =
  identitySourceSeeds.map((seed, index) => ({
    candidateKey: `aqua_candidate_20261208_${String(index + 1).padStart(2, '0')}`,
    catalogSpeciesId: null,
    acceptedScientificName: seed.scientificName,
    candidateChineseDisplayName: seed.chineseDisplayName,
    scientificAliasesToNormalize: [...seed.aliases],
    suggestedLegacyCategory: seed.category,
    identityStatus: 'unmatched',
    reviewStatus: 'draft',
    fieldAuthorityStatus: 'not_reviewed',
    evidenceScope: 'taxonomic_identity_only',
    publicDisplayEligible: false,
    compatibilityEligible: false,
    careFields: {
      temperatureC: null, ph: null, ghDgh: null, adultLengthCm: null,
      minimumTankLiters: null, groupSize: null, behavior: null, diet: null,
    },
    identitySourceCandidates: [{
      id: `catalog-identity-candidate-${seed.scientificName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-20261208`,
      title: `${seed.scientificName} identity source (no approved care fields)`,
      publisher: seed.publisher,
      url: seed.url,
      sourceType: 'curated_husbandry',
      reviewStatus: 'draft',
    }],
  }));

export const getPendingHouseholdSpeciesIdentityCandidate = (key: string) =>
  pendingHouseholdSpeciesIdentityCandidates.find(item => item.candidateKey === key) ?? null;

const normalizeIdentity = (value: string) => value.trim().toLocaleLowerCase().replace(/\s+/g, ' ');

/** This lookup is for original T1 review only, not public catalog or stocking. */
export const matchPendingHouseholdSpeciesIdentityCandidates = (text: string) => {
  const target = normalizeIdentity(text);
  if (!target) return [];
  return pendingHouseholdSpeciesIdentityCandidates.filter(item =>
    [item.acceptedScientificName, ...item.scientificAliasesToNormalize,
      ...(item.candidateChineseDisplayName ? [item.candidateChineseDisplayName] : [])]
      .some(alias => normalizeIdentity(alias) === target));
};


/**
 * Catalog12 new-species numbering: propose canonical sp_XXXX keys from a
 * COMPLETE, freshly observed catalog snapshot. Existing Aqua public species
 * use this same key namespace; older catalog12-identity-XX values were
 * isolated HTTP/PG test keys, never canonical production IDs.
 *
 * A proposal is neither a reservation nor an independent identity review.
 * Always re-read Supabase and re-run this guard immediately before a future
 * controlled insert; the public UNIQUE constraint remains authoritative.
 */
export type PendingHouseholdCatalogKeyProposal = {
  readonly candidateKey: string;
  readonly acceptedScientificName: string;
  readonly proposedCatalogKey: string;
  readonly reviewStatus: 'draft';
  readonly reservationStatus: 'not_reserved';
  readonly requiresWriteTimeRevalidation: true;
  readonly fieldAuthorityApproved: false;
  readonly publicDisplayEligible: false;
  readonly compatibilityEligible: false;
};

export const proposePendingHouseholdCatalogKeys = (
  existingCatalog: readonly { catalogKey: string; scientificName: string }[],
  expectedTotalRows: number,
): readonly PendingHouseholdCatalogKeyProposal[] => {
  if (!Number.isSafeInteger(expectedTotalRows) || expectedTotalRows < 1
    || existingCatalog.length !== expectedTotalRows) {
    throw Error('CATALOG12_INCOMPLETE_CATALOG_SNAPSHOT');
  }
  const seenKeys = new Set<string>();
  const existingNames = new Set<string>();
  let greatest = 0;
  for (const row of existingCatalog) {
    const match = /^sp_(\d{4,})$/.exec(row.catalogKey);
    if (!match || seenKeys.has(row.catalogKey)
      || typeof row.scientificName !== 'string' || !row.scientificName.trim()) {
      throw Error('CATALOG12_INVALID_OR_DUPLICATE_EXISTING_SPECIES_ID');
    }
    const serial = Number(match[1]);
    if (!Number.isSafeInteger(serial) || serial < 1) {
      throw Error('CATALOG12_INVALID_CATALOG_SERIAL');
    }
    greatest = Math.max(greatest, serial);
    seenKeys.add(row.catalogKey);
    existingNames.add(normalizeIdentity(row.scientificName));
  }
  const proposedNames = new Set<string>();
  return pendingHouseholdSpeciesIdentityCandidates.map((item, index) => {
    const primary = normalizeIdentity(item.acceptedScientificName);
    if (existingNames.has(primary) || proposedNames.has(primary)
      || item.scientificAliasesToNormalize.some(alias =>
        existingNames.has(normalizeIdentity(alias)))) {
      throw Error('CATALOG12_EXISTING_SPECIES_OR_SCIENTIFIC_ALIAS_COLLISION');
    }
    proposedNames.add(primary);
    const serial = greatest + index + 1;
    if (!Number.isSafeInteger(serial)) throw Error('CATALOG12_SERIAL_EXHAUSTED');
    const proposedCatalogKey = 'sp_' + String(serial).padStart(4, '0');
    if (seenKeys.has(proposedCatalogKey)) {
      throw Error('CATALOG12_TARGET_KEY_COLLISION');
    }
    return Object.freeze({
      candidateKey: item.candidateKey,
      acceptedScientificName: item.acceptedScientificName,
      proposedCatalogKey,
      reviewStatus: 'draft' as const,
      reservationStatus: 'not_reserved' as const,
      requiresWriteTimeRevalidation: true as const,
      fieldAuthorityApproved: false as const,
      publicDisplayEligible: false as const,
      compatibilityEligible: false as const,
    });
  });
};
