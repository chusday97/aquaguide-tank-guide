#!/usr/bin/env python3
"""Aqua M2 source-first bulk net-gain and independent-review routing.
Consumes actual source files only. No paid calls, no external fetch, no database
writes, no source-rights or science/stocking approvals.
Reuses the existing 308-fish and 95-slot audit instead of another species DB.
"""
from __future__ import annotations
import argparse
import csv
import hashlib
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
E=ROOT/"evaluation/product"
DEFAULT_REG=E/"aqua-m2-commercial-bulk-source-registry-20261123.json"
DEFAULT_OUT=E/"aqua-m2-commercial-bulk-net-gain-20261123.json"
BASELINE=E/"aqua-m2-2464-bulk-source-field-diff-20261123.json"
GAPS=E/"aqua-m2-husbandry-net-gain-gate-20261123.json"
CLOUD_PROOF=ROOT/"evals/AQUA_M2_CCBY_KRYPTOPTERUS_PRIVATE_IMPORT_20261123.json"
OPEN={"CC0-1.0","CC-BY-4.0","CC-BY-3.0","PUBLIC-DOMAIN"}
HIGH={"territoriality","social_behavior","predation","tank_size"}
def load(p):return json.loads(p.read_text(encoding="utf-8"))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def canon(s):return " ".join((s or "").split()).casefold()
def number(x):
    try:return float(x)
    except (TypeError,ValueError):return None
def risk(k):return "HIGH_INDIVIDUAL_FIELD_REVIEW" if k in HIGH else "MEDIUM_BATCH_INDEPENDENT_SCIENCE_REVIEW"

def evaluate_row(row,spec,byname,gaps):
    name=canon(row.get(spec.get("scientificNameColumn","scientific_name"),""))
    identities=byname.get(name,[])
    if len(identities)!=1:return {"decision":"IDENTITY_HOLD","exactMatches":len(identities),"candidates":[]}
    sid=identities[0]
    candidates=[]
    # This adapter intentionally *rejects* generic temperament, market group
    # labels and planning volume as evidence for high-risk care fields.
    if spec["mapping"]=="aquacompat_aquarium_planning_only":
        for field in ("ph","temperature"):
            if (sid,field) not in gaps:continue
            if field=="ph":
                lo,hi=number(row.get("ph_min")),number(row.get("ph_max"))
                if lo is None or hi is None or not 0<lo<hi<=14:continue
                val={"min":lo,"max":hi,"unit":"pH","meaning":"aquarium_planning_not_hard_tolerance"}
            else:
                lo,hi=number(row.get("temp_f_min")),number(row.get("temp_f_max"))
                if lo is None or hi is None or not 40<=lo<hi<=110:continue
                val={"min":round((lo-32)*5/9,2),"max":round((hi-32)*5/9,2),
                     "unit":"C","originalUnit":"F","meaning":"aquarium_planning_not_hard_tolerance"}
            candidates.append({"speciesId":sid,"scientificName":row[spec["scientificNameColumn"]],
                "field":field,"sourceId":spec["id"],"proposedValue":val,
                "risk":risk(field),"rightsVerifiedForExactRecord":False,
                "scientificApproved":False,"formalFieldAuthorityApproved":False,
                "positivePairPermission":False})
    return {"decision":"SOURCE_MATCH_REVIEW_REQUIRED" if candidates else "NO_NEW_DIRECT_FIELD",
            "exactMatches":1,"candidates":candidates}

