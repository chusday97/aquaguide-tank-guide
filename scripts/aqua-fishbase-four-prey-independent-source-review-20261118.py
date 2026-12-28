#!/usr/bin/env python3
"""Independent provenance and primary-text review of ONLY four FishBase claims.
No LLM, no network, no production data/rule writes.
"""
import csv
import hashlib
import json
import unicodedata
from pathlib import Path
import duckdb
from pypdf import PdfReader

ROOT=Path("evaluation/product")
SRC=ROOT/"source-samples-20261118/fishbase-noncommercial-fb-v24.07"
CANDIDATES=ROOT/"aqua-fishbase-specific-prey-review-candidates-20261118.json"
OUT=ROOT/"aqua-fishbase-four-prey-independent-source-review-20261118"
SHA={
 "fooditems.parquet":"13432a707832d2ba7a16d58203f052600880cd8135f6f69c605a245278c4aa0b",
 "refrens.parquet":"1949daefc7cd2fac6b7d983aa937dabae392123bdf193b2eb1da5d836e1e8b4c",
 "primary-118437-khoo-2018.pdf":"009c626028db1b085414f8b11dd3c94348ac46e8383007de09239e0c54655430"
}
EXPECTED_REF={
 275:(1960,"Hiatt","Ecological relationships of the fish fauna"),
 51139:(2003,"Nakamura","Food habits of fishes in a seagrass bed"),
 118437:(2018,"Khoo","Growth pattern, diet and reproductive biology of the clownfish")
}
def norm(t):
 return " ".join(unicodedata.normalize("NFKC",str(t)).casefold().split())
for filename,expected in SHA.items():
 path=SRC/filename
 assert path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==expected,filename
payload=json.loads(CANDIDATES.read_text())
items=payload["reviewCandidates"]
assert len(items)==4 and {x["fishbaseFoodItemsRefNo"] for x in items}==set(EXPECTED_REF)
con=duckdb.connect(database=":memory:")
foodfile=str(SRC/"fooditems.parquet")
reffile=str(SRC/"refrens.parquet")
refs={}
for refno,(year,author,title) in EXPECTED_REF.items():
 rows=con.execute("select RefNo,Author,Year,Title,Source,DOI,PaperURL from read_parquet(?) where RefNo=?",[reffile,refno]).fetchall()
 assert len(rows)==1
 ref=dict(zip(("RefNo","Author","Year","Title","Source","DOI","PaperURL"),rows[0]))
 assert ref["Year"]==year and author.casefold() in ref["Author"].casefold()
 assert title.casefold() in ref["Title"].casefold()
 refs[refno]=ref
assert refs[118437]["DOI"]=="10.1016/j.ejar.2018.07.003"
reader=PdfReader(SRC/"primary-118437-khoo-2018.pdf")
assert len(reader.pages)==7
p234=norm(reader.pages[1].extract_text())
p236=norm(reader.pages[3].extract_text())
assert "stomachs of 60 fishes were examined" in p234
assert "fish eggs and ctenoid scales" in p234
assert "a number of stomachs contained fish eggs and scales" in p236
assert "suspected to be the result of egg guarding behaviour" in p236
assert "amphiprion ocellaris" in norm(reader.pages[0].extract_text())

