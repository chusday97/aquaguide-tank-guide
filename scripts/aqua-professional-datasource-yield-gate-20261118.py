#!/usr/bin/env python3
"""Aqua dataset-first source yield gate; no model, GBIF, runtime or network use.

Inputs: Aqua 308×8 authoritative gap audit, active 50-field queue,
TroPhish v3 official license metadata plus incomplete bounded sample, USGS
FishTraits official ZIP metadata. All output is local read-only evaluation.
"""
from pathlib import Path
from collections import Counter, defaultdict
from hashlib import sha256
import csv
import io
import json
import re
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path.cwd()
EVAL = ROOT / "evaluation/product"
AUDIT = EVAL / "aqua-compatibility-all-species-professional-evidence-audit-20261118.json"
QUEUE = EVAL / "aqua-compatibility-active-professional-evidence-queue-20261118.json"
TROPHISH = EVAL / "source-samples-20261118/trophish"
T_META = TROPHISH / "zenodo-v3-metadata.json"
T_DATA = TROPHISH / "trophish_dataset_v3.csv"
USGS = EVAL / "source-samples-20261118/fishtraits/USGS-FishTraits-dataset.zip"
OUTPUT = EVAL / "aqua-professional-datasource-net-gain-gate-20261118"

reviewed_statuses = {"reviewed_supported", "reviewed_neutral_or_negative"}
def json_load(path):
    return json.loads(path.read_text(encoding="utf-8"))

audit = json_load(AUDIT)
queue = json_load(QUEUE)
assert len(audit["rows"]) == 308
assert sum(
    cell["status"] not in reviewed_statuses
    for r in audit["rows"] for cell in r["fields"].values()
) == 1193
assert len(queue["activeFieldQueue"]) == 50
assert sum(x["field"] == "predation" for x in queue["activeFieldQueue"]) == 47

catalog = defaultdict(list)
for row in audit["rows"]:
    name = row["scientificName"].strip()
    if re.fullmatch(r"[A-Z][A-Za-z-]+ [a-z][a-z-]+", name) and not row["identityBoundary"]:
        catalog[name.casefold()].append(row)
target = {(x["speciesId"], x["field"]): x for x in queue["activeFieldQueue"]}
t = json_load(T_META)
assert t["id"] == 13905414
assert t["metadata"]["license"]["id"] == "cc-by-4.0"
manifest = next(f for f in t["files"] if f["key"] == "trophish_dataset.csv")
expected_size = manifest["size"]
sample_bytes = T_DATA.read_bytes() if T_DATA.exists() else b""
partial = len(sample_bytes) != expected_size
# An incomplete remote download remains a bounded sample, never the whole dataset.
# Include disjoint, HTTP 206 validated byte slices without reading partial records.
headers = sample_bytes[:sample_bytes.find(bytes((10,)))].decode("utf-8-sig") if sample_bytes else ""
assert "fish_species,prey_kingdom,prey_taxon" in headers, "TroPhish prefix header changed"
usable_prefix = sample_bytes[:sample_bytes.rfind(bytes((10,))) + 1] if bytes((10,)) in sample_bytes else b""
parts = [usable_prefix]
range_samples = []
for path in sorted((TROPHISH / "ranges").glob("v3_*_*.csv.part")):
    m = re.fullmatch(r"v3_([0-9]+)_([0-9]+)[.]csv[.]part", path.name)
    assert m, "Unknown range sample artifact"
    start, end = int(m.group(1)), int(m.group(2))
    block = path.read_bytes()
    assert end - start + 1 == len(block) and start >= len(sample_bytes) and end < expected_size
    assert len(block) == 100000, "Only complete verified 206 byte ranges are accepted"
    first, last = block.find(bytes((10,))), block.rfind(bytes((10,)))
    assert 0 <= first < last
    parts.append(headers.encode("utf-8") + bytes((10,)) + block[first+1:last+1])
    range_samples.append({"start":start,"end":end,"bytes":len(block),"sha256":sha256(block).hexdigest()})
allrows = []
for text_block in parts:
    allrows.extend(csv.DictReader(io.StringIO(text_block.decode("utf-8-sig", "replace")), strict=True))

required_cols = {
    "fish_species", "prey_taxon", "prey_stage", "diet_value",
    "diet_units", "record_id", "source_id", "fish_min_length", "fish_max_length"
}
if allrows:
    assert required_cols.issubset(allrows[0]), "Unexpected TroPhish schema"

