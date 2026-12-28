#!/usr/bin/env python3
"""Aqua M2: proof-of-net-gain BEFORE any further licensed aquarium-data upload.

All evidence is from real downloaded source bytes and the existing 308x8
reviewed-field diff. Missing identity and vague source concepts never count
as review-ready field gain. No network, model calls or database writes.
"""
from __future__ import annotations
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
import csv
import json
import re

ROOT = Path(__file__).resolve().parents[1]
EVAL = ROOT / "evaluation/product"
DIFF = EVAL / "aqua-m2-2464-bulk-source-field-diff-20261123.json"
AQUACOMPAT = EVAL / "source-samples-20261123/aquacompat-29-species-traits.csv"
TANKMATE = EVAL / "source-samples-20261123/tankmatechecker-99-checker.json"
TARGET = EVAL / "aqua-m2-husbandry-net-gain-gate-20261123"
REVIEWED = {"reviewed_supported", "reviewed_neutral_or_negative"}
TRIAGE = {"no_matching_direct_candidate", "legacy_fishbase_candidate_scope_hold",
          "fishbase_source_species_not_matched"}
HARD_SCOPE = {"predation", "territoriality", "social_behavior", "tank_size"}

def sha_file(path: Path) -> str:
    return sha256(path.read_bytes()).hexdigest()

def read(path: Path):
    return json.loads(path.read_text(encoding="utf8"))

def normalize_name(value: str) -> str:
    return re.sub(r"\s+", " ", value.strip()).casefold()

def review_handoff_candidate(record: dict, catalog: dict, unready: set[tuple],
                             licensed: bool) -> dict:
    """Generic staging guard: a source candidate is NEVER field authority.

    Numeric/group/predation claims enter review handoff only when exact binomial,
    non-ambiguous species identity, field meaning and legal reuse all hold.
    """
    name = normalize_name(record.get("scientific_name") or "")
    matches = catalog.get(name, [])
    if not licensed:
        return {"stage": "rights_hold", "sourceMatchedCatalog": len(matches), "fieldKeys": []}
    if len(matches) != 1:
        return {"stage": "species_identity_hold", "sourceMatchedCatalog": len(matches), "fieldKeys": []}
    fish = matches[0]
    source_sha = record.get("source_sha256")
    source_url = record.get("source_url")
    if (not isinstance(source_sha, str) or not re.fullmatch(r"[a-f0-9]{64}", source_sha)
        or not isinstance(source_url, str) or not source_url.startswith("https://")):
        return {"stage": "source_provenance_hold", "speciesId": fish["speciesId"],
                "fieldKeys": [], "mayPromote": False}
    field_sources = record.get("field_sources") or {}
    def has_field_source(field: str) -> bool:
        refs = field_sources.get(field) if isinstance(field_sources, dict) else None
        return isinstance(refs, list) and len(refs) > 0 and all(
            isinstance(uri, str) and uri.startswith("https://") for uri in refs)
    fields = []
    # 'Group size' requires an explicit actual social-minimum assertion, not
    # an accidental group number, typical pack size or generic temperament.
    num = record.get("minimum_social_group")
    if (isinstance(num, int) and not isinstance(num, bool) and 2 <= num <= 100
        and record.get("minimum_social_group_context") == "minimum_aquarium_group"
        and has_field_source("social_behavior")
        and (fish["speciesId"], "social_behavior") in unready):
        fields.append("social_behavior")
    territory = record.get("territoriality")
    if (territory in ("low", "medium", "high", "breeding_only")
        and record.get("territoriality_context") == "aquarium_territory"
        and has_field_source("territoriality")
        and (fish["speciesId"], "territoriality") in unready):
        fields.append("territoriality")
    tank = record.get("minimum_tank_litres")
    if (isinstance(tank, (int,float)) and not isinstance(tank,bool)
        and 10 <= tank <= 100000 and
        record.get("tank_volume_context") == "adult_sustained_aquarium_housing"
        and has_field_source("tank_size")
        and (fish["speciesId"], "tank_size") in unready):
        fields.append("tank_size")
    prey = record.get("named_fish_prey_scientific_name")
    if (isinstance(prey,str) and re.fullmatch(r"[A-Z][a-z-]+ [a-z-]+",prey)
        and record.get("predator_life_stage") in ("juvenile","adult")
        and record.get("prey_life_stage") in ("fry","juvenile","adult")
        and record.get("source_direct_predation") is True
        and has_field_source("predation")
        and (fish["speciesId"], "predation") in unready):
        fields.append("predation")
    return {"stage": "ready_for_independent_scope_review" if fields else "source_meaning_no_direct_gap",
            "speciesId": fish["speciesId"], "scientificName":fish["scientificName"],
            "fieldKeys":fields,"mayPromote":False}

