#!/usr/bin/env python3
"""Aqua M2: stage scoped FishBase Parquet records to the EXISTING private Supabase schema.

Only exact species Latin-name records are selected from the verified v24.07
snapshot. Repeated FishBase SpecCode -> two Aqua catalog entries remains
identity_hold (no arbitrary id linking). Dataset rights still require final
signoff; no science reviewer or formal field tables are updated.
"""
from __future__ import annotations
import collections
import datetime
import hashlib
import json
import math
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "evaluation/product/source-samples-20261118/fishbase-noncommercial-fb-v24.07"
INPUT = ROOT / "evaluation/product/aqua-308-professional-licensed-field-diff-20261121.json"
CORE = ROOT / "evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json"
OUT = ROOT / "evaluation/product/aqua-m2-fishbase-v24-private-staging"
# Requires DuckDB 1.4.2 (reproducible offline via run_aqua_m2_fishbase_staging_local.sh).
import duckdb

TABLE_COLUMNS = {
  "species": ("SpecCode", "Genus", "Species", "SpeciesRefNo", "FBname",
              "Fresh", "Brack", "Saltwater", "Length", "LTypeMaxM",
              "LengthFemale", "LTypeMaxF", "MaxLengthRef", "CommonLength",
              "LTypeComM", "CommonLengthRef", "BodyShapeI", "DemersPelag",
              "DepthRangeShallow", "DepthRangeDeep", "DepthRangeRef"),
  "ecology": ("autoctr", "SpecCode", "StockCode", "EcologyRefNo", "Schooling",
              "SchoolingFrequency", "SchoolingLifestage", "Shoaling",
              "ShoalingFrequency", "Solitary", "FeedingType", "FeedingTypeRef",
              "Herbivory2", "DietRef", "FoodRef", "DietRemark", "FoodRemark"),
  "diet": ("DietCode", "StockCode", "Speccode", "DietRefNo", "SampleStage",
           "SampleSize", "SizeMin", "SizeMax", "SizeType", "FishLength",
           "Method", "MethodType", "Remark", "Troph", "YearStart", "YearEnd"),
  "fooditems": ("autoctr", "StockCode", "SpecCode", "FoodsRefNo", "FoodI",
                "FoodII", "FoodIII", "Foodgroup", "Foodname", "PreySpecCode",
                "PreySpecCodeSLB", "PredatorStage", "PreyStage", "Locality",
                "Locality2"),
}
EXPECTED_ROWS = {"species":104, "ecology":73, "diet":29, "fooditems":380}
SOURCE_FIELD_ID = {"species":"SpecCode","ecology":"autoctr","diet":"DietCode","fooditems":"autoctr"}
SPEC_COLUMN = {"species":"SpecCode","ecology":"SpecCode","diet":"Speccode","fooditems":"SpecCode"}

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def q(v: str) -> str:
    return "'" + str(v).replace("'", "''") + "'"

def j(v: object) -> str:
    return q(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(",",":"),
                        allow_nan=False)) + "::jsonb"

def normalize(x):
    if isinstance(x,float) and (math.isnan(x) or math.isinf(x)): return None
    if isinstance(x,(datetime.date,datetime.datetime)):return x.isoformat()
    if isinstance(x,dict):return {k:normalize(v) for k,v in x.items()}
    return x

