#!/usr/bin/env python3
"""Read-only Aqua 308-fish × 8-field diff against licensed NFF Ecomatrix.
No GBIF calls, no model calls, no canonical data writes, no stocking decisions.
Only Python stdlib ZIP/XML used to inspect the upstream zipped workbook as raw data.
"""
import csv
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

SRC = Path("evaluation/product/source-samples-20261118/neotropical-fish-ecomatrix-10882697.xlsx")
AUDIT = Path("evaluation/product/aqua-compatibility-all-species-professional-evidence-audit-20261118.json")
BASE = Path("evaluation/product/aqua-neotropical-traits-308-gap-20261118")
PROVENANCE = {
    "title": "An ecological trait matrix of Neotropical freshwater fishes",
    "datasetDoi": "10.7910/DVN/SBU82J",
    "fileId": 10882697,
    "landingPage": "https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/SBU82J",
    "downloadUrl": "https://dataverse.harvard.edu/api/access/datafile/10882697",
    "metadataUrl": "https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId=doi:10.7910/DVN/SBU82J",
    "verifiedDatasetLicense": "CC0-1.0",
    "metadataVerifiedLocally": "2026-11-18",
    "fieldSourceScope": "adult modal ecology score; some cells genus-derived/estimated, not necessarily independent species evidence",
}
EXPECTED_SHA = "b82cfa3416ca57627130d42e5280293dfeb8048f10b15a44cd2bb749da730260"
FIELDS = ("water","temperature","ph","adult_size","tank_size","social_behavior","territoriality","predation")
REVIEWED = ("reviewed_supported","reviewed_neutral_or_negative")
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def read_spreadsheet(source):
    with zipfile.ZipFile(source) as zipf:
        pool = ET.fromstring(zipf.read("xl/sharedStrings.xml"))
        strings = ["".join(t.text or "" for t in item.iter(NS+"t")) for item in pool.findall(NS+"si")]
        root = ET.fromstring(zipf.read("xl/worksheets/sheet1.xml"))
        raw = []
        for line in root.findall(".//"+NS+"sheetData/"+NS+"row"):
            cells={}
            for cell in line.findall(NS+"c"):
                letter = re.match(r"[A-Z]+", cell.attrib["r"]).group()
                index = 0
                for char in letter:
                    index=index*26+ord(char)-64
                value = cell.find(NS+"v")
                if value is None:
                    text = "".join(t.text or "" for t in cell.iter(NS+"t"))
                else:
                    text = value.text or ""
                    if cell.attrib.get("t")=="s":
                        text=strings[int(text)]
                cells[index-1]=text
            raw.append(cells)
    columns = [raw[1].get(i,"") for i in range(44)]
    assert columns[0]=="Species" and columns[1]=="BS" and columns[27]=="MAD_ben_inv" and columns[34]=="MAD_pis", columns
    assert "B_Mig" in columns and "LHS_Elg" in columns
    data={}
    duplicates=[]
    for cellrow in raw[2:]:
        species=(cellrow.get(0) or "").strip()
        if not species:
            continue
        record={key:cellrow.get(j) for j,key in enumerate(columns)}
        if species.casefold() in data:
            duplicates.append(species)
        else:
            data[species.casefold()]=record
    duplicate_keys={n.casefold() for n in duplicates}
    for name in duplicate_keys:
        data.pop(name, None)
    assert len(data)>=6300, (len(data),duplicates[:8])
    return data, columns, len(raw)-2, sorted(set(duplicates))


