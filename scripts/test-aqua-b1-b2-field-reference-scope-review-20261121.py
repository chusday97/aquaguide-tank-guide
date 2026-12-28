#!/usr/bin/env python3
"""Independent no-network acceptance for FishBase B1/B2 limited-scope review."""
import collections
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "evaluation/product"
D = json.loads((P / "aqua-b1-b2-gh-and-diet-field-scope-review-20261121.json").read_text())
SOURCE = json.loads((P / "aqua-308-professional-licensed-field-diff-20261121.json").read_text())
BASE = json.loads((P / "aqua-fishbase-three-gh-source-lineage-20261121.json").read_text())

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

assert D["schemaVersion"] == 1
assert D["sourceAuditSha256"] == digest(
    P / "aqua-308-professional-licensed-field-diff-20261121.json")
assert D["sourceHashFoodItems"] == digest(
    P / "source-samples-20261118/fishbase-noncommercial-fb-v24.07/fooditems.parquet")
assert D["sourceHashRefrens"] == digest(
    P / "source-samples-20261118/fishbase-noncommercial-fb-v24.07/refrens.parquet")
assert D["license"]["originalBookTextOrImagesPermitted"] is False
assert D["license"]["livePublisherPageChecksAreNotBookPageOrIndependentScientificReview"] is True

gh = D["gh"]
assert gh["count"] == len(gh["entries"]) == 15
assert gh["publisherPageMatchingRange"] == 15
assert gh["originalBinomialMatched"] == 13
assert gh["verifiedAcceptedNameSynonyms"] == 2
assert gh["unresolvedPrimaryPublisherIdentity"] == 0
assert gh["originalBookSpecificPagesReviewed"] == 0
assert gh["independentApprovedGH"] == 0
assert gh['sameBookRefSame5to19RangeHeldCount']==9
assert {int(k):len(v["species"]) for k,v in gh["bookReferenceGroups"].items()} == {
    2059:2,2060:1,13371:2,30491:10}
gh_ids = {x["catalogId"] for x in gh["entries"]}
assert len(gh_ids) == 15
original = {x["catalogSpeciesId"]:x for x in BASE["results"]}
aliases = {"sp_0052":("Corydoras hastatus","Gastrodermus hastatus",12178),
           "sp_0062":("Moenkhausia sanctaefilomenae","Bario sanctaefilomenae",10674)}
