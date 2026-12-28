#!/usr/bin/env python3
"""Aqua P0: full 308-fish licensed structured-source / reviewed-field diff.

Reuses frozen 2026-11-18 Aqua reviewed 308x8 audit, GBIF taxonomy audit,
FishBase fb/v24.07 local source tables, current (live) reviewed GH snapshot,
existing 50-task active queue, and CC-BY-4.0 TroPhish source.
Only a restricted read/query against a pinned 4 MB stocks parquet URL.
No source bulk mirror, AI model, product-state mutation or automatic approval.

Run with existing isolated DuckDB Python 3.14:
PYTHONPATH=/private/tmp/aqua-fishbase-duckdb-20261118 /usr/local/bin/python3.14 \
 scripts/aqua-308-professional-licensed-field-diff-20261121.py
"""
import collections
import csv
import hashlib
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "evaluation/product"
SRC = OUT / "source-samples-20261118/fishbase-noncommercial-fb-v24.07"
TROPHISH = OUT / "source-samples-20261118/trophish/trophish_dataset_v3.csv"
STOCKS = "https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/stocks.parquet"
FIELDS = ("water", "temperature", "ph", "adult_size", "tank_size",
          "social_behavior", "territoriality", "predation")
ALL_FIELDS = (*FIELDS, "gh")
REVIEWED = {"reviewed_supported", "reviewed_neutral_or_negative"}
PERMISSION = {
    "FishBase": {
        "version": "fb/v24.07", "license": "CC BY-NC 4.0",
        "scope": "NONCOMMERCIAL_ONLY_WITH_FISHBASE_ATTRIBUTION_AND_SPECIES_BACKLINK",
        "dataset": "https://source.coop/cboettig/fishbase",
        "originalPublisher": "https://fishbase.org/search.php",
        "originalBookTextOrImagesLicensed": False,
        "automaticAquariumGHHardThresholdPermission": False,
    },
    "TroPHish": {
        "dataset": "https://doi.org/10.5281/zenodo.13905414",
        "license": "CC BY 4.0", "scope": "ATTRIBUTION_REQUIRED",
        "observationIsSafeCoStockingPermission": False,
    },
    "GBIF": {
        "dataset": "https://doi.org/10.15468/39omei",
        "license": "CC BY 4.0",
        "scope": "BACKBONE_TAXON_IDENTITY_ONLY_NOT_HUSBANDRY",
    },
    "NeotropicalEcomatrix": {
        "dataset": "https://doi.org/10.7910/DVN/SBU82J",
        "license": "CC0 1.0",
        "scope": "LOCALLY_PRESENT_LICENSED_NOT_USED_IN_THIS_SOURCE_DIFF",
        "reviewNeeded": "Geographic prey stage/size and exact sample identity.",
    },
    "USGSFishTraits": {
        "scope": "LOCAL_ZIP_REVIEW_HOLD_SOURCE_SPECIFIC_RIGHTS_NOT_ASSESSED",
        "fieldClaimsProduced": 0,
    },
}


