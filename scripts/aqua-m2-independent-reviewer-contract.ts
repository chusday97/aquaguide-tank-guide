/**
 * The ORIGINAL Aqua M2 independent Reviewer response contract.
 * This is only an output-schema/quotation validator, NOT a second Reviewer.
 * No model request, scientific approval, rights approval, or PairRule here.
 */
const supportVerdicts=['supported','partial','insufficient','contradicted'] as const;
const booleanKeys=['exactSpecies','subjectSupported','conditionSupported',
  'relationSupported','outcomeSupported','lifeStageVerified'] as const;
const permissionKeys=['canPublishField','canPublishPositivePair'] as const;
const properties={
  taskId:{type:'string'},exactSpecies:{type:'boolean'},
  sourceSupport:{type:'string',enum:[...supportVerdicts]},
  sourceVerbatimSpan:{type:'string'},
  subjectSupported:{type:'boolean'},conditionSupported:{type:'boolean'},
  relationSupported:{type:'boolean'},outcomeSupported:{type:'boolean'},
  lifeStageVerified:{type:'boolean'},
  caveats:{type:'array',items:{type:'string'}},
  canPublishField:{type:'boolean',enum:[false]},
  canPublishPositivePair:{type:'boolean',enum:[false]},
} as const;

export const aquaM2ReviewerResponseSchema={
  type:'object',
  properties,
  required:Object.keys(properties),
  additionalProperties:false,
};

const normalizedWhitespace=(s:string)=>s.replace(/\s+/g,' ').trim();
const contractError=()=>new Error('AQUA_M2_REVIEWER_SOURCE_CONTRACT_FAILED');

/**
 * Citation matching permits whitespace-only variations (e.g. two spaces -> one).
 * Exact non-whitespace bytes, punctuation, hyphens and numbers remain protected.
 * Missing false-valued permission fields NEVER default to accepted.
 */
export const validateAquaM2ReviewerSourceResponse=(
  value:unknown,expectedTaskId:string,originalPublisherPassage:string,
):Record<string,unknown>=>{
  if(value===null||typeof value!=='object'||Array.isArray(value))throw contractError();
  const p=value as Record<string,unknown>;
  if(p.taskId!==expectedTaskId
      || !supportVerdicts.includes(p.sourceSupport as typeof supportVerdicts[number])
      || typeof p.sourceVerbatimSpan!=='string'
      || !normalizedWhitespace(p.sourceVerbatimSpan)
      || !normalizedWhitespace(originalPublisherPassage).includes(
        normalizedWhitespace(p.sourceVerbatimSpan))
      || booleanKeys.some(key=>typeof p[key]!=='boolean')
      || permissionKeys.some(key=>p[key]!==false)
      || !Array.isArray(p.caveats)
      || p.caveats.some((x:unknown)=>typeof x!=='string')
      || aquaM2ReviewerResponseSchema.required.some(k=>!(k in p))
      || Object.keys(p).some(k=>!(k in properties)))throw contractError();
  return p;
};

// Original Reviewer — exact Focus9 GBIF taxonomy identity response, not Field Authority.
// The archive proves a binomial/taxon match; it does NOT prove the physical Aqua
// catalog object's identity. The model may recommend a supported association,
// but this parser never promotes it: independent provider receipt and original
// Field Authority remain separate required steps.
const identityVerdicts = ['supported','partial','insufficient','contradicted'] as const;
const identityResponseProperties = {
  taskId: { type: 'string' },
  speciesId: { type: 'string' },
  scientificName: { type: 'string' },
  gbifUsageKey: { type: 'integer' },
  sourceCitationId: { type: 'string' },
  sourceArchiveSha256: { type: 'string' },
  taxonomySupport: { type: 'string', enum: [...identityVerdicts] },
  catalogObjectBinding: { type: 'string', enum: ['supported','unverified','contradicted'] },
  sourceScientificNameSpan: { type: 'string' },
  caveats: { type: 'array', items: { type: 'string' } },
  canApproveIdentity: { type: 'boolean', enum: [false] },
  canPublishField: { type: 'boolean', enum: [false] },
  canPublishPositivePair: { type: 'boolean', enum: [false] },
} as const;

export const aquaM2IdentityReviewerResponseSchema = {
  type: 'object',
  properties: identityResponseProperties,
  required: Object.keys(identityResponseProperties),
  additionalProperties: false,
};

export type AquaM2IdentityReviewerExpected = {
  taskId: string;
  speciesId: string;
  scientificName: string;
  gbifUsageKey: number;
  sourceCitationId: string;
  sourceArchiveSha256: string;
};

/** Validate model output against the *separately verified* source, never a model
 * assertion about its own independence or authority. This validator does not
 * generate or cryptographically sign a Reviewer receipt. */
