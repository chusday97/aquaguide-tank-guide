#!/usr/bin/env python3
"""Aqua B1/B2: field-scoped primary FishBase webpage and prey-category review.

Reuses the 308×9 verified, frozen source diff and local FishBase v24.07 fooditems,
refrens and species tables. Makes at most 12 single-species publisher page requests
(the other 3 already have a verified FishBase page SHA from W4). Does not persist
original HTML or copyright-protected book text. DOES NOT approve reviewed GH,
hard exclusion, pair compatibility or user stocking. No API/source mirror.
"""
import concurrent.futures
import csv
import hashlib
import html
import json
import re
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "evaluation/product"
SRC = P / "source-samples-20261118/fishbase-noncommercial-fb-v24.07"
STOCKS = "https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/stocks.parquet"


def load(path):
    return json.loads((P / path).read_text(encoding="utf-8"))


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def primary_page(t):
    scientific = t["scientificName"]
    genus, species = scientific.split()
    urls = [
        f"https://www.fishbase.se/summary/{genus}_{species}.html",
        f"https://www.fishbase.se/summary/{genus}-{species}",
    ]
    errors = []
    for url in urls:
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": "Mozilla/5.0 (AquaGuide noncommercial per-species evidence review; no bulk mirror)",
                "Accept": "text/html",
            })
            with urllib.request.urlopen(req, timeout=14) as response:
                body = response.read(350_001)
                assert response.status == 200 and len(body) <= 350_000
                text = body.decode("utf-8", "replace")
                flat = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text))
                flat = html.unescape(flat)
                identity = scientific.casefold() in flat.casefold()
                title = re.search(r'<title[^>]*>(.*?)</title>', text, re.I | re.S)
                page_name = (html.unescape(re.sub(r'<[^>]+>', ' ', title.group(1))).split(',')[0].strip()
                             if title else None)
                m = re.search(r"dH\s*range\s*:\s*(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)", flat, re.I)
                found = [float(m.group(1)), float(m.group(2))] if m else None
                same = found == [t["ghMin"], t["ghMax"]]
                return {
                    "publisherUrl": response.url, "httpStatus": response.status,
                    "rawHtmlBytes": len(body), "rawHtmlSha256": sha(body),
                    "identityVisible": identity, "dHRangeVisible": found,
                    "publisherReportedBinomial": page_name,
                    "sourceRangeMatchesVersionedStocks": same,
                    "publisherPageStatus": "MATCH" if identity and same else "MISMATCH_HOLD",
                    "originalBookPageRead": False,
                }
        except Exception as e:
            errors.append(type(e).__name__ + ": " + str(e)[:100])
    return {
        "publisherUrl": urls[0], "httpStatus": None,
        "rawHtmlSha256": None, "rawHtmlBytes": None,
        "identityVisible": False, "dHRangeVisible": None,
        "sourceRangeMatchesVersionedStocks": False,
        "publisherPageStatus": "HTTP_OR_FIELD_VERIFICATION_FAILED_HOLD",
        "errorTypes": errors, "originalBookPageRead": False,
    }


def validate_fishbase_nomenclature_alias(entry):
    """Verify a changed genus against the publisher's SAME SpecCode synonym list."""
    page=entry['primaryPublisherPage']
    if page['publisherPageStatus']!='MISMATCH_HOLD' or not page['sourceRangeMatchesVersionedStocks']:
        return
    old,new=entry['scientificName'],page.get('publisherReportedBinomial')
    if not new or new==old:
        return
    url=f'https://www.fishbase.se/Nomenclature/{entry["fishBaseSpecCode"]}'
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (AquaGuide noncommercial taxonomy audit)'})
        with urllib.request.urlopen(req,timeout=14) as response:
            b=response.read(220_001)
            assert response.status==200 and len(b)<=220_000
            content=html.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',b.decode('utf-8','replace'))))
            old_synonym=bool(re.search(re.escape(old)+r'.{0,160}\bsynonym\s+No\b',content,re.I))
            new_accepted=bool(re.search(re.escape(new)+r'.{0,160}\baccepted\s+Yes\b',content,re.I))
            page['nomenclatureVerification']={'url':response.url,'httpStatus':response.status,
                'rawHtmlSha256':sha(b),'catalogNameRecordedAsSynonym':old_synonym,
                'publisherCurrentNameAccepted':new_accepted,
                'publisherCurrentAcceptedBinomial':new,
                'sourceSpeciesCode':entry['fishBaseSpecCode']}
            if old_synonym and new_accepted:
                page['publisherPageStatus']='VERIFIED_SAME_FISHBASE_SPECCODE_NOMENCLATURE_SYNONYM'
                page['sourceSpeciesIdentityConfirmedByNomenclature']=True
                page['catalogNameShouldNotAutoBeRewritten']=True
    except Exception as e:
        page['nomenclatureVerification']={'status':'HOLD','errorType':type(e).__name__}


