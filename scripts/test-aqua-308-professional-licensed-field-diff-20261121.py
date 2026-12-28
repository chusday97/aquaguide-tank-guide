#!/usr/bin/env python3
"""Independent fast acceptance gate for Aqua 308-fish field/source diff.

No source queries, models, GUI, runtime mutation, Git changes, production writes.
Verifies all 308x9 cells, source licence ceilings, 25 research items, identity
duplicate HOLD, and no new stocking rights.
"""
import collections
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "evaluation/product"

def load(name):
    return json.loads((P / name).read_text(encoding="utf8"))

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

report = load("aqua-308-professional-licensed-field-diff-20261121.json")
review = load("aqua-compatibility-all-species-professional-evidence-audit-20261118.json")
gh_lineage = load("aqua-fishbase-three-gh-source-lineage-20261121.json")
old_queue = load("aqua-compatibility-active-professional-evidence-queue-20261118.json")
assert report["schemaVersion"] == 1
summary = report["summary"]
assert summary["catalogFish"] == len(report["species"]) == 308
assert summary["existingCoreFields"] == 8
assert len(report["fieldSlots"]) == 308 * 9 == 2772
assert summary["reviewedCoreSlots"] == 1271
assert summary["unreadyCoreSlots"] == 1193
assert summary["currentReviewedGH"] == 64
assert summary["unreadyGH"] == 244
assert summary["currentIncompleteSlotsIncludingGH"] == 1437
assert summary["exactFishBaseCatalogRows"] == 110
assert summary["uniqueFishBaseSpecCodes"] == 104
assert summary["duplicatedSourceTaxa"] == len(report["duplicateCatalogSourceTaxa"]) == 6
assert summary["sourceMatchClasses"] == {
    "IDENTITY_HOLD":91,"QUALIFIED_VARIANT_HOLD":101,"EXACT_NAME":110,"NO_MATCH":6}
assert summary["missingFieldWithStructuredCandidate"] == {"gh":15,"predation":12}
assert summary["missingSlotsWithSourceLead"] == 27
assert summary["candidateReadyForIndependentScopeReview"] == 25
assert summary["triageByDisposition"]["HOLD_SHARED_SOURCE_TAXON_DUPLICATE_CATALOG_IDENTITY"] == 2
assert len(report["independentReviewQueue"]) == 25
assert len(old_queue["activeFieldQueue"]) == 50
assert summary["activePreviouslyRecordedTargetedTasks"] == 50
assert summary["matchedTroPHishAquaCatalogEntries"] == 3
assert summary["troPHishTotalSourceRows"] == 4788
assert summary["newApprovedReviewedFieldSlots"] == 0
assert summary["newApprovedPositivePairs"] == 0
assert summary["runtimeMutations"] == 0
assert summary["productionWrites"] == 0
assert report["reviewPermissions"]["newReviewedFactCount"] == 0
assert report["reviewPermissions"]["newPositivePairRuleCount"] == 0
assert report["reviewPermissions"]["mayAutoStockFish"] is False
assert report["reviewPermissions"]["mayAutoPromoteFishBaseEnvironmentRanges"] is False

fish_by_id = {s["speciesId"]:s for s in report["species"]}
assert len(fish_by_id)==308
slots_by_id = collections.defaultdict(list)
for slot in report["fieldSlots"]:
    slots_by_id[slot["speciesId"]].append(slot)
    assert slot["newReviewedFactApproved"] is False
    assert slot["positivePairRuleApproved"] is False
    assert slot["productionWriteApproved"] is False
    assert slot["independentReviewerStatus"] == "NOT_APPROVED_IN_THIS_AUDIT"
for sid, slotset in slots_by_id.items():
    assert len(slotset) == 9 and len({s["field"] for s in slotset}) == 9

