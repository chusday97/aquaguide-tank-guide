#!/usr/bin/env python3
"""Fail-closed regression for the derived Aqua 308x9 rights audit."""
import csv
import hashlib
import json
from pathlib import Path
R = Path(__file__).resolve().parent.parent
base = R / "evaluation/product"
summary = json.loads((base / "aqua-m2-field-license-classification-20261123.json").read_text())
with (base / "aqua-m2-field-license-classification-20261123.csv").open(newline="",encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
assert len(rows) == summary["field_rows"] == 2772
assert len({(r["species_id"], r["field"]) for r in rows}) == 2772
assert len({r["species_id"] for r in rows}) == 308
assert sum(summary["licenseActionsByField"].values()) == 2772
assert sum(summary["scienceDispositionByField"].values()) == 2772
assert summary["sourceCandidatePresence"] == sum(bool(r["source_candidates"]) for r in rows)
assert all(r["record_level_rights_verified"] == "NO" for r in rows)
assert all(r["commercial_publication_authorized_by_this_audit"] == "NO" for r in rows)
assert all(r["new_scientific_field_approved_by_this_audit"] == "NO" for r in rows)
assert all(r["image_rights_inherited"] == "NO" for r in rows)
assert summary["careImagesSeparate"]["release_decision"] == "HOLD"
assert summary["careImagesSeparate"]["independently_licensed"] == 0
assert summary["safety"]["production_database_writes"] == 0
for path, digest in summary["sourceInputSha256"].items():
    assert hashlib.sha256((R / path).read_bytes()).hexdigest() == digest, path
print("PASS: 308 species, 2772 fields, traceable source hashes, no legal/science/image publication rights silently granted")