def main():
    data = read(DIFF)
    assert data["summary"]["catalogFish"] == 308
    assert data["summary"]["coreFieldSlots"] == 2464
    assert data["summary"]["coreReviewed"] == 1271
    assert data["summary"]["coreUnready"] == 1193
    assert data["summary"]["ghReviewedBaseline"] == 64
    assert data["summary"]["ghUnreadyBaseline"] == 244
    unready = [r for r in data["coreFields"] if r["currentReviewStatus"] not in REVIEWED]
    assert len(unready) == 1193
    direct = [r for r in unready if r["disposition"] in TRIAGE]
    assert len(direct) == 95
    held_identity = [r for r in unready if r["disposition"] == "exact_species_identity_unresolved"]
    held_variant = [r for r in unready if r["disposition"] == "ornamental_variant_requires_reviewed_bridge"]
    assert len(held_identity) == 728 and len(held_variant) == 370
    assert len({r["speciesId"] for r in direct}) == 39
    current_catalog = defaultdict(list)
    for r in data["ghSeparateFromCore"]:
        current_catalog[normalize_name(r["scientificName"])].append({
            "speciesId":r["speciesId"],"scientificName":r["scientificName"]})
    # Only true one-to-one identity can pass; duplicated binomial stays held.
    approved_identity = {n:v for n,v in current_catalog.items() if len(v)==1}
    unready_pairs = {(r["speciesId"],r["field"]) for r in direct}
    sourcecsv = list(csv.DictReader(AQUACOMPAT.open(encoding="utf-8-sig",newline="")))
    assert len(sourcecsv)==29
    assert sha_file(AQUACOMPAT) == "c00bc60d60e0531f46a66b163d0d88c5b90637753ffe74c692d38f9223957351"
    allowed = {"temperature","ph","tank_size","adult_size","social_behavior","territoriality"}
    official_aq = data["aquacompatMatchedSpecies"]
    assert len(official_aq)==10
    matched_ids = {r["speciesId"] for r in official_aq}
    assert len(matched_ids)==10
    potential_aq = []
    for row in data["coreFields"]:
        if row["speciesId"] in matched_ids:
            s=row["source"]
            if s["aquaCompat20261022"] is not None:
                potential_aq.append(row)
    assert len(potential_aq)==60
    aq_unready = [row for row in potential_aq
                  if row["currentReviewStatus"] not in REVIEWED]
    assert len(aq_unready)==0
    checker = read(TANKMATE)
    assert set(checker)=={"s","v"} and len(checker["s"])==99
    assert len(checker["v"])==4851
    assert sha_file(TANKMATE) == "b69a2cc7bcc9eeb651c7e30ad74bad91ddddce3474bd2cb454521e3861c63b73"
    assert all(len(x)==7 and isinstance(x[0],str) and isinstance(x[1],str)
               and isinstance(x[6],int) for x in checker["s"])
    # Published 'checker.json' has no scientific names, schooling minima,
    # juvenile/adult conditions, or cited direct fish-fish evidence.
    # The 99 common-name rows can NOT be mapped by guessing. No green pairs.
    checker_examples = [{"slug":r[0],"name":r[1]} for r in checker["s"][:8]]
    candidates = [
        {
            "source":"AquaCompat species traits dataset",
            "url":"https://aquacompat.com/data-files/aquarium-species-traits.csv",
            "license":"CC BY 4.0",
            "licenseEvidence":"https://aquacompat.com/data/",
            "downloaded":True,"sourceRows":29,
            "identityExactFishRows":10,"candidateExistingReviewedSlots":60,
            "candidateUnreadyCoreSlots":0,"reviewerHandoff":0,
            "permissionStatus":"license_published_at_source",
            "reason":"all source fields for 10 exact catalog fish already have Aqua core review; generic temperament does not prove aquarium territoriality or minimum group"
        },
        {
            "source":"TankmateChecker checker.json",
            "url":"https://tankmatechecker.com/checker.json",
            "license":"CC BY 4.0 (published species table)",
            "licenseEvidence":"https://tankmatechecker.com/terms/",
            "downloaded":True,"sourceRows":99,
            "machineFields":["slug","common_name","plural","alias_names","temp_range_display",
                             "ph_range_display","minimum_tank_display"],
            "scientificNameProvided":False,"minimumGroupProvided":False,
            "explicitTerritorialityProvided":False,"directPredationEvidenceProvided":False,
            "identityExactFishRows":0,"candidateUnreadyCoreSlots":0,"reviewerHandoff":0,
            "permissionStatus":"license_published_but_this_machine_file_lacks_required_science_fields",
            "sample":checker_examples,
            "reason":"no Latin binomials; unqualified common names and bare planning volumes cannot become verified catalog field claims"
        },
        {
            "source":"Aquarium Compass downloadable dataset",
            "url":"https://aquariumcompass.com/dataset",
            "publishedSourceRows":75,"sourceRows":None,
            "downloaded":False,"license":None,"licenseEvidence":None,
            "knownPublishedSchema":["scientific_name","min_litres","min_tank_length_cm",
                                   "temperature_c","ph","gh","adult_length_cm",
                                   "minimum_group","temperament"],
            "candidateUnreadyCoreSlots":None,"reviewerHandoff":0,
            "permissionStatus":"HOLD_no_explicit_dataset_reuse_license_confirmed",
            "reason":"site describes a downloadable dataset, not an explicit CC/public-use license; Aqua Mac HTTPS request failed, no source bytes or exact match proof"
        },
        {
            "source":"StockingLab public care profiles",
            "url":"https://stockinglab.net/data-coverage/",
            "publishedSourceRows":1003,"sourceRows":None,"downloaded":False,
            "license":None,"licenseEvidence":"https://stockinglab.net/terms/",
            "candidateUnreadyCoreSlots":None,"reviewerHandoff":0,
            "permissionStatus":"HOLD_no_bulk_reuse_grant",
            "reason":"publisher terms restrict bulk reproduction for a competing commercial service without permission; no verified standalone dataset download or general open reuse license"
        },
    ]
    # One true new-gap source family is now checked against BOTH:
    # a FishBase species.Comments original source line and the 1998 BMELF
    # German historical companion social table (not modern stocking authority).
    gov = read(EVAL / "aqua-m2-bmelf-1998-social-field-screen-20261123.json")
    assert gov["fishBaseSha256"] == "571c60b0b47cf50ca28d49b01b6abc17ab0506d8233e7d703b2c87e3ff41fb3c"
    assert gov["governmentPdfSHA256"] == "cdeeb0ed01ca513869b0bcce3d3b1642d485f4af126d233ecce8fe732430e6e0"
    government_pdf = EVAL / "source-samples-20261123/bmelf-1998-hessen-official.pdf"
    assert sha_file(government_pdf) == gov["governmentPdfSHA256"]
    gov_rows = gov["verifiedRows"]
    assert len(gov_rows) == 6 and gov["sourceFieldCandidatesForPreviouslyUnreadyCore"] == 6
    assert len({r["speciesId"] for r in gov_rows}) == 6
    assert all((r["speciesId"],"social_behavior") in unready_pairs for r in gov_rows)
    assert all(r["newDirectUnreadyCoreField"] == "social_behavior" and
               r["formalScienceApproved"] is False for r in gov_rows)
    candidates.append({
        "source":"FishBase v24 species.Comments linked to 1998 BMELF government social table",
        "url":gov["governmentPdfUrl"],
        "localSourceEvidence":"evaluation/product/aqua-m2-bmelf-1998-social-field-screen-20261123.json",
        "downloaded":True,
        "sourceRows":6,
        "sourceExactSpecies":6,
        "candidateUnreadyCoreSlots":6,
        "candidateField":"social_behavior",
        "independentScientificReviewApproved":False,
        "reviewerHandoff":0,
        "sourceScope":"historical generally-social Gesellig, not modern fixed 5-fish minimum",
        "permissionStatus":"private_staging_only_no_public_use_or_science_approval",
        "sourceConflictHeld":"Iriatherina werneri has FishBase and unofficial old table size disagreement; not in verified official PDF",
        "reason":"six direct unready social slots with source-linked historic group category; must independently verify old genus bridges, recency, rights and 2026 husbandry applicability"
    })
    result = {
        "schemaVersion":1,"kind":"AQUA_M2_HUSBANDRY_SOURCE_GAIN_PREUPLOAD_GATE",
        "status":"SIX_SOURCE_SCOPED_UNREADY_FIELDS_FOUND_SCIENCE_REVIEW_HOLD",
        "baseline":{"fish":308,"coreSlots":2464,"reviewed":1271,
                    "unready":1193,"ghReviewed":64,"ghUnready":244},
        "target":{"identityHoldSlots":728,"variantScopeHoldSlots":370,
                  "sourceFieldGapsWithoutThoseHolds":95,
                  "targetFishCount":39,
                  "targetByField":dict(Counter(r["field"] for r in direct)),
                  "targetRecordCount":95},
        "targetFieldRows":[{
            "speciesId":r["speciesId"],"scientificName":r["scientificName"],
            "field":r["field"],"reviewStatus":r["currentReviewStatus"],
            "sourceGapDisposition":r["disposition"]}
            for r in direct],
        "auditedSourceCandidates":candidates,
        "verifiedNewDirectCoreFieldCandidatesFromDownloadedSourceBytes":6,
        "newlyFoundSourceScopedReviewCandidates":6,
        "readyForFormalApprovalWithoutIndependentReviewer":0,
        "approvedNewScientificFields":0,
        "reviewerRequests":0,
        "newPositivePairRules":0,
        "supabaseWrites":0,
        "gateToUpload":{
            "requireDatasetReproductionLicense":True,
            "requireAuthenticDownloadedBytesAndHash":True,
            "requireOneToOneScientificNameAndCatalogID":True,
            "requireExactMatchingUnreadyFieldAndCareSemantics":True,
            "requireLifeStageAndTankContextForWelfareCriticalClaims":True,
            "mustNotPromoteUnreviewedFieldToAuthority":True,
            "action":"Six new source-scoped social fields confirmed and privately staged. Do NOT publish: source is historical 1998 general Gesellig guidance, old-genus reconciliation and final rights/modern applicability signoff pending. Next independent reviewer batch; separately screen newer structured husbandry sources for other 89 direct gaps."
        }
    }
    TARGET.with_suffix(".json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    with TARGET.with_suffix(".csv").open("w",newline="",encoding="utf8") as f:
        writer=csv.writer(f)
        writer.writerow(["species_id","scientific_name","unready_field","current_status",
                         "source_gap_disposition","verified_new_candidates"])
        newly_found = {(x["speciesId"],x["newDirectUnreadyCoreField"]) for x in gov_rows}
        for row in direct:
            writer.writerow([row["speciesId"],row["scientificName"],row["field"],
                             row["currentReviewStatus"],row["disposition"],
                             int((row["speciesId"],row["field"]) in newly_found)])
    print("AQUA_M2_HUSBANDRY_SOURCE_GAIN_SCREEN",json.dumps({
        "unreadyCore":1193,"identityHold":728,"variantScopeHold":370,
        "actualDirectGaps":95,"fishWithDirectGaps":39,
        "aqCompatRows":29,"aqExactMatches":10,"aqCoreDirectGain":0,
        "tankmateRows":99,"tankmateScientificIdentities":0,
        "compassLicensedDownloaded":False,"stockingLabBulkPermission":False,
        "newDirectSourceCandidates":6,
        "newAuthoritativeFields":0,"cloudWritesFromThisGate":0,
        "report":str(TARGET.with_suffix('.json').relative_to(ROOT))
    },ensure_ascii=False))

if __name__=="__main__":main()