def main():
    assert SRC.is_file(), "Official licensed dataset must be downloaded first"
    sha=hashlib.sha256(SRC.read_bytes()).hexdigest()
    assert sha==EXPECTED_SHA, "Upstream bytes changed; inspect and reauthorize version"
    data, columns, source_count, duplicated_names=read_spreadsheet(SRC)
    current=json.loads(AUDIT.read_text())
    assert current["summary"]["eligibleSpeciesObjects"]==308
    speciesrows=current["rows"]
    assert len(speciesrows)==308 and len({r["speciesId"] for r in speciesrows})==308
    assert sum(f["status"] not in REVIEWED for r in speciesrows for f in r["fields"].values())==1193
    exact_name=lambda s: bool(re.fullmatch(r"[A-Z][a-z-]+ [a-z][a-z-]+",s.strip()))
    counts=Counter()
    field_counts=Counter()
    status_counts=Counter()
    sample=[]
    new_by_species=[]
    for aqua in speciesrows:
        name=aqua["scientificName"].strip()
        scope = "exact_binomial" if exact_name(name) else "variant_or_ambiguous_name"
        identity_hold = bool(aqua["identityBoundary"])
        match=data.get(name.casefold()) if scope=="exact_binomial" else None
        # There is no name-truncation or variant-to-parent inheritance here.
        code_status = ("identity_held" if identity_hold else
                       "source_duplicate_name_hold" if name.casefold() in {n.casefold() for n in duplicated_names} else
                       "variant_unmapped" if scope!="exact_binomial" else
                       "exact_species_dataset_match" if match is not None else
                       "dataset_not_found")
        counts[code_status]+=1
        source_values=None
        conditional_candidates=[]
        if match is not None and not identity_hold:
            # Source BS is a coded SIZE CLASS, not measured adult length in cm.
            # Wtr_* are wild-habitat water categories, not aquarium pH/range.
            # MAD_pis: positive piscivory; cannot infer specific fish prey, life stage or pair safety.
            source_values={k:match.get(k) for k in columns[1:]}
            # Preserve raw value and where it came from; never call it reviewed.
            if match.get("BS") not in (None,""):
                if aqua["fields"]["adult_size"]["status"] not in REVIEWED:
                    conditional_candidates.append({"targetSlot":"adult_size","upstreamCode":"BS","upstreamValue":match["BS"],
                         "meaning":"body-size categorical class, NOT numerical adult length",
                         "adequateForTargetField":False,"reviewStatus":"STAGING_ONLY"})
            if match.get("MAD_pis")=="1":
                if aqua["fields"]["predation"]["status"] not in REVIEWED:
                    conditional_candidates.append({"targetSlot":"predation","upstreamCode":"MAD_pis","upstreamValue":"1",
                         "meaning":"positive adult piscivory guild, prey species/stage unspecified",
                         "adequateForTargetField":False,"reviewStatus":"STAGING_ONLY"})
            for c in conditional_candidates:
                field_counts[c["targetSlot"]]+=1
            # Other ecological columns are preserved as auxiliary traits but do NOT fill
            # water, temperature, ph, tank_size, social_behavior, territoriality.
        status_counts.update([aqua["fields"][field]["status"] for field in FIELDS])
        sample.append({
            "speciesId":aqua["speciesId"],"name":aqua["name"],"scientificName":name,
            "identityHold":identity_hold,"sourceMatch":code_status,
            "existingUnready":[f for f in FIELDS if aqua["fields"][f]["status"] not in REVIEWED],
            "sourceData":source_values, "ecotraitRefIds":match.get("References") if match is not None else None,
            "potentialGapCrosswalk":conditional_candidates,
            "newVerifiedDecisionFields":0,"reviewedPromotion":False,
            "stockingAuthorization":"FORBIDDEN",
            "evidenceCaveat":"Dataset trait scores can be genus-inferred and adult-modal; not aquarium safety evidence"
        })
        if conditional_candidates:
            new_by_species.append((aqua["speciesId"],aqua["name"],name,conditional_candidates))
    summary={
        "sourceRows":source_count,
        "sourceUniqueSpecies":len(data)+len(duplicated_names),
        "sourceSafeUniqueSpecies":len(data),
        "sourceDuplicateNameHold":duplicated_names,
        "aquaFishRows":308,
        "fieldSlots":2464,
        "baselineUnreadyFieldSlots":1193,
        "sourceMatchCategories":dict(counts),
        "uniqueMatchedSpecies":len({x["scientificName"] for x in sample if x["sourceMatch"]=="exact_species_dataset_match"}),
        "rawCodedTraitsAvailableForExactUnheld":sum(1 for x in sample if x["sourceMatch"]=="exact_species_dataset_match"),
        "matchedButStillUnreadyFieldCounts":dict(Counter(f for x in sample if x["sourceMatch"]=="exact_species_dataset_match" for f in x["existingUnready"])),
        "matchedButStillUnreadyTotal":sum(len(x["existingUnready"]) for x in sample if x["sourceMatch"]=="exact_species_dataset_match"),
        "conditionalCandidateSlots":dict(field_counts),
        "conditionalCandidateTotal":sum(field_counts.values()),
        "newVerifiedCoreFields":0,
        "previousReviewedDowngrades":0,
        "productionWrites":0,
        "gbifOrModelCalls":0
    }
    assert sum(counts.values())==308
    assert all(x["stockingAuthorization"]=="FORBIDDEN" and x["reviewedPromotion"] is False for x in sample)
    assert all(not x["potentialGapCrosswalk"] for x in sample if x["sourceMatch"]!="exact_species_dataset_match")
    assert all(x["sourceMatch"]!="exact_species_dataset_match" for x in sample if x["identityHold"])
    assert sum(sum(1 for f in x["existingUnready"]) for x in sample)==1193
    report={
        "kind":"NFF_CC0_ECOMATRIX_AQUA_FIELD_GAP_STAGING_ONLY",
        "source":{**PROVENANCE,"rawFileSha256":sha,"worksheet":"Ecomatrix","columns":columns,"duplicateNamesQuarantined":duplicated_names},
        "summary":summary,
        "cases":sample,
        "interpretation":{
            "bs":"categorical ecological adult body size, not cm; cannot satisfy Aqua numeric adult-size requirement",
            "wtr":"habitat black/white/clear/estuarine classes, not specific aquarium water type or pH",
            "mad_pis":"positive piscivory indicates potential fish prey; not exact species/stage compatibility",
            "zero":"negative guild scores never imply fish is safe with fry or all tankmates",
            "missing":"unmatched is absence in regional dataset, NOT evidence species lacks trait",
            "review":"all raw traits are candidates and must not be promoted without identity/condition/source checks"
        }
    }
    BASE.parent.mkdir(parents=True,exist_ok=True)
    BASE.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    with BASE.with_suffix(".csv").open("w",newline="") as handle:
        writer=csv.writer(handle)
        writer.writerow(["speciesId","name","scientificName","sourceMatch","identityHold","existingUnready","bodySizeCode","piscivoryCode","conditionalCandidates","newVerifiedFields","stockingAuthorization","sourceDoi"])
        for x in sample:
            d=x["sourceData"] or {}
            writer.writerow([x["speciesId"],x["name"],x["scientificName"],x["sourceMatch"],x["identityHold"],
                ";".join(x["existingUnready"]),d.get("BS"),d.get("MAD_pis"),len(x["potentialGapCrosswalk"]),0,
                "FORBIDDEN",PROVENANCE["datasetDoi"]])
    cases = new_by_species[:12]
    sampletxt="\n".join(f"- {item[0]} {item[1]} ({item[2]}): "+",".join(c["targetSlot"]+":"+c["upstreamCode"]+"="+c["upstreamValue"] for c in item[3]) for item in cases)
    md=f"""# Aqua 生态性状数据源真实差集 · 2026-11-18

**结果：数据真实下载并按308条Aqua鱼目录逐字段比对。新审定的入缸决策字段 = 0（正确保留门禁）。**

- 数据：Albert et al., Neotropical Freshwater Fish Ecomatrix, Harvard Dataverse, DOI {PROVENANCE['datasetDoi']}, CC0-1.0。
- 原始来源：{PROVENANCE['landingPage']}，文件API ID 10882697。
- SHA256: {sha}；上游表 {source_count} 行、{len(data)+len(duplicated_names)} 不同学名（其中 {len(duplicated_names)} 个重复名隔离）、42生态性状编码。
- 匹配分类：{json.dumps(dict(counts),ensure_ascii=False)}。
- Aqua 308鱼×8字段 = 2464，原未就绪字段 1193。精确匹配的46对象仍有 {summary['matchedButStillUnreadyTotal']} 个缺口（{summary['matchedButStillUnreadyFieldCounts']}），但没有字段可从本源充分核实：体型类别非精确成年长度、MAD_pis=0不等于无捕食、迁徙/胎生不等于领地和群养。条件性待审核候选 {dict(field_counts)}，净可用0。
- 人工核验重点：BS为**体型类别**而非厘米长度；MAD_pis=1仅**广义食鱼生态类群**，不能确定捕食某种鱼、鱼苗或无脊椎；即便该数据对应完全相同的学名，其中一些生态赋值由同属推断，不能自动标reviewed。
- 严禁以黑水河/清水河栖息地直接推导Aquarium pH、水温、最小缸长、性情、领地性或鱼虾混养安全。
- 原有91身份Hold、品系及非鱼178条不受影响；没有修改运行时、专业Reviewer权威、用户鱼缸或Production。

## 首批可审核的缺口候选示例
{sampletxt or "无适合的候选"}

## 复现
python3 scripts/aqua-neotropical-ecomatrix-gap-20261118.py

数据文件 evaluation/product/source-samples-20261118/neotropical-fish-ecomatrix-10882697.xlsx；按独立字段审核后，才可将适用部分传至现有Aqua Evidence staging。不要把候选数当专业字段补齐数。
"""
    BASE.with_suffix(".md").write_text(md)
    print(json.dumps({"file":str(BASE)+".json","summary":summary,"examples":cases[:4]},ensure_ascii=False,indent=2))

if __name__=="__main__":
    main()
