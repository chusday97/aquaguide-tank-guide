#!/usr/bin/env python3
"""Aqua M2: full 308 x 8 reviewed-field vs versioned bulk-source differential.

Inputs are the existing FishBase v24.07 Parquet source lineage already hashed
in the established 308-source audit, a freshly downloaded AquaCompat CC BY 4.0
29-row CSV, and the CURRENT reviewed facts from the existing TS domain catalog.
No models, no fresh science approval, no runtime/database/PairRule writes.
"""
from __future__ import annotations
from collections import Counter, defaultdict
from pathlib import Path
import csv
import hashlib
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parent.parent
EVAL = ROOT / "evaluation/product"
CSV = EVAL / "source-samples-20261123/aquacompat-29-species-traits.csv"
OLD = EVAL / "aqua-308-professional-licensed-field-diff-20261121.json"
REPORT = EVAL / "aqua-m2-2464-bulk-source-field-diff-20261123"
FIELDS = ("water", "temperature", "ph", "adult_size", "tank_size",
          "social_behavior", "territoriality", "predation")
REVIEWED = {"reviewed_supported", "reviewed_neutral_or_negative"}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf8"))


def live_snapshot() -> tuple[dict, dict]:
    # The existing snapshot code owns decision-grade field status, not this ETL.
    summary = subprocess.check_output(
        ["node", "--import", "tsx",
         "scripts/aqua-compatibility-reviewed-gh-308-snapshot-20261121.ts",
         "--json"], cwd=ROOT, text=True, timeout=60)
    current = json.loads(summary)
    assert len(current["rows"]) == 308
    assert tuple(current["coreFields"]) == FIELDS
    knowledge_js = r"""
import { fishData } from './src/data/fishData.ts';
import { getReviewedSpeciesKnowledgeForFish } from './src/modules/knowledge/speciesKnowledge.ts';
const rows = fishData.map(f => {
  const k = getReviewedSpeciesKnowledgeForFish(f);
  const e = k?.environment;
  const s = k?.spaceAndGrowth;
  return {id:f.id, scientificName:f.scientificName, environment:e ? {
    temperature:e.temperatureRangeC, ph:e.phRange, gh:e.hardnessDgh,
    reviewed:e.evidence?.reviewStatus === 'reviewed',
    sourceIds:e.evidence?.sourceIds ?? []
  } : null,
  space:s ? {minimumVolumeLiters:s.minimumTankVolumeLiters,
     adultLength:s.adultLengthCm, reviewed:s.evidence?.reviewStatus === 'reviewed'} : null};
});
console.log(JSON.stringify(rows));
"""
    raw = subprocess.check_output(["node", "--import", "tsx", "-e", knowledge_js],
                                  cwd=ROOT, text=True, timeout=60)
    return current, {x["id"]: x for x in json.loads(raw)}


def float_value(row: dict, key: str) -> float | None:
    try:
        v = row.get(key)
        return float(v) if v not in ("", None) else None
    except (ValueError, TypeError):
        return None


def convert_dataset_row(row: dict) -> dict:
    """Preserve source's actual semantics, not synthetic decision-grade facts."""
    temp_min, temp_max = float_value(row, "temp_f_min"), float_value(row, "temp_f_max")
    ph_min, ph_max = float_value(row, "ph_min"), float_value(row, "ph_max")
    gh_min, gh_max = float_value(row, "gh_min"), float_value(row, "gh_max")
    length = float_value(row, "max_size_in")
    tank = float_value(row, "min_tank_gal")
    values = {}
    if temp_min is not None and temp_max is not None and 0 <= temp_min <= temp_max <= 125:
        values["temperature"] = {"min": round((temp_min - 32) * 5 / 9, 1),
                                 "max": round((temp_max - 32) * 5 / 9, 1),
                                 "unit": "C", "sourceUnit": "F",
                                 "meaning": "aquarium_planning_range_not_absolute_tolerance"}
    if ph_min is not None and ph_max is not None and 0 <= ph_min <= ph_max <= 14:
        values["ph"] = {"min": ph_min, "max": ph_max, "unit": "pH",
                        "meaning": "aquarium_planning_range_not_absolute_tolerance"}
    if gh_min is not None and gh_max is not None and 0 <= gh_min <= gh_max <= 100:
        values["gh"] = {"min": gh_min, "max": gh_max, "unit": "dGH",
                        "meaning": "aquarium_planning_range_not_absolute_tolerance"}
    if length is not None and 0 < length < 300:
        values["adult_size"] = {"max": round(length * 2.54, 2), "unit": "cm",
                                "meaning": "reported_max_size_not_verified_adult_length"}
    if tank is not None and 0 < tank < 5000:
        values["tank_size"] = {"minLiters": round(tank * 3.785411784, 1),
                               "unit": "L", "meaning": "planning_minimum_not_hard_permission"}
    if row.get("temperament"):
        values["social_behavior"] = {"value": row["temperament"], "unit": "label",
                                     "meaning": "generic_temperament_not_group_requirement"}
        values["territoriality"] = {"value": row["temperament"], "unit": "label",
                                    "meaning": "generic_temperament_not_direct_territory_evidence"}
    # No direct water habitat or fish-fish predation field is present in CSV.
    return values


