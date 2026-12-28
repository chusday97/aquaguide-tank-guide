#!/usr/bin/env python3
"""Focus60 M2: 16-field, exact-ID/name, license-aware source inventory audit.

No new field approval or Reviewer. Verifies prior archived source snapshots and
records actual cross-dataset field applicability. Separately records the
publisher-verified original source inferred from TroPhish source_id=608.
No network requests; original URLs are source provenance from live lookup.
"""
from collections import Counter
from pathlib import Path
import csv
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "evaluation/product"
FROM = DATA / "aqua-m2-focus60-17-trophish-ccby-exact-match-20261201.json"
OUT = DATA / "aqua-m2-focus60-16-license-scoped-bulk-recheck-20261201.json"
CSV = DATA / "aqua-m2-focus60-16-license-scoped-bulk-recheck-20261201.csv"


def load(name):
    path = DATA / name
    return json.loads(path.read_text(encoding="utf-8")), hashlib.sha256(path.read_bytes()).hexdigest()


def rows_for(name):
    path = DATA / name
    with path.open(encoding="utf-8-sig", newline="") as f:
        result = list(csv.DictReader(f))
    return result, hashlib.sha256(path.read_bytes()).hexdigest()


def run():
    trophish, trophish_hash = load(FROM.relative_to(DATA))
    care, care_hash = load("aqua-m2-open-licensed-308-20261130/tankmate-manifest.json")
    fishbase, fishbase_hash = load("aqua-308-professional-licensed-field-diff-20261121.json")
    fishbase_stage, stage_hash = load("aqua-m2-fishbase-v24-private-staging.json")
    fishtraits, fishtraits_hash = rows_for("aqua-usgs-fishtraits-308-field-net-gain-20261118.csv")
    neotropical, neo_hash = rows_for("aqua-neotropical-traits-308-gap-20261118.csv")
    aquacompat, aqua_hash = rows_for("source-samples-20261123/aquacompat-29-species-traits.csv")

    assert len(trophish["unmatchedFields"]) == 16
    assert care["licenseSpdx"] == "CC-BY-4.0" and care["rightsVerified"] is False
    assert fishbase_stage["sourceLicense"] == "CC-BY-NC-4.0" and fishbase_stage["rightsVerified"] is False
    assert len(aquacompat) == 29 and len(fishtraits) == 308 and len(neotropical) == 308
    by_key = {r["speciesId"] + "/" + r["field"]: r for r in fishbase["fieldSlots"]}
    by_care = {r["catalog_key"]: r for r in care["rows"]}
    by_traits = {r["aquaSpeciesId"]: r for r in fishtraits}
    by_neotropical = {r["speciesId"]: r for r in neotropical}
    by_aqua_name = {r["scientific_name"].casefold().strip(): r for r in aquacompat}
    out = []
    for missing in trophish["unmatchedFields"]:
        key = missing["fieldKey"]
        sid, field = key.split("/")
        scientific = missing["scientificName"]
        def taxon_ok(record, attr):
            assert record[attr].casefold().strip() == scientific.casefold().strip(), key + ":IDENTITY_MISMATCH"
        record = by_key.get(key)
        assert record is not None, key + ":NO_ORIGINAL_FIELD_SLOT"
        taxon_ok(record, "scientificName")
        us = by_traits[sid]
        taxon_ok(us, "aquaScientificName")
        neo = by_neotropical[sid]
        taxon_ok(neo, "scientificName")
        care_row = by_care.get(sid)
        if care_row:taxon_ok(care_row, "scientific_name")
        aqua_row = by_aqua_name.get(scientific.casefold().strip())
        old = record["sourceCandidate"] or {}
        fb_count = old.get("fishbaseRecordCount",0)
        if fb_count:
            assert field == "predation"
            assert old["fishbaseNamedPreySpecCodeCount"] == 0
            assert old["source"] == ["FishBase.fooditems"]
        exact_neo = neo["sourceMatch"] == "exact_species_dataset_match"
        assert neo["newVerifiedFields"] == "0", key + ":NEO_COULD_NOT_PROMOTE"
        assert us["netNewVerifiedFields"] == "0", key + ":USGS_COULD_NOT_PROMOTE"
        assert us["matchStatus"] == "NOT_IN_USGS_SOURCE", key + ":NEED_REAUDIT_USGS"
        care_candidate = care_row and care_row["raw_row"]["fieldCandidates"].get(field)
        assert not care_candidate, key + ":CAREFIELD_CANDIDATE_REQUIRES_REAUDIT"
        if aqua_row:raise AssertionError(key + ":AQUACOMPAT_HAS_NEW_MATCH_REQUIRES_INDEPENDENT_TRIAGE")
        out.append({
            "fieldKey": key,
            "scientificName": scientific,
            "field": field,
            "sourceMatching": {
                "AquaCompat_CC_BY_4": "NO_EXACT_SPECIES_ROW",
                "USGS_FishTraits_CC_BY_4": us["matchStatus"],
                "Neotropical_traits_research": neo["sourceMatch"],
                "Neotropical_trait_code": neo["piscivoryCode"] or None,
                "Neotropical_husbandry_field_approved": False,
                "Tankmate_CC_BY_claim": "EXACT_SPECIES_ROW_ONLY_NO_TARGET_FIELD" if care_row else "NO_EXACT_SPECIES_ROW",
                "Tankmate_record_rights_independently_verified": False,
                "FishBase_CC_BY_NC_private_fooditem_rows": fb_count,
                "FishBase_refs_private_not_for_commercial_publication":old.get("fishbaseReferenceIds",[]),
                "FishBase_named_prey_species_count":old.get("fishbaseNamedPreySpecCodeCount",0),
                "TroPhish_CC_BY4_later_version": "NO_EXACT_SPECIES_DIET_SOURCE",
            },
            "newCommercialReuseEligibleFieldCandidate": False,
            "originalReviewerEligible": False,
            "originalFieldAuthorityApproved": False,
            "reason": (
                "PREDATION_RESEARCH_ONLY_NC_PRIVATE_NO_NAMED_PREY" if fb_count
                else "IDENTITY_OR_TRAIT_CODE_ONLY_NOT_THE_EXACT_FIELD" if exact_neo
                else "NO_EXACT_FIELD_CANDIDATE_IN_CHECKED_INVENTORY"
            )
        })
    assert len(out)==16 and len({x["fieldKey"] for x in out})==16
    c = Counter()
    for x in out:
        y=x["sourceMatching"]
        c["nonCommercialFishBasePrivateReferenceFields"]+=bool(y["FishBase_CC_BY_NC_private_fooditem_rows"])
        c["neotropicalExactIdentityButNoMatchingHusbandryFact"]+= y["Neotropical_traits_research"] == "exact_species_dataset_match"
        c["tankmateExactTaxonWithoutTargetCareField"]+= y["Tankmate_CC_BY_claim"] == "EXACT_SPECIES_ROW_ONLY_NO_TARGET_FIELD"
    summary={
        "remainingFocusFields":16,
        "distinctTargetSpecies":len({x["scientificName"] for x in out}),
        "newCommercialDirectFieldMatches":0,
        "nonCommercialFishBasePrivateReferenceFields":c["nonCommercialFishBasePrivateReferenceFields"],
        "neotropicalExactIdentityButNoMatchingHusbandryFact":c["neotropicalExactIdentityButNoMatchingHusbandryFact"],
        "tankmateExactTaxonWithoutTargetCareField":c["tankmateExactTaxonWithoutTargetCareField"],
        "AquaCompatExactSpeciesMatches":0,
        "USGSEligibleFields":0,
        "additionalFormalReviewTasks":0,
        "newScienceApprovals":0,
        "newFieldAuthorityApprovals":0,
        "newPairRules":0,
        "modelCalls":0,
        "remoteWrites":0,
    }
    assert summary["nonCommercialFishBasePrivateReferenceFields"] == 5
    assert summary["tankmateExactTaxonWithoutTargetCareField"] == 1
    result={
        "schema":"AQUA_M2_FOCUS60_16_EXISTING_STRUCTURED_SOURCE_LICENSE_SCOPED_RECHECK",
        "asOf":"2026-12-01",
        "sourceSHA256":{
            "focus17_trophish":trophish_hash,
            "fishbase_308_private":fishbase_hash,
            "fishbase_staging_license":stage_hash,
            "tankmate_CC_BY_claim_unverified":care_hash,
            "usgs_308_fishtraits":fishtraits_hash,
            "neotropical_308_traits":neo_hash,
            "aquacompat_29":aqua_hash,
        },
        "source608":{
            "TroPhishSourceId":"608",
            "sourceIdToArticleCrosswalk":"STRONGLY_INFERRED_FROM_EXACT_9_ITEM_TABLE_AND_MATCHING_1999_2003_DATES__NOT_ORIGINAL_PROJECT_CROSSWALK_VERIFIED",
            "primaryStudy":"Pereira, Poliana Ribeiro; Agostinho, Carlos Sergio; Oliveira, Rafael Jose de; Marques, Elineide Eugenio (2007), Trophic guilds of fishes in sandbank habitats of a Neotropical river",
            "journal":"Neotropical Ichthyology 5(3):399-404",
            "doi":"10.1590/S1679-62252007000300019",
            "originalHtml":"https://www.scielo.br/j/ni/a/9xvZKZmrjj3d4sYscn76t3Q/?lang=en",
            "originalPdf":"https://www.scielo.br/j/ni/a/9xvZKZmrjj3d4sYscn76t3Q/?format=pdf&lang=en",
            "publisherPageLicense":"CC BY-NC 4.0",
            "TroPhishDataLicense":"CC BY 4.0",
            "rightsConflict":"RESTRICTED_SOURCE_PAPER_AND_DATASET_CC_BY_NOT_EQUIVALENT__REUSE_PENDING_RIGHTS_SIGNOFF",
            "originalTable":"Table 2; Moenkhausia sanctaefilomenae; UNT3720; stomachs N=68",
            "originalTableFishVolumePercent":2.674,
            "originalTableTerrestrialInsectsVolumePercent":70.541,
            "originalStudyDateRange":"1999-10 to 2003-12",
            "samplingHabitat":"Tocantins River drainage, Brazil, riverine sandbanks",
            "fishCategoryMeans":"characiforms, clupeiforms, fish remains, fish scales, blood; not individually identified prey fish or documented aquarium killing",
            "fieldKey":"sp_0062/predation",
            "useNow":"PRIVATE_SOURCE_VERIFICATION_ONLY_NO_HOME_AQUARIUM_RULE",
            "independentScienceSigned":False,
            "commercialRecordRightsApproved":False,
            "originalReviewerReady":False,
            "originalFieldAuthorityApproved":False,
        },
        "summary":summary,
        "rows":out,
        "notes":[
            "A positive taxa identity match or piscivory code=0 is not evidence of no captive predation.",
            "Existing FishBase CC BY-NC private fooditem claims cannot be merged into Aqua commercial production source.",
            "Original publisher CC BY-NC paper vs TroPhish CC BY dataset rights require separate recorded source lineage review.",
            "No additional independent Reviewer jobs, Field Authority promotions or two/three fish decision changes were justified."
        ],
        "next":"Review source608 upstream rights/crosswalk only as restricted source-scoped observation; batch discover field-specific commercially licensed original source for residual16 through new sources, not more taxonomy or NC reference mirrors."
    }
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    with CSV.open("w",encoding="utf-8",newline="") as fp:
        cols=["fieldKey","scientificName","field","reason","FishBase_CC_BY_NC_private_fooditem_rows","Neotropical_traits_research","Tankmate_CC_BY_claim","newCommercialReuseEligibleFieldCandidate"]
        writer=csv.DictWriter(fp,fieldnames=cols)
        writer.writeheader()
        for r in out:
            writer.writerow({k:(r["sourceMatching"].get(k) if k in r["sourceMatching"] else r.get(k)) for k in cols})
    print("AQUA_M2_FOCUS60_16_LICENSE_SCOPED_STRUCTURED_BATCH_PASS",json.dumps(summary))


if __name__=="__main__":
    run()
