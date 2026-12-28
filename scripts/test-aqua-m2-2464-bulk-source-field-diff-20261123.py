#!/usr/bin/env python3
"""Independent source/field-scope gate for Aqua M2's actual 308x8 bulk diff.

This does not pass an independent science approval. It verifies real source
bytes, exact catalog matches, the live reviewed baseline, and no write rights.
"""
from pathlib import Path
from collections import Counter
import csv
import hashlib
import json

ROOT = Path(__file__).resolve().parent.parent
E = ROOT / "evaluation/product"
CSV = E / "source-samples-20261123/aquacompat-29-species-traits.csv"
REPORT = E / "aqua-m2-2464-bulk-source-field-diff-20261123.json"
FLAT = REPORT.with_suffix(".csv")
REVIEW = E / "aqua-m2-2464-bulk-source-field-diff-20261123-range-review-queue.csv"
REVIEWED = {"reviewed_supported", "reviewed_neutral_or_negative"}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


r = json.loads(REPORT.read_text(encoding="utf8"))
s = r["summary"]
assert r["scope"] == "LOCAL_RESEARCH_STAGING_NO_AUTO_SCIENCE_APPROVAL"
assert s["catalogFish"] == 308
assert s["coreFieldSlots"] == 2464
assert s["coreReviewed"] == 1271
assert s["coreUnready"] == 1193
assert s["ghReviewedBaseline"] == 64
assert s["ghUnreadyBaseline"] == 244
assert s["coreReviewed"] + s["coreUnready"] == 308 * 8
assert s["ghReviewedBaseline"] + s["ghUnreadyBaseline"] == 308
assert s["aquaCompatRows"] == 29
assert s["aquaCompatExactFishMatches"] == 10
assert s["aquaCompatUnreadyDirectCoreCandidateSlots"] == 0
assert s["aquaCompatDirectCoreCandidateSlots"] == 30
assert s["aquaCompatSemanticMismatchCoreSlots"] == 30
assert s["aquaCompatReviewedRangeDisagreements"] == 9
assert s["aquaCompatGHDisagreements"] == 7
assert s["legacyFishBaseV2407UnreadyCoreCandidateSlots"] == 12
assert s["independentReviewApprovalsThisRun"] == 0
assert s["runtimeMutations"] == s["pairPermissionsAdded"] == s["productionWrites"] == 0
assert digest(CSV) == "c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351"
assert digest(CSV) == r["sourceVersions"]["AquaCompatCSV"]["sha256"]
for table in r["sourceVersions"]["FishBaseHashVerifiedTables"].values():
    assert digest(ROOT / table["path"]) == table["sha256"]

fields = r["coreFields"]
gh = r["ghSeparateFromCore"]
assert len(fields) == 2464 and len(gh) == 308
assert len({(v["speciesId"], v["field"]) for v in fields}) == 2464
assert len({v["speciesId"] for v in fields}) == 308
assert len({v["speciesId"] for v in gh}) == 308
assert set(v["field"] for v in fields) == {
    "water", "temperature", "ph", "adult_size", "tank_size",
    "social_behavior", "territoriality", "predation"}
assert sum(v["currentReviewStatus"] in REVIEWED for v in fields) == 1271
assert all(v["newlyApproved"] is False and v["mayAutoPromote"] is False
           and v["positivePairPermission"] is False for v in fields)
assert all(v["newlyApproved"] is False and v["autoPromote"] is False for v in gh)
assert all(v["disposition"] == "already_reviewed_no_overwrite"
           for v in fields if v["currentReviewStatus"] in REVIEWED)
assert all(v["source"]["aquaCompatSemanticStatus"] == "semantically_different"
           for v in fields
           if v["source"]["aquaCompat20261022"] is not None
           and v["field"] in ("adult_size", "social_behavior", "territoriality"))
assert not any(v["source"]["aquaCompat20261022"] is not None and v["field"] == "predation"
               for v in fields)
assert not any(v["source"]["aquaCompat20261022"] is not None and v["field"] == "water"
               for v in fields)
matched = r["aquacompatMatchedSpecies"]
assert len(matched) == 10
assert all(x["speciesId"].startswith("sp_") for x in matched)
assert all(set(x["record"]) >= {"temperature", "ph", "gh", "tank_size"}
           for x in matched)
with FLAT.open(encoding="utf8", newline="") as f:
    flat_rows = list(csv.DictReader(f))
assert len(flat_rows) == 2464
assert all(v["may_auto_promote"] == "no" for v in flat_rows)
with REVIEW.open(encoding="utf8", newline="") as f:
    review_rows = list(csv.DictReader(f))
assert len(review_rows) == 16
assert Counter(v["field"] for v in review_rows) == {
    "temperature": 7, "ph": 2, "gh": 7}
assert all(v["approval"] == "none" and v["review_required"] == "yes"
           for v in review_rows)
print("AQUA_M2_FULL_BULK_308x8_FIELDS_AND_PROVENANCE_PASS",
      json.dumps({"fish": 308, "coreSlots": 2464, "reviewed": 1271,
                  "unready": 1193, "AquacompatRows": 29, "exactMatches": 10,
                  "newCandidateUnreadyFields": 0, "reviewRangeQueue": 16,
                  "previouslyUnreadyFishBasePredation": 12,
                  "newIndependentScientificApprovals": 0,
                  "stockingPermits": 0, "sourceHashesVerified": True}))
