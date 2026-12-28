#!/usr/bin/env python3
"""Aqua noncommercial FishBase source-gain pilot; isolated, read-only to runtime.
Requires DuckDB in a temporary Python environment. No model or network calls.
"""
from pathlib import Path
from collections import Counter, defaultdict
from hashlib import sha256
import json
import re
import duckdb

root=Path("evaluation/product")
src=root/"source-samples-20261118/fishbase-noncommercial-fb-v24.07"
audit=json.loads((root/"aqua-compatibility-all-species-professional-evidence-audit-20261118.json").read_text())
queue=json.loads((root/"aqua-compatibility-active-professional-evidence-queue-20261118.json").read_text())["activeFieldQueue"]
assert len(audit["rows"])==308 and len(queue)==50
assert sum(x["field"]=="predation" for x in queue)==47
by_aqua={r["speciesId"]:r for r in audit["rows"]}
con=duckdb.connect(database=":memory:")
files={}
for name in ("species","fooditems","diet","ecology"):
    path=src/(name+".parquet")
    assert path.is_file()
    files[name]={"bytes":path.stat().st_size,"sha256":sha256(path.read_bytes()).hexdigest()}
    con.execute("create view "+name+" as select * from read_parquet('"+str(path)+"')")
names=defaultdict(list)
for code,genus,species in con.execute("select SpecCode,Genus,Species from species").fetchall():
    if genus and species: names[(genus+" "+species).casefold()].append(code)
results=[]
counts=Counter()
for task in queue:
    fish=by_aqua[task["speciesId"]]
    latin=fish["scientificName"].strip()
    binomial=bool(re.fullmatch(r"[A-Z][a-z-]+ [a-z][a-z-]+",latin))
    hits=names.get(latin.casefold(),[]) if binomial else []
    status=("identity_hold" if fish["identityBoundary"] else
            "variety_or_ambiguous" if not binomial else
            "not_in_source" if not hits else
            "source_ambiguous" if len(hits)!=1 else "exact_taxon_candidate")
    evidence=[]
    code=hits[0] if status=="exact_taxon_candidate" else None
    if code is not None and task["field"]=="predation":
        rows=con.execute("select FoodsRefNo, FoodI, FoodII, FoodIII, Foodgroup, Foodname, PreySpecCode, PredatorStage, PreyStage, Locality2 from fooditems where SpecCode=? order by FoodsRefNo",[code]).fetchall()
        for row in rows:
            if row[0] is None: continue
            evidence.append(dict(zip(("FoodsRefNo","FoodI","FoodII","FoodIII","Foodgroup","Foodname","PreySpecCode","PredatorStage","PreyStage","Locality2"),row)))
        if evidence:status="exact_with_food_records_review_hold"
    counts[status]+=1
    results.append({"taskId":task["taskId"],"speciesId":task["speciesId"],"aquaName":task["name"],"scientificName":latin,
                    "targetField":task["field"],"matchStatus":status,"FishBaseSpecCode":code,
                    "recordedFoodEvidence":evidence,"licenseScope":"noncommercial_only","reviewedPromotions":0,
                    "specificPairEvidenceVerified":False})
assert sum(counts.values())==50
assert all(x["reviewedPromotions"]==0 and not x["specificPairEvidenceVerified"] for x in results)
summary={"aquaFish":308,"aquaUnreadyCoreFields":1193,"activeFieldTasks":50,"activePredationTasks":47,
         "sourceRows":{t:con.execute("select count(*) from "+t).fetchone()[0] for t in files},
         "activeTaskMatches":dict(counts),
         "sourceEvidenceLeadTasks":sum(bool(x["recordedFoodEvidence"]) for x in results),
         "foodEvidenceRows":sum(len(x["recordedFoodEvidence"]) for x in results),
         "newReviewedCoreFields":0,"newVerifiedSpecificPairFacts":0,"productionWrites":0}
report={"kind":"NONCOMMERCIAL_FISHBASE_2024_FIELD_DIFF_HOLD",
        "source":{"publisher":"FishBase.org Team","mirror":"Source Cooperative - Carl Boettiger",
                  "version":"fb/v24.07","license":"CC BY-NC 4.0","licenseScope":"noncommercial_only",
                  "sourceUrl":"https://source.coop/cboettig/fishbase",
                  "originalSourceUrl":"https://www.fishbase.org/","files":files},
        "summary":summary,"results":results,
        "conclusion":"STRUCTURED_SOURCE_READ_PASS; REVIEWED_FIELDS_0; NO_PAIR_AUTHORIZATION; NO_PRODUCTION_WRITES"}
out=root/"aqua-fishbase-noncommercial-50-field-gap-20261118"
out.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
lead=[x for x in results if x["recordedFoodEvidence"]]
lines=[]
for x in lead:
    for e in x["recordedFoodEvidence"][:5]:
        lines.append("- "+x["aquaName"]+" | "+x["scientificName"]+" | RefNo="+str(e["FoodsRefNo"])+" | prey="+str(e["Foodname"])+" | stage="+str(e["PreyStage"])+" | source only")
md=("# Aqua FishBase 非商业结构化字段差集（2026-11-18）\n\n"
    "当前Aqua无商用。数据来源FishBase fb/v24.07、CC BY-NC 4.0，仅非商业资料候选；保留署名、版本、原始RefNo，未来商业化重新许可审查。\n\n"
    "范围：308种鱼、1193未就绪核心字段，只测试50个真实可研究目标，其中47个捕食字段。\n\n"
    "源表记录："+json.dumps(summary["sourceRows"],ensure_ascii=False)+"\n\n"
    "源表联表命中分类："+json.dumps(dict(counts),ensure_ascii=False)+"\n\n"
    "有结构化食物记录的候选目标："+str(summary["sourceEvidenceLeadTasks"])+"；条目："+str(summary["foodEvidenceRows"])+"；新增独立审核字段：0。\n\n"
    "已记录的数据事实仅代表特定食物记录，不能推断具体Aqua两个物种共缸安全；品系身份HOLD不继承基本种；不能把有食鱼性误判成已证捕食具体对象。\n\n"
    "## 原始结构化来源线索（未经独立审核）\n"+("\n".join(lines) if lines else "无")+"\n\n"
    "验收：数据访问及联表PASS；专业字段可晋升0；混养新增许可0；Production写入0。完整源记录、版本和SHA见配套JSON。\n")
out.with_suffix(".md").write_text(md)
print(json.dumps(summary,ensure_ascii=False,indent=2))
