#!/usr/bin/env python3
"""Validate real-source batch net gain and never-promote semantic/rights guards."""
import importlib.util, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
modfile=ROOT/"scripts/aqua_m2_commercial_bulk_net_gain_20261123.py"
sp=importlib.util.spec_from_file_location("aqua_batch",modfile)
m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
r=m.run()
assert r["target"]["directCoreSlots"]==95
assert r["totals"]["downloadedCommercialStructuredSources"]==3
assert r["totals"]["downloadedRows"]==128
assert r["totals"]["downloadedExperimentalFigureFiles"]==27
assert r["totals"]["newDistinctCandidateSlotsFromDownloadedFiles"]==1
assert r["totals"]["noncommercialHistoricalSlotsNowWithNewCommercialSource"]==1
assert r["totals"]["alreadyStagedOpenSourceDistinctSlots"]==1
assert r["totals"]["existingHistoricalNoncommercialDistinctSlots"]==6
assert r["totals"]["remainingWithoutCommercialCandidate"]==93
assert r["totals"]["approvedNewScientificFields"]==0
assert r["totals"]["supabaseWritesByThisScreen"]==0
assert sum(x["licenseAndScienceLane"]=="PREVIOUSLY_STAGED_OPEN_SOURCE_PENDING_PUBLISHER_AND_SCIENCE" for x in r["perFieldDecisions"])==1
assert all(not x["rightsCheckedForPublication"] and not x["officialApprovedNetGain"] for x in r["perFieldDecisions"])
assert {c["speciesId"] for c in r["nextStageReviewQueue"]}=={"sp_0470"}
assert {c["field"] for c in r["nextStageReviewQueue"]}=={"social_behavior"}
assert r["nextStageReviewQueue"][0]["proposedValue"]["recommendedMinimumGroupSize"] is None
assert not r["nextStageReviewQueue"][0]["positivePairPermission"]
assert len([x for x in r["sourceScreening"] if x["decision"]=="ZERO_NET_GAIN_DO_NOT_UPLOAD"])==1
assert any(x["decision"]=="NO_BINOMIAL_IDENTITY_OR_DIRECT_HUSBANDRY_FIELDS" for x in r["sourceScreening"])
fish={"cobitis sinensis":["sp_0040"],"opsariichthys bidens":["sp_0041","sp_0042"]}
gaps={("sp_0040","ph"),("sp_0041","ph"),("sp_0042","ph")}
spec={"id":"synthetic","scientificNameColumn":"scientific_name","mapping":"aquacompat_aquarium_planning_only"}
ok=m.evaluate_row({"scientific_name":"Cobitis sinensis","ph_min":"6.0","ph_max":"8.0"},spec,fish,gaps)
assert len(ok["candidates"])==1 and ok["candidates"][0]["field"]=="ph"
assert ok["candidates"][0]["risk"]=="MEDIUM_BATCH_INDEPENDENT_SCIENCE_REVIEW"
assert not ok["candidates"][0]["formalFieldAuthorityApproved"]
assert m.evaluate_row({"scientific_name":"Opsariichthys bidens","ph_min":"6.5","ph_max":"8"},spec,fish,gaps)["decision"]=="IDENTITY_HOLD"
assert m.evaluate_row({"scientific_name":"Cobitis sinensis","ph_min":"7.5","ph_max":"6.5"},spec,fish,gaps)["candidates"]==[]
assert m.evaluate_row({"common_name":"Glass catfish","ph_min":"6.0","ph_max":"7.5"},spec,fish,gaps)["decision"]=="IDENTITY_HOLD"
print("AQUA_M2_COMMERCIAL_BULK_SOURCE_FIRST_GATE_QA_PASS 128 PREVIOUS REAL ROWS 27 ZENODO RESEARCH FIGURES 1 NET NEW COMMERCIAL SOURCE SLOT NO FORMAL APPROVAL")
