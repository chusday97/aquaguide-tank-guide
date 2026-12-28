#!/usr/bin/env python3
"""Aqua M2: source-bound six-fish husbandry GROUP candidate batch.

Source A: cached FishBase fb/v24.07 species.Comments records (CC BY-NC).
Source B: 1998 German BMELF freshwater aquarium welfare advisory, hosted by
Hesse government (PDF kept under evaluation/product/source-samples-20261123).
The original advisory's 'Gesellig' class GENERALLY calls for >=5 same species,
not an absolute 2026 minimum or permission to stock/mix fish.

Output: one private aqua_import SQL transaction, 6 source rows + 6
'social_behavior' scope_hold candidates. NEVER official approved facts.
"""
from __future__ import annotations
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import json, re

import duckdb

ROOT=Path(__file__).resolve().parents[1]
E=ROOT/"evaluation/product"
FISHBASE=E/"source-samples-20261118/fishbase-noncommercial-fb-v24.07/species.parquet"
GOV=E/"source-samples-20261123/bmelf-1998-hessen-official.pdf"
BASE=E/"aqua-308-professional-licensed-field-diff-20261121.json"
GAPS=E/"aqua-m2-husbandry-net-gain-gate-20261123.json"
REPORT=E/"aqua-m2-bmelf-1998-social-field-screen-20261123.json"
SQL=E/"aqua-m2-bmelf-1998-social-field-private-staging.sql"
FB_SHA="571c60b0b47cf50ca28d49b01b6abc17ab0506d8233e7d703b2c87e3ff41fb3c"
GOV_SHA="cdeeb0ed01ca513869b0bcce3d3b1642d485f4af126d233ecce8fe732430e6e0"
GOV_URL=("https://tierschutz.hessen.de/sites/tierschutz.hessen.de/files/2022-11/"
"gutachten_ueber_die_anforderung_an_die_haltung_v.zierfischen_suesswasser_v.30.12.1998_-_120710.pdf")
DATASET_KEY="fishbase_fb_v24_07_bmelf1998_social_direct_gaps"
# Exact verified original PDF species rows, documented from a single
# 1998 government table; old genera/abbreviations are NOT automatically
# approved as modern taxonomic equivalence.
OFFICIAL={
 "sp_0470":("H. herbertaxelrodi",60,"genus_abbreviation_resolved_in_family_table"),
 "sp_0467":("Megalamphodus megalopterus",60,"historic_genus_bridge_needs_review"),
 "sp_0471":("Moenkhausia pittieri",80,"exact_historical_name"),
 "sp_0473":("N. beckfordi",60,"genus_abbreviation_resolved_in_family_table"),
 "sp_0132":("Chanda ranga",60,"historic_genus_bridge_needs_review"),
 "sp_0472":("Thayeria boehlkei",60,"exact_historical_name"),
}
KNOWN_SOURCE_MISMATCH={
 "sp_0134":{"scientificName":"Iriatherina werneri",
  "fishBaseCommentsMinTankLengthCm":60,
  "historicTableCopyReportedMinTankLengthCm":80,
  "inVerifiedGovernmentPdf":False,
  "status":"HOLD_original_specific_species_row_not_in_verified_pdf"}
}
def q(s:str)->str:return "'"+str(s).replace("'","''")+"'"
def j(x)->str:return q(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(",",":")))+"::jsonb"
def hexsha(b:bytes)->str:return sha256(b).hexdigest()