for e in gh["entries"]:
    assert e["catalogId"] in gh_ids
    assert e["sourceUnit"] == "dH"
    assert e["ghMin"] <= e["ghMax"]
    assert e["fieldSpecificRefNo"] in [2059,2060,13371,30491]
    assert e["referenceMetadata"]["refNo"] == e["fieldSpecificRefNo"]
    assert e["referenceMetadata"]["authors"] and e["referenceMetadata"]["title"]
    assert e["legalReuse"].startswith("NONCOMMERCIAL_CC_BY_NC_4")
    assert e["reportedRangePurpose"] == "FISHBASE_ENVIRONMENT_UNSCOPED_TO_LIFETIME_HUSBANDRY"
    assert e["fishBaseReportedLimitIsHardTolerance"] is False
    assert e["bookSpecificSpeciesPageVerified"] is False
    assert e['independentReviewer'].startswith('HOLD_REPEATED' if e['fieldSpecificRefNo']==30491 and e['ghMin']==5 and e['ghMax']==19 else 'PENDING')
    assert e["allowedToPatchReviewedGH"] is False
    assert e["allowedToCreatePairRule"] is False
    repeated=e['fieldSpecificRefNo']==30491 and e['ghMin']==5 and e['ghMax']==19
    assert e['repeatedSourceBookRangeScopeMustBeIndependentlyChecked'] is repeated
    assert e['sameReferenceAndSameRangeFishCount']==(9 if repeated else 1)
    if repeated:
        assert e['independentReviewer']=='HOLD_REPEATED_BOOK_RANGE_NO_SPECIES_SPECIFIC_HARD_LIMIT'
    page = e["primaryPublisherPage"]
    assert page["httpStatus"] == 200
    assert page["sourceRangeMatchesVersionedStocks"] is True
    assert page["dHRangeVisible"] == [e["ghMin"],e["ghMax"]]
    assert len(page["rawHtmlSha256"]) == 64
    assert page["publisherUrl"].startswith("https://www.fishbase.se/summary/")
    assert page["originalBookPageRead"] is False
    if e["catalogId"] in aliases:
        old,new,spec_code = aliases[e["catalogId"]]
        assert e["scientificName"] == old and e["fishBaseSpecCode"] == spec_code
        assert page["publisherReportedBinomial"] == new
        assert page["identityVisible"] is False
        assert page["publisherPageStatus"] == "VERIFIED_SAME_FISHBASE_SPECCODE_NOMENCLATURE_SYNONYM"
        verification = page["nomenclatureVerification"]
        assert verification["url"] == "https://www.fishbase.se/Nomenclature/"+str(spec_code)
        assert verification["catalogNameRecordedAsSynonym"] is True
        assert verification["publisherCurrentNameAccepted"] is True
        assert verification["publisherCurrentAcceptedBinomial"] == new
        assert len(verification["rawHtmlSha256"]) == 64
        assert page["catalogNameShouldNotAutoBeRewritten"] is True
    elif e["catalogId"] in original:
        assert page["publisherPageStatus"] == "VERIFIED_IN_PREVIOUS_AUDIT_SAME_DAY"
        assert page["rawHtmlSha256"] == original[e["catalogId"]]["sourceWebsitePage"]["sha256Html"]
    else:
        assert page["publisherPageStatus"] == "MATCH"
        assert page["identityVisible"] is True

diet = D["diet"]
assert diet["count"] == len(diet["entries"]) == 10
assert diet["sourceRecordTotal"] == 56
assert diet["sourceRefUnresolved"] == 0
assert diet["exactPairPredationRiskApprovals"] == 0
PRIOR=json.loads((P/'aqua-fishbase-four-prey-independent-source-review-20261118.json').read_text())
assert diet['priorSourceReviewReusedRows']==4
assert diet['originalFullPaperObservationVerifiedRows']==2
assert diet['reusedOriginalStudyReviewSHA256']==digest(P/'aqua-fishbase-four-prey-independent-source-review-20261118.json')
assert diet['originalPDFSHA256']==digest(
    P/'source-samples-20261118/fishbase-noncommercial-fb-v24.07/primary-118437-khoo-2018.pdf')
