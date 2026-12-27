import { fishData } from '../../data/fishData';

export type AquaM2UseMode = 'noncommercial' | 'commercial' | 'unverified';
export type AquaM2BatchStage = 'identity_hold' | 'license_hold' | 'scope_hold' | 'ready_for_independent_review' | 'research_only';
export type AquaM2FieldBatchCandidate = {
  taskId: string;
  speciesId: string;
  field: string;
  sourceId: string;
  identity: string;
  license: string;
  stage: AquaM2BatchStage;
  reasons: string[];
  existingReviewedFactsPreserved: true;
  independentReviewReceipt: null;
  autoPromote: false;
  positivePairAllowed: false;
};
type ScopeEntry = Record<string, any>;
type DatasetDiff = {
  species: Array<Record<string, any>>;
  independentReviewQueue: Array<Record<string, any>>;
};
type ScopeReview = { gh: { entries: ScopeEntry[] }; diet: { entries: ScopeEntry[] } };
type ActiveQueue = {
  activeFieldQueue: Array<{
    speciesId: string; field: string; scientificName: string; name: string;
    priority: string; unverifiedSourceLeads?: Array<{ url: string }>;
  }>;
};

/** Preflight for the existing independent Field Reviewer, NOT an authority
 * factory. This function cannot create field approvals or pair permissions.
 */
