import type {
  CompatibilitySpeciesIdentityResolution,
  CompatibilitySpeciesIdentityResolver,
} from './species-onboarding-research.service';

type GbifSpeciesMatchResponse = {
  usageKey?: number;
  scientificName?: string;
  canonicalName?: string;
  rank?: string;
  status?: string;
  confidence?: number;
  matchType?: string;
};

export type GbifIdentityResolverOptions = {
  fetchImpl?: typeof fetch;
  endpoint?: string;
  minimumConfidence?: number;
};

const normalizeScientificName = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();

export const createGbifSpeciesIdentityResolver = ({
  fetchImpl = fetch,
  endpoint = 'https://api.gbif.org/v1/species/match',
  minimumConfidence = 95,
}: GbifIdentityResolverOptions = {}): CompatibilitySpeciesIdentityResolver => ({
  id: 'gbif-species-match-v1',
  resolve: async (scientificName: string): Promise<CompatibilitySpeciesIdentityResolution> => {
    const queriedScientificName = scientificName.trim();
    const url = new URL(endpoint);
    url.searchParams.set('verbose', 'true');
    url.searchParams.set('name', queriedScientificName);

    let response: Response;
    try {
      response = await fetchImpl(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      return {
        status: 'provider_unavailable',
        queriedScientificName,
        canonicalName: null,
        externalId: null,
        sourceUrl: null,
        confidence: null,
        reasonCode: 'gbif_request_failed',
      };
    }

    if (!response.ok) {
      return {
        status: 'provider_unavailable',
        queriedScientificName,
        canonicalName: null,
        externalId: null,
        sourceUrl: null,
        confidence: null,
        reasonCode: 'gbif_http_' + response.status,
      };
    }

    let payload: GbifSpeciesMatchResponse;
    try {
      payload = await response.json() as GbifSpeciesMatchResponse;
    } catch {
      return {
        status: 'provider_unavailable',
        queriedScientificName,
        canonicalName: null,
        externalId: null,
        sourceUrl: null,
        confidence: null,
        reasonCode: 'gbif_invalid_json',
      };
    }

    const canonicalName = payload.canonicalName?.trim() || null;
    const confidence = Number.isFinite(payload.confidence) ? Number(payload.confidence) : null;
    const externalId = payload.usageKey != null ? String(payload.usageKey) : null;
    const sourceUrl = externalId ? 'https://www.gbif.org/species/' + externalId : null;
    const exactName = canonicalName != null
      && normalizeScientificName(canonicalName) === normalizeScientificName(queriedScientificName);
    const verified = payload.matchType === 'EXACT'
      && payload.rank === 'SPECIES'
      && payload.status === 'ACCEPTED'
      && exactName
      && confidence != null
      && confidence >= minimumConfidence
      && externalId != null;

    if (verified) {
      return {
        status: 'verified',
        queriedScientificName,
        canonicalName,
        externalId,
        sourceUrl,
        confidence,
        reasonCode: 'gbif_exact_accepted_species',
      };
    }

    const unresolved = payload.matchType === 'NONE' || externalId == null;
    return {
      status: unresolved ? 'unresolved' : 'ambiguous',
      queriedScientificName,
      canonicalName,
      externalId,
      sourceUrl,
      confidence,
      reasonCode: unresolved ? 'gbif_no_species_match' : 'gbif_match_requires_review',
    };
  },
});

/** Existing published digital catalog identity only. No physical specimen,
 * variant inheritance, husbandry field, source-rights or pair approval follows.
 * The current row must come from the authenticated server/database, not the
 * client packet. The caller must use the original exact GBIF resolver.
 */
export type DigitalCatalogIdentityObject = {
  id: string;
  catalogKey: string;
  scientificName: string;
  version: number;
  status: string;
};

export type ExpectedDigitalCatalogIdentity = {
  speciesId: string;
  catalogKey: string;
  scientificName: string;
  version: number;
  externalId: string;
};

export const verifyExactDigitalCatalogIdentity = (
  current: DigitalCatalogIdentityObject | null,
  expected: ExpectedDigitalCatalogIdentity,
  identity: CompatibilitySpeciesIdentityResolution,
  providerId: string,
): { accepted: boolean; reason: string; writesAuthority: false } => {
  const result = (accepted: boolean, reason: string) => ({ accepted, reason, writesAuthority: false as const });
  if (!current || current.status !== 'published') return result(false, 'published_catalog_object_required');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(expected.speciesId)
    || !Number.isInteger(expected.version) || expected.version < 1
    || current.id !== expected.speciesId || current.catalogKey !== expected.catalogKey
    || current.version !== expected.version
    || current.scientificName !== expected.scientificName) {
    return result(false, 'catalog_object_or_version_mismatch');
  }
  // Binomial only: synonyms, trade labels, hybrids, varieties and incomplete
  // names stay on the original independent identity review path.
  if (!/^[A-Z][a-z]+ [a-z][a-z-]+$/.test(current.scientificName)) {
    return result(false, 'non_exact_species_label_requires_review');
  }
  if (providerId !== 'gbif-species-match-v1'
    || identity.status !== 'verified' || identity.reasonCode !== 'gbif_exact_accepted_species'
    || identity.queriedScientificName !== current.scientificName
    || identity.canonicalName !== current.scientificName
    || !/^[1-9][0-9]*$/.test(expected.externalId)
    || identity.externalId !== expected.externalId
    || identity.sourceUrl !== 'https://www.gbif.org/species/' + expected.externalId
    || typeof identity.confidence !== 'number' || !Number.isFinite(identity.confidence)
    || identity.confidence < 95 || identity.confidence > 100) {
    return result(false, 'gbif_exact_identity_mismatch');
  }
  return result(true, 'exact_digital_catalog_identity_verified');
};