unique_partial_predators = {r["fish_species"].strip().casefold() for r in allrows}
exact_catalog_hits = {}
active_hits = []
for i, entry in enumerate(allrows):
    name = entry["fish_species"].strip().casefold()
    for fish in catalog.get(name, []):
        exact_catalog_hits.setdefault(fish["speciesId"], {
            "name":fish["name"], "scientificName":fish["scientificName"],
            "sampleRows":0, "field":fish["fields"]["predation"]["status"]
        })
        exact_catalog_hits[fish["speciesId"]]["sampleRows"] += 1
        if (fish["speciesId"],"predation") in target and entry["diet_value"] not in ("","0","NA"):
            active_hits.append({
                "rowIndexInSample":i+2,
                "speciesId":fish["speciesId"],
                "scientificName":fish["scientificName"],
                "preyTaxon":entry["prey_taxon"],
                "preyStage":entry["prey_stage"],
                "dietValue":entry["diet_value"],
                "dietUnits":entry["diet_units"],
                "recordId":entry["record_id"],
                "sourceId":entry["source_id"],
                "reviewStatus":"HOLD",
                "reason":"partial source samples / per-paper source and life stage not reviewed"
            })

with zipfile.ZipFile(USGS) as archive:
    names = archive.namelist()
    assert "FishTraits_14.3.xls" in names
    assert "Fish_Traits_Database14.3.xml" in names
    assert "FishTraits_AttributeDefinitions.pdf" in names
    xls_size = archive.getinfo("FishTraits_14.3.xls").file_size
    xml_bytes = archive.read("Fish_Traits_Database14.3.xml")
    # Official metadata specifically states no use constraints.
    xml = ET.fromstring(xml_bytes)
    usage = [" ".join((e.text or "").split()) for e in xml.iter() if e.tag.lower().endswith("useconst")]
    assert "none" in [v.lower() for v in usage]

full_raw_sha = sha256(USGS.read_bytes()).hexdigest()
summary = {
    "aquaEligibleFish":308,
    "aquaCoreFieldSlots":2464,
    "aquaExistingUnreadyFields":1193,
    "activeResearchFields":50,
    "activePredationFields":47,
    "trophishExpectedBytes":expected_size,
    "trophishDownloadedBytes":len(sample_bytes),
    "trophishDistributedSampleBytes":sum(v["bytes"] for v in range_samples),
    "trophishDistributedSampleCount":len(range_samples),
    "trophishComplete":not partial,
    "trophishSampleCompleteRows":len(allrows),
    "trophishSampleDistinctPredators":len(unique_partial_predators),
    "trophishSampleExactAquaSpecies":len(exact_catalog_hits),
    "trophishSampleActiveGapRows":len(active_hits),
    "usgsFishTraitsSourceZipBytes":USGS.stat().st_size,
    "usgsFishTraitsXlsBytes":xls_size,
    "usgsFishTraitsParsedDataRows":0,
    "netVerifiedAdditionalCoreFields":0,
    "reviewedAuthorityPromotions":0,
    "runtimeWrites":0
}
assert summary["trophishSampleActiveGapRows"] == 0, "Update gate report if a new active gap is found"
assert len(exact_catalog_hits) <= 308
assert summary["netVerifiedAdditionalCoreFields"] == 0
assert summary["runtimeWrites"] == 0