def h(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def load(name):
    return json.loads((OUT / name).read_text(encoding="utf-8"))


def assert_source_data(provenance):
    actual = {}
    for table in ("species", "ecology", "diet", "fooditems", "refrens"):
        f = SRC / (table + ".parquet")
        assert f.exists(), f
        actual[table] = dict(path=str(f.relative_to(ROOT)), bytes=f.stat().st_size,
                             sha256=h(f))
        expected = provenance.get(table)
        if expected:
            assert actual[table]["sha256"] == expected, f"Modified source table: {table}"
    return actual


def current_gh():
    cmd = ["node", "--import", "tsx",
           "scripts/aqua-compatibility-reviewed-gh-308-snapshot-20261121.ts",
           "--json"]
    output = subprocess.check_output(cmd, cwd=str(ROOT), text=True, timeout=45)
    data = json.loads(output)
    assert data["fishCount"] == 308 and len(data["rows"]) == 308
    assert tuple(data['coreFields']) == FIELDS, 'Current core-field schema changed: review drift before diff.'
    actual = {r["id"]: r for r in data["rows"]}
    assert len(actual) == 308
    return actual


def numeric_range(record, low, high, reference):
    if not record:
        return None
    a, b, c = record.get(low), record.get(high), record.get(reference)
    if a is None or b is None or a > b:
        return None
    if low == "pHMin" and (a < 0 or b > 14):
        return None
    if low == "dHMin" and (a < 0 or b > 100):
        return None
    if low == "TempMin" and (a < -20 or b > 55):
        return None
    return {"min": float(a), "max": float(b), "unit": "dH" if low == "dHMin"
            else "pH" if low == "pHMin" else "degrees_C",
            "refNo": c, "sourceFields": [low, high, reference],
            "hasFieldSpecificReference": c is not None,
            "evidenceRole": "REPORTED_ENVIRONMENT_OR_BOOK_RANGE_NOT_HARD_LIFE_LIMIT"}


def source_fields(species, stocks, ecology, fooditems, diet, trophish):
    result = {}
    if species:
        flag = {x: species.get(x) for x in ("Fresh", "Brack", "Saltwater")}
        if any(x == 1 for x in flag.values()):
            result["water"] = {
                "kind": "SPECIES_HABITAT_FLAGS",
                "source": "FishBase.species", "values": flag,
                "refNo": species.get("SpeciesRefNo"),
                "fieldSpecificReference": False,
                "scope": "SPECIES_HABITAT_NOT_TANK_COMPATIBILITY",
            }
        length = species.get("Length")
        length_ref = species.get("MaxLengthRef")
        if length and length > 0:
            result["adult_size"] = {
                "kind": "REPORTED_MAX_LENGTH_NOT_ADULT_SIZE",
                "source": "FishBase.species", "lengthCm": float(length),
                "lengthType": species.get("LTypeMaxM"), "refNo": length_ref,
                "fieldSpecificReference": length_ref is not None,
                "scope": "LARGEST_RECORDED_LENGTH_NOT_ADULT_CARE_MINIMUM",
            }
    for key, lo, hi, ref in (
        ("temperature", "TempMin", "TempMax", "TempRef"),
        ("ph", "pHMin", "pHMax", "pHRef"),
        ("gh", "dHMin", "dHMax", "dHRef"),
    ):
        value = numeric_range(stocks, lo, hi, ref)
        if value is not None:
            result[key] = {
                "kind": "REPORTED_WATER_RANGE",
                "source": "FishBase.stocks",
                **value,
                "scope": "RECOMMENDED_OR_REPORTED_RANGE_NOT_PROVEN_HARD_EXCLUSION",
            }
    positive_social = []
    for row in ecology:
        positive = {name: row.get(name) for name in ("Schooling", "Shoaling", "Solitary")
                    if row.get(name) is not None and row.get(name) > 0}
        if not positive:
            continue
        positive_social.append({
            "codes": positive, "refNo": row.get("SchoolShoalRef") or row.get("EcologyRefNo"),
            "lifeStage": [row.get("SchoolingLifestage"), row.get("ShoalingLifestage")],
        })
    if positive_social:
        result["social_behavior"] = {
            "kind": "POSITIVE_ECOLOGY_SOCIAL_OBSERVATION",
            "source": "FishBase.ecology", "entries": positive_social[:6],
            "sourceCount": len(positive_social),
            "fieldSpecificReference": any(x["refNo"] is not None for x in positive_social),
            "scope": "ECOLOGY_SOCIAL_INDICATION_NOT_SPECIES_GROUP_COUNT",
        }
    food = [
        {"food": f.get("Foodname") or f.get("Foodgroup"), "preySpecCode": f.get("PreySpecCode"),
         "refNo": f.get("FoodsRefNo"), "predatorStage": f.get("PredatorStage"),
         "preyStage": f.get("PreyStage")}
        for f in fooditems
        if f.get("FoodsRefNo") is not None
        and (f.get("Foodname") or f.get("Foodgroup") or f.get("PreySpecCode"))
    ]
    trophi = [
        {"preyTaxon": t.get("prey_taxon"), "sourceId": t.get("source_id"),
         "recordId": t.get("record_id"), "preyStage": t.get("prey_stage"),
         "fishLength": t.get("fish_min_length")}
        for t in trophish if t.get("record_id") and t.get("source_id")
    ]
    if food or trophi:
        result["predation"] = {
            "kind": "DIET_OR_OBSERVED_PREY_CANDIDATE",
            "source": [name for name, rows in (("FishBase.fooditems", food),
                        ("TroPHish.v3", trophi)) if rows],
            "fishbaseRecordCount": len(food),
            "fishbaseReferenceIds": sorted({x['refNo'] for x in food if x.get('refNo') is not None}),
            "troPHishSourceIds": sorted({x['sourceId'] for x in trophi if x.get('sourceId')}),
            "fishbaseNamedPreySpecCodeCount": sum(bool(x.get("preySpecCode")) for x in food),
            "fishbaseRecordSamples": food[:8],
            "fishbaseDietOtherStageRows": sum(bool(x.get("DietRefNo")) for x in diet),
            "troPHishRecordCount": len(trophi),
            "troPHishRecordSamples": trophi[:8],
            "fieldSpecificReference": bool(food or trophi),
            "scope": "OBSERVED_FOOD_NOT_DIRECT_PAIR_COMPATIBILITY_OR_NEGATIVE_PREY_PROOF",
        }
    # FishBase has no approved aquarium tank minimum or scoped territoriality
    # in these tables. Do not infer these from length / generic aggression.
    return result


def group_rows(con, table, columns, key_name, target_codes, url=None):
    cols = list(columns)
    assert all(x.replace("_", "").isalnum() for x in cols), cols
    ident = ",".join(str(x) for x in sorted(target_codes))
    source = "read_parquet(?)" if url else table
    query = "select " + ",".join(cols) + " from " + source + " where " + key_name + " in (" + ident + ")"
    parameters = [url] if url else []
    by = collections.defaultdict(list)
    for raw in con.execute(query, parameters).fetchall():
        row = dict(zip(cols, raw))
        by[row[key_name]].append(row)
    return by


def main():
    baseline = load("aqua-compatibility-all-species-professional-evidence-audit-20261118.json")
    first_source = load("aqua-fishbase-direct-evidence-89-gap-screen-20261118.json")
    gbif = load("aqua-gbif-licensed-taxonomy-308-fish-20261118.json")
    active = load("aqua-compatibility-active-professional-evidence-queue-20261118.json")
    old_source = first_source["source"]
    local_hashes = assert_source_data(old_source["sourceSHA256"])
    gh = current_gh()
    assert baseline["summary"]["eligibleSpeciesObjects"] == 308
    assert baseline["summary"]["fieldSlots"] == 2464
    assert baseline["summary"]["unresolvedFieldSlots"] == 1193
    assert len(baseline["rows"]) == 308
    assert len(first_source["matchingCatalog"]) == 308
    assert len(gbif["rows"]) == 308
    assert len(active["activeFieldQueue"]) == 50
    assert sum(bool(x["reviewedGH"]) for x in gh.values()) == 64

    match = {row["aquaSpeciesId"]: row for row in first_source["matchingCatalog"]}
    gbif_by_id = {row["speciesId"]: row for row in gbif["rows"]}
    baseline_by_id = {row["speciesId"]: row for row in baseline["rows"]}
    assert len(match) == len(gbif_by_id) == len(baseline_by_id) == 308
    codes = sorted(set(row["sourceSpecCode"] for row in match.values()
                       if row["matchState"] == "EXACT_NAME"))
    assert len(codes) == 104
    exact = [row for row in match.values() if row["matchState"] == "EXACT_NAME"]
    assert len(exact) == 110
    code_group = collections.defaultdict(list)
    for row in exact:
        code_group[row["sourceSpecCode"]].append(row["aquaSpeciesId"])
    duplicate_groups = [
        {"fishBaseSpecCode": code, "aquaCatalogIds": sorted(values)}
        for code, values in sorted(code_group.items())
        if len(values) > 1
    ]
    assert len(duplicate_groups) == 6

    con = duckdb.connect(database=":memory:")
    for tab in ("species", "ecology", "fooditems", "diet", "refrens"):
        source_path = str(SRC / (tab + ".parquet")).replace("'", "''")
        con.execute("create view " + tab + " as select * from read_parquet('" + source_path + "')")

    species = group_rows(con, "species",
        ("SpecCode", "Genus", "Species", "SpeciesRefNo", "Fresh", "Brack",
         "Saltwater", "Length", "LTypeMaxM", "MaxLengthRef", "CommonLength",
         "CommonLengthRef"),
         "SpecCode", codes)
    assert all(len(species[code]) == 1 for code in codes)

    stocks = group_rows(con, "stocks", (
        "SpecCode", "StockCode", "TempMin", "TempMax", "TempRef",
        "pHMin", "pHMax", "pHRef", "dHMin", "dHMax", "dHRef"),
        "SpecCode", codes, STOCKS)
    assert all(len(stocks[code]) == 1 for code in codes), (
        "Multiple stocks per taxon require explicit stock-scoped review."
    )
    ecology = group_rows(con, "ecology", (
        "SpecCode", "Schooling", "Shoaling", "Solitary", "SchoolShoalRef",
        "EcologyRefNo", "SchoolingLifestage", "ShoalingLifestage"),
        "SpecCode", codes)
    fooditems = group_rows(con, "fooditems", (
        "SpecCode", "FoodsRefNo", "Foodgroup", "Foodname", "PreySpecCode",
        "PredatorStage", "PreyStage"),
        "SpecCode", codes)
    diet = group_rows(con, "diet", ("Speccode", "DietRefNo", "SampleStage"),
                      "Speccode", codes)

    metadata = load("source-samples-20261118/trophish/zenodo-v3-metadata.json")
    assert metadata["metadata"]["license"]["id"] == "cc-by-4.0"
    trophy_by_name = collections.defaultdict(list)
    trophy_rows = 0
    with TROPHISH.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            trophy_rows += 1
            trophy_by_name[row["fish_species"].strip().casefold()].append(row)
    assert trophy_rows == 4788

    neotropic = load("source-samples-20261118/neotropical-fish-ecomatrix-10882697-dataset-metadata.json")
    assert neotropic["data"]["latestVersion"]["license"]["rightsIdentifier"] == "CC0-1.0"
    assert gbif["dataset"]["license"].endswith("/by/4.0/legalcode")

    all_reference_numbers = set()
    canonical_sources = {}
    for code in codes:
        s = species[code][0]
        st = stocks[code][0]
        name = (s["Genus"] + " " + s["Species"]).casefold()
        core = source_fields(s, st, ecology[code], fooditems[code],
                            diet[code], trophy_by_name.get(name, []))
        canonical_sources[code] = core
        for record in core.values():
            if isinstance(record.get("refNo"), int):
                all_reference_numbers.add(record["refNo"])
            for ref_no in record.get('fishbaseReferenceIds', []):
                if isinstance(ref_no, int):
                    all_reference_numbers.add(ref_no)
            if isinstance(record.get("entries"), list):
                for e in record["entries"]:
                    if isinstance(e.get("refNo"), int):
                        all_reference_numbers.add(e["refNo"])
            if isinstance(record.get("fishbaseRecordSamples"), list):
                for e in record["fishbaseRecordSamples"]:
                    if isinstance(e.get("refNo"), int):
                        all_reference_numbers.add(e["refNo"])
        for water_field in ("temperature", "ph", "gh"):
            x = core.get(water_field)
            if x and x.get("refNo"):
                all_reference_numbers.add(x["refNo"])
    refs = {}
    if all_reference_numbers:
        numbers = ",".join(str(i) for i in sorted(all_reference_numbers))
        refs = {x[0]: {"refNo": x[0], "authors": x[1], "year": x[2], "title": x[3]}
                for x in con.execute(
                    "select RefNo,Author,Year,Title from refrens where RefNo in (" + numbers + ")"
                ).fetchall()}

    verified_trophish_catalog = set()
    inventory = []
    slots = []
    queue = []
    match_counts = collections.Counter()
    source_presence = collections.Counter()
    missing_with_source = collections.Counter()
    triage_counts = collections.Counter()
    reference_missing = collections.Counter()
    active_field_tasks = {(x["speciesId"], x["field"]): x
                          for x in active["activeFieldQueue"]}
    assert len(active_field_tasks) == 50
    for row in baseline["rows"]:
        sid = row["speciesId"]
        m, gb, reviewedGH = match[sid], gbif_by_id[sid], gh[sid]
        assert row["scientificName"] == m["scientificName"]
        assert row["scientificName"] == reviewedGH["scientificName"]
        for field in FIELDS:
            assert row['fields'][field]['status'] == reviewedGH['coreFieldStatuses'][field], (
                'Current Aqua runtime core review has drifted from the frozen audit', sid, field)
        match_state = m["matchState"]
        match_counts[match_state] += 1
        code = m["sourceSpecCode"] if match_state == "EXACT_NAME" else None
        scoped = canonical_sources[code] if code is not None else {}
        if code is not None and "TroPHish.v3" in scoped.get("predation", {}).get("source", []):
            verified_trophish_catalog.add(sid)
        field_rows = {}
        for field in ALL_FIELDS:
            if field == "gh":
                status = "reviewed_supported" if reviewedGH["reviewedGH"] else "needs_research"
                prior_evidence = reviewedGH["reviewedSourceIds"]
            else:
                state = row["fields"][field]
                status = state["status"]
                prior_evidence = state["evidenceIds"]
            candidate = scoped.get(field)
            if candidate is not None:
                source_presence[field] += 1
            if field == "gh" and reviewedGH["reviewedGH"]:
                decision = "KEEP_ALREADY_REVIEWED_GH"
            elif field != "gh" and status in REVIEWED:
                decision = "KEEP_EXISTING_REVIEWED_CORE"
            elif row["identityBoundary"] or match_state == "IDENTITY_HOLD":
                decision = "HOLD_IDENTITY_UNRESOLVED"
            elif match_state == "QUALIFIED_VARIANT_HOLD":
                decision = "HOLD_VARIANT_SCOPE_NOT_INHERITED"
            elif match_state == "NO_MATCH":
                decision = "HOLD_SOURCE_NAME_NOT_MATCHED"
            elif candidate is None:
                decision = "HOLD_SOURCE_FIELD_ABSENT"
            elif gb['taxonomyStatus'] != 'exact_species_taxonomy_candidate':
                decision = 'HOLD_GBIF_TAXONOMY_CONFLICT'
            elif len(code_group[code]) > 1:
                decision = 'HOLD_SHARED_SOURCE_TAXON_DUPLICATE_CATALOG_IDENTITY'
            elif field in ("gh", "temperature", "ph") and candidate.get("refNo") is None:
                decision = "HOLD_FIELD_REFERENCE_MISSING"
            elif field in ("predation", "social_behavior", "adult_size", "water", "gh"):
                decision = "CANDIDATE_SCOPE_REVIEW_REQUIRED"
            else:
                decision = "CANDIDATE_FIELD_REFERENCE_REVIEW_REQUIRED"
            triage_counts[decision] += 1
            if candidate and (field == "gh" and not reviewedGH["reviewedGH"]
                              or field != "gh" and status not in REVIEWED):
                missing_with_source[field] += 1
            if candidate and candidate.get("fieldSpecificReference") is False:
                reference_missing[field] += 1

            evidence = {
                "field": field, "priorAuditStatus": status,
                "priorEvidenceIds": prior_evidence, "sourceCandidate": candidate,
                "triage": decision, "independentReviewerStatus": "NOT_APPROVED_IN_THIS_AUDIT",
                "originalBookPageReviewed": False,
                "newReviewedFactApproved": False,
                "positivePairRuleApproved": False,
                "productionWriteApproved": False,
            }
            field_rows[field] = evidence
            slots.append({"speciesId": sid, "scientificName": row["scientificName"], **evidence})
            if decision.startswith("CANDIDATE_"):
                orig = active_field_tasks.get((sid, field))
                score = (
                    (0 if row["priority"] == "P0" else 10 if row["priority"] == "P1" else 20)
                    + (0 if orig else 4)
                    + {"predation": 0, "territoriality": 1, "gh": 2, "ph": 3,
                       "temperature": 4, "adult_size": 5, "social_behavior": 6,
                       "water": 7, "tank_size": 8}[field]
                    + (5 if len(code_group[code]) > 1 else 0)
                )
                queue.append({
                    "taskId": f"aqua-308-source-diff:{sid}:{field}",
                    "speciesId": sid, "name": row["name"],
                    "scientificName": row["scientificName"], "field": field,
                    "currentStatus": status, "triage": decision,
                    "priorityScore": score, "originalCoreRiskPriority": row["priority"],
                    "inExistingActive50": bool(orig),
                    "sourceFamily": candidate.get("source"),
                    "fieldRefNo": candidate.get("refNo") or candidate.get('fishbaseReferenceIds'),
                    "sourceScope": candidate.get("scope"),
                    "sourceLicense": "CC BY-NC 4.0; noncommercial + attribution + species backlink"
                      if candidate.get("source") != ["TroPHish.v3"] else "CC BY 4.0",
                    "requires": [
                        "Exact scientific name and variant/duplicate catalog identity",
                        "Field-specific original reference and source-license attribution",
                        "Environmental vs husbandry recommended vs physiological hard-limit role",
                        "Independent field Reviewer (separate from PairRule Reviewer)",
                    ],
                    "approved": False,
                })
        inventory.append({
            "speciesId": sid, "name": row["name"], "scientificName": row["scientificName"],
            "identityBoundary": row["identityBoundary"],
            "sourceMatch": match_state,
            "fishBaseSpecCode": code,
            "sharedFishBaseSpecCodeWith": sorted(
                id for id in code_group[code] if id != sid
            ) if code is not None else [],
            "gbifTaxonomyStatus": gb["taxonomyStatus"],
            "coreDecisionReadyInExistingAudit": row["coreDecisionReady"],
            "originalRiskPriority": row["priority"],
            "reviewedGH": reviewedGH["reviewedGH"],
            "sourceCandidateFields": sorted(scoped),
            "sourceCandidateCount": len(scoped),
            "fields": field_rows,
        })

    queue.sort(key=lambda x: (x["priorityScore"], x["scientificName"], x["field"], x["speciesId"]))
    assert len(inventory) == 308 and len(slots) == 308 * 9
    assert sum(1 for x in slots if x["field"] != "gh" and x["priorAuditStatus"] not in REVIEWED) == 1193
    assert sum(1 for x in slots if x["field"] == "gh" and x["priorAuditStatus"] in REVIEWED) == 64
    assert sum(1 for x in slots if x["field"] == "gh" and x["priorAuditStatus"] not in REVIEWED) == 244
    assert sum(match_counts.values()) == 308
    assert match_counts == {"IDENTITY_HOLD": 91, "EXACT_NAME": 110,
                            "QUALIFIED_VARIANT_HOLD": 101, "NO_MATCH": 6}
    assert len(duplicate_groups) == 6
    assert all(not x["approved"] for x in queue)
    assert all(not x["newReviewedFactApproved"] and not x["positivePairRuleApproved"]
               and not x["productionWriteApproved"] for x in slots)
    approved = sum(1 for x in slots if x["newReviewedFactApproved"])
    assert approved == 0

    reviewer_queue = [
        {"taskId": q["taskId"], "field": q["field"], "speciesId": q["speciesId"],
         "name": q["name"], "currentStatus": q["currentStatus"],
         "priority": q["originalCoreRiskPriority"], "score": q["priorityScore"],
         "source": q["sourceFamily"], "scope": q["sourceScope"],
         "refNo": q["fieldRefNo"], "fieldRefNo": q["fieldRefNo"],
         "triage": q["triage"], "requires": q["requires"],
         "status": "PENDING", "approved": False}
        for q in queue
    ]
    summary = {
        "catalogFish": 308, "existingCoreFields": 8,
        "reviewedCoreSlots": 2464 - 1193,
        "unreadyCoreSlots": 1193, "currentReviewedGH": 64, "unreadyGH": 244,
        "fullCorePlusGHSlots": len(slots), "currentIncompleteSlotsIncludingGH": 1193 + 244,
        "exactFishBaseCatalogRows": len(exact), "uniqueFishBaseSpecCodes": len(codes),
        "sourceMatchClasses": dict(match_counts),
        "duplicatedSourceTaxa": len(duplicate_groups),
        "sourceValuePresenceByField": dict(source_presence),
        "missingFieldWithStructuredCandidate": dict(missing_with_source),
        "triageByDisposition": dict(triage_counts),
        "sourceCandidateMissingSpecificReference": dict(reference_missing),
        "missingSlotsWithSourceLead": sum(missing_with_source.values()),
        "candidateReadyForIndependentScopeReview": len(queue),
        "originalActive50OverlapWithNewSourceReview": sum(bool(q['inExistingActive50']) for q in queue),
        "independentFieldReviewQueue": len(queue),
        "activePreviouslyRecordedTargetedTasks": len(active_field_tasks),
        "matchedTroPHishAquaCatalogEntries": len(verified_trophish_catalog),
        "troPHishTotalSourceRows": trophy_rows,
        "newApprovedReviewedFieldSlots": 0, "newApprovedPositivePairs": 0,
        "runtimeMutations": 0, "productionWrites": 0,
    }
    report = {
        "schemaVersion": 1, "generatedUTC": datetime.now(timezone.utc).isoformat(),
        "kind": "AQUA_308_FISH_SOURCE_LICENSE_REVIEWED_FIELD_DIFF_FAIL_CLOSED",
        "scope": "308 fish, eight frozen core fields plus reviewed GH, 2024 versioned source",
        "baseline": {
            "aquaReviewedAudit": "aqua-compatibility-all-species-professional-evidence-audit-20261118.json",
            "aquaReviewedAuditSha256": h(OUT / "aqua-compatibility-all-species-professional-evidence-audit-20261118.json"),
            "fishbaseMatchAudit": "aqua-fishbase-direct-evidence-89-gap-screen-20261118.json",
            "fishbaseMatchAuditSha256": h(OUT / "aqua-fishbase-direct-evidence-89-gap-screen-20261118.json"),
            "gbifTaxonomyAuditSha256": h(OUT / "aqua-gbif-licensed-taxonomy-308-fish-20261118.json"),
            "activeQueueSha256": h(OUT / "aqua-compatibility-active-professional-evidence-queue-20261118.json"),
            "fishBaseLocalTableFiles": local_hashes,
            "fishBaseRemoteStocksUrl": STOCKS,
            "fishBaseRemoteStocksVersion": "fb/v24.07",
            "fishBaseRemoteStocksReadMode": "DDB_104_EXACT_CODES_PREDICATE_QUERY_NOT_LOCAL_MIRROR",
            "troPHishFileSha256": h(TROPHISH),
            "troPHishMetadataSha256": h(OUT / "source-samples-20261118/trophish/zenodo-v3-metadata.json"),
            "neotropicalMetadataSha256": h(OUT / "source-samples-20261118/neotropical-fish-ecomatrix-10882697-dataset-metadata.json"),
        },
        "licensePolicy": PERMISSION,
        "scopeRules": [
            "FishBase versioned source numeric field != independently reviewed husbandry fact.",
            "No inferred GH hard conflict from a recommendation, field environment dH or tolerance anecdote.",
            "Diet food records do NOT prove direct pair safety or that other prey groups are safe.",
            "FishBase maximum fish length != recommended stocking minimum or adult measured length.",
            "Zero/empty schooling flags are NOT reviewed negative social behavior.",
            "Stock/taxon duplicate catalog rows must remain explicit review tasks; identity is not presumed.",
            "Fish invertebrate, hybrids and unresolved trade varieties require separate scientific gates.",
            "TroPHish CC BY 4.0 food records need exact taxon, original study scope, stage and prey resolution.",
            "No independent field review, positive PairRule authorization, UI changes, Git push or production write.",
        ],
        "summary": summary,
        "fishBaseFieldReferenceBibliography": {str(k): v for k,v in sorted(refs.items())},
        "duplicateCatalogSourceTaxa": duplicate_groups,
        "species": inventory,
        "fieldSlots": slots,
        "independentReviewQueue": reviewer_queue,
        "reviewPermissions": {
            "mayUseAsInternalSourceLead": True, "newReviewedFactCount": 0,
            "newPositivePairRuleCount": 0, "mayAutoStockFish": False,
            "mayAutoPromoteFishBaseEnvironmentRanges": False,
        },
    }
    OUT.mkdir(parents=True, exist_ok=True)
    main_output = OUT / "aqua-308-professional-licensed-field-diff-20261121.json"
    main_output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n",encoding="utf-8")
    queue_file = OUT / "aqua-308-professional-reviewed-gap-queue-20261121.csv"
    with queue_file.open("w",encoding="utf-8",newline="") as f:
        cols = ("taskId", "speciesId", "name", "field", "currentStatus",
                "priority", "score", "source", "scope", "refNo", "status")
        writer = csv.DictWriter(f, fieldnames=cols)
        writer.writeheader()
        writer.writerows({k: json.dumps(x[k],ensure_ascii=False) if isinstance(x[k],list) else x[k]
                          for k in cols} for x in reviewer_queue)
    print("AQUA_308_LICENSED_FIELD_BATCH_AUDIT_PASS",json.dumps(summary,ensure_ascii=False))
    print("AQUA_SOURCE_AUDIT_OUTPUT",str(main_output.relative_to(ROOT)))
    print("AQUA_SOURCE_REVIEW_QUEUE",str(queue_file.relative_to(ROOT)))


if __name__=="__main__":
    main()