def load_prior_primary_source_reviews():
    """Reuse the earlier independent ORIGINAL paper check, never a source-title match."""
    prior=load("aqua-fishbase-four-prey-independent-source-review-20261118.json")
    expected=prior['rawSourceSHA256']
    assert prior['gate']['fishEggAndScalePresenceNotDirectPredation'] is True
    assert prior['gate']['noAutomaticReviewerPassOrCompatibilityPermission'] is True
    for filename in ('fooditems.parquet','refrens.parquet','primary-118437-khoo-2018.pdf'):
        assert sha((SRC/filename).read_bytes())==expected[filename], 'Source SHA changed: '+filename
    indexed={}
    for entry in prior['results']:
        rec=entry['sourceRecord']
        key=(entry['AquaSpeciesId'],rec['SpecCode'],rec['FoodsRefNo'],rec['autoctr'])
        assert key not in indexed
        assert entry['axes']['activePredation']=='NOT_SUPPORTED'
        assert entry['axes']['tankCompatibilityPermission']=='DENIED'
        assert entry['mayPromoteReviewedField'] is False and entry['mayPromotePairRule'] is False
        indexed[key]=entry
    assert len(indexed)==4
    return prior,indexed


def full_diet_scope(food_rows):
    # FoodI / FoodII are FishBase STRUCTURED source categories, not model claims.
    # Non-organism plant/debris records are not fish-prey evidence. Other animal
    # dietary groups do not prove predation on any exact stocked fish.
    early = [f for f in food_rows
             if f["FoodII"] == "fish (early stages)"
             or f["FoodIII"] == "fish eggs/larvae"]
    named = sorted({int(f["PreySpecCode"]) for f in food_rows
                    if f["PreySpecCode"] is not None})
    if named:
        status = "EXACT_PREY_SPECIES_ID_NEEDS_ORIGINAL_STUDY_REVIEW"
    elif early:
        status = "FISH_EARLY_STAGE_DIET_OBSERVATION_NOT_ADULT_PAIR_PROOF"
    elif all(f["FoodI"] in ("plants", "detritus") for f in food_rows):
        status = "PLANT_DETRITUS_DIET_ONLY_NOT_A_PREDATION_RISK_FACT"
    else:
        status = "NON_FISH_OR_UNIDENTIFIED_PREY_OBSERVATION_NOT_FISH_PAIR_PROOF"
    return status, named