def existing_range(knowledge: dict | None, field: str) -> dict | None:
    if not knowledge:
        return None
    env = knowledge.get("environment") or {}
    if not env.get("reviewed"):
        return None
    value = env.get({"temperature": "temperature", "ph": "ph", "gh": "gh"}.get(field, "-"))
    if isinstance(value, dict) and all(isinstance(value.get(k), (int, float)) for k in ("min", "max")):
        return {"min": value["min"], "max": value["max"], "sourceIds": env.get("sourceIds", [])}
    return None


def compare_range(a: dict | None, b: dict | None, field: str) -> str:
    if not a or not b or not all(k in a and k in b for k in ("min", "max")):
        return "not_comparable"
    tolerance = 0.11 if field in ("ph", "gh") else 0.65
    if abs(a["min"] - b["min"]) <= tolerance and abs(a["max"] - b["max"]) <= tolerance:
        return "range_agrees_at_display_precision"
    if a["min"] <= b["max"] and b["min"] <= a["max"]:
        return "source_range_differs_with_overlap_review_needed"
    return "source_ranges_disjoint_review_needed"


def audit_slot(s: dict, source: dict | None, k: dict | None, field: str,
               status: str, identity_ok: bool, source_match: str) -> dict:
    raw_fishbase = s.get("sourceCandidate")
    candidate = source.get(field) if source else None
    cstatus = "absent"
    if candidate:
        cstatus = ("semantically_different"
                   if field in ("adult_size", "social_behavior", "territoriality") else
                   "conditionally_comparable")
    if status in REVIEWED:
        # A current independent reviewed fact is not invalidated just because
        # the older FishBase v24 source match is non-exact. Only NEW inheritance
        # from this outside dataset is held by identity/scope.
        disposition = "already_reviewed_no_overwrite"
    elif not identity_ok:
        disposition = {
            "IDENTITY_HOLD": "exact_species_identity_unresolved",
            "QUALIFIED_VARIANT_HOLD": "ornamental_variant_requires_reviewed_bridge",
            "NO_MATCH": "fishbase_source_species_not_matched",
        }.get(source_match, "new_source_identity_not_verified_hold")
    elif candidate and cstatus == "conditionally_comparable":
        disposition = "candidate_needs_source_and_field_review"
    elif candidate and cstatus == "semantically_different":
        disposition = "candidate_semantic_mismatch_no_promotion"
    elif raw_fishbase:
        disposition = "legacy_fishbase_candidate_scope_hold"
    else:
        disposition = "no_matching_direct_candidate"
    return {
        "speciesId": s["speciesId"], "scientificName": s["scientificName"],
        "field": field, "currentReviewStatus": status,
        "currentReviewedSourceIds": s.get("priorEvidenceIds", []),
        "source": {
            "fishBaseV2407Candidate": raw_fishbase,
            "aquaCompat20261022": candidate,
            "aquaCompatSemanticStatus": cstatus,
            "comparisonToCurrentReviewed":
                compare_range(existing_range(k, field), candidate, field),
            "previousReviewedValueForComparison":
                existing_range(k, field) if field in ("temperature", "ph") else None,
        }, "disposition": disposition, "newlyApproved": False,
        "mayAutoPromote": False, "positivePairPermission": False,
    }


