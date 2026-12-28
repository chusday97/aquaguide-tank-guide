#!/usr/bin/env python3
"""FishBase 3 exact-taxon hardness references: provenance audit only.

Reads existing versioned v24.07 species/refrens parquet and HTTP-range queries
the 4 MB versioned stocks parquet for exactly three SpecCode rows. Reads only
three original FishBase species HTML pages + site's licence statement in memory.
DOES NOT copy HTML or source tables into the Aqua repository, and never promotes
environmental dH into reviewed husbandry GH / positive compatibility rules.

Requires python3.14 with isolated duckdb package (already on local Mac).
Run from repo root with:
PYTHONPATH=/private/tmp/aqua-fishbase-duckdb-20261118 /usr/local/bin/python3.14 \
 scripts/aqua-fishbase-three-gh-source-lineage-20261121.py
"""
import hashlib
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parent.parent
LOCAL = ROOT / "evaluation/product/source-samples-20261118/fishbase-noncommercial-fb-v24.07"
OUTPUT = ROOT / "evaluation/product/aqua-fishbase-three-gh-source-lineage-20261121.json"
STOCKS_URL = "https://data.source.coop/cboettig/fishbase/fb/v24.07/parquet/stocks.parquet"
LICENSE_URL = "https://www.fishbase.se/Search.php"
EXPECTED = {
    50462: dict(id="sp_0013", genus="Otocinclus", species="vittatus",
                slug="Otocinclus_vittatus.html", minimum=2, maximum=18, dh_ref=2059),
    3612: dict(id="sp_0451", genus="Astronotus", species="ocellatus",
               slug="Astronotus-ocellatus", minimum=5, maximum=19, dh_ref=30491),
    4784: dict(id="sp_0475", genus="Rhodeus", species="ocellatus",
               slug="Rhodeus_ocellatus.html", minimum=10, maximum=15, dh_ref=2060),
}
def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def get(url: str, cap: int = 250_000) -> dict:
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 AquaGuide field-level FishBase evidence review (not a data mirror)",
        "Accept": "text/html",
    })
    with urllib.request.urlopen(req, timeout=15) as resp:
        raw = resp.read(cap + 1)
        assert resp.status == 200 and len(raw) <= cap, f"oversized/unexpected response for {url}"
        return {"url": resp.url, "httpStatus": resp.status,
                "sha256Html": sha(raw), "bytes": len(raw), "html": raw.decode("utf-8", "replace")}

def clean_html(html: str) -> str:
    no_tags = re.sub(r"<[^>]*>", " ", html)
    return re.sub(r"\s+", " ", no_tags).replace("&nbsp;", " ")

def local_parquet(name: str) -> Path:
    target = LOCAL / (name + ".parquet")
    assert target.exists(), target
    return target

