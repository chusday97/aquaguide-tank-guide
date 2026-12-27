/**
 * The original Aqua M2 Reviewer accepts an independently hashed publisher
 * LICENSE RECORD when a historic peer-reviewed PDF predates CC licensing.
 * One exact original Naturalis/Beaufortia publication; this is not a
 * generalized "any web page can license any PDF" exception.
 *
 * Publisher's CC BY 4.0 statement verifies this article's source-level
 * reuse claim. It is NOT independent scientific signoff nor a husbandry rule.
 */
import {createHash} from 'node:crypto';

const sha = (value: Buffer | string) => createHash('sha256').update(value).digest('hex');
const hex = /^[a-f0-9]{64}$/;
const sourceUrl = 'https://repository.naturalis.nl/pub/504704';
const pdfUrl = 'https://repository.naturalis.nl/pub/504704/BEAU1957006075001.pdf';

export type AquaM2NaturalisLicenceSidecar = {
  speciesId: string;
  sourceId: string;
  sourceScope: string;
  scientificName: string;
  originalPublisherUrl: string;
  originalPublisherSha256: string;
  license: string;
  licenseEvidenceUri: string;
  originalRightsSha256: string;
};

export function verifyAquaM2NaturalisBeaufortiaSourceRights(
  source: AquaM2NaturalisLicenceSidecar,
  pdfOriginal: Buffer,
  publisherRecord: Buffer,
) {
  if (source?.speciesId !== 'sp_0473'
    || source?.sourceId !== 'm2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality'
    || source?.scientificName !== 'Nannostomus beckfordi'
    || source?.sourceScope !== 'research_observation'
    || source?.originalPublisherUrl !== pdfUrl
    || source?.licenseEvidenceUri !== sourceUrl
    || source?.license !== 'CC-BY-4.0')
    throw new Error('AQUA_M2_NATURALIS_ORIGINAL_RIGHTS_SCOPE_OR_URL_DENIED');
  if (!Buffer.isBuffer(pdfOriginal) || !Buffer.isBuffer(publisherRecord)
    || pdfOriginal.length < 10000 || pdfOriginal.length > 50_000_000
    || publisherRecord.length < 1000 || publisherRecord.length > 1_000_000
    || pdfOriginal.subarray(0,4).toString('ascii') !== '%PDF'
    || !hex.test(source.originalPublisherSha256)
    || !hex.test(source.originalRightsSha256)
    || sha(pdfOriginal) !== source.originalPublisherSha256
    || sha(publisherRecord) !== source.originalRightsSha256)
    throw new Error('AQUA_M2_NATURALIS_ORIGINAL_PDF_OR_LICENSE_SHA_MISMATCH');
  const html = publisherRecord.toString('utf8');
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  if (!/<html\b/i.test(html) || !/<\/html>/i.test(html)
      || !/Wolfgang Wickler/.test(text)
      || !/Beaufortia/.test(text)
      || !/Nannostomus beckfordi aripiragensis/.test(text)
      || !/Released under the CC-BY 4\.0/.test(text)
      || !/1957/.test(text))
    throw new Error('AQUA_M2_NATURALIS_EXACT_PUBLISHER_LICENSE_AND_ARTICLE_NOT_MATCHED');
  return {
    originalPublisherPdfSha256Verified:true as const,
    originalPublisherLicenseRecordSha256Verified:true as const,
    recordSpecificOpenLicenseDeclaration:true as const,
    originalPaperPublisher:'Naturalis/Beaufortia',
    license:'CC-BY-4.0' as const,
    sourceScope:'research_observation' as const,
    scientificFieldSignoff:false as const,
    finalRecordRightsSignoff:false as const,
    allSpeciesTerritorialityClaimApproved:false as const,
    stockingApproval:false as const,
  };
}
