#!/usr/bin/env python3
"""Actual Safari WebDriver + local Aqua repository saved three-fish readback.
No production writes; fresh WebDriver session; no use of the user's Safari profile.
"""
import json
import subprocess
import time
from pathlib import Path
import urllib.request
from urllib.error import HTTPError

PORT = 45675
BASE = "http://127.0.0.1:3000"
TANK_ID = "aqua-safari-threefish-20261121"
TANK = {
    "id": TANK_ID,
    "name": "Safari 三鱼本地仓储验收",
    "fishes": [
        {"id": "qa-neon", "fishId": "sp_0431", "quantity": 10, "entryDate": "2026-11-21"},
        {"id": "qa-guppy", "fishId": "sp_0436", "quantity": 6, "entryDate": "2026-11-21"},
        {"id": "qa-panda", "fishId": "sp_0443", "quantity": 6, "entryDate": "2026-11-21"},
    ],
    "dimensions": {"length": "120", "width": "45", "height": "45"},
    "waterType": "Freshwater",
    "targetTemperature": "25",
    "ph": "7",
    "hardnessDgh": "10",
    "equipment": {"filter": "桶滤", "heater": True, "oxygen": True, "light": "普通灯"},
}
driver = subprocess.Popen(
    ["/usr/bin/safaridriver", "--port", str(PORT)],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
)
session_id = None

def call(method, path, payload=None, timeout=22):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(
        f"http://127.0.0.1:{PORT}{path}", data=data,
        headers={"Content-Type": "application/json"}, method=method,
    )
    with urllib.request.urlopen(req, timeout=timeout) as res:
        response = json.load(res)
    if isinstance(response.get("value"), dict) and response["value"].get("error"):
        raise AssertionError(f"Safari WebDriver: {response['value']['error']}")
    return response.get("value")

def js(script, *args, async_mode=False, timeout=22):
    endpoint = "async" if async_mode else "sync"
    return call("POST", f"/session/{session_id}/execute/{endpoint}",
                {"script": script, "args": list(args)}, timeout)

def navigate(path):
    return call("POST", f"/session/{session_id}/url",
                {"url": BASE+path}, 27)

def ensure(test, reason):
    if not test:
        raise AssertionError(reason)

