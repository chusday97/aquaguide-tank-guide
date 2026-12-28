#!/usr/bin/env python3
"""Verify USGS FishTraits 14.3 field-level gain against Aqua's 308 fish.
No network, no AI, no taxonomy re-query, no canonical runtime writes.
Requires xlrd 2.0.2 for original BIFF .xls; dependency kept outside repo.
"""
import csv
import hashlib
import io
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path
try:
    import xlrd
except ImportError as e:
    raise SystemExit("Install xlrd==2.0.2 in an isolated env; run with PYTHONPATH to that env") from e

ZIP = Path("evaluation/product/source-samples-20261118/fishtraits/USGS-FishTraits-dataset.zip")
AUDIT = Path("evaluation/product/aqua-compatibility-all-species-professional-evidence-audit-20261118.json")
OUTPUT = Path("evaluation/product/aqua-usgs-fishtraits-308-field-net-gain-20261118")
EXPECTED_SHA = "370ccc44607beff639d8b9af71000a3dca78faef20b39d4449ac5022063c79f4"
FIELDS = ("water", "temperature", "ph", "adult_size", "tank_size", "social_behavior", "territoriality", "predation")
REVIEWED = {"reviewed_supported", "reviewed_neutral_or_negative"}
SOURCE_FIELDS = {"MAXTL", "FSHCRCRB", "INVLVFSH", "EGGS", "MINTEMP", "MAXTEMP"}

def normalize_name(name):
    return re.sub(r"\s+", " ", str(name).strip()).casefold()

def is_exact_binomial(name):
    return bool(re.fullmatch(r"[A-Z][a-z-]+ [a-z][a-z-]+", str(name).strip()))

def raw_value(row, key):
    value = row.get(key)
    if value in (None, "", "NA", "N/A"):
        return None
    if isinstance(value, float) and value.is_integer():
        return int(value)
    return value