results=[]
for item in items:
 rid=item["fishbaseFoodItemsRefNo"]
 sf=item["sourceFoodItem"]
 rows=con.execute("""select autoctr,SpecCode,StockCode,FoodsRefNo,FoodI,FoodII,FoodIII,Foodgroup,Foodname,
 PreySpecCode,PredatorStage,PreyStage,Locality,Locality2,Commoness from read_parquet(?)
 where SpecCode=? and FoodsRefNo=? and Foodname=?""",
 [foodfile,item["fishbaseSpecCode"],rid,sf["Foodname"]]).fetchall()
 assert len(rows)==1,("not unique",item["fishbaseSpecCode"],rid,sf["Foodname"])
 fields=("autoctr","SpecCode","StockCode","FoodsRefNo","FoodI","FoodII","FoodIII","Foodgroup","Foodname",
         "PreySpecCode","PredatorStage","PreyStage","Locality","Locality2","Commoness")
 source=dict(zip(fields,rows[0]))
 for key in ("FoodI","FoodII","FoodIII","Foodgroup","Foodname","PreySpecCode","PredatorStage","PreyStage"):
  assert source[key]==sf[key],("extractor drift",key,rid)
 if rid==275:
  assert item["scientificName"]=="Chaetodon auriga" and source["SpecCode"]==5557
 else:
  assert item["scientificName"]=="Amphiprion ocellaris" and source["SpecCode"]==6509
 primary_verified=rid==118437
 axes={
  "speciesIdentity":"PASS_SOURCE_SPEC_CODE",
  "fishbaseReference":"PASS_REFERENCE_BIBLIOGRAPHY",
  "fishbaseFoodItem":"PASS_SOURCE_LITERAL",
  "originalPaperSpeciesAndPrey":"PASS_PRIMARY_STOMACH_CONTENTS" if primary_verified else "HOLD_PRIMARY_FULL_TEXT_NOT_VERIFIED",
  "predatorStage":"SOURCE_LABEL_ONLY_NOT_VERIFIED_IN_PRIMARY_PER_ITEM",
  "preyStage":"SOURCE_LABEL_ONLY_NOT_VERIFIED_IN_PRIMARY_PER_ITEM",
  "activePredation":"NOT_SUPPORTED",
  "specificAquariumPrey":"NOT_SUPPORTED",
  "tankCompatibilityPermission":"DENIED"
 }
 extra={
 275:"Alpheus sp does not mean all ornamental shrimp",
 51139:"shrimps unnamed; recruits/juvenile recorded in FishBase only",
 118437:"fish eggs and scales observed in stomachs; authors suspect egg guarding"
 }[rid]
 if source["Foodname"]=="unspecified ctenoid scales":
  extra+="; fish scales are not proof of consuming live fish"
 if source["Foodname"]=="unspecified fish eggs":
  extra+="; fish egg ingestion does not prove deliberate egg predation"
 results.append({
  "reviewId":"FB"+str(rid)+"-row"+str(source["autoctr"]),
  "AquaSpeciesId":item["aquaSpeciesId"],
  "AquaName":item["aquaName"],
  "scientificName":item["scientificName"],
  "reference":refs[rid],
  "sourceRecord":source,
  "primaryPaperURL":"https://researchonline.jcu.edu.au/84582/7/84582.pdf" if primary_verified else None,
  "primaryPaperPages":[234,236] if primary_verified else [],
  "primaryTextObservationVerified":primary_verified,
  "scopeCaveat":extra,
  "axes":axes,
  "sourceReviewDisposition":"PRIMARY_STOMACH_OBSERVATION_ONLY" if primary_verified else "HOLD_PRIMARY_TEXT_UNAVAILABLE",
  "formalProductReviewerRun":False,
  "mayPromoteReviewedField":False,
  "mayPromotePairRule":False,
  "licenseScope":"noncommercial_only"
 })
assert len(results)==4
assert sum(x["primaryTextObservationVerified"] for x in results)==2
assert all(not x["mayPromoteReviewedField"] and not x["mayPromotePairRule"] for x in results)
summary={
 "candidateRows":4,"referencesChecked":3,"referenceNumbers":[275,51139,118437],
 "literalFishBaseRowsVerified":4,"originalPaperFullTextVerifiedReferences":[118437],
 "originalStomachContentRecordsSupported":2,"primaryPerItemUnverifiedRecords":2,
 "directSpeciesPairPredationSupported":0,"reviewedCoreFieldsPromoted":0,
 "pairRuleChanges":0,"productionWrites":0,"modelCalls":0
}
report={"kind":"AQUA_INDEPENDENT_FOUR_FISHBASE_PREY_SOURCE_REVIEW",
        "method":"independent exact source-table/reference/PDF cross-check, not live cloud reviewer approval",
        "candidateJSONSHA256":hashlib.sha256(CANDIDATES.read_bytes()).hexdigest(),
        "rawSourceSHA256":SHA,
        "articleLicense":"Khoo et al. original PDF CC BY-NC-ND 4.0",
        "fishbaseLicense":"CC BY-NC 4.0 noncommercial_only",
        "summary":summary,"results":results,
        "gate":{"primaryLackDoesNotMeanContradicted":True,
                "fishEggAndScalePresenceNotDirectPredation":True,
                "originalPaperDoesNotValidateEachFishBaseLifeStage":True,
                "noAutomaticReviewerPassOrCompatibilityPermission":True}}