report = {
    "schema":"aqua.professional-datasource-yield-gate.v1",
    "scope":"local staging only",
    "summary":summary,
    "sourceRecords":[{
        "source":"TroPhish",
        "repository":"Zenodo",
        "record":"https://zenodo.org/records/13905414",
        "datasetVersion":"v3",
        "recordLicense":"CC BY 4.0",
        "file":"trophish_dataset.csv",
        "expectedSize":expected_size,
        "expectedChecksum":manifest["checksum"],
        "downloadedSampleChecksumSha256":sha256(sample_bytes).hexdigest(),
        "downloadIsComplete":not partial,
        "sampleIsNonExhaustiveByteSlices":True,
        "rangeSampleManifest":range_samples,
        "sampleSpeciesHits":exact_catalog_hits,
        "sampleActiveFieldHits":active_hits,
        "qualifier":"dataset includes both original published diets and FishBase-derived data; each record's source_id and original paper need explicit check before commercial reuse or field promotion",
        "result":"NOT_YET_PROVEN_NET_FIELD_GAIN",
        "action":"STOP_FULL_IMPORT_UNTIL_DIRECT_FIELDS_AND_ORIGINAL_SOURCES_VERIFIED"
    },{
        "source":"USGS FishTraits 14.3",
        "repository":"USGS ScienceBase",
        "record":"https://doi.org/10.5066/F7WD3ZH8",
        "sourceZip":"evaluation/product/source-samples-20261118/fishtraits/USGS-FishTraits-dataset.zip",
        "sourceZipSha256":full_raw_sha,
        "xlsMember":"FishTraits_14.3.xls",
        "xlsMemberBytes":xls_size,
        "originalXmlUseConstraints":usage,
        "licenseDetermination":"public US government ScienceBase dataset, original metadata useconst=none; original paper/source attribution still required",
        "candidateFields":["maximum_total_length_cm", "temperature_tolerance_min_c", "temperature_tolerance_max_c", "diet_categories"],
        "dataParsed":False,
        "result":"DATASET_DOWNLOADED_SCHEMA_AND_GAP_NOT_VERIFIED",
        "action":"OBTAIN_OFFICIAL_TABULAR_EXPORT_OR_APPROVED_LEGACY_XLS_READER; SAMPLE_MATCH_BEFORE_IMPORT"
    }],
    "gate":{
        "onlyCommerciallyReuseAllowed":True,
        "requiredFullDatasetAndPerFieldSource":True,
        "requiredExactSpeciesOrApprovedVariantBridge":True,
        "requiredObservedSpeciesStageAndPreyConditions":True,
        "mustHaveAtLeastOneActuallyValidNewCoreFieldToScale":True,
        "acceptedNetVerifiedFields":0,
        "mayExpandImport":False,
        "mayPromoteToReviewed":False,
        "mayChangeStockingOrPairRule":False
    }
}
OUTPUT.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+chr(10),encoding="utf-8")
md=f"""# Aqua 专业数据库真实增益准入审计（2026-11-18）

**结论：本轮未取得可确认的Aqua新增专业字段，禁止扩大导入或晋升Review。**

- 既有基线：308鱼、2464字段、1193未就绪、50活动可研究字段（含47捕食）。
- TroPhish v3 Zenodo官方CC BY 4.0，完整文件应为{expected_size}字节；实际读取前缀{len(sample_bytes)}字节和{len(range_samples)}组分布式HTTP206范围采样（{sum(r["bytes"] for r in range_samples)}字节），**均非全量文件**。合计读取{len(allrows)}条完整采样记录、{len(unique_partial_predators)}种捕食者；命中Aqua精确目录对象{len(exact_catalog_hits)}个；当前47个捕食缺口命中{len(active_hits)}条。分散取样仍不能排除未取样部分，不能作全库否定或混养许可。
- TroPhish列含fish_species、prey_taxon、prey_stage、diet_value、diet_units、source_id。该论文同时整合FishBase既有饮食记录及独立原研究，不能仅凭Zenodo整体CC BY许可忽略逐条出处。
- USGS FishTraits v14.3正式ZIP包已完整下载（{USGS.stat().st_size}字节，SHA256 {full_raw_sha}），内部含旧版FishTraits_14.3.xls、字段PDF说明和元数据XML（useconst=none）。资料列举最大体长cm、温度耐受度C及饮食分类，但**旧XLS尚未可靠解析，因此有效命中/字段增益均未验收**。
- 两数据源均不得在当前时点触发批量字段晋升。**新增Verified字段0、Reviewed晋升0、Production写入0、模型调用0**。

## 下个阶段的唯一放行标准
1. 对USGS官方已有文件做合法、准确的表格解析或获取同源CSV；只提取恰好命中Aqua原对象ID/学名且未reviewed的字段，明确量纲、养护条件及不同来源冲突。
2. 若单项有有依据的真实净增（不是类别/推断替代），才向现有Evidence staging送审；仍须独立Reviewer通过才算真正补齐。
3. 若样本零净增，停止继续扩库；不重跑GBIF，不再搜索每种鱼的原始文章。

证据清单：{OUTPUT.name}.json、原TroPhish Zenodo元数据、未完整的CSV前缀（仅用于探针，非真实完整下载）、USGS完整源ZIP。
"""
OUTPUT.with_suffix(".md").write_text(md,encoding="utf-8")
print(json.dumps(summary,ensure_ascii=False,indent=2))