def main():
    previous=json.loads(INPUT.read_text())
    full=json.loads(CORE.read_text())
    by_spec=collections.defaultdict(list)
    for row in previous["species"]:
        if row["sourceMatch"]=="EXACT_NAME" and row["fishBaseSpecCode"] is not None:
            by_spec[int(row["fishBaseSpecCode"])].append(row)
    assert len(by_spec)==104 and sum(map(len,by_spec.values()))==110
    assert sum(len(v)>1 for v in by_spec.values())==6
    unready={(r["speciesId"],r["field"]) for r in full["coreFields"]
             if r["currentReviewStatus"] not in ("reviewed_supported","reviewed_neutral_or_negative")}
    con=duckdb.connect()
    source_hash=previous["baseline"]["fishBaseLocalTableFiles"]
    summary={"sourceDataset":"FishBase fb/v24.07", "sourceLicense":"CC-BY-NC-4.0",
             "rightsVerified":False,"authorizedUse":"noncommercial",
             "auditBaselineCoreUnready":1193,"priorApprovedFields":1271,
             "matchableCatalogIDs":110,"distinctSourceTaxa":104,
             "duplicatedSourceTaxaHeld":6,"tableRows":{},
             "newReviewedFields":0,"newPositivePairPermissions":0,
             "actualScientificReviewerCalls":0,"officialWrites":False}
    pending=[]
    ids=",".join(str(x) for x in sorted(by_spec))
    for table,columns in TABLE_COLUMNS.items():
        path=SOURCE/(table+".parquet")
        old=source_hash[table]
        assert sha256(path.read_bytes())==old["sha256"] and path.stat().st_size==old["bytes"]
        spec_col=SPEC_COLUMN[table]
        selected=",".join('"'+c+'"' for c in columns)
        query=f"select {selected} from read_parquet(?) where {spec_col} in ({ids}) order by {SOURCE_FIELD_ID[table]}"
        rows=con.execute(query,[str(path)]).fetchall()
        assert len(rows)==EXPECTED_ROWS[table],(table,len(rows))
        key="fishbase_fb_v24_07_"+table
        header=[
          "begin;",
          "do $pre$ begin",
          "if not exists (select 1 from pg_namespace where nspname='aqua_import')"
             " then raise exception 'AQUA_M2_PRIVATE_SCHEMA_MISSING'; end if;",
          "if has_schema_privilege('anon','aqua_import','USAGE')"
            " or has_schema_privilege('authenticated','aqua_import','USAGE')"
            " then raise exception 'AQUA_M2_PRIVATE_SCHEMA_EXPOSED'; end if;",
          "if (select count(*) from public.species where deleted_at is null)<>486"
            " or (select count(*) from public.species_compatibility_profiles where deleted_at is null)<>137"
            " or (select count(*) from public.species_compatibility_field_reviews where deleted_at is null)<>0"
            " then raise exception 'AQUA_M2_PUBLIC_BASELINE_DRIFT'; end if;",
          "end $pre$;",
        ]
        metadata={
          "source":"FishBase / Carl Boettiger source.coop parquet mirror",
          "sourceVersion":"fb/v24.07",
          "requiresAttributionAndSpeciesBacklink":True,
          "originalSourceFileSha256":old["sha256"],
          "sourceFileBytes":old["bytes"],
          "datasetTable":table,
          "extractedColumns":columns,
          "rawRowIsSelectedOriginalColumns":True,
          "matchingRule":"one-to-one exact Genus+Species to Aqua catalog; duplicate source taxon held",
          "scientificFieldApproval":False,
          "sourceRightsVerified":False
        }
        uri=f"https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/{table}.parquet"
        header.append(
          "insert into aqua_import.source_batches "
          "(dataset_key,source_version,source_uri,source_sha256,source_license,"
          "license_uri,authorized_use,rights_verified,status,metadata) values ("
          + ",".join([q(key),q("fb/v24.07"),q(uri),q(old["sha256"]),q("CC-BY-NC-4.0"),
                      q("https://creativecommons.org/licenses/by-nc/4.0/"),
                      q("noncommercial"),"false",q("held"),j(metadata)])
          + ") on conflict(dataset_key,source_sha256) do nothing;"
        )
        row_sql=[]
        field_sql=[]
        matched_source_ids=set()
        held_source_ids=set()
        field_counter=collections.Counter()
        for values in rows:
            data=normalize(dict(zip(columns,values)))
            spec=int(data[spec_col])
            matches=by_spec[spec]
            latin=matches[0]["scientificName"]
            assert all(m["scientificName"]==latin for m in matches)
            if table=="species":
                assert (data["Genus"]+" "+data["Species"]).casefold()==latin.casefold()
            original_id=data[SOURCE_FIELD_ID[table]]
            assert original_id is not None,(table,latin)
            source_row_key=f"{SOURCE_FIELD_ID[table]}:{original_id}"
            if len(matches)==1:
                m=matches[0]
                catalog_key=m["speciesId"]
                pred=(f"s.catalog_key={q(catalog_key)} and lower(btrim(s.scientific_name))"
                      f"=lower(btrim({q(latin)})) and s.status::text='published'"
                      " and s.deleted_at is null")
                check=f"(select count(*) from public.species s where {pred})"
                fk=f"case when {check}=1 then (select id from public.species s where {pred} limit 1) else null end"
                identity=f"case when {check}=1 then 'exact_match' else 'identity_hold' end"
                matched_source_ids.add(spec)
            else:
                fk="null"
                identity="'identity_hold'"
                held_source_ids.add(spec)
            digest=sha256(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(",",":")).encode())
            row_sql.append(
                "insert into aqua_import.source_rows "
                "(batch_id,row_key,scientific_name,raw_row,row_sha256,species_id,identity_status) "
                "select b.id," + ",".join([q(source_row_key),q(latin),j(data),q(digest),fk,identity])
                + " from aqua_import.source_batches b"
                + " where b.dataset_key="+q(key)+" and b.source_sha256="+q(old["sha256"])
                + " on conflict(batch_id,row_key) do nothing;"
            )
            if len(matches)!=1:continue
            pending_candidates=[]
            if table=="species":
                if any(data.get(k) is not None for k in ("Fresh","Brack","Saltwater")):
                    pending_candidates.append(("water",
                       {"Fresh":data.get("Fresh"),"Brack":data.get("Brack"),
                        "Saltwater":data.get("Saltwater"),
                        "sourceRefNo":data.get("SpeciesRefNo"),
                        "meaning":"wild_environment_flags_not_tank_stability_or_pair_permission"},
                       "wild_environment_flags_not_tank_stability_or_pair_permission"))
                length=data.get("Length")
                if isinstance(length,(int,float)) and length>0:
                    pending_candidates.append(("adult_size",
                       {"reportedMaximumLength":length,"unit":"cm",
                        "lengthType":data.get("LTypeMaxM"),
                        "sourceRefNo":data.get("MaxLengthRef"),
                        "meaning":"reported_max_length_not_proven_captive_adult_length"},
                       "reported_max_length_not_proven_captive_adult_length"))
            elif table=="fooditems":
                prey_code=data.get("PreySpecCode")
                if isinstance(prey_code,int) and prey_code>0:
                    pending_candidates.append(("predation",
                       {"preySpecCode":prey_code,
                        "preyTaxon":data.get("Foodname"),"foodI":data.get("FoodI"),
                        "foodII":data.get("FoodII"),"foodIII":data.get("FoodIII"),
                        "predatorStage":data.get("PredatorStage"),
                        "preyStage":data.get("PreyStage"),
                        "sourceRefNo":data.get("FoodsRefNo"),
                        "meaning":"named_prey_in_field_diet_not_a_captive_pair_permission"},
                       "named_prey_in_field_diet_not_a_captive_pair_permission"))
            for field,val,semantics in pending_candidates:
                field_sql.append(
                    "insert into aqua_import.field_candidates "
                    "(source_row_id,field_key,source_value,source_semantics,review_state) "
                    "select r.id,"+q(field)+","+j(val)+","+q(semantics)+",'scope_hold'"
                    " from aqua_import.source_rows r join aqua_import.source_batches b on b.id=r.batch_id"
                    " where b.dataset_key="+q(key)+" and b.source_sha256="+q(old["sha256"])
                    + " and r.row_key="+q(source_row_key)+" and r.identity_status='exact_match'"
                    + " on conflict(source_row_id,field_key) do nothing;"
                )
                field_counter[field]+=1
                if (matches[0]["speciesId"],field) in unready:
                    pending.append({"speciesId":matches[0]["speciesId"],"field":field,
                                    "sourceTable":table,"sourceCode":spec,"reason":"needs_independent_semantic_scope_review",
                                    "readyForAutomaticScienceApproval":False})
        expected=len(rows)
        # Chunked scripts are generated per table to keep each Supabase SQL request under 2 MiB.
        statements=header+row_sql+field_sql
        predicate="b.dataset_key="+q(key)+" and b.source_sha256="+q(old["sha256"])
        source_count_sql=(
          "if (select count(*) from aqua_import.source_rows r "
          "join aqua_import.source_batches b on r.batch_id=b.id where "
          +predicate+")<>"+str(expected)
          +" then raise exception 'AQUA_M2_SOURCE_ROW_COUNT_MISMATCH'; end if;"
        )
        field_count_sql=(
          "if (select count(*) from aqua_import.field_candidates f "
          "join aqua_import.source_rows r on f.source_row_id=r.id "
          "join aqua_import.source_batches b on r.batch_id=b.id where "
          +predicate+")<>"+str(len(field_sql))
          +" then raise exception 'AQUA_M2_FIELD_CANDIDATE_COUNT_MISMATCH'; end if;"
        )
        readback_sql=(
          "select json_build_object('source',"+q(key)
          +",'rows',(select count(*) from aqua_import.source_rows r "
          "join aqua_import.source_batches b on r.batch_id=b.id where "
          +predicate+"),'held',(select count(*) from aqua_import.source_rows r "
          "join aqua_import.source_batches b on r.batch_id=b.id where "
          +predicate+" and r.identity_status='identity_hold'),"
          "'fields',(select count(*) from aqua_import.field_candidates f "
          "join aqua_import.source_rows r on f.source_row_id=r.id "
          "join aqua_import.source_batches b on r.batch_id=b.id where "
          +predicate+")) as fishbase_batch_readback;"
        )
        statements.extend([
          "do $post$ begin",source_count_sql,field_count_sql,
          "end $post$;","commit;",readback_sql
        ])
        sql="\n".join(statements)+"\n"
        assert len(sql)<1950000,(table,len(sql))
        path=OUT.with_name(OUT.name+"-"+table).with_suffix(".sql")
        path.write_text(sql,encoding="utf-8")
        summary["tableRows"][table]={
          "sourceRows":len(rows),"matchedDistinctSpecCodes":len(matched_source_ids),
          "heldDistinctDuplicatedSpecCodes":len(held_source_ids),
          "sourceFileSha256":old["sha256"],"sqlPath":str(path.relative_to(ROOT)),
          "sqlBytes":len(sql.encode()),"sqlSHA256":sha256(sql.encode()),
          "fieldCandidates":len(field_sql),"candidateFields":dict(field_counter)
        }
    summary["fieldsToEvaluateInUnreadyCore"]=pending
    summary["candidateCountForPreviouslyUnreadyCore"]=len(pending)
    summary["sourceRowsTotal"]=sum(x["sourceRows"] for x in summary["tableRows"].values())
    summary["candidateRowsTotal"]=sum(x["fieldCandidates"] for x in summary["tableRows"].values())
    summary["readyForScienceApproval"]=0
    assert summary["sourceRowsTotal"]==586
    out=OUT.with_suffix(".json")
    out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("AQUA_M2_FISHBASE_V24_BULK_STAGING_PREPARED",json.dumps({
      "sourceRows":summary["sourceRowsTotal"],"candidates":summary["candidateRowsTotal"],
      "reviewNeededPreviouslyUnready":len(pending),
      "tableRows":summary["tableRows"],
      "duplicateSourceTaxaHeld":summary["duplicatedSourceTaxaHeld"],
      "report":str(out.relative_to(ROOT)),
      "newApprovedFields":0
    },ensure_ascii=False))

if __name__=="__main__":main()