def run():
    con = duckdb.connect(database=":memory:")
    for name in ("species", "refrens"):
        parquet_path = str(local_parquet(name)).replace("'", "''")
        con.execute("create view " + name + " as select * from read_parquet('" + parquet_path + "')")
    stocks = con.execute("""
       select SpecCode, dHMin, dHMax, dHRef, pHMin, pHMax, pHRef, TempRef
       from read_parquet(?)
       where SpecCode in (3612, 4784, 50462)
       order by SpecCode
    """, [STOCKS_URL]).fetchall()
    assert len(stocks) == 3, f"Expected exactly three unique FishBase source rows: {stocks}"
    raw_lic = get(LICENSE_URL)
    plain_lic = clean_html(raw_lic.pop("html"))
    assert "Attribution-NonCommercial 4.0 International" in plain_lic
    assert "for non-commercial use" in plain_lic
    assert "backward link" in plain_lic
    assert "text, numbers and maps" in plain_lic
    refs = {
        x[0]: {"refNo": x[0], "authors": x[1], "year": x[2], "title": x[3], "citation": x[4]}
        for x in con.execute(
            "select RefNo, Author, Year, Title, Source from refrens where RefNo in (2059,2060,30491)"
        ).fetchall()
    }
    assert sorted(refs) == [2059, 2060, 30491]
    assert all("Aquar" in value["title"] for value in refs.values())
    out = []
    for code, lower, upper, dh_ref, ph_low, ph_high, ph_ref, temp_ref in stocks:
        e = EXPECTED[code]
        assert code in EXPECTED and (lower, upper, dh_ref) == (
            e["minimum"], e["maximum"], e["dh_ref"]
        ), (code, lower, upper, dh_ref)
        item = con.execute(
            "select Genus,Species,SpeciesRefNo from species where SpecCode=?", [code]
        ).fetchone()
        assert item and item[0] == e["genus"] and item[1] == e["species"], (code, item)
        page = get("https://www.fishbase.se/summary/" + e["slug"])
        text = clean_html(page.pop("html"))
        species_name = e["genus"] + " " + e["species"]
        assert species_name.lower() in text.lower()
        observed = re.search(r"dH\s*range\s*:\s*(\d+)\s*[-–]\s*(\d+)", text, re.I)
        assert observed, (code, "missing source dH in original HTML")
        assert tuple(int(x) for x in observed.groups()) == (lower, upper)
        out.append({
            "catalogSpeciesId": e["id"], "FishBaseSpecCode": code,
            "scientificName": species_name, "sourceSnapshot": "fb/v24.07",
            "sourceSnapshotSpeciesRowRef": item[2],
            "sourceSnapshotFileSha256": {
                "species": sha(local_parquet("species").read_bytes()),
                "refrens": sha(local_parquet("refrens").read_bytes()),
            },
            "sourceStocksUrl": STOCKS_URL,
            "sourceStocksRangeQuery": "SpecCode filter (only three rows; no permanent table mirror)",
            "sourceWebsitePage": page,
            "field": {"name": "FishBase_stocks.dHMin_dHMax", "min": lower,
                      "max": upper, "unit": "degrees_German_hardness_dH",
                      "referenceNo": dh_ref,
                      "originalReference": refs[dh_ref], "pHReferenceNo": ph_ref,
                      "temperatureReferenceNo": temp_ref},
            "sourceEvidenceStatus": "FISHBASE_PRIMARY_PUBLISHER_PAGE_AND_VERSIONED_TABLE_MATCH",
            "bibliographyStatus": "REFERENCE_ID_IDENTIFIED_BUT_ORIGINAL_BOOK_PAGE_NOT_CHECKED",
            "scope": "FishBase aquatic environment/equivalent aquarium-book-derived range; NOT verified as life-stage-specific long-term husbandry optimum",
            "reuseScope": "FishBase factual numerics on noncommercial site with attribution and link; copyrighted original book text and photos not copied",
            "fieldReviewerStatus": "HOLD_PRIMARY_BOOK_PAGE_AND_LONG_TERM_HUSBANDRY_SCOPE",
            "publishAsAquariumSuitabilityGH": False,
            "addAsReviewedCompatibilityGH": False,
            "positivePairRuleGranted": False,
        })
    audit = {
        "schemaVersion": 1, "auditDate": "2026-11-21",
        "generatedUTC": datetime.now(timezone.utc).isoformat(),
        "publisher": "FishBase",
        "sourceLicense": {
            "officialSite": raw_lic,
            "currentPublishedVersion": "2026-06 per FishBase Search.php",
            "sourceSnapshotVersion": "fb/v24.07",
            "license": "CC BY-NC 4.0",
            "noncommercialReuseAllowedWithAttributionAndSourceLink": True,
            "commercialReuseAllowed": False,
            "imagesAndOriginalBooksIncludedInReuse": False,
            "apiLegacyLicenseDocument": "fishbaseapi.readme.io/reference/license mentions old CC BY-NC 3.0; do not use its version to override actual 2026 FishBase and snapshot",
        },
        "results": sorted(out, key=lambda x: x["catalogSpeciesId"]),
        "summary": {
            "exactSpecies": 3, "sourceHtml200": 3, "sourceHtmlSha256": 3,
            "versionedStocksRecordMatches": 3,
            "hardnessRefNoResolved": 3, "referenceBooksIdentified": 3,
            "originalBookPageAccessible": 0,
            "licenceForNoncommercialFishBaseNumerics": "CONDITIONAL_YES",
            "approvedForLongTermHusbandry": 0,
            "reviewedRuntimeFieldPromotions": 0,
            "approvedPositivePairRules": 0,
            "productionWrites": 0,
        },
        "noFullPageBodiesPersisted": True,
        "noBulkMirror": True,
        "reviewOutcome": "SOURCE_LINEAGE_AND_NONCOMMERCIAL_SITE_RIGHTS_PASS_HUSBANDRY_SCOPE_HOLD",
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print("AQUA_FISHBASE_3_GH_LINEAGE_AUDIT_PASS",
          json.dumps(audit["summary"], ensure_ascii=False))
    for x in audit["results"]:
        f = x["field"]
        print(json.dumps({"species": x["scientificName"], "dH": [f["min"], f["max"]],
            "dHRef": f["referenceNo"], "book": f["originalReference"]["title"],
            "bookYear": f["originalReference"]["year"],
            "tempRef": f["temperatureReferenceNo"],
            "pageHash": x["sourceWebsitePage"]["sha256Html"]}, ensure_ascii=False))

if __name__ == "__main__":
    run()
