#!/usr/bin/env python3
"""Audit direct-source opportunity in Aqua's 308x8 known field gaps.

Read-only: FishBase licensed noncommercial source tables, authoritative snapshot,
and previous 50-task source leads. No model, network, runtime, review or DB writes.
Requires DuckDB in an isolated Python environment.
"""
from collections import Counter, defaultdict
from pathlib import Path
from hashlib import sha256
import csv
import json
import re
import duckdb

BASE=Path("evaluation/product")
DATASOURCE=BASE/"source-samples-20261118/fishbase-noncommercial-fb-v24.07"
AUDIT=BASE/"aqua-compatibility-all-species-professional-evidence-audit-20261118.json"
QUEUE=BASE/"aqua-compatibility-active-professional-evidence-queue-20261118.json"
OUTPUT=BASE/"aqua-fishbase-direct-evidence-89-gap-screen-20261118"
REVIEWED={"reviewed_supported","reviewed_neutral_or_negative"}
FIELDS={"water","temperature","ph","adult_size","tank_size","social_behavior","territoriality","predation"}
con=duckdb.connect(":memory:")
shas={}
for table in ("species","fooditems","diet","ecology"):
    f=DATASOURCE/(table+".parquet")
    assert f.is_file(),table
    shas[table]=sha256(f.read_bytes()).hexdigest()
    con.execute("create view "+table+" as select * from read_parquet('"+str(f)+"')")
a=json.loads(AUDIT.read_text())
queue=json.loads(QUEUE.read_text())["activeFieldQueue"]
assert len(a["rows"])==308 and len(queue)==50
assert sum(f["status"] not in REVIEWED for r in a["rows"] for f in r["fields"].values())==1193
targets={(x["speciesId"],x["field"]) for x in queue}
species=defaultdict(list)
for code,genus,specific in con.execute("select SpecCode,Genus,Species from species").fetchall():
    if genus and specific:
        species[(genus+" "+specific).casefold()].append(code)

catalog_rows=[]
matched_with_gaps=[]
full_counts=Counter()
matched_counts=Counter()
status_counts=Counter()
source_field_counts=Counter()
for r in a["rows"]:
    name=r["scientificName"].strip()
    has_binomial=bool(re.fullmatch(r"[A-Z][a-z-]+ [a-z][a-z-]+",name))
    hit=species.get(name.casefold(),[]) if has_binomial else []
    identity_hold=bool(r["identityBoundary"])
    if identity_hold:match_state="IDENTITY_HOLD"
    elif not has_binomial:match_state="QUALIFIED_VARIANT_HOLD"
    elif len(hit)==1:match_state="EXACT_NAME"
    elif not hit:match_state="NO_MATCH"
    else:match_state="DUPLICATE_TAXON_HOLD"
    full_counts[match_state]+=1
    gaps=[{"field":f, "state":r["fields"][f]["status"],
           "inActiveResearchQueue":(r["speciesId"],f) in targets}
          for f in FIELDS if r["fields"][f]["status"] not in REVIEWED]
    catalog_rows.append({"aquaSpeciesId":r["speciesId"],"name":r["name"],
                         "scientificName":name,"matchState":match_state,
                         "unreadyFields":gaps,"sourceSpecCode":hit[0] if match_state=="EXACT_NAME" else None})
    if match_state!="EXACT_NAME" or not gaps:
        continue
    code=hit[0]
    matched_counts.update(x["field"] for x in gaps)
    status_counts.update(x["state"] for x in gaps)
    ecology=con.execute("""
        select EcologyRefNo, Schooling, SchoolingFrequency, SchoolingLifestage,
               Shoaling, ShoalingFrequency, ShoalingLifestage, SchoolShoalRef,
               Solitary, FeedingType, FeedingTypeRef
        from ecology where SpecCode=?""",[code]).fetchall()
    diet=con.execute("select DietCode,DietRefNo,SampleStage,SizeMin,SizeMax,SizeType from diet where Speccode=?",[code]).fetchall()
    food=con.execute("select FoodsRefNo,FoodI,FoodII,FoodIII,Foodgroup,Foodname,PredatorStage,PreyStage,PreySpecCode from fooditems where SpecCode=?",[code]).fetchall()
    ecology_rows=[dict(zip(("EcologyRefNo","Schooling","SchoolingFrequency","SchoolingLifestage",
          "Shoaling","ShoalingFrequency","ShoalingLifestage","SchoolShoalRef","Solitary","FeedingType","FeedingTypeRef"),x)) for x in ecology]
    direct_social=[x for x in ecology_rows if
        any(x.get(k) not in (None,0,-1,"") for k in
            ("Schooling","Shoaling","Solitary","SchoolingFrequency","SchoolingLifestage","ShoalingFrequency","ShoalingLifestage"))]
    # Neither 0 nor empty means scientifically proven "not schooling".
    source_field_counts["ecology_rows"]+=len(ecology)
    source_field_counts["direct_social_nonempty_rows"]+=len(direct_social)
    source_field_counts["diet_rows"]+=len(diet)
    source_field_counts["food_rows"]+=len(food)
    matched_with_gaps.append({
        "speciesId":r["speciesId"],"name":r["name"],"scientificName":name,"SpecCode":code,
        "unreadyFields":gaps,"ecology":ecology_rows,
        "directSocialCandidates":direct_social,
        "dietRows":[dict(zip(("DietCode","DietRefNo","SampleStage","SizeMin","SizeMax","SizeType"),x)) for x in diet],
        "foodRows":[dict(zip(("FoodsRefNo","FoodI","FoodII","FoodIII","Foodgroup","Foodname",
                         "PredatorStage","PreyStage","PreySpecCode"),x)) for x in food],
        "newReviewedFacts":0,"mayIssueStockingPermission":False,
        "noncommercialOnly":True
    })
