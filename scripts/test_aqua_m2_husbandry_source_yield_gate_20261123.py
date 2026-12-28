#!/usr/bin/env python3
"""Aqua M2 husbandry dataset net-gain gate regression.
Includes synthetic positive/negative candidate semantics; NEVER writes them to Aqua.
"""
from pathlib import Path
from collections import Counter, defaultdict
from hashlib import sha256
import csv
import importlib.util
import json

ROOT = Path(__file__).resolve().parents[1]
E = ROOT / "evaluation/product"
OUTPUT = E / "aqua-m2-husbandry-net-gain-gate-20261123.json"
CSV = OUTPUT.with_suffix(".csv")
SOURCE = E / "source-samples-20261123/tankmatechecker-99-checker.json"
spec = importlib.util.spec_from_file_location("gate", ROOT / "scripts/aqua_m2_husbandry_source_yield_gate_20261123.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
d = json.loads(OUTPUT.read_text(encoding="utf8"))
s = d["target"]
assert d["status"] == "SIX_SOURCE_SCOPED_UNREADY_FIELDS_FOUND_SCIENCE_REVIEW_HOLD"
assert d["baseline"] == {"fish":308,"coreSlots":2464,"reviewed":1271,
                          "unready":1193,"ghReviewed":64,"ghUnready":244}
assert s["identityHoldSlots"] == 728 and s["variantScopeHoldSlots"] == 370
assert s["sourceFieldGapsWithoutThoseHolds"] == 95 and s["targetFishCount"] == 39
assert s["targetByField"] == {"predation":23,"ph":8,"territoriality":29,
                              "social_behavior":24,"tank_size":10,"temperature":1}
assert len(d["targetFieldRows"]) == 95
assert len({(r["speciesId"],r["field"]) for r in d["targetFieldRows"]}) == 95
assert {x["source"] for x in d["auditedSourceCandidates"]} == {
    "AquaCompat species traits dataset","TankmateChecker checker.json",
    "Aquarium Compass downloadable dataset","StockingLab public care profiles",
    "FishBase v24 species.Comments linked to 1998 BMELF government social table"}
assert d["auditedSourceCandidates"][0]["candidateUnreadyCoreSlots"] == 0
assert d["auditedSourceCandidates"][1]["candidateUnreadyCoreSlots"] == 0
assert d["auditedSourceCandidates"][2]["candidateUnreadyCoreSlots"] is None
assert d["auditedSourceCandidates"][3]["candidateUnreadyCoreSlots"] is None
assert d["verifiedNewDirectCoreFieldCandidatesFromDownloadedSourceBytes"] == 6
assert d["newlyFoundSourceScopedReviewCandidates"] == 6
assert d["readyForFormalApprovalWithoutIndependentReviewer"] == 0
assert d["auditedSourceCandidates"][-1]["candidateUnreadyCoreSlots"] == 6
assert d["auditedSourceCandidates"][-1]["reviewerHandoff"] == 0
assert d["approvedNewScientificFields"] == 0
assert d["reviewerRequests"] == d["supabaseWrites"] == d["newPositivePairRules"] == 0
with CSV.open(encoding="utf8",newline="") as fh:
    entries = list(csv.DictReader(fh))
assert len(entries)==95 and sum(int(x["verified_new_candidates"]) for x in entries)==6
assert {x["species_id"] for x in entries if x["verified_new_candidates"]=="1"} == {
    "sp_0470","sp_0467","sp_0471","sp_0473","sp_0132","sp_0472"
}
assert all(x["unready_field"]=="social_behavior" for x in entries if x["verified_new_candidates"]=="1")
j = json.loads(SOURCE.read_text(encoding="utf8"))
assert len(j["s"]) == 99 and len(j["v"]) == 4851
assert sha256(SOURCE.read_bytes()).hexdigest()=="b69a2cc7bcc9eeb651c7e30ad74bad91ddddce3474bd2cb454521e3861c63b73"
assert all(len(row)==7 for row in j["s"])

baseline = json.loads((E/"aqua-m2-2464-bulk-source-field-diff-20261123.json").read_text(encoding="utf8"))
catalog=defaultdict(list)
for x in baseline["ghSeparateFromCore"]:
    catalog[mod.normalize_name(x["scientificName"])].append({
        "speciesId":x["speciesId"],"scientificName":x["scientificName"]})
slots={(x["speciesId"],x["field"]) for x in d["targetFieldRows"]}
good = {"scientific_name":"Cobitis sinensis","minimum_social_group":6,
        "minimum_social_group_context":"minimum_aquarium_group",
        "territoriality":"medium","territoriality_context":"aquarium_territory",
        "minimum_tank_litres":80,
        "tank_volume_context":"adult_sustained_aquarium_housing",
        "source_url":"https://example.org/research/species",
        "source_sha256":"a"*64,
        "field_sources":{
            "social_behavior":["https://example.org/research/social"],
            "territoriality":["https://example.org/research/territory"],
            "tank_size":["https://example.org/research/tank"]
        }}
passed=mod.review_handoff_candidate(good,catalog,slots,True)
assert passed["stage"]=="ready_for_independent_scope_review"
assert passed["speciesId"]=="sp_0040"
assert set(passed["fieldKeys"]) == {"social_behavior","territoriality","tank_size"}
assert passed["mayPromote"] is False
assert mod.review_handoff_candidate(good,catalog,slots,False)["stage"]=="rights_hold"
assert mod.review_handoff_candidate({"scientific_name":"Cobitis sinensis","minimum_social_group":6},
                                   catalog,slots,True)["fieldKeys"] == []
assert mod.review_handoff_candidate({"scientific_name":"Opsariichthys bidens","minimum_social_group":6,
                                      "minimum_social_group_context":"minimum_aquarium_group"},
                                   catalog,slots,True)["stage"]=="species_identity_hold"
assert mod.review_handoff_candidate({"common_name":"Glass catfish","minimum_social_group":6,
                                      "minimum_social_group_context":"minimum_aquarium_group"},
                                   catalog,slots,True)["stage"]=="species_identity_hold"
assert mod.review_handoff_candidate({"scientific_name":"Cobitis sinensis","territoriality":"aggressive"},
                                   catalog,slots,True)["fieldKeys"]==[]
print("AQUA_M2_HUSBANDRY_SOURCE_PREUPLOAD_GATE_PASS",
      json.dumps({"coreUnready":1193,"identityOrVariantHold":1098,"directFieldGaps":95,
                  "targetSpecies":39,"realLicensedDownloadedSources":2,
                  "realSourceRecordsInPriorLicenseScreen":128,"historicalGovSourceRows":6,
                  "verifiedDirectNewSourceScopedSlots":6,
                  "independentScientificApprovals":0,
                  "syntheticReviewerEligibleOnlyNeverPromoted":3,
                  "ambiguousTaxonBlocked":True,"licenseHoldBlocked":True,
                  "noClientOrDatabaseWrites":True}))
