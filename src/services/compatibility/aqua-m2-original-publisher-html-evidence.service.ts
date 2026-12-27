/**
 * Source-byte verification for the EXISTING Aqua M2 Reviewer.
 *
 * Strictly limited to TankmateChecker's original HTML species pages and
 * independent terms/lineage pages. This verifies what the publisher wrote,
 * NOT upstream commercial rights, husbandry science or stock permission.
 * Original publisher PDF verification stays unchanged.
 */
import { createHash } from 'node:crypto';

const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const HEX = /^[a-f0-9]{64}$/;
const ORIGIN = 'https://tankmatechecker.com';
const EXACT_TERMS_URL = ORIGIN + '/terms/';
const EXACT_LINEAGE_URL = ORIGIN + '/how-we-check/';
const normalize = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export type OriginalPublisherHtmlEvidence = {
  publisherUrl: string;
  originalPublisherSha256: string;
  scientificName: string;
  originalPassage: string;
  originalPassageSha256: string;
  /** Optional exact cardinal household pH table claim, not science approval. */
  field?: 'ph' | 'social_behavior';
  termsUrl: string;
  termsSha256: string;
  lineageUrl: string;
  lineageSha256: string;
};

export function verifyAquaM2OriginalPublisherHtml(input: OriginalPublisherHtmlEvidence, bytes: {
  species: Buffer;
  terms: Buffer;
  lineage: Buffer;
}) {
  if (!input || !bytes || [bytes.species, bytes.terms, bytes.lineage].some(buffer => !Buffer.isBuffer(buffer)))
    throw new Error('AQUA_M2_HTML_ORIGINAL_BYTES_MISSING');

  const files = [
    [bytes.species, input.originalPublisherSha256],
    [bytes.terms, input.termsSha256],
    [bytes.lineage, input.lineageSha256],
  ] as const;
  for (const [source, expected] of files) {
    if (source.length < 1500 || source.length > 2_000_000 || !HEX.test(expected) || sha256(source) !== expected)
      throw new Error('AQUA_M2_HTML_ORIGINAL_SHA_OR_SIZE_MISMATCH');
  }
  if (!input.publisherUrl.startsWith(ORIGIN + '/fish/') ||
      !/^https:\/\/tankmatechecker\.com\/fish\/[a-z0-9-]+\/$/.test(input.publisherUrl) ||
      input.termsUrl !== EXACT_TERMS_URL || input.lineageUrl !== EXACT_LINEAGE_URL)
    throw new Error('AQUA_M2_HTML_ORIGIN_OR_CANONICAL_URL_MISMATCH');
  if (!input.scientificName || !/^[A-Z][a-z]+ [a-z-]+$/.test(input.scientificName))
    throw new Error('AQUA_M2_HTML_EXACT_BINOMIAL_INVALID');
  const cardinalPh = input.field === 'ph';
  if (input.field !== undefined && input.field !== 'social_behavior' && !cardinalPh)
    throw new Error('AQUA_M2_HTML_UNSUPPORTED_EXACT_FIELD');
  if (cardinalPh && (input.publisherUrl !== 'https://tankmatechecker.com/fish/cardinal-tetra/'
    || input.scientificName !== 'Paracheirodon axelrodi'))
    throw new Error('AQUA_M2_HTML_PH_EXACT_TAXON_SCOPE_DENIED');
  if (typeof input.originalPassage !== 'string' ||
      input.originalPassage.length < (cardinalPh ? 5 : 40) ||
      input.originalPassage.length > 200 ||
      !HEX.test(input.originalPassageSha256) ||
      sha256(input.originalPassage) !== input.originalPassageSha256)
    throw new Error('AQUA_M2_HTML_PASSAGE_SHA_MISMATCH');

  const page = bytes.species.toString('utf8');
  const terms = normalize(bytes.terms.toString('utf8'));
  const lineage = normalize(bytes.lineage.toString('utf8'));
  for (const html of [page, bytes.terms.toString('utf8'), bytes.lineage.toString('utf8')]) {
    if (!/<html\b/i.test(html) || !/<\/html>/i.test(html))
      throw new Error('AQUA_M2_HTML_ORIGINAL_DOCUMENT_INVALID');
  }
  const jsonLdMatches = [...page.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdMatches.length !== 1)
    throw new Error('AQUA_M2_HTML_PUBLISHER_JSONLD_AMBIGUOUS');
  let structured: any;
  try { structured = JSON.parse(jsonLdMatches[0][1]); }
  catch { throw new Error('AQUA_M2_HTML_PUBLISHER_JSONLD_INVALID'); }
  const nodes: any[] = Array.isArray(structured?.['@graph']) ? structured['@graph'] : [];
  const taxa = nodes.filter(node => node?.['@type'] === 'Taxon');
  const pages = nodes.filter(node => Array.isArray(node?.['@type'])
    && node['@type'].includes('WebPage') && node['@type'].includes('FAQPage'));
  if (taxa.length !== 1 || pages.length !== 1 ||
      taxa[0].name !== input.scientificName ||
      taxa[0].url !== input.publisherUrl ||
      pages[0].url !== input.publisherUrl)
    throw new Error('AQUA_M2_HTML_PUBLISHER_TAXON_OR_PAGE_MISMATCH');
  const entities = pages[0].mainEntity;
  if (!Array.isArray(entities)) throw new Error('AQUA_M2_HTML_PUBLISHER_FAQ_MISSING');
  // Never borrow the group FAQ text or imply its copyright grant extends to pH.
  // pH uses only the site-declared species table datum, with exact byte + Taxon
  // + canonical page + license/lineage verification retained above and below.
  let groupTableValue: string | null = null;
  let phTableValue: string | null = null;
  if (cardinalPh) {
    const phRows = [...page.matchAll(/<dt>\s*pH\s*<\/dt>\s*<dd>\s*(?:<span\b[^>]*>\s*<\/span>\s*)?([^<]+)\s*<\/dd>/gi)];
    const claim = phRows.length === 1 ? phRows[0][1].trim() : null;
    if (claim !== '4.6–7' || claim !== input.originalPassage ||
        !/^\d+(?:\.\d+)?–\d+(?:\.\d+)?$/.test(claim))
      throw new Error('AQUA_M2_HTML_LICENSED_SPECIES_TABLE_PH_RECORD_MISSING');
    phTableValue = claim;
  } else {
    const groupAnswers = entities.filter((e: any) =>
      e?.['@type'] === 'Question' && /^How many .* should I keep\?$/.test(e.name || '') &&
      e.acceptedAnswer?.['@type'] === 'Answer');
    if (groupAnswers.length !== 1 || groupAnswers[0].acceptedAnswer.text !== input.originalPassage)
      throw new Error('AQUA_M2_HTML_EXACT_PUBLISHER_PASSAGE_NOT_FOUND');
    const groupRows = [...page.matchAll(/<dt>\s*Group\s*<\/dt>\s*<dd>\s*([^<]+?)\s*<\/dd>/gi)];
    if (groupRows.length !== 1 || groupRows[0][1].trim() !== 'Groups of 6+')
      throw new Error('AQUA_M2_HTML_LICENSED_SPECIES_TABLE_GROUP_RECORD_MISSING');
    groupTableValue = 'Groups of 6+';
  }
  if (!/species table and the verdicts are shared under CC BY 4\.0/i.test(terms) ||
      !/credit TankmateChecker and link to the page/i.test(terms) ||
      !/fish illustrations were made for this site and belong to it/i.test(terms))
    throw new Error('AQUA_M2_HTML_PUBLISHER_LICENSE_DECLARATION_MISSING');
  if (!/FishBase/i.test(lineage) || !/CC BY-NC 4\.0/i.test(lineage) ||
      !/Seriously Fish/i.test(lineage) || !/All rights reserved/i.test(lineage))
    throw new Error('AQUA_M2_HTML_SOURCE_LINEAGE_MISSING');

  return {
    originalSourceTextVerified: true as const,
    originalArtifactSha256Verified: true as const,
    publisherLicenseDeclarationPresent: true as const,
    exactTaxonVerified: true as const,
    claimedPublisherLicense: 'CC-BY-4.0' as const,
    originalPublisherSha256: sha256(bytes.species),
    originalPassageSha256: sha256(input.originalPassage),
    originalTermsSha256: sha256(bytes.terms),
    originalLineageSha256: sha256(bytes.lineage),
    publisherTableGroupRecordVerified: !cardinalPh,
    publisherTableGroupValue: groupTableValue,
    publisherTableGroupRecordSha256: groupTableValue ? sha256('Group:' + groupTableValue) : null,
    publisherTablePhRecordVerified: cardinalPh,
    publisherTablePhValue: phTableValue,
    publisherTablePhRecordSha256: phTableValue ? sha256('pH:' + phTableValue) : null,
    publisherTableFieldWithinDeclaredCCBYLicense: true as const,
    publisherFaqNarrativeLicenseIndependentlyVerified: false as const,
    sourceClaimRightsScope: cardinalPh ? 'publisher_species_table_ph_only' as const
      : 'publisher_species_table_group_only' as const,
    sourceScope: 'household_husbandry_claim_only' as const,
    upstreamRightsVerified: false as const,
    independentlyScientificallyApproved: false as const,
    minimumGroupSizeApproved: null,
    positivePairAllowed: false as const,
    stockingPermission: false as const,
  };
}
