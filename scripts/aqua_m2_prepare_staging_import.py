#!/usr/bin/env python3
"""Aqua M2 first batch: deterministic, LOCAL-SQL-ONLY staging importer.
Generates SQL for the existing 29-row AquaCompat file, using the prior
reviewed catalog mapping. No production connection, model call or field approval.
"""
from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV = ROOT / "evaluation/product/source-samples-20261123/aquacompat-29-species-traits.csv"
AUDIT = ROOT / "evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json"
DEFAULT_OUTPUT = ROOT / "evaluation/product/aqua-m2-20261123-aquacompat29-private-staging-import.sql"

def q(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"

def j(value: object) -> str:
    return q(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))) + "::jsonb"

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def generate() -> tuple[str, dict]:
    audit = json.loads(AUDIT.read_text(encoding="utf-8"))
    raw = CSV.read_bytes()
    source_sha = sha256(raw)
    assert source_sha == audit["sourceVersions"]["AquaCompatCSV"]["sha256"]
    rows = list(csv.DictReader(raw.decode("utf-8-sig").splitlines()))
    assert len(rows) == 29
    exact = {v["originalScientificName"].strip().casefold(): v
             for v in audit["aquacompatMatchedSpecies"]}
    assert len(exact) == 10
    dataset = "aquacompat_species_traits"
    sql = [
        "-- AQUA_M2_PRIVATE_STAGING_ONLY. Generated from source SHA-256: " + source_sha,
        "-- Never execute against production without separately approved DB change.",
        "-- No changes to public.species, public.evidence_sources, reviewed fields or PairRules.",
        "begin;",
        "insert into aqua_import.source_batches "
        "(dataset_key,source_version,source_uri,source_sha256,source_license,license_uri,authorized_use,rights_verified,status,metadata) "
        "values ("
        + ",".join([
            q(dataset),q("2026-10-22"),
            q("https://aquacompat.com/data-files/aquarium-species-traits.csv"),
            q(source_sha),q("CC-BY-4.0"),q("https://aquacompat.com/free-charts/"),
            q("unverified"),"false",q("staged"), j({"datasetRows":29,"catalogExactMatches":10,
                "sourceRightsRequireIndependentSignoff":True,
                "scienceApprovalGranted":False})
        ]) + ") on conflict (dataset_key,source_sha256) do nothing;"
    ]
    candidate_count = 0
    for n, row in enumerate(rows, start=1):
        scientific = row["scientific_name"].strip()
        row_key = f"{n:03d}|{scientific}"
        row_hash = sha256(json.dumps(row, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":")).encode("utf-8"))
        match = exact.get(scientific.casefold())
        # The earlier 308-fish identity audit is the only catalog mapping
        # authority here. The DB independently re-checks catalog_key + Latin
        # name + active published status; other rows remain unmatched.
        if match:
            catalog_key = match["speciesId"]
            filt = ("s.catalog_key=" + q(catalog_key)
                    + " and lower(btrim(s.scientific_name))=lower(btrim(" + q(scientific) + "))"
                    + " and s.status::text='published' and s.deleted_at is null")
            count = "(select count(*) from public.species s where " + filt + ")"
            resolved_id = ("case when " + count + "=1 "
                           + "then (select s.id from public.species s where " + filt + " limit 1)"
                           + " else null end")
            status = "case when " + count + "=1 then 'exact_match' else 'identity_hold' end"
        else:
            resolved_id = "null"
            status = "'unmatched'"
        sql.append(
            "insert into aqua_import.source_rows "
            "(batch_id,row_key,scientific_name,raw_row,row_sha256,species_id,identity_status) "
            "select b.id," + ",".join([q(row_key),q(scientific),j(row),q(row_hash),
                                      resolved_id,status])
            + " from aqua_import.source_batches b where b.dataset_key=" + q(dataset)
            + " and b.source_sha256=" + q(source_sha)
            + " on conflict (batch_id,row_key) do nothing;"
        )
        if not match:
            continue
        for field, value in match["record"].items():
            if field not in {"temperature","ph","gh","adult_size","tank_size",
                             "social_behavior","territoriality"}:
                raise ValueError("Unexpected external field: " + field)
            semantics = str(value.get("meaning","source_field_requires_semantic_review"))
            sql.append(
                "insert into aqua_import.field_candidates "
                "(source_row_id,field_key,source_value,source_semantics,review_state) "
                "select r.id," + q(field) + "," + j(value) + "," + q(semantics)
                + ",'scope_hold' from aqua_import.source_rows r "
                "join aqua_import.source_batches b on b.id=r.batch_id "
                "where b.dataset_key=" + q(dataset)
                + " and b.source_sha256=" + q(source_sha)
                + " and r.row_key=" + q(row_key)
                + " and r.identity_status='exact_match' "
                "on conflict (source_row_id,field_key) do nothing;"
            )
            candidate_count += 1
    sql.append("commit;")
    sql.append(
        "select json_build_object("
        "'batches',(select count(*) from aqua_import.source_batches where dataset_key=" + q(dataset) + "),"
        "'source_rows',(select count(*) from aqua_import.source_rows),"
        "'exact_matches',(select count(*) from aqua_import.source_rows where identity_status='exact_match'),"
        "'field_candidates',(select count(*) from aqua_import.field_candidates),"
        "'published_field_reviews',(select count(*) from public.species_compatibility_field_reviews)"
        ") as staging_readback;"
    )
    return "\n".join(sql) + "\n", {
        "sourceRows":len(rows),"expectedExactMatches":len(exact),
        "potentialCandidateFields":candidate_count,
        "csvSha256":source_sha,"datasetKey":dataset,
        "rightsVerified":False,"scientificApproval":False,
        "productionWrite":False
    }

def main() -> None:
    sql, summary = generate()
    DEFAULT_OUTPUT.write_text(sql, encoding="utf-8")
    print("AQUA_M2_STAGING_IMPORT_GENERATED", json.dumps({
        "path":str(DEFAULT_OUTPUT.relative_to(ROOT)),
        "sqlSha256":sha256(sql.encode("utf-8")), **summary
    }, ensure_ascii=False))

if __name__ == "__main__":
    main()