def evaluate_zenodo_experimental_shoaling(spec, byname, gaps):
    """Full original figure-source subset, exact species and CC BY, never a
    minimum aquarist group-size recommendation nor territorial behavior.
    """
    import zipfile
    from hashlib import md5
    archived=ROOT/spec["path"]
    meta=ROOT/spec["metadataPath"]
    manifest_path=ROOT/spec["manifestPath"]
    if sha(archived)!=spec["sha256"]:
        raise RuntimeError("ZENODO_FIGURE_ARCHIVE_HASH_MISMATCH")
    manifest=load(manifest_path)
    record=load(meta)
    assert record["id"]==17141691
    assert record["metadata"]["access_right"]=="open"
    assert record["metadata"]["license"]["id"]=="cc-by-4.0"
    assert record["doi"]=="10.5281/zenodo.17141691"
    assert sha(meta)==manifest["metadataSha256"]
    assert sha(archived)==manifest["figureArchiveSha256"]
    assert manifest["includedFileCount"]==27 and manifest["excludedLargerFileCount"]==3
    by_file={r["key"]:r for r in record["files"] if r["size"]<=10000000}
    assert len(by_file)==27
    with zipfile.ZipFile(archived) as f:
        assert set(f.namelist())==set(by_file)
        for name,published in by_file.items():
            raw=f.read(name)
            assert len(raw)==published["size"]
            assert "md5:"+md5(raw).hexdigest()==published["checksum"]
        # Internal Fig_6a schema demonstrates experimental habituated and
        # non-habituated groups; no group-minimum evidence exists in these data.
        with f.open("Fig_6a.csv") as reader:
            header=reader.readline().decode("utf-8-sig").strip().split(",")
            assert header==["x_Hab","y_Hab","x_Non-hab","y_Non-hab"]
    title=record["metadata"]["title"]
    scientific=spec["scientificName"]
    assert scientific.casefold() in title.casefold()
    description=record["metadata"]["description"]
    assert "N=16" in description and "shoal" in description.casefold()
    ids=byname.get(canon(scientific),[])
    if len(ids)!=1:
        return {"decision":"IDENTITY_HOLD","exactMatches":len(ids),"candidates":[],"figureFiles":27}
    sid=ids[0]
    if (sid,"social_behavior") not in gaps:
        return {"decision":"ALREADY_REVIEWED_NO_GAIN","exactMatches":1,"candidates":[],"figureFiles":27}
    val={"observed_behavior":"coordinated_conspecific_shoaling_interactions",
         "experimentalGroupSize":16,
         "experimentalConditions":"groups formed of habituated and non-habituated individuals, recorded for trajectories; not a household stocking test",
         "recommendedMinimumGroupSize":None,
         "unsupported":["minimum_aquarium_group_size","territoriality","positive_mixed_species_compatibility","aquarium_minimum_liters"]}
    candidate={"speciesId":sid,"scientificName":scientific,
               "field":"social_behavior","sourceId":spec["id"],
               "proposedValue":val,"risk":risk("social_behavior"),
               "sourceUri":spec["url"],"license":"CC-BY-4.0",
               "publisherMetadataSha256":sha(meta),
               "publishedFigureSourceArchiveSha256":sha(archived),
               "rightsVerifiedForExactRecord":False,
               "scientificApproved":False,"formalFieldAuthorityApproved":False,
               "positivePairPermission":False}
    return {"decision":"NEW_COMMERCIAL_SOURCE_CANDIDATE_EXPERT_HOLD",
            "exactMatches":1,"candidates":[candidate],"figureFiles":27}