assert len(catalog_rows)==308
assert len(matched_with_gaps)==37
assert sum(matched_counts.values())==89
assert status_counts==Counter({"reviewed_unknown":82,"needs_research":7})
assert sum(full_counts.values())==308
assert sum(x["field"]=="predation" for x in queue)==47
assert all(x["newReviewedFacts"]==0 and not x["mayIssueStockingPermission"] for x in matched_with_gaps)

summary={"aquaFishObjects":308,"aquaUnreadyCoreFieldSlots":1193,
         "sourceMatchClasses":dict(full_counts),
         "fishbaseExactObjectsWithUnready":len(matched_with_gaps),
         "matchedUnreadyTotal":sum(matched_counts.values()),
         "matchedUnreadyFieldSplit":dict(matched_counts),
         "matchedUnreadyStatusSplit":dict(status_counts),
         "activeResearchTasks":len(queue),
         "sourceRowCoverage":dict(source_field_counts),
         "positiveSocialEcologyCandidates":sum(len(x["directSocialCandidates"]) for x in matched_with_gaps),
         "newReviewedCoreFields":0,"newProvedPairRules":0,"runtimeWrites":0}
report={
    "kind":"AQUA_FISHBASE_NONCOMMERCIAL_308x8_TWO_TIER_FIELD_SCREEN",
    "source":{"dataset":"FishBase fb/v24.07","license":"CC BY-NC 4.0",
              "usageScope":"noncommercial_only","origin":"https://www.fishbase.org/",
              "mirror":"https://source.coop/cboettig/fishbase","sourceSHA256":shas},
    "summary":summary,
    "auditPolicy":{"reviewed_unknown":"Already reviewed as unresolved; remains HOLD without direct new source evidence",
                   "needs_research":"Open targeted research; source food row still requires independent Reviewer",
                   "schoolingZero":"0 is not an affirmative observation about schooling behavior",
                   "sourceLicenseValid":"Only permits current noncommercial work; not a scientific approval"},
    "matchingCatalog":catalog_rows,"matchedWithGaps":matched_with_gaps
}
OUTPUT.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2,default=str)+"\n")
with OUTPUT.with_suffix(".csv").open("w",newline="") as f:
    w=csv.writer(f)
    w.writerow(("aquaSpeciesId","name","scientificName","SpecCode","unreadyField","existingState",
                "inActiveResearchQueue","socialEvidenceCandidateRows","ecologyRows","dietRows","foodRows",
                "newReviewedFields","useScope"))
    for x in matched_with_gaps:
        for gap in x["unreadyFields"]:
            w.writerow((x["speciesId"],x["name"],x["scientificName"],x["SpecCode"],
                gap["field"],gap["state"],gap["inActiveResearchQueue"],
                len(x["directSocialCandidates"]),len(x["ecology"]),len(x["dietRows"]),
                len(x["foodRows"]),0,"noncommercial_only"))
md=f"""# Aqua FishBase 两层专业字段差集（2026-11-18）

**结论：专业来源已接通，50个活动待补字段仍无独立Reviewer通过的新专业事实。避免把已核查却未能确认的reviewed_unknown与needs_research混为一谈。**

- 范围：308种鱼 × 8核心字段 = 2464个状态，原1193未就绪。
- FishBase fb/v24.07（CC BY-NC 4.0，仅非商业）按精确学名及现有Identity HOLD逐条对照。
- 全目录匹配分类：{dict(full_counts)}。
- **精确命中的37个目录对象存在89个尚未就绪的字段**：{dict(matched_counts)}。
- 89个字段状态分层：{dict(status_counts)}。其中7个needs_research属于现有活动队列；82个reviewed_unknown尚无新独立审核，不应重开为“已满足”。
- 上游表内匹配对象行数：{dict(source_field_counts)}；非空非零社会行为证据行={summary['positiveSocialEcologyCandidates']}。生态字段Schooling/Shoaling=0或无值**不是不会群游或无领地的科学证据**。
- 原FoodItems仅有独立的原始食性记录时才作为Reviewer来源候选；DietTroph和FeedingType等粗粒度类群绝不能推导具体Aqua鱼/虾配对关系。
- **本轮新增Reviewed=0、直接配对许可=0、运行时写入=0**，但现有82项reviewed_unknown与7项needs_research均在带原始来源SHA的报告中可定位。
- 许可：必须署名、标注FishBase版本与CC BY-NC 4.0使用限定，未来商业化另行核权。

## 研判
不以增加FishBase下载量作为当前完成目标。对7项开放研究任务，6项FishBase FoodItems没有直接捕食对象记录；剩余人字蝶仅有海水摄食类群与RefNo信息，仍需判定其与具体混养对象、生命阶段、场景是否相关。当前没有新可认证混养结论，不能自动晋升。

报告：evaluation/product/aqua-fishbase-direct-evidence-89-gap-screen-20261118.json与CSV；可复算脚本 scripts/aqua-fishbase-direct-evidence-89-gap-screen-20261118.py。
"""
OUTPUT.with_suffix(".md").write_text(md)
print(json.dumps(summary,ensure_ascii=False,indent=2))