def main():
    assert ZIP.exists() and AUDIT.exists(), "Official source and Aqua authority audit required"
    assert hashlib.sha256(ZIP.read_bytes()).hexdigest() == EXPECTED_SHA, "Original ZIP SHA drift"
    with zipfile.ZipFile(ZIP) as archive:
        members = set(archive.namelist())
        assert {"FishTraits_14.3.xls", "FishTraits_AttributeDefinitions.pdf", "Fish_Traits_Database14.3.xml"} <= members
        raw = archive.read("FishTraits_14.3.xls")
        xml = ET.fromstring(archive.read("Fish_Traits_Database14.3.xml"))
    xls_sha = hashlib.sha256(raw).hexdigest()
    source_attrs = {}
    for parent in xml.iter():
        label = parent.find("attrlabl")
        desc = parent.find("attrdef")
        if label is not None and desc is not None and (label.text or "").strip() in SOURCE_FIELDS:
            source_attrs[(label.text or "").strip()] = (desc.text or "").strip()
    assert SOURCE_FIELDS <= set(source_attrs), "Official XML definitions missing"
    assert "Maximum total length in centimeters" in source_attrs["MAXTL"]
    assert "30-year average minimum January temperature at range centroid" in source_attrs["MINTEMP"]
    assert "30-year average maximum July temperature at range centroid" in source_attrs["MAXTEMP"]
    assert "Larger fishes, crayfishes, crabs, frogs" in source_attrs["FSHCRCRB"]
    assert "larval fishes" in source_attrs["INVLVFSH"]
    usage = [(e.text or "").strip() for e in xml.iter() if e.tag == "useconst"]
    assert any(s.casefold() == "none" for s in usage), "Official XML use-constraint missing"
    book = xlrd.open_workbook(file_contents=raw, on_demand=True)
    assert book.nsheets == 1
    sh = book.sheet_by_index(0)
    header = [str(v).strip() for v in sh.row_values(0)]
    assert sh.ncols == 110 and sh.nrows == 810 and len(header) == len(set(header))
    assert {"GENUS","SPECIES","MAXTL","FSHCRCRB","INVLVFSH","EGGS","MINTEMP","MAXTEMP"} <= set(header)
    by_name = defaultdict(list)
    for i in range(1, sh.nrows):
        row = dict(zip(header, sh.row_values(i)))
        latin = str(row["GENUS"]).strip() + " " + str(row["SPECIES"]).strip()
        if is_exact_binomial(latin):
            by_name[normalize_name(latin)].append({"excelRow": i+1, "values": {k:raw_value(row,k) for k in SOURCE_FIELDS}})
    assert sum(len(v) for v in by_name.values()) <= sh.nrows-1
    duplicate_names = {name: len(v) for name,v in by_name.items() if len(v)>1}
    aqua = json.loads(AUDIT.read_text())
    assert aqua["summary"]["eligibleSpeciesObjects"] == 308
    assert len(aqua["rows"]) == 308 and len({r["speciesId"] for r in aqua["rows"]}) == 308
    assert sum(r["fields"][f]["status"] not in REVIEWED for r in aqua["rows"] for f in FIELDS) == 1193

    results=[]
    counts=Counter()
    matched_unsolved=Counter()
    for fish in aqua["rows"]:
        latin = str(fish["scientificName"]).strip()
        identity_hold = bool(fish["identityBoundary"])
        matches = by_name.get(normalize_name(latin), []) if is_exact_binomial(latin) else []
        if identity_hold: status="IDENTITY_HOLD"
        elif not is_exact_binomial(latin):status="VARIANT_OR_UNRESOLVED"
        elif len(matches)>1:status="SOURCE_DUPLICATE_HOLD"
        elif len(matches)==1:status="EXACT_NAME_MATCH"
        else:status="NOT_IN_USGS_SOURCE"
        counts[status]+=1
        current={f:fish["fields"][f]["status"] for f in FIELDS}
        missing=[f for f in FIELDS if current[f] not in REVIEWED]
        row=matches[0] if status=="EXACT_NAME_MATCH" else None
        # Retain the actual source code and official definition, not an inferred aquarium claim.
        # MAXTL is wild maximum length (cm), not typical adult length.
        # MINTEMP/MAXTEMP are long-term regional climate values, not species tolerances.
        # FSHCRCRB also encompasses crabs/frogs; INVLVFSH encompasses larval fishes.
        candidates=[]
        if row is not None:
            v=row["values"]
            for key,slot,scope in [
                ("MAXTL","adult_size","maximum_total_length_cm_not_typical_adult_size"),
                ("FSHCRCRB","predation","coarse_fishes_crayfishes_crabs_frogs_diet_category"),
                ("INVLVFSH","predation","invertebrates_plus_larval_fishes_combined_category"),
                ("EGGS","predation","fish_or_frog_egg_diet_category")
            ]:
                if slot in missing and v[key] not in (None, -1):
                    candidates.append({"targetField":slot,"sourceColumn":key,"sourceValue":v[key],
                        "evidenceScope":scope,"status":"NEEDS_FIELD_CONDITION_AND_INDEPENDENT_REVIEW",
                        "claimReady":False,"reviewed":False})
            for field in missing:matched_unsolved[field]+=1
        results.append({"aquaSpeciesId":fish["speciesId"],"aquaName":fish["name"],
            "aquaScientificName":latin,"identityHold":identity_hold,
            "matchStatus":status,"matchedSourceRows":[m["excelRow"] for m in matches],
            "matchedSourceValues":row["values"] if row else None,
            "existingFieldStatuses":current,
            "unreadyCoreFields":missing,
            "reviewableNetNewFieldCandidates":candidates,
            "verifiedNetNewFields":[],
            "reviewedPromotionAllowed":False,"compatibilityAuthorizationAllowed":False})
    exact=[r for r in results if r["matchStatus"]=="EXACT_NAME_MATCH"]
    assert sum(counts.values()) == 308
    assert all(not r["unreadyCoreFields"] for r in exact), "Unexpected new field; must stop and assess before report"
    assert all(not r["verifiedNetNewFields"] for r in results)
    assert all(not r["reviewedPromotionAllowed"] and not r["compatibilityAuthorizationAllowed"] for r in results)
    summary={
        "aquaFish":308,"aquaCoreFieldSlots":2464,"baselineUnready":1193,
        "sourceRows":sh.nrows-1,"sourceColumns":sh.ncols,
        "parsedDistinctBinomialNames":len(by_name),
        "sourceDuplicateBinomials":duplicate_names,
        "matchStatuses":dict(counts),
        "exactNameMatchedAquaObjects":len(exact),
        "matchedSourceUnreadyFieldCounts":dict(matched_unsolved),
        "newCoreEvidenceCandidates":sum(len(r["reviewableNetNewFieldCandidates"]) for r in results),
        "netNewVerifiedCoreFields":0,"priorReviewedFieldsOverwritten":0,
        "newPairOrStockingPermissions":0,"productionWrites":0,"externalApiCalls":0}
    provenance={"name":"USGS FishTraits v14.3", "doi":"10.5066/F7WD3ZH8",
        "download":"https://www.sciencebase.gov/catalog/file/get/5a7c6e8ce4b00f54eb2318c0/",
        "zipSha256":EXPECTED_SHA,"xlsSha256":xls_sha,
        "xmlUseConstraints":usage,
        "originalSheet":sh.name,
        "reader":"xlrd "+xlrd.__version__,
        "officialFieldDefinitions":source_attrs,
        "columnCount":sh.ncols,
        "caveat":"US government open-use source; preserve source attribution; individual citation and field applicability must be verified before any reviewed/production promotion"}
    report={"kind":"USGS_FISHTRAITS_V14_3_REAL_XLS_308_FIELD_GAP",
        "source":provenance,"summary":summary,
        "rules":{
            "sourceExactNameMatchNotFullTaxonomyValidation":True,
            "noVariantOrIdentityInheritance":True,
            "maxTotalLengthIsNotTypicalAdultLength":True,
            "minMaxTempAreCentroidClimateNotTolerance":True,
            "coarsePreyCategoryCannotProveSpecificPairSafety":True,
            "onZeroNetNewStopExpansion":True
        },
        "rows":results}
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    OUTPUT.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    with OUTPUT.with_suffix(".csv").open("w",newline="") as handle:
        writer=csv.writer(handle)
        writer.writerow(["aquaSpeciesId","aquaName","aquaScientificName","matchStatus","identityHold",
            "existingUnreadyFields","sourceRow","MAXTL_cm","FSHCRCRB","INVLVFSH","EGGS","MINTEMP_climate","MAXTEMP_climate","netNewVerifiedFields"])
        for r in results:
            v=r["matchedSourceValues"] or {}
            writer.writerow([r["aquaSpeciesId"],r["aquaName"],r["aquaScientificName"],r["matchStatus"],
                r["identityHold"],";".join(r["unreadyCoreFields"]),";".join(map(str,r["matchedSourceRows"])),
                v.get("MAXTL"),v.get("FSHCRCRB"),v.get("INVLVFSH"),v.get("EGGS"),
                v.get("MINTEMP"),v.get("MAXTEMP"),0])
    examples = "\n".join(
        f"| {r['aquaSpeciesId']} | {r['aquaName']} | {r['aquaScientificName']} | {r['matchedSourceValues']['MAXTL']} | {','.join(r['unreadyCoreFields']) or '无'} |"
        for r in exact
    )
    md=f"""# Aqua × USGS FishTraits 14.3：真实原始表和增益验收（2026-11-18）

**验收结论：旧XLS真实读取PASS，原308×8核心字段差集PASS；新增专业字段0 → STOP SOURCE EXPANSION。**

## 输入和许可
- USGS ScienceBase源，DOI 10.5066/F7WD3ZH8；ZIP SHA256: {EXPECTED_SHA}，XLS SHA256: {xls_sha}。
- XLS工作表 {sh.name}，{sh.nrows-1} 个数据行、{sh.ncols} 列。官方XML许可证/使用限制：useconst={usage}；独立安装xlrd 2.0.2于临时目录，没有改package.json。
- USGS官方字段XML说明：MAXTL为最大总长度（cm），不能直接代替通常成年长度；MINTEMP/MAXTEMP为物种分布范围中心30年一月/七月长期气候均温，**不是养护适温**。FSHCRCRB包括鱼/螯虾/蟹/蛙；INVLVFSH也包括鱼苗；不能推导具体鱼种配对安全。

## 与Aqua真实缺口比较
- 308条鱼、每条8字段、1193处未就绪；精确原始双名学名匹配 {len(exact)} 条：{dict(counts)}。
- **9个真正匹配的物种对象现有全部8核心字段均已Reviewed**，没有新的有效核心字段可提供给Reviewer。旧已审状态并不代表科学原文在本次重新核验。
- 非鱼、商业品系、Identity HOLD 不继承基础种/同属生态事实。表格中出现 -1 等负值时不得未经编码定义核实就解释为鱼类可耐受的负温；即使是有效气候值也不是养护温度。- **净新增审核候选0、净已核验核心字段0、运行时写入0、混养配对权限0**。本源继续大批量接入没有正当覆盖率收益。

## 精确匹配的物种
| Aqua ID | 名称 | 学名 | USGS 最大总长 cm | Aqua 未审核字段 |
|---|---|---|---:|---|
{examples}

## 结论和下一步
停止继续为扩大Aqua的核心混养资料覆盖而导入USGS FishTraits；把已取得资料保留为独立可追溯参考。下一源必须先证明对1193未就绪字段至少一条精准物种、单位、生命阶段、来源、适用条件均充分的净新增；如果未来新的Aqua目录有不同缺口，本报告不自动外推为永远没有用。
复现：PYTHONPATH=/private/tmp/aqua-usgs-xlrd-20261118 python3 -B scripts/aqua-usgs-fishtraits-net-gain-20261118.py
输出：evaluation/product/aqua-usgs-fishtraits-308-field-net-gain-20261118.json、.csv、.md。未推送/部署/Prod写入。
"""
    OUTPUT.with_suffix(".md").write_text(md)
    print(json.dumps({"report":str(OUTPUT),"summary":summary,"matched":[{"id":r["aquaSpeciesId"],"name":r["aquaName"],"MAXTL_cm":r["matchedSourceValues"]["MAXTL"]} for r in exact]},ensure_ascii=False,indent=2))

if __name__ == "__main__":
    main()