export const buildAquaM2LicensedFieldBatch = (
  diff: DatasetDiff,
  scope: ScopeReview,
  active: ActiveQueue,
  mode: AquaM2UseMode,
) => {
  const species = new Map(diff.species.map(row => [row.speciesId, row]));
  const ghByTask = new Map(scope.gh.entries.map(row => [row.taskId, row]));
  const dietByTask = new Map(scope.diet.entries.map(row => [row.taskId, row]));
  const activeKeys = new Set(active.activeFieldQueue.map(row => `${row.speciesId}:${row.field}`));
  const candidates: AquaM2FieldBatchCandidate[] = [];
  const seen = new Set<string>();

  for (const item of diff.independentReviewQueue) {
    if (seen.has(item.taskId)) throw Error('AQUA_M2_DUPLICATE_SOURCE_TASK:' + item.taskId);
    seen.add(item.taskId);
    const sp = species.get(item.speciesId);
    if (!sp || sp.speciesId !== item.speciesId) throw Error('AQUA_M2_MISSING_EXACT_SPECIES_ID:' + item.taskId);
    const identity = sp.sourceMatch === 'EXACT_NAME' && !sp.identityBoundary
      ? 'exact_species' : 'hold';
    const reasons: string[] = [];
    const record = item.field === 'gh' ? ghByTask.get(item.taskId) : dietByTask.get(item.taskId);
    if (!record) throw Error('AQUA_M2_MISSING_ORIGINAL_SCOPE_REVIEW:' + item.taskId);
    if (record.catalogId !== item.speciesId) throw Error('AQUA_M2_WRONG_SCOPE_SPECIES:' + item.taskId);
    if (identity !== 'exact_species') reasons.push('identity_or_variant_scope_unresolved');

    // Aqua is presently noncommercial; FishBase CC BY-NC is usable WITH
    // attribution and backlink in that scope. A later commercial transition
    // must close this gate until separate rights exist.
    const license = mode === 'noncommercial'
      ? 'fishbase_cc_by_nc_with_attribution_and_backlink'
      : mode === 'commercial' ? 'fishbase_noncommercial_license_not_authorized' : 'use_mode_not_verified';
    if (mode !== 'noncommercial') reasons.push('source_reuse_license_hold');
    if (!activeKeys.has(`${item.speciesId}:${item.field}`)) reasons.push('not_current_targeted_product_field_gap');

    if (item.field === 'gh') {
      const page = record.primaryPublisherPage;
      if (!page || page.httpStatus !== 200 || !page.rawHtmlSha256
        || !page.identityVisible || !page.sourceRangeMatchesVersionedStocks) {
        reasons.push('publisher_species_page_or_source_sha_missing');
      }
      if (!record.bookSpecificSpeciesPageVerified || !record.fishBaseReportedLimitIsHardTolerance) {
        reasons.push('gh_environment_range_not_approved_hard_husbandry_limit');
      }
      if (record.repeatedSourceBookRangeScopeMustBeIndependentlyChecked) {
        reasons.push('duplicate_book_range_requires_species_specific_scope');
      }
    } else if (item.field === 'predation') {
      // FoodItems is diet observation; empty prey SpecCode is never a
      // named aquarium fish predator/prey relation or a negative risk fact.
      if (!Array.isArray(record.namedFishPreySpecCodes) || record.namedFishPreySpecCodes.length === 0) {
        reasons.push('diet_observation_not_named_fish_pair_predation');
      }
      // The reviewer should decide the scientific claim; never require a
      // prior reviewer approval merely to create the review request.
      // Require original source and directly evidenced subject/stage/relation
      // so a FishBase dietary tag alone cannot be sent as a pair-risk claim.
      if (!record.originalStudyRawTextSha256
        || record.originalStudyDirectFishPredationEvidence !== true
        || !record.originalStudyLifeStagesVerified) {
        reasons.push('original_diet_study_direct_relation_not_verified');
      }
    } else {
      throw Error('AQUA_M2_UNEXPECTED_FIELD:' + item.field);
    }
    const stage: AquaM2BatchStage =
      identity !== 'exact_species' ? 'identity_hold'
      : mode !== 'noncommercial' ? 'license_hold'
      : reasons.includes('not_current_targeted_product_field_gap') ? 'research_only'
      : reasons.length ? 'scope_hold'
      : 'ready_for_independent_review';
    candidates.push({
      taskId: item.taskId, speciesId: item.speciesId,
      field: item.field, sourceId: item.field === 'gh'
        ? `FishBase.fb-v24.07:stocks:${record.fishBaseSpecCode}:${record.fieldSpecificRefNo}`
        : `FishBase.fb-v24.07:fooditems:${record.specCode}`,
      identity, license, stage, reasons,
      existingReviewedFactsPreserved: true,
      independentReviewReceipt: null, autoPromote: false, positivePairAllowed: false,
    });
  }

  // Group source discovery across varieties, never inherit scientific facts.
  const exactPredation = active.activeFieldQueue.filter(item =>
    item.field === 'predation' && !/\bvar\./i.test(item.scientificName));
  const variantPredation = active.activeFieldQueue.filter(item =>
    item.field === 'predation' && /\bvar\./i.test(item.scientificName));
  const parentSourceGroups = new Map<string, string[]>();
  for (const item of variantPredation) {
    const parent = item.scientificName.split(/\s+var\./i)[0];
    parentSourceGroups.set(parent, [...(parentSourceGroups.get(parent) || []), item.speciesId]);
  }
  // Reuse catalog provenance before searching the web again. Existing feeding
  // profiles are diet context, NOT independent predator/prey Field Authority.
  const catalogById = new Map(fishData.map(fish => [fish.id, fish]));
  const existingCatalogSourceLeads = exactPredation.map(job => {
    const fish = catalogById.get(job.speciesId);
    const identityMatchesCatalog = fish?.scientificName === job.scientificName;
    const feeding = fish?.feedingProfile;
    const sourceName = String(feeding?.sourceName || '');
    const sourceUrl = String(feeding?.sourceUrl || '');
    const sourceUrlValid = sourceUrl.startsWith('https://') && !/\s/.test(sourceUrl);
    const isFishBase = /\bFishBase\b/i.test(sourceName);
    const isSeriouslyFish = /Seriously Fish/i.test(sourceName);
    const legalStatus = !sourceUrlValid ? 'unverified_source_url'
      : isFishBase && mode === 'noncommercial' ? 'noncommercial_cc_by_nc_attribution_required'
      : isFishBase ? 'noncommercial_license_ineligible_for_current_mode'
      : isSeriouslyFish ? 'publisher_bulk_facts_reuse_permission_required'
      : 'publisher_reuse_rights_not_verified';
    const currentDietText = [feeding?.feedingType, feeding?.recommendedFoods, feeding?.specialNotes].join(' ');
    const nonFishCoralPrey = /珊瑚|海葵|coral polyp|sea anemone/i.test(currentDietText);
    return {
      speciesId: job.speciesId, scientificName: job.scientificName,
      identityMatchesCatalog: Boolean(identityMatchesCatalog),
      publisher: sourceName || null, originalSourceUrl: sourceUrlValid ? sourceUrl : null,
      currentCatalogDietMarkedReviewed: feeding?.needsReview === false,
      sourceFields: Array.isArray(feeding?.sourceFields) ? [...feeding.sourceFields] : [],
      sourceReuseLicenseStatus: legalStatus,
      scopeClass: nonFishCoralPrey ? 'coral_or_anemone_food_not_fish_predation'
        : 'diet_observation_not_fish_pair_predation',
      needsOriginalPublisherEvidence: true,
      reviewerEligible: false,
      riskFieldApproval: false,
      positivePairPermission: false,
    };
  });
  const reviewerSubmissions = candidates.filter(item => item.stage === 'ready_for_independent_review');
  const countStages = Object.fromEntries(
    (['identity_hold','license_hold','scope_hold','ready_for_independent_review','research_only'] as AquaM2BatchStage[])
      .map(stage => [stage, candidates.filter(item => item.stage === stage).length]),
  );
  return {
    useMode: mode,
    totalFishInDiff: diff.species.length,
    candidates,
    reviewerSubmissions,
    countStages,
    targetedSourceDiscovery: {
      exactSpecies: exactPredation.map(item => ({ speciesId: item.speciesId, scientificName: item.scientificName })),
      existingCatalogSourceLeads,
      variantParentGroups: [...parentSourceGroups].map(([parentScientificName, catalogIds]) =>
        ({ parentScientificName, catalogIds, inheritanceApproved: false })),
      otherActiveFields: active.activeFieldQueue.filter(item => item.field !== 'predation')
        .map(item => ({ speciesId: item.speciesId, field: item.field })),
    },
    independentReviewerInvocations: 0,
    newlyApprovedFields: 0,
    newPositivePairRules: 0,
    writesCatalogAuthority: false,
    writesRuntime: false,
    writesProduction: false,
  };
};