def run(registry=DEFAULT_REG,out=DEFAULT_OUT):
    reg=load(registry);baseline=load(BASELINE);old=load(GAPS)
    assert reg["schemaVersion"]==1
    target=old["targetFieldRows"]
    assert len(target)==95
    gaps={(r["speciesId"],r["field"]) for r in target}
    assert len(gaps)==95
    byname=defaultdict(list)
    for x in baseline["ghSeparateFromCore"]:
        byname[canon(x["scientificName"])].append(x["speciesId"])
    assert len(baseline["ghSeparateFromCore"])==308
    source_rows=[]
    candidates=[]
    results=[]
    for spec in reg["sources"]:
        base={"id":spec["id"],"name":spec["name"],"license":spec["license"],
             "sourceUri":spec["url"],"licenseEvidenceUri":spec.get("licenseEvidence"),
             "sourceType":spec["format"],"downloadedAndHashVerified":False,
             "rawRows":0,"exactSpeciesMatched":0,"newDirectCandidateRows":0,
             "newDistinctCoreSlots":0,"eligibleForPrivateUpload":False,
             "eligibleForOfficialFieldApproval":False}
        if spec["format"] in ("license_hold","permission_hold","noncommercial_hold"):
            base["decision"]="RIGHTS_HOLD";base["reason"]=spec["reason"];results.append(base);continue
        if spec["format"]=="remote_unavailable":
            base["decision"]="NETWORK_OR_SEMANTIC_HOLD";base["reason"]=spec["reason"];results.append(base);continue
        assert spec["license"] in OPEN and spec.get("licenseEvidence")
        file=ROOT/spec["path"]
        if not file.exists():
            base["decision"]="SOURCE_FILE_MISSING_HOLD";results.append(base);continue
        if sha(file)!=spec["sha256"]:raise RuntimeError("SOURCE_SHA_MISMATCH:"+spec["id"])
        base["downloadedAndHashVerified"]=True
        base["sourceSha256"]=spec["sha256"]
        if spec["format"]=="zenodo_experimental_shoaling":
            screened=evaluate_zenodo_experimental_shoaling(spec,byname,gaps)
            base["exactSpeciesMatched"]=screened["exactMatches"]
            base["structuredFigureFiles"]=screened["figureFiles"]
            base["newDirectCandidateRows"]=len(screened["candidates"])
            base["newDistinctCoreSlots"]=len({(x["speciesId"],x["field"]) for x in screened["candidates"]})
            base["decision"]=screened["decision"]
            base["rightsAndScienceSignoffRequired"]=True
            candidates.extend(screened["candidates"])
            results.append(base)
            continue
        if spec["format"]=="csv":
            with file.open(encoding="utf-8-sig",newline="") as f: rows=list(csv.DictReader(f))
        elif spec["format"]=="tankmate_no_binomial":
            rows=load(file)["s"]
        else:raise RuntimeError("UNSUPPORTED_SOURCE_FORMAT:"+spec["format"])
        base["rawRows"]=len(rows)
        if spec["format"]=="tankmate_no_binomial":
            base["decision"]="NO_BINOMIAL_IDENTITY_OR_DIRECT_HUSBANDRY_FIELDS"
            base["identityHoldRows"]=len(rows)
            results.append(base);continue
        exact=0
        local=[]
        for row in rows:
            check=evaluate_row(row,spec,byname,gaps)
            if check["exactMatches"]==1:exact+=1
            local.extend(check["candidates"])
        base["exactSpeciesMatched"]=exact
        base["newDirectCandidateRows"]=len(local)
        base["newDistinctCoreSlots"]=len({(r["speciesId"],r["field"]) for r in local})
        base["decision"]="NEW_CANDIDATES_REQUIRE_INDEPENDENT_APPROVAL" if local else "ZERO_NET_GAIN_DO_NOT_UPLOAD"
        # No automatic source right or scientific signoff; upload requires
        # a separate verified importer and private receipt.
        candidates.extend(local)
        results.append(base)
    # Account for already uploaded glass-catfish science leads, do not
    # count this as a new upload and do not mistake two studies for two slots.
    proof=load(CLOUD_PROOF)
    assert proof["cloud_tests"]["new_source_candidates"]==2
    assert proof["cloud_tests"]["distinct_previously_unready_core_slots_with_new_evidence"]==1
    old_cloud_covered={("sp_0458","social_behavior")}
    assert old_cloud_covered.issubset(gaps)
    nc=load(E/"aqua-m2-bmelf-1998-social-field-screen-20261123.json")
    nc_covered={(r["speciesId"],r["newDirectUnreadyCoreField"]) for r in nc["verifiedRows"]}
    assert len(nc_covered)==6 and nc_covered.issubset(gaps)
    report_rows=[]
    candidate_slots={(r["speciesId"],r["field"]) for r in candidates}
    for row in target:
        pair=(row["speciesId"],row["field"])
        lane=("NEW_OPEN_SOURCE_CANDIDATE_UNAPPROVED" if pair in candidate_slots else
              "PREVIOUSLY_STAGED_OPEN_SOURCE_PENDING_PUBLISHER_AND_SCIENCE" if pair in old_cloud_covered else
              "HISTORICAL_NONCOMMERCIAL_SCIENCE_HOLD" if pair in nc_covered else
              "NO_VERIFIED_COMMERCIAL_DIRECT_SOURCE")
        report_rows.append({**row,"licenseAndScienceLane":lane,
            "riskReviewLane":risk(row["field"]),
            "rightsCheckedForPublication":False,
            "independentScientificFieldApproval":False,
            "officialApprovedNetGain":False})
    summary={"schemaVersion":1,"kind":"AQUA_M2_EXISTING_MAINLINE_COMMERCIAL_BULK_PREUPLOAD_GATE",
             "status":"BATCH_INPUTS_SCREENED_NEVER_APPROVED_AUTOMATICALLY",
             "inputs":{"registrySha256":sha(registry),"coreDiffSha256":sha(BASELINE),"gapSnapshotSha256":sha(GAPS),
                       "existingGlassCatfishCloudReceiptSha256":sha(CLOUD_PROOF)},
             "target":{"fish":39,"directCoreSlots":95,"byField":dict(Counter(x["field"] for x in target))},
             "sourceScreening":results,
             "totals":{"sourcesScreened":len(results),
                "downloadedCommercialStructuredSources":sum(x["downloadedAndHashVerified"] for x in results),
                "downloadedRows":sum(x["rawRows"] for x in results),
                "downloadedExperimentalFigureFiles":sum(x.get("structuredFigureFiles",0) for x in results),
                "newDirectSourceCandidatesFromDownloadedFiles":len(candidates),
                "newDistinctCandidateSlotsFromDownloadedFiles":len(candidate_slots),
                "alreadyStagedOpenSourceDistinctSlots":len(old_cloud_covered),
                "existingHistoricalNoncommercialDistinctSlots":len(nc_covered),
                "noncommercialHistoricalSlotsNowWithNewCommercialSource":len(nc_covered & candidate_slots),
                "remainingWithoutCommercialCandidate":len(gaps-candidate_slots-old_cloud_covered),
                "approvedNewScientificFields":0,"newPositivePairRules":0,
                "supabaseWritesByThisScreen":0,
                "readyForUserFacingProductAcceptance":False},
             "nextStageReviewQueue":candidates,
             "perFieldDecisions":report_rows,
             "reviewPolicy":{"medium":"Batch verify rights+exact publisher field+units+range semantics; no automatic threshold approval",
               "high":"Independent object/lifestage/context reviewer and actual existing FieldAuthority before publishing",
               "identity":"Exact unique catalog ID; if ambiguous or variant do not inherit",
               "legal":"Open license and attribution/version checks separate from science; no rights inferred from public JSON",
               "production":"Positive PairRule always separate evidence and product authorization"},
             "sourceNetworkNote":"Clash Verge rule route was isolated. A short-lived alternate route restored Zenodo API and figure-file download; original node restored. Dryad metadata accessible but original file stream 401/403.",
             "safety":{"noSyntheticRealSources":True,"noNewOfficialAuthority":True,"noCloudWrites":True}}
    assert len(report_rows)==95 and len({(r["speciesId"],r["field"]) for r in report_rows})==95
    out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("AQUA_M2_COMMERCIAL_BULK_NET_GAIN",json.dumps(summary["totals"]))
    return summary
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--registry",default=str(DEFAULT_REG))
    parser.add_argument("--out",default=str(DEFAULT_OUT))
    a=parser.parse_args()
    run(Path(a.registry),Path(a.out))