def main() -> None:
    previous = read(OLD)
    review, knowledge = live_snapshot()
    current = {r["id"]: r for r in review["rows"]}
    species = previous["species"]
    by_id = {r["speciesId"]: r for r in species}
    assert len(by_id) == len(current) == 308
    baseline = previous["baseline"]["fishBaseLocalTableFiles"]
    source_files = {}
    for name, record in baseline.items():
        p = ROOT / record["path"]
        assert p.is_file() and sha(p) == record["sha256"], name
        source_files[name] = {"sha256": record["sha256"], "bytes": p.stat().st_size,
                              "path": str(p.relative_to(ROOT))}
    csv_bytes = CSV.read_bytes()
    assert len(csv_bytes) > 4000 and len(csv_bytes) < 20000
    rows = list(csv.DictReader(csv_bytes.decode("utf-8-sig").splitlines()))
    assert len(rows) == 29 and "scientific_name" in rows[0]
    by_name = defaultdict(list)
    for species_row in species:
        by_name[species_row["scientificName"].casefold().strip()].append(species_row)
    matched = {}
    ambiguous = []
    for row in rows:
        candidates = by_name.get(row["scientific_name"].casefold().strip(), [])
        # Never reinterpret multi-species groups, hybrid strains or synonyms.
        exact = [r for r in candidates if not r.get("identityBoundary")
                 and r["scientificName"].casefold().strip() == row["scientific_name"].casefold().strip()]
        if len(exact) == 1 and len(candidates) == 1:
            matched[exact[0]["speciesId"]] = {
                "originalScientificName": row["scientific_name"],
                "originalCommonName": row["common_name"],
                "record": convert_dataset_row(row),
                "sourcesCountLabel": row.get("sources_count"),
                "confidenceNotes": row.get("confidence_notes"),
            }
        elif candidates:
            ambiguous.append({"externalScientificName": row["scientific_name"],
                              "AquaCatalogIds": [x["speciesId"] for x in candidates],
                              "reason": "duplicate_or_identity_scope"})
    assert len(previous["fieldSlots"]) == 308 * 9
    slots = {(s["speciesId"], s["field"]): s for s in previous["fieldSlots"]}
    assert len(slots) == 2772
    assert {s["field"] for s in previous["fieldSlots"]} == set((*FIELDS, "gh"))
    result = []
    for sid, obj in sorted(by_id.items()):
        live = current[sid]
        assert live["scientificName"] == obj["scientificName"], sid
        csvdata = matched.get(sid)
        identity_ok = (obj.get("identityBoundary") is None
                       and obj["sourceMatch"] == "EXACT_NAME")
        # A separate aquarium-care source may match by name even when the
        # FishBase v24.07 exact-name gate did not; preserve such matches as
        # external source candidates only, never science authority.
        identity_for_csv = (obj.get("identityBoundary") is None and csvdata is not None)
        for field in FIELDS:
            current_status = live["coreFieldStatuses"][field]
            row = audit_slot(slots[(sid, field)],
                             csvdata["record"] if csvdata and identity_for_csv else None,
                             knowledge.get(sid), field,
                             current_status, identity_for_csv if csvdata else identity_ok,
                             obj["sourceMatch"])
            result.append(row)
    assert len(result) == 2464
    gh_rows = []
    for sid, obj in sorted(by_id.items()):
        item = matched.get(sid)
        data = item["record"].get("gh") if item else None
        current_gh = existing_range(knowledge.get(sid), "gh")
        gh_rows.append({
            "speciesId": sid, "scientificName": obj["scientificName"],
            "reviewedGH": bool(current[sid]["reviewedGH"]),
            "aquaCompat": data,
            "currentReviewedGH": current_gh,
            "fishBaseV2407Candidate": slots[(sid, "gh")].get("sourceCandidate"),
            "comparisonToCurrentReviewed": compare_range(current_gh, data, "gh"),
            "newlyApproved": False, "autoPromote": False,
        })
    assert len(gh_rows) == 308
    count_current = Counter(r["currentReviewStatus"] for r in result)
    reviewed_count = sum(n for k, n in count_current.items() if k in REVIEWED)
    assert reviewed_count == 1271 and len(result) - reviewed_count == 1193
    summary = {
        "catalogFish": 308, "coreFieldSlots": len(result), "coreReviewed": reviewed_count,
        "coreUnready": len(result) - reviewed_count, "reviewStatus": dict(count_current),
        "disposition": dict(Counter(r["disposition"] for r in result)),
        "fieldCounts": {f: dict(Counter(r["disposition"] for r in result if r["field"] == f))
                        for f in FIELDS},
        "aquaCompatRows": len(rows), "aquaCompatExactFishMatches": len(matched),
        "aquaCompatMatchedIDs": sorted(matched), "aquaCompatAmbiguousMatches": ambiguous,
        "aquaCompatDirectCoreCandidateSlots": sum(
            r["source"]["aquaCompatSemanticStatus"] == "conditionally_comparable" for r in result),
        "aquaCompatSemanticMismatchCoreSlots": sum(
            r["source"]["aquaCompatSemanticStatus"] == "semantically_different" for r in result),
        "aquaCompatReviewedRangeDisagreements": sum(
            r["source"]["comparisonToCurrentReviewed"].startswith("source_range")
            for r in result),
        "ghReviewedBaseline": sum(r["reviewedGH"] for r in gh_rows),
        "ghUnreadyBaseline": sum(not r["reviewedGH"] for r in gh_rows),
        "aquaCompatGHCandidates": sum(r["aquaCompat"] is not None for r in gh_rows),
        "aquaCompatGHDisagreements": sum(r["comparisonToCurrentReviewed"].startswith("source_range")
                                        for r in gh_rows),
        "legacyFishBaseV2407CandidateCoreSlots": sum(
            r["source"]["fishBaseV2407Candidate"] is not None for r in result),
        "legacyFishBaseV2407UnreadyCoreCandidateSlots": sum(
            r["source"]["fishBaseV2407Candidate"] is not None and
            r["currentReviewStatus"] not in REVIEWED for r in result),
        "aquaCompatUnreadyDirectCoreCandidateSlots": sum(
            r["source"]["aquaCompatSemanticStatus"] == "conditionally_comparable" and
            r["currentReviewStatus"] not in REVIEWED for r in result),
        "aquaCompatReviewedComparableCoreRangeSlots": sum(
            r["source"]["comparisonToCurrentReviewed"] != "not_comparable" for r in result),
        "legacyFishBaseV2407CandidateGHSlots": sum(
            r["fishBaseV2407Candidate"] is not None for r in gh_rows),
        "independentReviewApprovalsThisRun": 0,
        "runtimeMutations": 0, "pairPermissionsAdded": 0,
        "productionWrites": 0,
    }
    report = {
        "schemaVersion": 1, "kind": "AQUA_M2_COMPLETE_308x8_BULK_SOURCE_FIELD_DIFF",
        "scope": "LOCAL_RESEARCH_STAGING_NO_AUTO_SCIENCE_APPROVAL",
        "sourceVersions": {
            "AquaCatalog": "existing current main; one species ID per actual fish",
            "AquaReviewedFieldStatus": "live TypeScript FieldCoverage 308 snapshot",
            "FishBase": "fb/v24.07 (cached, 5 original Parquet tables, hashed)",
            "FishBaseHashVerifiedTables": source_files,
            "AquaCompat": "2026-10-22; 29-row CC BY 4.0 species trait CSV",
            "AquaCompatCSV": {
                "path": str(CSV.relative_to(ROOT)), "bytes": len(csv_bytes),
                "sha256": sha(CSV),
                "url": "https://aquacompat.com/data-files/aquarium-species-traits.csv",
                "licenseUrl": "https://aquacompat.com/free-charts/",
            },
            "AquariumCompass": "75-profile JSON not downloaded; remote TLS failure and reuse rights unconfirmed",
            "FishBaseNewer": "fb/v26.07 available but remote TLS failure; explicitly NOT assumed downloaded",
        },
        "summary": summary,
        "aquacompatMatchedSpecies": [
            {"speciesId": sid, **data} for sid, data in sorted(matched.items())
        ],
        "coreFields": result, "ghSeparateFromCore": gh_rows,
        "releaseGate": {
            "newApprovedFields": 0, "newPositivePairRules": 0,
            "sourceReportNotAnIndependentFieldReview": True,
            "requiresOriginalFieldScopeAndReuseValidation": True,
            "requiresIndependentReviewerAndExistingFieldAuthority": True,
            "requiresRealTwoAndThreeFishBrowserAcceptanceAfterApproval": True,
            "mayChangeStockingDecision": False,
        },
    }
    REPORT.with_suffix(".json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    with REPORT.with_suffix(".csv").open("w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(("species_id", "scientific_name", "field", "prior_review_status",
                    "disposition", "has_fishbase_candidate", "has_aquacompat_candidate",
                    "aqua_candidate_semantics", "comparison_to_reviewed", "may_auto_promote"))
        for r in result:
            s = r["source"]
            w.writerow((r["speciesId"], r["scientificName"], r["field"],
                        r["currentReviewStatus"], r["disposition"],
                        int(s["fishBaseV2407Candidate"] is not None),
                        int(s["aquaCompat20261022"] is not None),
                        s["aquaCompatSemanticStatus"], s["comparisonToCurrentReviewed"],
                        "no"))
    # Conflict triage is a reviewer worksheet, NOT authorization to change
    # already reviewed ranges. A different planning range may be intentional.
    with REPORT.with_name(REPORT.name + "-range-review-queue").with_suffix(".csv").open(
            "w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(("species_id", "scientific_name", "field",
                    "current_reviewed_range", "aqua_compat_planning_range",
                    "comparison_status", "review_required", "approval"))
        for item in result:
            src = item["source"]
            if src["comparisonToCurrentReviewed"].startswith("source_range"):
                w.writerow((item["speciesId"], item["scientificName"], item["field"],
                            json.dumps(src["previousReviewedValueForComparison"], ensure_ascii=False),
                            json.dumps(src["aquaCompat20261022"], ensure_ascii=False),
                            src["comparisonToCurrentReviewed"], "yes", "none"))
        for item in gh_rows:
            if item["comparisonToCurrentReviewed"].startswith("source_range"):
                w.writerow((item["speciesId"], item["scientificName"], "gh",
                            json.dumps(item["currentReviewedGH"], ensure_ascii=False),
                            json.dumps(item["aquaCompat"], ensure_ascii=False),
                            item["comparisonToCurrentReviewed"], "yes", "none"))
    print("AQUA_M2_2464_BULK_FIELD_DIFF", json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