def main():
    assert hexsha(FISHBASE.read_bytes())==FB_SHA
    assert GOV.read_bytes().startswith(b"%PDF-")
    assert hexsha(GOV.read_bytes())==GOV_SHA
    audit=json.loads(BASE.read_text(encoding="utf8"))
    initial=json.loads(GAPS.read_text(encoding="utf8"))
    target={(x["speciesId"],x["field"]) for x in initial["targetFieldRows"]}
    assert len(target)==95
    by_spec=defaultdict(list)
    for x in audit["species"]:
        if x["sourceMatch"]=="EXACT_NAME" and x["fishBaseSpecCode"] is not None:
            by_spec[int(x["fishBaseSpecCode"])].append(x)
    c=duckdb.connect()
    rows=c.execute("select SpecCode,Genus,Species,Comments,Aquarium,AquariumRef "
                   "from read_parquet(?) where Comments ilike '%Aquarium keeping:%'",
                   [str(FISHBASE)]).fetchall()
    selected=[]
    for spec,g,s,comments,aquarium,aref in rows:
        matches=by_spec.get(int(spec),[])
        if len(matches)!=1 or matches[0]["speciesId"] not in OFFICIAL:
            continue
        sid=matches[0]["speciesId"]
        scientific=matches[0]["scientificName"]
        assert scientific.casefold()==(g+" "+s).casefold()
        assert (sid,"social_behavior") in target, sid
        value=re.search(r"(?i)Aquarium keeping\s*:\s*in groups? of\s+(\d+)\s+or more individuals",comments)
        length=re.search(r"(?i)minimum aquarium size\s+(\d+)\s*cm\s*\(Ref\.\s*51539\)",comments)
        assert value and length, sid
        assert int(value.group(1))==5
        prev_name,official_length,taxon_scope=OFFICIAL[sid]
        assert int(length.group(1))==official_length,(sid,length.group(1),official_length)
        assert "(Ref. 51539)" in comments
        selected.append({
          "speciesId":sid,"scientificName":scientific,"fishBaseSpecCode":spec,
          "oldGermanReportTaxon":prev_name,
          "taxonBridge":taxon_scope,
          "sourceField":"FishBase species.Comments, Aquarium keeping sub-field",
          "fishBaseSourceRef":51539,
          "generalHistoricMinimumGroup":5,
          "originalGermanCareGroup":"Gesellig",
          "originalGermanTableMinTankLengthCm":official_length,
          "newDirectUnreadyCoreField":"social_behavior",
          "independentReviewerStatus":"NOT_RUN",
          "originalGovernmentRowVisuallyChecked":True,
          "sourceMeaning":"sociable with conspecifics; 1998 general minimum ~5, not a 2026 hard husbandry rule",
          "rightsApproval":False,
          "formalScienceApproved":False,
          "positivePairPermission":False,
        })
    selected.sort(key=lambda x:x["speciesId"])
    assert len(selected)==6
    assert {x["speciesId"] for x in selected}==set(OFFICIAL)
    statements=["begin;",
      "do $pre$ begin",
      "if not exists(select 1 from pg_namespace where nspname='aqua_import')"
       " then raise exception 'AQUA_M2_PRIVATE_STAGING_SCHEMA_MISSING'; end if;",
      "if has_schema_privilege('anon','aqua_import','USAGE')"
       " or has_schema_privilege('authenticated','aqua_import','USAGE')"
       " then raise exception 'AQUA_M2_PRIVATE_SCHEMA_ACCESS_EXPOSED'; end if;",
      "if (select count(*) from public.species where deleted_at is null)<>486"
       " or (select count(*) from public.species_compatibility_profiles where deleted_at is null)<>137"
       " or (select count(*) from public.species_compatibility_field_reviews where deleted_at is null)<>0"
       " then raise exception 'AQUA_M2_FORMAL_BASELINE_CHANGED'; end if;",
      "end $pre$;"
    ]
    metadata={
      "fishBaseSourceTable":"fb/v24.07/parquet/species.parquet",
      "fishBaseOriginalSourceSHA256":FB_SHA,
      "governmentReportUri":GOV_URL,
      "governmentReportSHA256":GOV_SHA,
      "governmentOriginalDate":"1998-12-30",
      "fishBaseBibliographyRefNo":51539,
      "fishBaseBibliographyYear":1999,
      "governmentOriginalSourceClass":"nonbinding_1998_freshwater_fish_care_advisory",
      "governmentClassDefinition":"Gesellig: social / generally 5 or more same-species individuals",
      "groupValueIsHistoricalGeneralGuidelineNotFixed2026Requirement":True,
      "currentGovernmentReportRevisionReview":True,
      "oldGenusAndAbbreviationNamesRequireIndependentTaxonomyReview":True,
      "selectedSourceRowsOnly":True,
      "publishedSpeciesProtection":"no public writes",
      "licensingStillHeld":True,
    }
    statements.append(
      "insert into aqua_import.source_batches "
      "(dataset_key,source_version,source_uri,source_sha256,source_license,"
      "license_uri,authorized_use,rights_verified,status,metadata) values ("
      +",".join([q(DATASET_KEY),q("1998-BMELF+FishBase-fb/v24.07"),
                 q("https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/species.parquet"),
                 q(FB_SHA),q("CC-BY-NC-4.0"),
                 q("https://creativecommons.org/licenses/by-nc/4.0/"),
                 q("noncommercial"),"false",q("held"),j(metadata)])
      +") on conflict(dataset_key,source_sha256) do nothing;"
    )
    for row in selected:
        sid=row["speciesId"];scientific=row["scientificName"];spec=row["fishBaseSpecCode"]
        rkey="BMELF51539:speccode:"+str(spec)
        raw={
          "FishBaseSpecCode":spec,
          "FishBaseScientificName":scientific,
          "FishBaseSpeciesCommentsCareSection":"Aquarium keeping: in groups of 5 or more individuals; minimum aquarium size "
            +str(row["originalGermanTableMinTankLengthCm"])+" cm (Ref. 51539).",
          "fishBaseOriginalColumn":"species.Comments",
          "originalGovernmentSpeciesName":row["oldGermanReportTaxon"],
          "originalGovernmentGroupCategory":"Gesellig",
          "originalGovernmentMinTankLengthCm":row["originalGermanTableMinTankLengthCm"],
          "originalGovernmentPdfSHA256":GOV_SHA,
          "governmentRowSourceDate":"1998-12-30",
          "taxonomyBridgeScope":row["taxonBridge"]
        }
        digest=hexsha(json.dumps(raw,sort_keys=True,ensure_ascii=False,separators=(",",":")).encode())
        pred=(f"s.catalog_key={q(sid)} and lower(btrim(s.scientific_name))="
              f"lower(btrim({q(scientific)})) and s.status::text='published' and s.deleted_at is null")
        count=f"(select count(*) from public.species s where {pred})"
        fk=f"case when {count}=1 then (select s.id from public.species s where {pred} limit 1) else null end"
        status=f"case when {count}=1 then 'exact_match' else 'identity_hold' end"
        statements.append(
          "insert into aqua_import.source_rows "
          "(batch_id,row_key,scientific_name,raw_row,row_sha256,species_id,identity_status) "
          "select b.id,"+",".join([q(rkey),q(scientific),j(raw),q(digest),fk,status])
          +" from aqua_import.source_batches b where b.dataset_key="+q(DATASET_KEY)
          +" and b.source_sha256="+q(FB_SHA)
          +" on conflict(batch_id,row_key) do nothing;"
        )
        value={
          "careGroupClass":"gregarious",
          "historicalGeneralMinimumConspecifics":5,
          "historicalGeneralMinimumNotHardModernRule":True,
          "fieldSource":"FishBase species.Comments aquarium keeping + 1998 government social table",
          "fishBaseRefNo":51539,
          "fishBaseSpecCode":spec,
          "originalGovernmentSpeciesName":row["oldGermanReportTaxon"],
          "originalGovernmentPdfSHA256":GOV_SHA,
          "originalGovernmentPdfUrl":GOV_URL,
          "historicalTankLengthCmForContextOnly":row["originalGermanTableMinTankLengthCm"],
          "taxonBridgeNeedsIndependentReview":row["taxonBridge"]=="historic_genus_bridge_needs_review",
          "independentReviewerApproved":False,
          "stockingPermission":False
        }
        semantics="1998_historic_gregarious_group_guidance_not_modern_hard_minimum"
        statements.append(
          "insert into aqua_import.field_candidates "
          "(source_row_id,field_key,source_value,source_semantics,review_state) "
          "select r.id,'social_behavior',"+j(value)+","+q(semantics)+",'scope_hold'"
          " from aqua_import.source_rows r join aqua_import.source_batches b on b.id=r.batch_id"
          " where b.dataset_key="+q(DATASET_KEY)+" and b.source_sha256="+q(FB_SHA)
          +" and r.row_key="+q(rkey)+" and r.identity_status='exact_match'"
          +" on conflict(source_row_id,field_key) do nothing;"
        )
    statements += [
      "do $verify$ begin",
      "if (select count(*) from aqua_import.source_batches where dataset_key="+q(DATASET_KEY)+")<>1"
       " then raise exception 'AQUA_M2_BMELF_SOURCE_BATCH_FAIL'; end if;",
      "if (select count(*) from aqua_import.source_rows r join aqua_import.source_batches b"
       " on b.id=r.batch_id where b.dataset_key="+q(DATASET_KEY)+")<>6"
       " then raise exception 'AQUA_M2_BMELF_ORIGINAL_ROW_COUNT_FAIL'; end if;",
      "if (select count(*) from aqua_import.field_candidates f join aqua_import.source_rows r"
       " on r.id=f.source_row_id join aqua_import.source_batches b on b.id=r.batch_id"
       " where b.dataset_key="+q(DATASET_KEY)+" and f.review_state='scope_hold')<>6"
       " then raise exception 'AQUA_M2_BMELF_UNREVIEWED_CANDIDATES_COUNT_FAIL'; end if;",
      "end $verify$;",
      "commit;",
      "select json_build_object('dataset',"+q(DATASET_KEY)
       +",'sourceRows',(select count(*) from aqua_import.source_rows r"
       " join aqua_import.source_batches b on b.id=r.batch_id where b.dataset_key="+q(DATASET_KEY)+"),"
       "'heldSocialCandidates',(select count(*) from aqua_import.field_candidates f"
       " join aqua_import.source_rows r on r.id=f.source_row_id"
       " join aqua_import.source_batches b on b.id=r.batch_id"
       " where b.dataset_key="+q(DATASET_KEY)+" and f.review_state='scope_hold'))"
       " as source_group_readback;"
    ]
    sql="\n".join(statements)+"\n"
    assert 12000<len(sql)<100000
    SQL.write_text(sql,encoding="utf8")
    result={
      "schemaVersion":1,"kind":"AQUA_M2_GERMAN_1998_HISTORICAL_HUSBANDRY_GROUP_GAP",
      "baselineCoreUnready":1193,
      "sourceReport":"FishBase fb/v24.07 51539 & official Hesse-hosted 1998 BMELF advisory",
      "fishBaseSha256":FB_SHA,
      "governmentPdfSHA256":GOV_SHA,
      "governmentPdfUrl":GOV_URL,
      "officialReportOriginallyPublished":"1998-12-30",
      "governmentReportReviewStatus2026":"historic_1998_guide_under_2025_2026_revision",
      "screenedSourceGaps":7,
      "governmentSpeciesRowsVerified":6,
      "sourceFieldCandidatesForPreviouslyUnreadyCore":6,
      "newlyScienceApprovedCore":0,
      "legalReuseFinalApproved":False,
      "independentReviewerCalls":0,
      "newPositivePairPermissions":0,
      "governmentSourceMeaning":"Gesellig social type, generally minimum 5; not fixed contemporary group number",
      "verifiedRows":selected,
      "unresolvedRows":[KNOWN_SOURCE_MISMATCH["sp_0134"]],
      "staging":{"sourceDatasetKey":DATASET_KEY,"sourceRows":6,"fieldCandidates":6,
        "newScientificFacts":0,"status":"held","rawSourceRowsFullPdfCopied":False,
        "sql":str(SQL.relative_to(ROOT)),"sqlSha256":hexsha(sql.encode())},
      "rightsAndReviewerHold":{
        "noBulkCopyOfGovernmentPdfIntoDatabase":True,
        "doNotUseAsBindingCurrentGermanLaw":True,
        "doNotUpgradeFixedGroupMinimumTo2026":True,
        "oldTaxonomyNeedsReviewerBridge":True,
        "fishBaseCCBYNCAndAttributionStillRequired":True,
        "noModelInferredPositiveCompatibility":True,
        "irratherinaExcludedDueOriginalGovSourceGap":True
      }
    }
    REPORT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print("AQUA_M2_GOV_GROUP_DIRECT_GAP_SOURCE_BATCH_PREPARED",
          json.dumps({"7FishbaseSourceClues":7,"govOriginalConfirmed":6,
                      "candidateNewUnreadySocialFields":6,
                      "heldSourceMismatch":1,"sqlBytes":len(sql),
                      "scienceApproved":0,"report":str(REPORT.relative_to(ROOT))},ensure_ascii=False))

if __name__=="__main__":main()