for row in review["rows"]:
    sid = row["speciesId"]
    current = fish_by_id[sid]
    assert row["scientificName"] == current["scientificName"]
    for field, previous in row["fields"].items():
        latest = current["fields"][field]
        assert previous["status"] == latest["priorAuditStatus"]
    if current["sourceMatch"] != "EXACT_NAME":
        assert current["fishBaseSpecCode"] is None
        assert current["sourceCandidateFields"] == []
        assert not any(v["triage"].startswith("CANDIDATE_")
                       for v in current["fields"].values())
    if current["identityBoundary"]:
        assert not any(v["triage"].startswith("CANDIDATE_")
                       for v in current["fields"].values())
    for field, datum in current["fields"].items():
        candidate=datum["sourceCandidate"]
        if candidate and field=="gh":
            assert candidate["kind"]=="REPORTED_WATER_RANGE"
            assert candidate["scope"]=="RECOMMENDED_OR_REPORTED_RANGE_NOT_PROVEN_HARD_EXCLUSION"
            assert candidate["unit"]=="dH"
        if candidate and field=="predation":
            assert candidate["scope"]=="OBSERVED_FOOD_NOT_DIRECT_PAIR_COMPATIBILITY_OR_NEGATIVE_PREY_PROOF"
            assert candidate["fishbaseRecordCount"]>=0
            assert candidate["troPHishRecordCount"]>=0
            assert candidate["fishbaseReferenceIds"] or candidate["troPHishSourceIds"]
        if candidate and field=="adult_size":
            assert candidate["kind"]=="REPORTED_MAX_LENGTH_NOT_ADULT_SIZE"
        if candidate and field=="water":
            assert candidate["scope"]=="SPECIES_HABITAT_NOT_TANK_COMPATIBILITY"

duplicates=report["duplicateCatalogSourceTaxa"]
assert len({x["fishBaseSpecCode"] for x in duplicates})==6
for group in duplicates:
    assert len(group["aquaCatalogIds"])==2
    for sid in group["aquaCatalogIds"]:
        assert fish_by_id[sid]["sharedFishBaseSpecCodeWith"]

task_ids = set()
for task in report["independentReviewQueue"]:
    assert task["taskId"] not in task_ids
    task_ids.add(task["taskId"])
    assert task["status"]=="PENDING" and task["approved"] is False
    assert task["triage"].startswith("CANDIDATE_")
    assert task["field"] in ("gh","predation")
    assert task["fieldRefNo"] is not None
    assert task["requires"] and len(task["requires"]) >= 4
    assert not fish_by_id[task["speciesId"]]["sharedFishBaseSpecCodeWith"]
    assert fish_by_id[task["speciesId"]]["gbifTaxonomyStatus"] == "exact_species_taxonomy_candidate"

with (P/"aqua-308-professional-reviewed-gap-queue-20261121.csv").open(encoding="utf-8",newline="") as f:
    tasks=list(csv.DictReader(f))
assert len(tasks)==25
assert {t["taskId"] for t in tasks}==task_ids

permissions = report["licensePolicy"]
assert permissions["FishBase"]["license"]=="CC BY-NC 4.0"
assert permissions["FishBase"]["originalBookTextOrImagesLicensed"] is False
assert permissions["FishBase"]["automaticAquariumGHHardThresholdPermission"] is False
assert permissions["TroPHish"]["license"]=="CC BY 4.0"
assert permissions["GBIF"]["scope"]=="BACKBONE_TAXON_IDENTITY_ONLY_NOT_HUSBANDRY"
assert permissions["NeotropicalEcomatrix"]["license"]=="CC0 1.0"
assert permissions["NeotropicalEcomatrix"]["scope"].startswith("LOCALLY_PRESENT_LICENSED_NOT_USED")
assert permissions["USGSFishTraits"]["fieldClaimsProduced"]==0

for name, evidence in report["baseline"]["fishBaseLocalTableFiles"].items():
    file=ROOT/evidence["path"]
    assert digest(file)==evidence["sha256"]
assert report["baseline"]["aquaReviewedAuditSha256"]==digest(P/"aqua-compatibility-all-species-professional-evidence-audit-20261118.json")

for source in gh_lineage["results"]:
    target=fish_by_id[source["catalogSpeciesId"]]
    assert target["reviewedGH"] is False
    gh=target["fields"]["gh"]
    assert gh["sourceCandidate"] is not None
    assert gh["sourceCandidate"]["refNo"]==source["field"]["referenceNo"]
    assert gh["triage"]=="CANDIDATE_SCOPE_REVIEW_REQUIRED"
    assert gh["newReviewedFactApproved"] is False

print("AQUA_308_SOURCE_LICENSE_FIELD_DIFF_SAFETY_PASS",json.dumps({
    "fish":308,"coreSlots":2464,"ghSlots":308,
    "unreadyTotal":1437,"structuredLeads":27,
    "immediateScienceReviewQueue":25,"duplicateIdentityHeldSlots":2,
    "GHLeads":15,"dietLeads":12,"newApprovedFacts":0,
    "positivePairPermits":0,"productionWrites":0
},ensure_ascii=False))