export const validateAquaM2IdentityReviewerResponse = (
  value: unknown, expected: AquaM2IdentityReviewerExpected,
): Record<string, unknown> => {
  const fail = () => { throw new Error('AQUA_M2_IDENTITY_REVIEW_RESPONSE_CONTRACT_FAILED'); };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail();
  const row = value as Record<string, unknown>;
  if (Object.keys(row).length !== aquaM2IdentityReviewerResponseSchema.required.length
    || aquaM2IdentityReviewerResponseSchema.required.some(key => !(key in row))
    || Object.keys(row).some(key => !(key in identityResponseProperties))
    || row.taskId !== expected.taskId
    || row.speciesId !== expected.speciesId
    || row.scientificName !== expected.scientificName
    || row.gbifUsageKey !== expected.gbifUsageKey
    || row.sourceCitationId !== expected.sourceCitationId
    || row.sourceArchiveSha256 !== expected.sourceArchiveSha256
    || !identityVerdicts.includes(row.taxonomySupport as typeof identityVerdicts[number])
    || !['supported','unverified','contradicted'].includes(String(row.catalogObjectBinding))
    || (row.catalogObjectBinding === 'supported' && row.taxonomySupport !== 'supported')
    || row.sourceScientificNameSpan !== expected.scientificName
    || !Array.isArray(row.caveats) || row.caveats.length === 0
    || row.caveats.length > 12 || row.caveats.some(x => typeof x !== 'string'
       || !x.trim() || x.length > 300)
    || row.canApproveIdentity !== false
    || row.canPublishField !== false
    || row.canPublishPositivePair !== false) return fail();
  return row;
};



// Exact two-original source gate on the EXISTING Reviewer, not a new Reviewer or
// a scientific approval. The 2018 publisher retains all rights: its bytes stay
// private and no text is ever copied into a publishable scientific Catalog field.
import { createHash as miniParrotSha } from 'node:crypto';

const miniParrotHash=(bytes:Buffer)=>miniParrotSha('sha256').update(bytes).digest('hex');
const miniParrotWhitespace=(value:string)=>value.replace(/\s+/g,' ').trim();
export const verifyAquaM2MiniParrotOriginalSources=(evidence:{
  paperBytes:Buffer; careHtmlBytes:Buffer; paperLicensePage:string;
  paperClaimPage:string;
})=>{
  const fail=(why:string):never=>{throw Error('AQUA_T1_MINIPARROT_SOURCE_ONLY_'+why);};
  if (evidence.paperBytes.length!==9545146 ||
      miniParrotHash(evidence.paperBytes)!=='817175da6aba1b95e2d248d8eee8e1f446bfb288a3a5bb81f2aa214802108e36' ||
      evidence.paperBytes.toString('ascii',0,4)!=='%PDF') fail('PDF_BYTES_OR_SHA_MISMATCH');
  if (evidence.careHtmlBytes.length!==53446 ||
      miniParrotHash(evidence.careHtmlBytes)!=='45a19bdef10b947c2f17ca9814914137d6dd6a78fbd52153f36d3fcafd093bd6') {
    fail('HTML_BYTES_OR_SHA_MISMATCH');
  }
  const license=miniParrotWhitespace(evidence.paperLicensePage);
  const study=miniParrotWhitespace(evidence.paperClaimPage);
  const html=evidence.careHtmlBytes.toString('utf8');
  const care=miniParrotWhitespace(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' '));
  if (!license.includes('Creative Commons Attribution (CC BY)') ||
      !license.includes('Published: 30 June 2026')) fail('PAPER_LICENSE_OR_DATE_INVALID');
  for (const required of [
    'Platinum mini parrot cichlid','Sapphire mini parrot cichlid',
    'Taxonomic species unconfirmed','artificially hybrid ornamental strains',
    'No systematic taxonomic study has confirmed their valid genus and species assignments',
    '7.70 ± 0.50','7.45 ± 0.50','IBL, initial body length',
    '29.8 ± 0.3','7.8 ± 0.2',
  ]) if(!study.includes(required))fail('PAPER_PAGE4_CLAIM_INVALID');
  if (!/<html\b/i.test(html) ||
      !care.includes('迷你鹦鹉') ||
      !care.includes('成鱼体长') || !care.includes('5cm') ||
      !care.includes('最佳水温') || !care.includes('25～28℃') ||
      !care.includes('适宜PH值') || !care.includes('5.5～7.0') ||
      !care.includes('保留所有权利') ||
      !care.includes('未经允许任何内容不得复制或转载')) {
    fail('HOUSEHOLD_REFERENCE_OR_RIGHTS_INVALID');
  }
  // The scientific paper supports hybrid *trade categories*, not a confirmed
  // lineage binding to any exact SKU or household safe range. The field guide
  // provides candidate facts but expressly forbids copying/redistribution.
  return {
    originalsVerified:2,
    pdfOpenLicense:'CC BY',
    privateCareArticleRights:'ALL_RIGHTS_RESERVED_REFERENCE_ONLY',
    tradeGroupHybridEvidence:true,
    exactCatalogObjectBindingVerified:false,
    literatureInitialBodySizeNotAdultMaximum:true,
    experimentalWaterNotHouseholdRange:true,
    householdCandidateFields:['temperature','ph','adult_size','territoriality'],
    householdFieldEvidenceScienceApproved:false,
    reviewerDispatchAllowed:false,
    independentReviewerReceipts:0,
    fieldAuthorityWrites:0,
    modelCalls:0,
    productionWrites:0,
  } as const;
};