OUT.with_suffix(".json").write_text(json.dumps(report,ensure_ascii=False,indent=2,default=str)+"\n")
with OUT.with_suffix(".csv").open("w",newline="") as file:
 w=csv.writer(file)
 w.writerow(("reviewId","AquaSpeciesId","FishBaseRefNo","Foodname","PredatorStage","PreyStage",
             "originalPrimaryText","sourceReviewDisposition","AquaFieldPromoted","PairPermission"))
 for r in results:
  s=r["sourceRecord"]
  w.writerow((r["reviewId"],r["AquaSpeciesId"],r["reference"]["RefNo"],
              s["Foodname"],s["PredatorStage"],s["PreyStage"],
              r["primaryTextObservationVerified"],r["sourceReviewDisposition"],0,0))
lines=[]
for r in results:
 s=r["sourceRecord"]
 lines.append("| "+r["AquaName"]+" | "+str(r["reference"]["RefNo"])+
              " | "+s["Foodname"]+" | "+str(s["PredatorStage"])+"/"+str(s["PreyStage"])+
              " | "+r["sourceReviewDisposition"]+" |")
md=("# Aqua 4条FishBase专业摄食记录·独立源证审计（2026-11-18）\n\n"+
 "**结论：4条源记录与3个参考文献书目准确绑定。仅118437有原论文全文支持鱼卵/鱼鳞作为胃内容物观察，其他2条因缺少原论文逐物种内容仍HOLD。正式Aqua字段通过数=0。**\n\n"+
 "| Aqua鱼 | 原RefNo | FoodItems猎物记录 | 捕食/猎物阶段（原表标签） | 审查状态 |\n"+
 "|---|---|---|---|---|\n"+"\n".join(lines)+"\n\n"+
 "## 三个编号实际对应的来源\n"+
 "- 275：Hiatt & Strasburg (1960)，Ecological Monographs 30(1):65–127。https://doi.org/10.2307/1942181，完整原论文具体Alpheus sp记录未核到。\n"+
 "- 51139：Nakamura等 (2003)，Ichthyological Research 50:15–22。https://doi.org/10.1007/s102280300002。摘要不能验证公子小丑2.1–4.5cm幼鱼摄食虾类的单物种断言。\n"+
 "- 118437：Khoo等 (2018)，Egyptian Journal of Aquatic Research 44:233–239，DOI 10.1016/j.ejar.2018.07.003。原论文https://researchonline.jcu.edu.au/84582/7/84582.pdf，第234、236页的原文已与本地PDF核对。\n\n"+
 "## 审核限制\n"+
 "- 研究检查60份公子小丑胃样，明确列出鱼卵和栉鳞；原作者同时指出，这可能源于护卵行为。因此能支持胃内容物观察，但不能支持主动猎食其他鱼、实际捕食任意鱼苗等结论。\n"+
 "- 原FoodItems标注的juv./adults、recruits/juv.、eggs是数据表标签；118437全文未逐项验证该年龄与食物的对应关系，故不能把标签单独当原论文已证明的阶段。\n"+
 "- 275对应Alpheus sp而非全部观赏虾；51139对应未确认种名的shrimps，不能用于特定Aqua物种配对。\n"+
 "- 这是独立数据事实/原文核验，正式产品的云端Reviewer仍未运行；4条全都没有晋升Aqua已审捕食字段或入缸规则，Production写入0。\n\n"+
 "许可证：FishBase CC BY-NC 4.0（当前非商业）；118437原论文CC BY-NC-ND 4.0。原始源SHA与完整逐项审核轴保留在JSON。\n")
OUT.with_suffix(".md").write_text(md)
print(json.dumps(summary,ensure_ascii=False,indent=2))
