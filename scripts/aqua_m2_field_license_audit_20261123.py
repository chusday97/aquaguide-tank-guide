#!/usr/bin/env python3
"""Read-only-input Aqua M2 field-by-field rights/science inventory.
No publication, source rewriting, external fetch, database write or approval.
Outputs are derived candidates; never an authorization to publish facts.
"""
import collections
import csv
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = ROOT / "evaluation/product"
INPUT = BASE / "aqua-308-professional-licensed-field-diff-20261121.json"
RECENT = BASE / "aqua-m2-2464-bulk-source-field-diff-20261123.json"
IMAGE = ROOT / "evals/visual-audit/AQUA_PG17_IMAGE_RELEASE_BUILD_GATE_20261122.json"
OUT = BASE / "aqua-m2-field-license-classification-20261123.csv"
SUMMARY = BASE / "aqua-m2-field-license-classification-20261123.json"
def load(path):
    with path.open(encoding="utf-8") as f:
        return json.load(f)
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def source_code(s):
    t = (s or "").lower()
    if t.startswith("fishbase") or t.startswith("fishbase-"):
        return "FISHBASE_CC_BY_NC_4_CONDITIONAL"
    if t.startswith("trophish"):
        return "TROPHISH_CC_BY_4_ATTRIBUTION"
    if t.startswith("aquacompat"):
        return "AQUACOMPAT_CC_BY_4_ATTRIBUTION"
    if t.startswith("seriouslyfish"):
        return "SERIOUSLYFISH_BULK_PERMISSION_REVIEW"
    if t.startswith("gbif"):
        return "GBIF_TAXONOMY_CC_BY_4_ONLY"
    return "UNVERIFIED_SOURCE_RIGHTS"
def candidate_names(value):
    if not isinstance(value, dict):
        return []
    raw = value.get("source")
    return [str(x) for x in (raw if isinstance(raw, list) else [raw]) if x]
def evidence_names(ids):
    return [str(x) for x in (ids or []) if x]
def rights_action(codes):
    if not codes:
        return "NO_TRACEABLE_SOURCE_NEEDS_RESEARCH"
    if "SERIOUSLYFISH_BULK_PERMISSION_REVIEW" in codes:
        return "RESTRICTED_BULK_PERMISSION_REVIEW_OR_REPLACE"
    if "UNVERIFIED_SOURCE_RIGHTS" in codes:
        return "UNKNOWN_SOURCE_RIGHTS_VERIFY_OR_REPLACE"
    if "FISHBASE_CC_BY_NC_4_CONDITIONAL" in codes:
        return "NONCOMMERCIAL_ONLY_FOR_FISHBASE_COMPONENT"
    return "OPEN_LICENSE_CANDIDATE_ATTRIBUTION_CHECK"
