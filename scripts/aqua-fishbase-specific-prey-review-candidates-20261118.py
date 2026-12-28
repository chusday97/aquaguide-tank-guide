#!/usr/bin/env python3
"""Extract bounded direct-prey source candidates from FishBase, not pair verdicts.

Read the pinned, independently verifiable Aqua/FishBase gap screen. No AI, no API.
Source facts are only for reviewer staging; do not modify Authority statuses.
"""
from pathlib import Path
import json,hashlib,csv

BASE=Path("evaluation/product")
INPUT=BASE/"aqua-fishbase-direct-evidence-89-gap-screen-20261118.json"
OUTPUT=BASE/"aqua-fishbase-specific-prey-review-candidates-20261118"
d=json.loads(INPUT.read_text())
assert d["summary"]["aquaFishObjects"]==308
assert d["summary"]["matchedUnreadyTotal"]==89
assert d["source"]["license"]=="CC BY-NC 4.0"
positive=[]
for species in d["matchedWithGaps"]:
    missing={x["field"]:x["state"] for x in species["unreadyFields"]}
    if "predation" not in missing:
        continue
    for food in species["foodRows"]:
        category=food.get("FoodII")
        lower=(food.get("Foodname") or "").lower()
        code=food.get("PreySpecCode")
        if not food.get("FoodsRefNo"):
            continue
        relation=None
        if category=="fish (early stages)" and "egg" in lower:
            relation="reported_consumption_of_unspecified_fish_eggs"
        elif food.get("FoodIII")=="shrimps/prawns":
            relation="reported_consumption_of_a_shrimp_prawn_food_item"
        elif category=="finfish" and "scale" in lower:
            relation="reported_consumption_of_fish_scales_not_fish"
        if relation is None:
            continue
        positive.append({
            "aquaSpeciesId":species["speciesId"],
            "aquaName":species["name"],
            "scientificName":species["scientificName"],
            "fishbaseSpecCode":species["SpecCode"],
            "predationFieldStatus":missing["predation"],
            "fishbaseFoodItemsRefNo":food["FoodsRefNo"],
            "fishbasePreySpecCode":code,
            "sourceFoodItem":{k:food.get(k) for k in (
                "FoodI","FoodII","FoodIII","Foodgroup","Foodname","PredatorStage","PreyStage","PreySpecCode"
            )},
            "boundedEcologicalInterpretation":relation,
            "exactAquariumPreySpeciesProven":False,
            "directAquariumPairSafetyProven":False,
            "noncommercialOnly":True,
            "independentReviewerStatus":"NOT_RUN",
            "reviewedFieldPromotion":False
        })
assert any(x["aquaSpeciesId"]=="sp_0452" and x["boundedEcologicalInterpretation"]=="reported_consumption_of_unspecified_fish_eggs" for x in positive)
assert any(x["aquaSpeciesId"]=="sp_0186" and x["boundedEcologicalInterpretation"]=="reported_consumption_of_a_shrimp_prawn_food_item" for x in positive)
assert all(not x["exactAquariumPreySpeciesProven"] and not x["reviewedFieldPromotion"] for x in positive)
summary={
    "candidateRecordCount":len(positive),
    "candidateAquaObjects":len({x["aquaSpeciesId"] for x in positive}),
    "newReviewedCoreFields":0,
    "newAcceptedPairRules":0,
    "productionWrites":0
}
report={
    "kind":"FISHBASE_NONCOMMERCIAL_PREY_DIRECT_FIELD_REVIEW_STAGE",
    "license":"FishBase CC BY-NC 4.0; noncommercial_only",
    "parentGapReport":str(INPUT),
    "parentGapSHA256":hashlib.sha256(INPUT.read_bytes()).hexdigest(),
    "usage":"bounded fish prey/egg/shrimp/scale diet facts only; do not infer aquarium pair compatibility",
    "summary":summary,"reviewCandidates":positive,
    "reviewChecklist":{
       "identity":"exact FishBase SpecCode + existing Aqua ID, prevent product variants",
       "reference":"verify FoodItems RefNo and scope; source record is not original study full text",
       "lifeStage":"respect recorded PredatorStage and PreyStage",
       "claim":"only report recorded food item; zero/absence cannot imply safety",
       "publication":"independent Reviewer PASS needed before any reviewed field change",
       "scope":"fish eggs != fish adults; Alpheus != all aquarium shrimp"
    }
}
OUTPUT.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
with OUTPUT.with_suffix(".csv").open("w",newline="") as f:
    w=csv.writer(f)
    w.writerow(["AquaID","name","scientificName","SpecCode","FoodItemsRefNo","food","PredatorStage","PreyStage","candidateRelation","reviewStatus","permission"])
    for c in positive:
        f=c["sourceFoodItem"]
        w.writerow([c["aquaSpeciesId"],c["aquaName"],c["scientificName"],c["fishbaseSpecCode"],
                    c["fishbaseFoodItemsRefNo"],f["Foodname"],f["PredatorStage"],f["PreyStage"],
                    c["boundedEcologicalInterpretation"],"NOT_RUN","NONE"])
lines=[]
for c in positive:
    food=c["sourceFoodItem"]
    lines.append("- "+c["aquaName"]+" ("+c["scientificName"]+") / RefNo "+str(c["fishbaseFoodItemsRefNo"])+
                 ": "+str(food["Foodname"])+", predator "+str(food["PredatorStage"])+
                 ", prey stage "+str(food["PreyStage"])+
                 "; "+c["boundedEcologicalInterpretation"]+".")
text=("# FishBase 非商业食物条目定点专业审核候选（2026-11-18）\n\n"+
      "源许可：FishBase CC BY-NC 4.0；仅noncommercial_only，保留来源署名。原source snapshot fb/v24.07，报告SHA见JSON。\n\n"+
      "已识别直接食物线索：**"+str(len(positive))+"条，涉及"+
      str(summary["candidateAquaObjects"])+"个Aqua物种对象**。均为source-review候选而非Reviewer PASS。\n\n"+
      "\n".join(lines)+"\n\n"+
      "**严格限制：**公子小丑鱼摄食鱼卵不等于吞食任意成鱼；人字蝶记录的Alpheus不等于全部观赏虾。生活阶段、来源上下文及具体配对关系必须分别核实，不得把字段不足自动转为“不推荐/可以混养”。\n\n"+
      "原有专业Reviewed晋升0，用户鱼缸/混养权限更改0；如果独立Reviewer未运行，必须展示NOT_RUN，不得伪称审定成功。\n")
OUTPUT.with_suffix(".md").write_text(text)
print(json.dumps(summary,ensure_ascii=False,indent=2))