def main():
    source = load("aqua-308-professional-licensed-field-diff-20261121.json")
    previous = load("aqua-fishbase-three-gh-source-lineage-20261121.json")
    candidates = source["independentReviewQueue"]
    gh = [x for x in candidates if x["field"] == "gh"]
    prey = [x for x in candidates if x["field"] == "predation"]
    assert len(gh) == 15 and len(prey) == 10
    assert len(source["species"]) == 308
    all_species = {x["speciesId"]: x for x in source["species"]}
    first_three = {x["catalogSpeciesId"]: x for x in previous["results"]}
    assert len(first_three) == 3
    refs = source["fishBaseFieldReferenceBibliography"]
    prior_primary,prior_by_row=load_prior_primary_source_reviews()

    verified_items = []
    for task in gh:
        f = all_species[task["speciesId"]]
        candidate = f["fields"]["gh"]["sourceCandidate"]
        assert candidate["refNo"] == task["refNo"]
        assert candidate["source"] == "FishBase.stocks"
        ref = refs[str(candidate["refNo"])]
        assert ref["refNo"] and ref["title"] and ref["authors"] and ref["year"]
        verified_items.append({
            "taskId": task["taskId"], "catalogId": f["speciesId"],
            "fishBaseSpecCode": f["fishBaseSpecCode"],
            "name": f["name"], "scientificName": f["scientificName"],
            "ghMin": candidate["min"], "ghMax": candidate["max"],
            "sourceUnit": candidate["unit"], "fieldSpecificRefNo": candidate["refNo"],
            "referenceMetadata": ref,
            "sourceSnapshot": "FishBase fb/v24.07",
            "legalReuse": "NONCOMMERCIAL_CC_BY_NC_4_ATTRIBUTION_AND_SOURCE_BACKLINK",
            "reportedRangePurpose": "FISHBASE_ENVIRONMENT_UNSCOPED_TO_LIFETIME_HUSBANDRY",
            "fishBaseReportedLimitIsHardTolerance": False,
            "bookSpecificSpeciesPageVerified": False,
            "independentReviewer": "PENDING_HUSBANDRY_SCOPE_AND_ORIGINAL_BOOK_PAGE",
            "allowedToPatchReviewedGH": False,
            "allowedToCreatePairRule": False,
        })
    repeated=Counter((e['fieldSpecificRefNo'],e['ghMin'],e['ghMax']) for e in verified_items)
    assert repeated[(30491,5.0,19.0)]==9
    for entry in verified_items:
        n=repeated[(entry['fieldSpecificRefNo'],entry['ghMin'],entry['ghMax'])]
        entry['sameReferenceAndSameRangeFishCount']=n
        entry['repeatedSourceBookRangeScopeMustBeIndependentlyChecked']=n>=5
        if n>=5:
            entry['independentReviewer']='HOLD_REPEATED_BOOK_RANGE_NO_SPECIES_SPECIFIC_HARD_LIMIT'
    assert sum(e['repeatedSourceBookRangeScopeMustBeIndependentlyChecked'] for e in verified_items)==9
    gh_by_id = {x["catalogId"]: x for x in verified_items}
    for id, existing in first_three.items():
        target = gh_by_id[id]
        assert target["fieldSpecificRefNo"] == existing["field"]["referenceNo"]
        assert [target["ghMin"], target["ghMax"]] == [
            existing["field"]["min"], existing["field"]["max"]]
        page = existing["sourceWebsitePage"]
        assert page["httpStatus"] == 200 and len(page["sha256Html"]) == 64
        target["primaryPublisherPage"] = {
            "publisherUrl": page["url"], "httpStatus": 200,
            "rawHtmlBytes": page["bytes"], "rawHtmlSha256": page["sha256Html"],
            "identityVisible": True, "dHRangeVisible": [target["ghMin"], target["ghMax"]],
            "sourceRangeMatchesVersionedStocks": True,
            "publisherPageStatus": "VERIFIED_IN_PREVIOUS_AUDIT_SAME_DAY",
            "originalBookPageRead": False,
        }
    remaining = [x for x in verified_items if x["catalogId"] not in first_three]
    assert len(remaining) == 12
    # Twelve individual publisher species pages, no mass site scraping.
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for entry, result in zip(remaining, pool.map(primary_page, remaining)):
            entry["primaryPublisherPage"] = result
    for entry in remaining:
        validate_fishbase_nomenclature_alias(entry)

    con = duckdb.connect(":memory:")
    path = str(SRC / "fooditems.parquet").replace("'", "''")
    rpath = str(SRC / "refrens.parquet").replace("'", "''")
    ids = {all_species[x["speciesId"]]["fishBaseSpecCode"] for x in prey}
    assert len(ids) == 10
    rows = con.execute(
        "select autoctr,SpecCode,FoodI,FoodII,FoodIII,Foodgroup,Foodname,"
        "PreySpecCode,PredatorStage,PreyStage,FoodsRefNo "
        "from read_parquet('" + path + "') "
        "where SpecCode in (" + ",".join(str(x) for x in sorted(ids)) + ")"
    ).fetchall()
    cols = ("autoctr","SpecCode","FoodI","FoodII","FoodIII","Foodgroup","Foodname",
            "PreySpecCode","PredatorStage","PreyStage","FoodsRefNo")
    grouped = defaultdict(list)
    for row in rows:
        item = dict(zip(cols,row))
        assert item["FoodsRefNo"] is not None
        grouped[item["SpecCode"]].append(item)
    ref_ids = sorted({row['FoodsRefNo'] for records in grouped.values() for row in records})
    refdata = {v[0]: {"refNo": v[0],"authors":v[1],"year":v[2],"title":v[3]}
               for v in con.execute(
                   "select RefNo,Author,Year,Title from read_parquet('" + rpath +
                   "') where RefNo in (" + ",".join(str(x) for x in ref_ids) + ")"
               ).fetchall()}
    food_results = []
    for q in prey:
        f=all_species[q["speciesId"]]
        raw=grouped[f["fishBaseSpecCode"]]
        assert raw
        role, named=full_diet_scope(raw)
        assert not named, f"Named fish prey code appeared and needs manual direct review: {f['speciesId']}"
        specific=sorted({x["FoodsRefNo"] for x in raw})
        categories=sorted({x["FoodI"] for x in raw})
        fish_eggs=[x for x in raw if x["FoodII"]=="fish (early stages)"
                    or x["FoodIII"]=="fish eggs/larvae"]
        reused=[]
        for record in raw:
            key=(f['speciesId'],record['SpecCode'],record['FoodsRefNo'],record['autoctr'])
            old=prior_by_row.get(key)
            if old is None:
                continue
            previous_record=old['sourceRecord']
            assert all(previous_record[name]==record[name] for name in
                       ('SpecCode','FoodsRefNo','FoodI','FoodII','FoodIII',
                        'Foodgroup','Foodname','PreySpecCode','PredatorStage','PreyStage'))
            verified=old['primaryTextObservationVerified']
            reused.append({
                'reviewId':old['reviewId'],
                'sourceRowId':record['autoctr'],
                'sourceRefNo':record['FoodsRefNo'],
                'foodName':record['Foodname'],
                'originalPaperContentVerified':verified,
                'sourceReviewDisposition':old['sourceReviewDisposition'],
                'paperURL':old['primaryPaperURL'],
                'paperSHA256':prior_primary['rawSourceSHA256']['primary-118437-khoo-2018.pdf'] if verified else None,
                'paperLicense':prior_primary['articleLicense'] if verified else None,
                'eggGuardingExplanationIsHypothesis':('egg guarding' in old['scopeCaveat']) if verified else None,
                'originalPredatorLifeStagePerRowVerified':False,
                'provesActiveFishOrEggPredation':False,
                'provesSpecificAquariumPairRisk':False,
                'formalReviewerApproved':False,
            })
        if fish_eggs and any(
            x['foodName']=='unspecified fish eggs'
            and x['originalPaperContentVerified']
            and x['eggGuardingExplanationIsHypothesis'] for x in reused
        ):
            role='FISH_EGGS_AND_SCALES_STOMACH_OBSERVED_EGG_GUARDING_HYPOTHESIS'
        food_results.append({
            "taskId":q["taskId"], "catalogId":f["speciesId"],
            "name":f["name"],"scientificName":f["scientificName"],
            "specCode":f["fishBaseSpecCode"],
            "foodItemRowCount":len(raw), "foodTaxonClasses":categories,
            "foodItemRefNos":specific,
            "references":[{"refNo":r, "foundInFishBaseRefrens":r in refdata,
                           "bibliography": refdata.get(r)} for r in specific],
            "predatorStages":sorted({x["PredatorStage"] or "UNSPECIFIED" for x in raw}),
            "preyStages":sorted({x["PreyStage"] or "UNSPECIFIED" for x in raw}),
            "namedFishPreySpecCodes":named,
            "fishEggOrLarvaRecordCount":len(fish_eggs),
            "fishEggOrLarvaSourceRefNos":sorted({x["FoodsRefNo"] for x in fish_eggs}),
            "nutritionObservationRole":role,
            "priorOriginalPaperReviewReused":reused,
            "scientificClaimRole":"STOMACH_CONTENTS_EGGS_WITH_GUARDING_HYPOTHESIS_NO_PREDATION_PROOF"
                if role=='FISH_EGGS_AND_SCALES_STOMACH_OBSERVED_EGG_GUARDING_HYPOTHESIS'
                else "FOOD_ITEM_OBSERVATION_ONLY",
            "fishEggPredationOfAnySpecificFishProven":False,
            "preyRowsVerification": [
                {
                    "sourceRefNo":row["FoodsRefNo"],"category":row["FoodI"],
                    "subCategory":row["FoodII"],"lifeStageOfPredator":row["PredatorStage"],
                    "lifeStageOfPrey":row["PreyStage"],
                    "foodLabel":row["Foodname"],
                    "preySpecCode":row["PreySpecCode"],
                } for row in raw
            ],
            "reusableAsScopedNutritionalLead":True,
            "directFishFishRiskFactApproved":False,
            "positivePairRuleApproved":False,
            "independentReviewer":"PENDING_PRIMARY_STUDY_AND_STAGE_SCOPE",
        })
    status_count=Counter(x["nutritionObservationRole"] for x in food_results)
    assert status_count == {
        "FISH_EGGS_AND_SCALES_STOMACH_OBSERVED_EGG_GUARDING_HYPOTHESIS":1,
        "PLANT_DETRITUS_DIET_ONLY_NOT_A_PREDATION_RISK_FACT":3,
        "NON_FISH_OR_UNIDENTIFIED_PREY_OBSERVATION_NOT_FISH_PAIR_PROOF":6,
    }, status_count
    publisher_matches=sum(x["primaryPublisherPage"]["sourceRangeMatchesVersionedStocks"]
                          for x in verified_items)
    reused_primary=[item for case in food_results for item in case['priorOriginalPaperReviewReused']]
    assert len(reused_primary)==4
    assert sum(x['originalPaperContentVerified'] for x in reused_primary)==2
    assert all(not x['provesActiveFishOrEggPredation'] for x in reused_primary)
    same_identity=sum(x['primaryPublisherPage']['publisherPageStatus'] in ('MATCH','VERIFIED_IN_PREVIOUS_AUDIT_SAME_DAY') for x in verified_items)
    alias_verified=sum(x['primaryPublisherPage']['publisherPageStatus']=='VERIFIED_SAME_FISHBASE_SPECCODE_NOMENCLATURE_SYNONYM' for x in verified_items)
    source_holds=len(verified_items)-same_identity-alias_verified
    assert publisher_matches==15, 'Publisher changed reported GH range: HOLD'
    assert (same_identity,alias_verified,source_holds)==(13,2,0), 'Publisher identity drift: HOLD'
    license_policy=source["licensePolicy"]
    assert license_policy["FishBase"]["license"] == "CC BY-NC 4.0"
    assert license_policy["FishBase"]["automaticAquariumGHHardThresholdPermission"] is False

    out = {
        "schemaVersion":1, "generatedAtUTC":datetime.now(timezone.utc).isoformat(),
        "kind":"AQUA_B1_B2_INDEPENDENT_SOURCE_SCOPE_REVIEW_INPUT_NOT_FINAL_APPROVAL",
        "sourceAuditSha256":sha((P/"aqua-308-professional-licensed-field-diff-20261121.json").read_bytes()),
        "sourceHashFoodItems":sha((SRC/"fooditems.parquet").read_bytes()),
        "sourceHashRefrens":sha((SRC/"refrens.parquet").read_bytes()),
        "license": {
            "FishBase":"CC BY-NC 4.0, noncommercial numerical reuse with attribution and individual species backlink",
            "originalBookTextOrImagesPermitted":False,
            "livePublisherPageChecksAreNotBookPageOrIndependentScientificReview":True,
        },
        "gh":{"count":len(verified_items),"bookReferenceGroups": {
                  str(ref):{"bibliography":refs[str(ref)],
                            "species":[x["catalogId"] for x in verified_items
                                       if x["fieldSpecificRefNo"]==ref]}
                  for ref in sorted({x["fieldSpecificRefNo"] for x in verified_items})},
              "publisherPageMatchingRange":publisher_matches,
              "publisherPageUnavailableOrMismatch":len(verified_items)-publisher_matches,
              'originalBinomialMatched':same_identity,
              'verifiedAcceptedNameSynonyms':alias_verified,
              'unresolvedPrimaryPublisherIdentity':source_holds,
              "independentApprovedGH":0,
              "sameBookRefSame5to19RangeHeldCount":sum(
                    x['repeatedSourceBookRangeScopeMustBeIndependentlyChecked'] for x in verified_items),
              "originalBookSpecificPagesReviewed":0,
              "entries":sorted(verified_items,key=lambda x:x["catalogId"])},
        "diet":{"count":len(food_results),
                "scopeCategoryCounts":dict(status_count),
                "sourceRecordTotal":sum(x["foodItemRowCount"] for x in food_results),
                "priorSourceReviewReusedRows":len(reused_primary),
                "originalFullPaperObservationVerifiedRows":sum(
                    x['originalPaperContentVerified'] for x in reused_primary),
                "reusedOriginalStudyReviewSHA256":sha(
                    (P/'aqua-fishbase-four-prey-independent-source-review-20261118.json').read_bytes()),
                "originalPDFSHA256":prior_primary['rawSourceSHA256']['primary-118437-khoo-2018.pdf'],
                "exactPairPredationRiskApprovals":0,
                "sourceRefUnresolved":sum(sum(not a["foundInFishBaseRefrens"]
                       for a in e["references"]) for e in food_results),
                "entries":sorted(food_results,key=lambda x:x["catalogId"])},
        "decision":{"newReviewedGH":0,"newReviewedPredation":0,
                    "positivePairRules":0,"productionWrites":0,
                    "bookScopeAndIndependentReviewerStillRequired":True,
                    "fishEggObservationIsNotAdultFishPredationProof":True,
                    "plantDetritusAbsenceOfFishPreyDoesNotProveCoStockingSafety":True},
    }
    path=P/"aqua-b1-b2-gh-and-diet-field-scope-review-20261121.json"
    # Persist JSON only after building the reviewer handoff below.
    handoff=[]
    for e in verified_items:
        alias=e['primaryPublisherPage']['publisherPageStatus'].startswith('VERIFIED_SAME_FISHBASE')
        scope_lane=('B1_SHARED_SOURCE_BOOK_IDENTICAL_GH_RANGE_VERIFY' if e['repeatedSourceBookRangeScopeMustBeIndependentlyChecked']
                    else 'B1_GH_ORIGINAL_BOOK_HUSBANDRY_SCOPE')
        handoff.append({'taskId':e['taskId'],'speciesId':e['catalogId'],'field':'gh',
            'sourceRefNo':str(e['fieldSpecificRefNo']),
            'reviewLane':scope_lane,
            'sourceIdentity':'VERIFIED_ACCEPTED_SYNONYM' if alias else 'SOURCE_BINOMIAL_VERIFIED',
            'nextReview':'ORIGINAL_BOOK_SPECIES_CONTEXT_RECOMMENDED_VS_HARD_LIMIT',
            'reviewApproved':False})
    for e in food_results:
        role=e['nutritionObservationRole']
        lane=('B2_STOMACH_EGGS_GUARDING_HYPOTHESIS_NOT_PREDATION'
              if role.startswith('FISH_EGGS_AND_SCALES_STOMACH')
              else 'B2_DIET_ONLY_DEFER_PREDATION' if role.startswith('PLANT_DETRITUS')
              else 'B2_INVERTEBRATE_OR_UNRESOLVED_PREY')
        handoff.append({'taskId':e['taskId'],'speciesId':e['catalogId'],'field':'predation',
            'sourceRefNo':','.join(map(str,e['foodItemRefNos'])),
            'reviewLane':lane,'sourceIdentity':'EXACT_SOURCE_TAXON',
            'nextReview':'ORIGINAL_FOOD_STUDY_AND_PREDATOR_PREY_LIFE_STAGE_SCOPE',
            'reviewApproved':False})
    assert len(handoff)==25 and len({x['taskId'] for x in handoff})==25
    out['reviewHandoff']={'count':25,'originalQueueIdsPreserved':True,
                          'reviewedPromotions':0,'entries':handoff}
    path.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (P/'aqua-b1-b2-scientific-review-handoff-20261121.csv').open(
            'w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(handoff[0]))
        w.writeheader()
        w.writerows(handoff)
    print("AQUA_B1_B2_SOURCE_CATEGORY_AUDIT_PASS",json.dumps({
        "gh":len(verified_items),
        "primaryPublisherPagesMatched":publisher_matches,
        'sourceNamesMatchedWithoutSynonyms':same_identity,
        'publisherSynonymsVerified':alias_verified,
        "bookGroups":{k:len(v["species"]) for k,v in out["gh"]["bookReferenceGroups"].items()},
        "diet":len(food_results),
        "dietClasses":dict(status_count),
        "dietRecords":out["diet"]["sourceRecordTotal"],
        "primarySourceReviewReusedRows":len(reused_primary),
        "originalPaperObservationRows":sum(x['originalPaperContentVerified'] for x in reused_primary),
        "GHRepeatedSourceRangeHeld":out['gh']['sameBookRefSame5to19RangeHeldCount'],
        "unresolvedReferences":out["diet"]["sourceRefUnresolved"],
        "newReviewedGH":0,"positivePairRules":0},ensure_ascii=False))


if __name__=="__main__":
    main()
