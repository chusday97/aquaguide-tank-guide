#!/usr/bin/env python3
"""Aqua M2: exact 17 pending fields vs a verified CC BY 4.0 dataset snapshot.

This script downloads one publisher-provided, version-pinned CSV, checks its
publisher-reported digest, and extracts ONLY exactly matched species records.
It does not assert that a diet observation is household prey risk, nor does it
alter the original Reviewer, Field Authority, pairing rules or runtime.
"""
import csv
import hashlib
import io
import json
from pathlib import Path
import urllib.request
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "evaluation/product/aqua-m2-focus60-26-source-authority-differential-20261201.json"
OUTPUT = ROOT / "evaluation/product/aqua-m2-focus60-17-trophish-ccby-exact-match-20261201.json"
RECORD_ID = 13905414
API_URL = f"https://zenodo.org/api/records/{RECORD_ID}"
DATASET_NAME = "trophish_dataset.csv"
EXPECTED_BYTES = 12354347
EXPECTED_MD5 = "df5ddf63eff8903f66bc3d8ed3162fb0"
CLIENT_HEADERS = {"User-Agent": "AquaGuide CC-BY-4.0 non-publishing exact species batch-review/1.0"}


def get_bytes(url: str, max_bytes: int, timeout: int):
    req = urllib.request.Request(url, headers=CLIENT_HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as response:
        data = response.read(max_bytes+1)
    if len(data) > max_bytes:
        raise RuntimeError("ORIGINAL_SOURCE_TOO_LARGE")
    return data


def build():
    source_bytes = SOURCE.read_bytes()
    prior = json.loads(source_bytes)
    rows = [x for x in prior["rows"] if not x["sourceLeadNowKnown"]]
    assert len(rows) == 17
    field_by_name = defaultdict(list)
    for x in rows:
        field_by_name[x["scientificName"].strip().casefold()].append(x["fieldKey"])
    assert len(field_by_name) == 12

    metadata = json.loads(get_bytes(API_URL, 800000, 18))
    assert metadata["id"] == RECORD_ID
    rights = metadata["metadata"]["license"]
    assert rights["id"] == "cc-by-4.0", "LICENSE_NOT_CC_BY_4_0"
    files = [f for f in metadata["files"] if f["key"] == DATASET_NAME]
    assert len(files) == 1
    info = files[0]
    assert info["size"] == EXPECTED_BYTES and info["checksum"] == "md5:" + EXPECTED_MD5
    file_url = info["links"]["self"]
    assert file_url.startswith(f"https://zenodo.org/api/records/{RECORD_ID}/files/")
    raw = get_bytes(file_url, EXPECTED_BYTES, 105)
    assert len(raw) == EXPECTED_BYTES
    assert hashlib.md5(raw).hexdigest() == EXPECTED_MD5, "PUBLISHER_BYTES_MISMATCH"
    sha256 = hashlib.sha256(raw).hexdigest()
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    required = {"fish_species", "prey_taxon", "prey_class", "prey_origin", "prey_stage",
                "diet_value", "diet_units", "diet_type", "diet_percent",
                "record_id", "source_id", "start_date", "end_date", "habitat_broad"}
    assert required.issubset(set(reader.fieldnames or []))
    found = defaultdict(list)
    record_count = 0
    unique_taxa = set()
    for rec in reader:
        record_count += 1
        exact = rec["fish_species"].strip().casefold()
        unique_taxa.add(exact)
        if exact in field_by_name:
            found[exact].append({k: rec[k] for k in (
                "fish_species", "prey_taxon", "prey_class", "prey_origin",
                "prey_stage", "diet_value", "diet_units", "diet_type",
                "diet_percent", "record_id", "source_id", "start_date",
                "end_date", "habitat_broad")})
    assert record_count == 54750
    assert len(unique_taxa) == 982
    unique_ids = [r["record_id"] for records in found.values() for r in records]
    assert len(set(unique_ids)) == len(unique_ids), "REPEATED_SOURCE_RECORD_ID"
    exact_matches = []
    for scientific, field_keys in sorted(field_by_name.items()):
        records = found.get(scientific, [])
        if records:
            assert all(r["fish_species"].casefold() == scientific for r in records)
            exact_matches.append({
                "scientificName": records[0]["fish_species"],
                "fieldKeys": field_keys,
                "sourceRecordCount": len(records),
                "sourceIds": sorted({r["source_id"] for r in records}),
                "observations": records,
                "scientificScope": "wild_freshwater_diet_observations_not_household_predation_safety",
                "originalSourcePaperLinkedAndIndependentlyChecked": False,
                "fieldPurposeSupportedForHouseholdPredation": False,
                "independentScienceReviewerSigned": False,
                "recordLevelRightsAndUpstreamLineageSigned": False,
                "originalFieldAuthorityApproved": False,
                "positivePairAllowed": False,
            })
    affected = set(sum((x["fieldKeys"] for x in exact_matches), []))
    summary = {
        "focusFieldsChecked": len(rows),
        "distinctTargetSpecies": len(field_by_name),
        "sourceRowsExamined": record_count,
        "sourceTaxaExamined": len(unique_taxa),
        "exactTargetSpeciesMatched": len(exact_matches),
        "exactTargetFieldsWithDietObservations": len(affected),
        "unmatchedTargetFieldCount": len(rows) - len(affected),
        "readyForOriginalReviewer": 0,
        "newScienceApprovals": 0,
        "newFieldAuthorityApprovals": 0,
        "newPairRules": 0,
        "modelCalls": 0,
        "cloudWrites": 0,
        "productionWrites": 0,
    }
    report = {
        "schema": "AQUA_M2_FOCUS60_17_CCBY_TROPHISH_SOURCE_MATCH_NOT_AUTHORITY",
        "asOf": "2026-12-01",
        "baseline26ReportSha256": hashlib.sha256(source_bytes).hexdigest(),
        "dataset": {
            "name": "TroPhish: A global dataset of freshwater fish trophic interactions",
            "recordId": RECORD_ID,
            "originalPage": f"https://zenodo.org/records/{RECORD_ID}",
            "downloadUrl": file_url,
            "recordMetadataUrl": API_URL,
            "licenseCode": "CC-BY-4.0",
            "publisherRecordRightsDeclaration": rights,
            "publisherOriginalFileBytes": len(raw),
            "publisherOriginalFileMD5": EXPECTED_MD5,
            "downloadedOriginalFileSha256": sha256,
            "versionPinned": True,
            "authors": metadata["metadata"].get("creators", []),
            "originalFileNotCopiedToProject": True,
            "upstreamSourceLineageNotIndependentlyVerified": True,
            "siteLicenseDoesNotWaiveFieldScienceGate": True,
        },
        "summary": summary,
        "exactSpeciesObservations": exact_matches,
        "unmatchedFields": [
            {"fieldKey": x["fieldKey"], "scientificName": x["scientificName"], "field": x["field"]}
            for x in rows if x["fieldKey"] not in affected
        ],
        "scopeGuard": [
            "Only a dietary observation can be suggested for source-scoped review. No cross-species aquarium prey conclusion.",
            "A reported insect/crustacean/algae prey does not prove absence of fish predation.",
            "Source_id bibliography and observation context require independent original Reviewer and rights review.",
            "Dataset CC BY4 licensing does not automatically override upstream third-party FishBase data restrictions.",
            "All 17 focus slots remain without newly approved direct household predation/husbandry fields.",
        ],
        "next": "Resolve publisher original source_id linkage and independent reuse rights for exact hit before enqueuing original Reviewer; batch-screen other unmatched species with field-relevant commercially reusable data."
    }
    OUTPUT.write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print("AQUA_M2_TROPHISH_EXACT_SOURCE_CCBY_BATCH_PASS", json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    build()