def scan():
    a, b, i = load(INPUT), load(RECENT), load(IMAGE)
    core = {(x["speciesId"], x["field"]): x for x in b["coreFields"]}
    gh = {x["speciesId"]: x for x in b["ghSeparateFromCore"]}
    assert len(a["fieldSlots"]) == 2772
    assert len(core) == 2464 and len(gh) == 308
    assert len({(x["speciesId"],x["field"]) for x in a["fieldSlots"]}) == 2772
    rows = []
    for x in a["fieldSlots"]:
        id_, field = x["speciesId"], x["field"]
        candidate = candidate_names(x.get("sourceCandidate"))
        recent = core.get((id_, field)) if field != "gh" else gh.get(id_)
        newer = (recent or {}).get("source") or {}
        if field != "gh" and newer.get("aquaCompat20261022") is not None:
            candidate.append("AquaCompat.20261022")
        if field == "gh" and (recent or {}).get("aquaCompat") is not None:
            candidate.append("AquaCompat.20261022")
        if field == "gh" and (recent or {}).get("fishBaseV2407Candidate") is not None:
            candidate.append("FishBase.stocks")
        if field != "gh" and newer.get("fishBaseV2407Candidate") is not None:
            candidate.append("FishBase.v24.07")
        candidate = list(dict.fromkeys(candidate))
        ids = evidence_names(x.get("priorEvidenceIds"))
        c_codes = sorted({source_code(y) for y in candidate})
        evidence_codes = sorted({source_code(y) for y in ids})
        # Source leads and prior citations are distinct. Neither proves record-level rights.
        all_codes = sorted(set(c_codes + evidence_codes))
        action = rights_action(all_codes)
        triage = x.get("triage") or "UNSPECIFIED"
        science = ("EXISTING_REVIEW_STATE_RETAINED_NOT_NEW_APPROVAL"
                   if triage.startswith("KEEP_") else
                   ("IDENTITY_SCOPE_HOLD" if "IDENTITY" in triage or "VARIANT" in triage
                    else "INDEPENDENT_SCIENCE_REVIEW_REQUIRED"))
        rows.append({
            "species_id": id_, "scientific_name": x["scientificName"],
            "field": field, "existing_review_status": x.get("priorAuditStatus",""),
            "science_disposition": science, "existing_triage": triage,
            "source_candidates": ";".join(candidate), "existing_evidence_ids": ";".join(ids),
            "candidate_license_clues": ";".join(c_codes),
            "prior_evidence_license_clues": ";".join(evidence_codes),
            "rights_action": action,
            "record_level_rights_verified": "NO",
            "commercial_publication_authorized_by_this_audit": "NO",
            "new_scientific_field_approved_by_this_audit": "NO",
            "image_rights_inherited": "NO",
            "next_step": ("INDEPENDENT_IDENTITY_REVIEW" if science=="IDENTITY_SCOPE_HOLD"
                          else "CHECK_FULL_SOURCE_LICENSE_ATTRIBUTION_AND_FIELD_SCOPE"),
        })
    counts = lambda key: dict(sorted(collections.Counter(r[key] for r in rows).items()))
    summary = {
        "kind": "AQUA_M2_FIELD_LICENSE_CLASSIFICATION_RESEARCH_ONLY",
        "status": "P0_SNAPSHOT_ONLY_NOT_PUBLICATION_APPROVAL",
        "sourceInputSha256": {str(x.relative_to(ROOT)):sha(x) for x in (INPUT, RECENT, IMAGE)},
        "species":308, "fields_per_species":9,"field_rows":len(rows),
        "licenseActionsByField":counts("rights_action"),
        "scienceDispositionByField":counts("science_disposition"),
        "sourceCandidatePresence":sum(bool(r["source_candidates"]) for r in rows),
        "sourceReferencePresence":sum(bool(r["existing_evidence_ids"]) for r in rows),
        "scopeCautions":[
            "Field rights statuses are conservative automated leads, not legal approval.",
            "Historical reviewed evidence IDs have not been checked for license or completeness per URL.",
            "CC BY-NC rights are limited to eligible noncommercial use, with attribution/backlink.",
            "CC BY candidates need license/attribution/provenance verification; dataset license does not automatically cover pictures or quoted third-party text.",
            "GBIF taxonomy identity evidence does not establish aquarium husbandry.",
            "FishBase environment values and diet samples cannot establish hard tolerance or safe stocking.",
            "Unknown/mixed sources must not be silently treated as commercial-cleared.",
            "Private Supabase source batches are separately scope_hold; no live cloud read in this offline report.",
        ],
        "currentPrivateStagingFromLatestAuthority":{
            "source_rows":621,"field_candidates":275,"science_review_status":"SCOPE_HOLD",
            "rights_verified_per_record":"NOT_CONFIRMED_BY_LIVE_READ",
            "origin":"CURRENT_STATE.md 2026-11-23; NOT A FRESH CLOUD QUERY"
        },
        "careImagesSeparate": {
            "catalog_images":i["images"]["totalCurrentCatalog"],
            "visual_p0":i["images"]["p0VisualRisks"],
            "visual_p1":i["images"]["p1VisualRisks"],
            "independently_licensed":i["images"]["independentLicenseApprovalCount"],
            "release_decision":i["images"]["releaseDecision"],
            "note":"Care image catalog only, NOT 486 species-cover licensing inventory."
        },
        "safety": {"writes_to_approved_species":0,"new_pair_permissions":0,"production_database_writes":0}
    }
    assert summary["field_rows"] == 2772 and sum(summary["licenseActionsByField"].values()) == 2772
    with OUT.open("w", encoding="utf-8", newline="") as f:
        w=csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader();w.writerows(rows)
    SUMMARY.write_text(json.dumps(summary, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps({"csv":str(OUT.relative_to(ROOT)), "summary":str(SUMMARY.relative_to(ROOT)),
                      "rows":len(rows),"rights":summary["licenseActionsByField"],
                      "science":summary["scienceDispositionByField"]}, ensure_ascii=False))
if __name__=="__main__":
    scan()