try:
    for attempt in range(15):
        if driver.poll() is not None:
            break
        try:
            call("GET", "/status", timeout=1)
            break
        except Exception:
            time.sleep(0.2)
    created = call("POST", "/session",
                   {"capabilities": {"alwaysMatch": {"browserName": "safari"}}}, 23)
    session_id = created["sessionId"]

    navigate("/aquarium")
    saved = js("""
      const tank=arguments[0],done=arguments[arguments.length-1];
      Promise.all([
        import('/src/services/repository/local-aquaguide.repository.ts'),
        import('/src/services/storage/local-app-state.ts')
      ]).then(async ([a,s])=>{
        const repo=new a.LocalAquaGuideRepository();
        await repo.saveAquarium(tank);
        s.patchLocalAppState({onboarding:{
          version:1,status:'completed',goal:'build_tank',
          viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true
        }});
        const found=(await repo.getAquariums()).find(t=>t.id===tank.id);
        done({found:!!found,recordCount:found?.fishes.length,gh:found?.hardnessDgh});
      }).catch(e=>done({error:String(e)}));
    """, TANK, async_mode=True, timeout=30)
    ensure(saved.get("found") and saved.get("recordCount")==3,
           "Real LocalAquaGuideRepository save failed: "+str(saved))

    navigate("/aquarium")
    time.sleep(2)
    readback = js("""
      const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
      const tank=(state.aquariums||[]).find(t=>t.id===arguments[0]);
      return {pathname:location.pathname,exists:!!tank,
        fish:(tank?.fishes||[]).map(f=>[f.fishId,f.quantity]),
        ph:tank?.ph,gh:tank?.hardnessDgh,
        dimensions:tank?.dimensions};
    """, TANK_ID)
    ensure(readback.get("pathname")=="/aquarium", "App redirect after actual save")
    ensure(readback.get("exists"), "Safari refresh lost saved aquarium")
    ensure(sorted(readback["fish"]) == sorted(
        [["sp_0431",10],["sp_0436",6],["sp_0443",6]]
    ), "Saved fish quantities changed after refresh")
    print('SAFARI_SAVE_READBACK_DIAGNOSTIC', json.dumps({'save':saved,'readback':readback},ensure_ascii=False))
    ensure(readback.get("gh")=="10" and readback.get("ph")=="7",
           "Measured GH/pH not retained after reload")

    triple = js("""
      const tankId=arguments[0],done=arguments[arguments.length-1];
      Promise.all([
        import('/src/modules/knowledge/compatibilityKnowledge.ts'),
        import('/src/data/fishData.ts'),
        import('/src/services/aquarium/species-addition.service.ts')
      ]).then(([knowledge,data,addition])=>{
        const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
        const tank=(state.aquariums||[]).find(t=>t.id===tankId);
        const species=['sp_0431','sp_0436','sp_0443'].map(id=>data.fishData.find(f=>f.id===id));
        const decision=knowledge.evaluateCompatibilityDecision({
          tank,items:species.map(f=>({species:f,quantity:tank.fishes.find(x=>x.fishId===f.id).quantity,origin:'existing'}))
        });
        const attempt=addition.executeSpeciesAddition({
          aquariums:[tank],aquarium:tank,
          items:[{fishId:'sp_0436',quantity:1}],
          speciesCatalog:species,confirmedCaution:true
        });
        done({status:decision.status,
          blocks:decision.blockingRules.map(r=>r.code),
          warnings:decision.warningRules.map(r=>r.code),
          missing:decision.missingData.map(r=>r.code),
          addAttempt:{added:attempt.added,reason:attempt.reason,status:attempt.review?.status}});
      }).catch(e=>done({error:String(e)}));
    """, TANK_ID, async_mode=True, timeout=38)
    ensure(not triple.get("error"),"Real Safari evaluation failed: "+str(triple))
    ensure(triple.get("status")=="not_recommended",
           "Reviewed neon×guppy GH conflict must block the 3-fish tank: "+str(triple))
    ensure("gh_range_conflict" in triple.get("blocks",[]),
           "Real Safari triple must cite GH hard conflict: "+str(triple))
    ensure(triple["addAttempt"]["added"] is False
           and triple["addAttempt"]["reason"]=="blocked",
           "Even confirmed caution must not override GH hard block: "+str(triple))

    # Switch to a mobile-sized real Safari viewport, then use actual UI surface.
    try:
        call("POST",f"/session/{session_id}/window/rect",
             {"width":390,"height":844},10)
        mobileViewport=True
    except Exception:
        mobileViewport=False

    # Select a new candidate while the saved tank already contains three residents.
    js("sessionStorage.setItem('aquaguide_compatibility_selection',JSON.stringify(['sp_0012']));")
    navigate("/aquarium")
    time.sleep(2)
    clicked = js("""
      const buttons=[...document.querySelectorAll('button')].filter(b=>
        (b.getAttribute('aria-label')==='混养测算'||b.textContent?.trim()==='混养测算')
        && b.getBoundingClientRect().width>0);
      if(!buttons.length)return {ok:false,reason:'no_visible_compatibility_button',path:location.pathname};
      buttons[0].click();return {ok:true,count:buttons.length,path:location.pathname};
    """)
    ensure(clicked.get("ok"),"Safari compatibility UI open failed: "+str(clicked))
    time.sleep(1)
    # On a mobile-width Safari window the result is the second tab.
    js("""
      const panel=document.querySelector('[role=dialog][aria-label=\"混养测算侧栏\"]');
      const tab=[...(panel?.querySelectorAll('button')||[])].find(b=>b.textContent?.includes('2. 混养诊断报告'));
      if(tab)tab.click();
    """)
    time.sleep(0.6)
    ui = js("""
      const dialog=document.querySelector('[role="dialog"][aria-label="混养测算侧栏"]');
      const verdict=dialog?.querySelector('[data-ui-block="compatibility-first-verdict"]');
      return {dialog:!!dialog,headline:(verdict?.innerText||'').slice(0,240),
        route:location.pathname,
        savedFishCount:(JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}')
          .aquariums||[]).find(t=>t.id===arguments[0])?.fishes.length};
    """,TANK_ID)
    ensure(ui.get("dialog") and ui.get("route")=="/aquarium",
           "Safari right sidebar not opened: "+str(ui))
    ensure(ui.get("savedFishCount")==3,
           "Calculator unexpectedly modified persisted aquarium")

    result={"browser":"real Safari via macOS safaridriver",
      "isolatedWebDriverSession":True,"savedVia":"LocalAquaGuideRepository.saveAquarium",
      "readbackAfterNavigation":readback,
      "threeSpecies":triple,"sidebar":ui,
      "mobileWindowRectRequested":mobileViewport,
      "positivePairAuthorizationGranted":False,
      "productionWrites":0}
    evidence_path=Path('evaluation/product/aqua-w2-real-safari-threefish-readback-20261121.json')
    evidence_path.parent.mkdir(parents=True,exist_ok=True)
    evidence_path.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print("AQUA_REAL_SAFARI_SAVED_THREEFISH_PASS",
          json.dumps(result,ensure_ascii=False))
finally:
    if session_id:
        try: call("DELETE",f"/session/{session_id}",timeout=6)
        except Exception: pass
    driver.terminate()
    try:driver.wait(timeout=3)
    except Exception: driver.kill()