assert PRIOR['gate']['fishEggAndScalePresenceNotDirectPredation'] is True
assert PRIOR['gate']['noAutomaticReviewerPassOrCompatibilityPermission'] is True
assert diet["scopeCategoryCounts"] == {
    "PLANT_DETRITUS_DIET_ONLY_NOT_A_PREDATION_RISK_FACT":3,
    "NON_FISH_OR_UNIDENTIFIED_PREY_OBSERVATION_NOT_FISH_PAIR_PROOF":6,
    "FISH_EGGS_AND_SCALES_STOMACH_OBSERVED_EGG_GUARDING_HYPOTHESIS":1,
}
diet_ids={x["catalogId"] for x in diet["entries"]}
assert len(diet_ids)==10
assert diet_ids.intersection(gh_ids)=={'sp_0062'}, 'Same fish may have independent GH and diet review slots'
for e in diet["entries"]:
    assert e["foodItemRowCount"] == len(e["preyRowsVerification"])
    assert e["namedFishPreySpecCodes"] == []
    assert e["foodItemRefNos"]
    assert all(x["foundInFishBaseRefrens"] for x in e["references"])
    assert all(x["bibliography"]["refNo"] == x["refNo"] for x in e["references"])
    assert e["directFishFishRiskFactApproved"] is False
    assert e["positivePairRuleApproved"] is False
    assert e["independentReviewer"].startswith("PENDING")
    assert e["reusableAsScopedNutritionalLead"] is True
    assert e['fishEggPredationOfAnySpecificFishProven'] is False
    for saved in e['priorOriginalPaperReviewReused']:
        assert saved['provesActiveFishOrEggPredation'] is False
        assert saved['provesSpecificAquariumPairRisk'] is False
        assert saved['formalReviewerApproved'] is False
        assert saved['originalPredatorLifeStagePerRowVerified'] is False
        assert saved['sourceRowId'] in [
            r['sourceRecord']['autoctr'] for r in PRIOR['results']
            if r['AquaSpeciesId']==e['catalogId']]
    if e["nutritionObservationRole"].startswith("PLANT_DETRITUS"):
        assert e["fishEggOrLarvaRecordCount"] == 0
        assert set(e["foodTaxonClasses"]).issubset({"plants","detritus"})
    if e["nutritionObservationRole"].startswith("FISH_EGGS_AND_SCALES_STOMACH"):
        assert e["catalogId"] == "sp_0452"
        assert e["fishEggOrLarvaRecordCount"] == 1
        assert 118437 in e["fishEggOrLarvaSourceRefNos"]
        assert e['scientificClaimRole']=='STOMACH_CONTENTS_EGGS_WITH_GUARDING_HYPOTHESIS_NO_PREDATION_PROOF'
        reviewed=e['priorOriginalPaperReviewReused']
        assert len(reviewed)==3
        assert sum(x['originalPaperContentVerified'] for x in reviewed)==2
        assert sum(x['eggGuardingExplanationIsHypothesis'] is True for x in reviewed)==2
        assert sum(x['originalPaperContentVerified'] is False for x in reviewed)==1

handoff = D["reviewHandoff"]
assert handoff["count"] == len(handoff["entries"]) == 25
assert handoff["reviewedPromotions"] == 0
assert handoff["originalQueueIdsPreserved"] is True
tasks = {x["taskId"] for x in handoff["entries"]}
assert tasks == {x["taskId"] for x in SOURCE["independentReviewQueue"]}
lanes = collections.Counter(x["reviewLane"] for x in handoff["entries"])
assert lanes == {
    "B1_GH_ORIGINAL_BOOK_HUSBANDRY_SCOPE":6,
    "B1_SHARED_SOURCE_BOOK_IDENTICAL_GH_RANGE_VERIFY":9,
    "B2_DIET_ONLY_DEFER_PREDATION":3,
    "B2_INVERTEBRATE_OR_UNRESOLVED_PREY":6,
    "B2_STOMACH_EGGS_GUARDING_HYPOTHESIS_NOT_PREDATION":1,
}
assert all(x["reviewApproved"] is False for x in handoff["entries"])
with (P / "aqua-b1-b2-scientific-review-handoff-20261121.csv").open(newline="",encoding="utf-8") as f:
    reader=list(csv.DictReader(f))
assert len(reader)==25 and {x["taskId"] for x in reader} == tasks
assert D["decision"] == {
    "newReviewedGH":0,"newReviewedPredation":0,"positivePairRules":0,
    "productionWrites":0,"bookScopeAndIndependentReviewerStillRequired":True,
    "fishEggObservationIsNotAdultFishPredationProof":True,
    "plantDetritusAbsenceOfFishPreyDoesNotProveCoStockingSafety":True,
}
print("AQUA_B1_B2_REAL_FISHBASE_SCOPE_REVIEW_SAFETY_PASS",json.dumps({
    "ghPublisherRangeMatched":15,"exactDisplayedNames":13,"synonymPublisherVerified":2,
    "foodObservations":56,"dietOnly":3,"invertebrateOrUnknownPrey":6,
    "originalStudyRowsReused":4,"fullTextObserved":2,"sharedBookRangeGH":9,
    "fishEggStage":1,"reviewTasks":25,
    "newFieldApprovals":0,"positivePairRules":0,"productionWrites":0
},ensure_ascii=False))
