/** Shared source-selection rules for public atlas and public read-only API.
 * Original-source and named-variety context NEVER confer compatibility approval.
 * Keep browser and server projections identical, including identity holds.
 */
import { getHouseholdSourceOnlyBatchReference, getLegacyYellowCatfishHouseholdReference } from './catalogHouseholdSourceOnlyBatchReferences';
import { getSharedFamilyHouseholdWaterReference } from './catalogOpenLicensedHouseholdCareBatch';
import type { HouseholdCareField } from './householdCareFieldNormalization';

export const getAtlasHouseholdCareReferences = (
  fish: { id: string; scientificName: string }, identityHeld: boolean,
) => {
  // The legacy name and current name are taxonomic synonyms (NCBI 1234273).
  // Reuse a pre-existing original household source for *only* this exact
  // publication ID/name. Do not crosswalk similarly named commercial strains.
  const isLegacyYellowCatfishName = !identityHeld &&
    fish.id === 'sp_0047' && fish.scientificName === 'Pseudobagrus fulvidraco';
  const source = isLegacyYellowCatfishName
    ? getLegacyYellowCatfishHouseholdReference()
    : getHouseholdSourceOnlyBatchReference(fish.id);
  // A single, independently documented SAME-SPECIES synonym, never a
  // trade-strain crosswalk. FishBase/NCBI: Pseudobagrus fulvidraco
  // = Tachysurus fulvidraco (NCBI taxonomy ID 1234273).
  // This only restores attributed T1 household references for the stale
  // publication label; it cannot approve any compatibility or housing fact.
  const verifiedLegacySynonym = !!source && !identityHeld &&
    fish.id === 'sp_0047' &&
    fish.scientificName === 'Pseudobagrus fulvidraco' &&
    source.scientificName === 'Tachysurus fulvidraco' &&
    source.sourceScope === 'exact_species' &&
    source.publisher === 'Einrichtungsbeispiele' &&
    source.sourceUrl === 'https://www.einrichtungsbeispiele.de/zierfische/asien-australien/tachysurus-fulvidraco-slnk.html' &&
    source.sourcePageSHA256 === '23f543b8eae3c211f66c006e0fc8c08fe31ca535a0e4a760ffe569393f52a1d8' &&
    source.sourceReview === 'pending' &&
    source.fieldAuthorityApproved === false &&
    source.compatibilityEligible === false;
                      const independentlyReferencedHeldLoach = !!source &&
                        fish.id === 'sp_0127' &&
                        fish.scientificName === 'Botia almorhae' &&
                        source.scientificName === 'Botia almorhae' &&
                        source.sourceScope === 'exact_species' &&
                        source.publisher === 'Fishkeeping' &&
                        source.sourceUrl === 'https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=200' &&
                        source.sourcePageSHA256 === '7bdedb214400c20b03e76e370587620a1aa570c456dea1343372ff2b895b1a70' &&
                        source.fieldAuthorityApproved === false && source.compatibilityEligible === false;
                      const exact = !!source && (!identityHeld || independentlyReferencedHeldLoach) &&
                        source.sourceReview !== 'insufficient' &&
                        source.sourceScope === 'exact_species' &&
                        source.publisher !== 'FishBase' && // FishBase environment/maximum records are not household husbandry guidance.
                        (source.scientificName.trim().toLowerCase() === (fish.scientificName || '').trim().toLowerCase() || verifiedLegacySynonym) &&
                        /^[a-f0-9]{64}$/.test(source.sourcePageSHA256);
                      const independentlyMatchedGuppy = !!source &&
                        (fish.id === 'sp_0145' || fish.id === 'sp_0170') &&
                        source.sourceScope === 'base_species_only' &&
                        source.scientificName === 'Poecilia reticulata' &&
                        source.priorityVarietyCareEvidence?.family === 'guppy' &&
                        source.priorityVarietyCareEvidence.strictMetricEligible === true &&
                        source.priorityVarietyCareEvidence.catalogScientificName === fish.scientificName &&
                        source.priorityVarietyCareEvidence.variantCareApproved === false &&
                        source.priorityVarietyCareEvidence.compatibilityEligible === false &&
                        /^[a-f0-9]{64}$/.test(source.priorityVarietyCareEvidence.primarySource.originalPageSHA256);
                      // Identity-HOLD remains intact in Domain/T2. A separately archived,
                      // exact taxon-linked original-species care page may only fill the
                      // UI's source-reference layer, explicitly marked as identity pending.
                      const heldOriginalSourcePreview=!!source && identityHeld &&
                        !!source.heldOriginalCareCandidate && source.sourceReview!=='insufficient' &&
                        source.heldOriginalCareCandidate.catalogScientificName===fish.scientificName &&
                        (source.heldOriginalCareCandidate.evidenceScope==='identity_held_original_species_context' ||
                         source.heldOriginalCareCandidate.evidenceScope==='identity_held_domestic_trade_context') &&                        source.heldOriginalCareCandidate.fieldAuthorityApproved===false &&
                        source.heldOriginalCareCandidate.compatibilityEligible===false &&
                        source.fieldAuthorityApproved===false && source.compatibilityEligible===false;
                      const heldDomesticTradePreview=heldOriginalSourcePreview &&
                        source?.heldOriginalCareCandidate?.evidenceScope==='identity_held_domestic_trade_context';
                      type Field = HouseholdCareField;
                      const findReference = (field: Field) => {
                        // Reviewed facts remain authoritative. Display the parent species'
                        // documented HOME recommended water conditions when no review exists,
                        // not a different biological tolerance range for each trade colour.
                        if (source?.sourceReview==='insufficient' ||
                            (identityHeld && !independentlyMatchedGuppy && !independentlyReferencedHeldLoach && !heldOriginalSourcePreview)) return null;                        if(heldOriginalSourcePreview){
                          const heldField=source?.heldOriginalCareCandidate?.fields.find(f=>
                            f.field===field && f.sourceReview==='pending' &&
                            f.fieldAuthorityApproved===false && f.compatibilityEligible===false &&
                            f.sourceScope==='original_species_or_related_form_context' &&
                            f.sourceUrl.startsWith('https://') && /^[a-f0-9]{64}$/.test(f.sourcePageSHA256));
                          if (!heldField && field === 'adult_size' && fish.id === 'sp_0374') {
                            // Exact-name trade reference, NOT an independently approved
                            // variant, HTML original, or eligibility for T2. Other six
                            // identity-held original-species fields remain unchanged.
                            const variant = source?.next25SourceOnlyCandidate;
                            const match = variant?.fields.find(item =>
                              item.field === 'adult_size' &&
                              item.sourceScope === 'named_variant_trade_web_extract_not_raw_html' &&
                              item.sourceReview === 'pending' &&
                              item.fieldAuthorityApproved === false &&
                              item.compatibilityEligible === false &&
                              item.sourceUrl === 'https://www.mariolabali.com/catalog/freshwater-fish/american-cichlids/short-body-oscar' &&
                              /^[a-f0-9]{64}$/.test(item.sourcePageSHA256));
                            if (variant?.catalogScientificName === fish.scientificName && match &&
                                variant.fieldAuthorityApproved === false && variant.compatibilityEligible === false) {
                              return {
                                value:match.value,url:match.sourceUrl,publisher:match.publisher,
                                scope:'shared' as const,
                                sharedNote:'仅为 Short Body Oscar 商家品系参考；网页文本已归档并注明不是原始 HTML，不构成精确繁殖线身份批准、成体统一上限或混养许可。',
                                directValue:null,directUrl:null,directPublisher:null,
                              };
                            }
                          }
                          if(!heldField)return null;
                          return {
                            value:heldField.value,url:heldField.sourceUrl,publisher:heldField.publisher,
                            scope:'shared' as const,
                            sharedNote:heldDomesticTradePreview
                              ? '当前商品鱼的身份仍待核。本值只代表已注明范围的家养品系群或容易混称的贸易群体养护参考，不证明本品系或学名正确，也不进入混养判定。'                              : '当前品系身份尚未核实。本值只代表可追溯的原种／相应编号家庭养护参考，不是该品系专属阈值，也不参与入缸和混养判断。',                            directValue:null,directUrl:null,directPublisher:null,
                          };
                        }
                        const direct = source?.priorityVarietyCareEvidence?.varietyHouseholdFields?.[field];
                        const directValid = !!direct && direct.fieldAuthorityApproved===false &&
                          /^[a-f0-9]{64}$/.test(direct.originalPageSHA256);
                        const shared=(field==='temperature'||field==='ph'||field==='gh')
                          ? getSharedFamilyHouseholdWaterReference({
                              id:fish.id,
                              scientificName:fish.scientificName || '',
                              identityReadyForCareReference:!identityHeld || independentlyMatchedGuppy,
                            },field)
                          :null;
                        if (shared && !shared.fieldAuthorityApproved && !shared.compatibilityEligible &&
                            !shared.strictMetricEligible && /^[a-f0-9]{64}$/.test(shared.originalPageSHA256))
                          return {
                            value:shared.value,url:shared.url,publisher:shared.publisher,
                            scope:'shared' as const,sharedNote:shared.note,
                            directValue:directValid ? direct.value : null,
                            directUrl:directValid ? direct.sourceUrl : null,
                            directPublisher:directValid ? direct.publisher : null,
                          };
                        if (directValid) return {
                          value:direct.value,url:direct.sourceUrl,publisher:direct.publisher,
                          scope:'direct' as const,sharedNote:null,
                          directValue:null,directUrl:null,directPublisher:null,
                        };
                        const candidate = source?.next25SourceOnlyCandidate;
                        const candidateMatched = !!candidate &&
                          candidate.catalogScientificName.trim().toLowerCase() === (fish.scientificName || '').trim().toLowerCase() &&
                          candidate.fieldAuthorityApproved === false && candidate.compatibilityEligible === false;
                        const candidateField = candidateMatched ? candidate.fields.find(item =>
                          item.field === field && item.sourceReview === 'pending' &&
                          item.fieldAuthorityApproved === false && item.compatibilityEligible === false &&
                          item.sourceUrl.startsWith('https://') && /^[a-f0-9]{64}$/.test(item.sourcePageSHA256)) : null;
                        // Never replace an earlier direct source with the new batch candidate.
                        // All original-species and colour-cohort suggestions are contextual.
                        if (candidateField && !(exact && source?.values[field]?.trim())) {
                          const isNamed = candidateField.sourceScope === 'named_variant';
                          return {
                            value:candidateField.value,url:candidateField.sourceUrl,publisher:candidateField.publisher,
                            scope:isNamed ? 'direct' as const : 'shared' as const,
                            sharedNote:isNamed ? null : '本字段来自原种或相近品系的家庭养护来源，不是该品系独有的养护阈值。',
                            directValue:null,directUrl:null,directPublisher:null,
                          };
                        }
                        if (!exact || !source) return null;
                        const value=source.values[field];
                        if (!value?.trim()) return null;
                        const own=source.supplementalFieldSources?.[field];
                        if (own?.sourceArtifactKind==='parquet_table'||own?.publisher==='FishBase') return null;
                        return {
                          value,url:own?.sourceUrl||source.sourceUrl,publisher:own?.publisher||source.publisher,
                          scope:'direct' as const,sharedNote:null,
                          directValue:null,directUrl:null,directPublisher:null,
                        };
                      };
  return { source, independentlyReferencedHeldLoach, exact, verifiedLegacySynonym,
    heldOriginalSourcePreview, heldDomesticTradePreview, findReference } as const;
};
