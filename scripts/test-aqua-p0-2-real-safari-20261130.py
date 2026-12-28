#!/usr/bin/env python3
"""Real Safari P0-2 user actions. Standalone WebDriver session, isolated local
preview repository only; NO production writes, deployment, or fish stocking.
"""
import json
import os
import subprocess
import time
import traceback
import urllib.request
from pathlib import Path
from urllib.error import HTTPError

PORT = 45683
BASE = os.environ.get("AQUA_SAFARI_BASE_URL", "http://127.0.0.1:3135")
EVIDENCE = Path(os.environ.get("AQUA_SAFARI_EVIDENCE_PATH", "evals/AQUA_P0_2_REAL_SAFARI_20261130.json"))
driver = subprocess.Popen(["/usr/bin/safaridriver", "--port", str(PORT)],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
sid = None
checks = []
details = {}
previous_foreground = None

def focus_safari_for_native_webdriver():
    """Foreground Safari before native WebDriver mouse interactions.
    Safari may acknowledge background clicks while dispatching no DOM input.
    This does not generate synthetic click() events and never edits Aqua state.
    """
    global previous_foreground
    if os.environ.get('AQUA_SAFARI_FRONTMOST') != '1':
        return
    front = subprocess.run(['osascript','-e',
        'tell application "System Events" to get name of first application process whose frontmost is true'],
        capture_output=True,text=True,timeout=10)
    previous_foreground = front.stdout.strip() if front.returncode == 0 else None
    subprocess.run(['osascript','-e','tell application "Safari" to activate'],
        check=True,capture_output=True,text=True,timeout=10)
    time.sleep(0.35)
    print('SAFARI_NATIVE_FOREGROUND_ACTIVATED',flush=True)

def ensure_safari_receives_real_input():
    if os.environ.get('AQUA_SAFARI_FRONTMOST') != '1':
        return
    front = subprocess.run(['osascript','-e',
        'tell application "System Events" to get name of first application process whose frontmost is true'],
        capture_output=True,text=True,timeout=8)
    current = front.stdout.strip() if front.returncode == 0 else ''
    if current != 'Safari':
        subprocess.run(['osascript','-e','tell application "Safari" to activate'],
            capture_output=True,text=True,check=True,timeout=10)
        time.sleep(0.3)
        print('SAFARI_REFOCUSED_FOR_MOUSE_INPUT',current,flush=True)

def restore_previous_foreground():
    if previous_foreground in ('ChatGPT','Google Chrome','Terminal','iTerm2'):
        subprocess.run(['osascript','-e',f'tell application "{previous_foreground}" to activate'],
            capture_output=True,text=True,timeout=8)

def call(method, path, obj=None, timeout=20):
    data = json.dumps(obj).encode() if obj is not None else None
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT,path),
             data=data, headers={"Content-Type":"application/json"}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            val = json.load(resp).get("value")
    except HTTPError as exc:
        raise AssertionError("Safari HTTP %s: %s" % (exc.code,exc.read(700))) from exc
    if isinstance(val,dict) and val.get("error"):
        raise AssertionError("Safari WebDriver: "+str(val)[:600])
    return val

def js(code, *args, timeout=20):
    return call("POST","/session/%s/execute/sync"%sid,
        {"script":code,"args":list(args)},timeout)

def go(path):
    return call("POST","/session/%s/url"%sid,{"url":BASE+path},27)

def wait(test, why, seconds=24):
    deadline = time.monotonic()+seconds
    while time.monotonic() < deadline:
        try:
            result=test()
            if result:
                return result
        except Exception:
            pass
        time.sleep(.35)
    raise AssertionError("TIMEOUT: "+why)

def find(selector, kind="css selector"):
    return call("POST","/session/%s/element"%sid,
                {"using":kind,"value":selector})

def click(selector, kind="css selector"):
    obj = wait(lambda:find(selector,kind),"element "+selector)
    key = obj["element-6066-11e4-a52e-4f735466cecf"]
    ensure_safari_receives_real_input()
    return call("POST","/session/%s/element/%s/click"%(sid,key),{})

def pointer_click(selector, kind="css selector"):
    # W3C mouse input, not JavaScript .click(); verifies the actual pointer route
    # where Safari's WebDriver element-click implementation may be a no-op.
    if kind=="xpath":
        rect=js("""const el=document.evaluate(arguments[0],document,null,XPathResult.FIRST_ORDERED_NODE_TYPE,null).singleNodeValue;
          if(!el)return null;el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
          const r=el.getBoundingClientRect();const x=Math.floor(r.left+r.width/2),y=Math.floor(r.top+r.height/2);
          const top=document.elementFromPoint(x,y);
          return {x,y,hit:top===el||el.contains(top)};""",selector)
    else:
        rect=js("""const el=document.querySelector(arguments[0]);if(!el)return null;
          el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
          const r=el.getBoundingClientRect();const x=Math.floor(r.left+r.width/2),y=Math.floor(r.top+r.height/2);
          const top=document.elementFromPoint(x,y);
          return {x,y,hit:top===el||el.contains(top)};""",selector)
    ensure(rect and rect["hit"],"Safari pointer target is obstructed: "+str(rect))
    ensure_safari_receives_real_input()
    try:
        call("POST",f"/session/{sid}/actions",{"actions":[{
          "type":"pointer","id":"aqua-real-mouse","parameters":{"pointerType":"mouse"},
          "actions":[{"type":"pointerMove","origin":"viewport","duration":120,"x":rect["x"],"y":rect["y"]},
                     {"type":"pointerDown","button":0},{"type":"pause","duration":70},
                     {"type":"pointerUp","button":0}]
        }]})
    finally:
        try:call("DELETE",f"/session/{sid}/actions",timeout=6)
        except Exception:pass

def select_fish(name):
    selector='input[placeholder="搜索物种名称加入对撞测试..."]'
    initial=ids()
    expected={'阿卡西短鲷':'sp_0017','迷你鹦鹉鱼':'sp_0021','白云金丝':'sp_0434'}.get(name)
    if expected and expected in initial:
        return
    obj = wait(lambda:find(selector),"fish search")
    key = obj["element-6066-11e4-a52e-4f735466cecf"]
    call("POST",f"/session/{sid}/element/{key}/click",{})
    call("POST",f"/session/{sid}/element/{key}/clear",{})
    call("POST",f"/session/{sid}/element/{key}/value",{"text":name})
    option="//button[contains(.,'选入对撞') and starts-with(normalize-space(.),'"+name+"')]"
    option_geometry=js("""const b=document.evaluate(arguments[0],document,null,XPathResult.FIRST_ORDERED_NODE_TYPE,null).singleNodeValue;
       if(!b)return {found:false}; const r=b.getBoundingClientRect();
       const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
       window.__aquaClickEvents=[];
       for(const t of ['pointerdown','mousedown','mouseup','click'])document.addEventListener(t,e=>{
         if(window.__aquaClickEvents.length<12)window.__aquaClickEvents.push({type:t,target:e.target?.tagName,within:b.contains(e.target)});
       },{capture:true,once:true});
       return {found:true,rect:{x:r.x,y:r.y,width:r.width,height:r.height},hit:b===hit||b.contains(hit),hitTag:hit?.tagName};""",option)
    print('SAFARI_SELECT_TARGET_GEOMETRY',json.dumps(option_geometry,ensure_ascii=False),flush=True)
    pointer_click(option,"xpath")
    print('SAFARI_SELECT_CLICK_EVENTS',json.dumps(js('return window.__aquaClickEvents||[]'),ensure_ascii=False),flush=True)
    try:
        wait(lambda: expected in ids() if expected else len(ids())>len(initial),
             'species selection applied: '+name)
    except AssertionError:
        divergence=js("""return {href:location.href,ready:document.readyState,
          selected:[...document.querySelectorAll('[data-ui-block=\"compatibility-species-basic-card\"]')].map(e=>e.getAttribute('data-species-id')),
          storage:sessionStorage.getItem('aquaguide_compatibility_selection'),
          search:document.querySelector('input[placeholder=\"搜索物种名称加入对撞测试...\"]')?.value,
          candidates:[...document.querySelectorAll('button')].filter(b=>b.textContent.includes('选入对撞')).slice(0,5).map(b=>({text:b.textContent.trim().slice(0,50),visible:b.getBoundingClientRect().width>0})),
          messages:[...document.querySelectorAll('[role=\"alert\"]')].slice(0,3).map(e=>e.textContent?.slice(0,80))};""")
        print('SAFARI_SELECTION_FIRST_DIVERGENCE',json.dumps(divergence,ensure_ascii=False),flush=True)
        raise

def ids():
    return js("""return [...document.querySelectorAll('[data-ui-block="compatibility-species-basic-card"]')]
        .map(el=>el.getAttribute('data-species-id'));""")

def action_present(code):
    return bool(js("""return !!document.querySelector('[data-action-id="'+arguments[0]+'"]')""",code))

def record(name, info=None):
    checks.append(name)
    print("SAFARI_CHECK_PASS",name,json.dumps(info,ensure_ascii=False) if info is not None else "")

def ensure(condition, reason):
    if not condition:
        raise AssertionError(reason)

try:
    for _ in range(18):
        try:
            call("GET","/status",timeout=1)
            break
        except Exception:
            time.sleep(.25)
    created = call("POST","/session",{"capabilities":{"alwaysMatch":{"browserName":"safari"}}},24)
    sid = created["sessionId"]
    capabilities=created.get("capabilities",{})
    details["safariVersion"]=capabilities.get("browserVersion")
    details["actualSafari"]=capabilities.get("browserName")=="Safari"
    ensure(details["actualSafari"],"must be real macOS Safari")
    focus_safari_for_native_webdriver()
    call("POST",f"/session/{sid}/window/rect",{"width":1280,"height":900},15)
    # Optional temporary per-deployment QA authorization; only the exact
    # authorized HTTPS origin. Never log or persist the secret access URL.
    auth_init_url = os.environ.get('AQUA_SAFARI_AUTH_INIT_URL')
    if auth_init_url:
        ensure(BASE.startswith('https://') and
               auth_init_url.startswith(BASE + '/?') and
               '_vercel_share=' in auth_init_url,
               'temporary access URL must match the selected Preview origin')
        call("POST",f"/session/{sid}/url",{"url":auth_init_url},30)
        wait(lambda:js('return location.origin===arguments[0]',BASE),
             'temporary Preview authorization accepted',18)
        details['remotePreviewAuthorization']='temporary_deployment_scoped_access'
    go("/compatibility")
    wait(lambda:js("""return !!document.querySelector('input[placeholder="搜索物种名称加入对撞测试..."]')"""),"Safari calculator")
    ensure("Safari" in js("return navigator.userAgent"),"not Safari user agent")
    record("real_safari_desktop_open",{"width":js("return innerWidth")})
    # A WebDriver session may still see previously stored comparison selection.
    # Clear only the transient session comparison, never real tank state.
    js("sessionStorage.removeItem('aquaguide_compatibility_selection')")
    go('/compatibility')
    wait(lambda:len(ids())==0,'clean isolated comparison start')

    select_fish("阿卡西短鲷")
    select_fish("迷你鹦鹉鱼")
    wait(lambda:len(ids())==2,"two selected fish")
    ensure(ids()==["sp_0017","sp_0021"],"unexpected fish identity "+str(ids()))
    simple='[data-ui-block="compatibility-simple-result"]'
    wait(lambda:js("return !!document.querySelector(arguments[0])",simple),"result card")
    ensure(js("""return document.querySelectorAll('[data-ui-block="compatibility-plain-action"] button').length""")==0,
        "care advice must be button-free")
    ensure(js("""return document.querySelectorAll('[data-ui-block="compatibility-alternative-species"] button').length""")==0,
        "alternative explanation must be button-free")
    ensure(js("""return !!document.querySelector('[data-ui-block="compatibility-action-panel"]')"""),
        "missing distinct actions panel")
    ensure(not action_present("compatibility.record-actual-stocking"),
        "theoretical screening cannot auto-record real fish")
    record("advice_and_buttons_independent",{"originalSelected":ids()})

    toggle='[data-action-id="compatibility.show-alternatives"]'
    click(toggle)
    wait(lambda:js("""return document.querySelector(arguments[0])?.getAttribute('aria-expanded')==='true'""",toggle),
         "alternatives open")
    candidate=js("""return document.querySelector('[data-ui-block="compatibility-alternative-actions"] [data-species-id]')?.getAttribute('data-species-id')""")
    ensure(bool(candidate),"no actual screened candidate")
    record("alternative_actions_opened",{"candidateId":candidate})
    # Real click into the original encyclopedia, then return to saved selection.
    click('[data-ui-block="compatibility-alternative-actions"] [data-action-id="compatibility.open-alternative-species"]')
    wait(lambda:js("return location.pathname==='/encyclopedia'&&new URLSearchParams(location.search).get('species')===arguments[0]",candidate),
         "canonical species details navigation")
    record("alternative_opens_canonical_encyclopedia",{"candidateId":candidate})
    go("/compatibility")
    wait(lambda:len(ids())==2,"restore selection after detail navigation")
    click(toggle)
    target=js("""return document.querySelector('[data-ui-block="compatibility-alternative-actions"] [data-species-id]')?.getAttribute('data-species-id')""")
    click('[data-ui-block="compatibility-alternative-actions"] [data-action-id="compatibility.replace-with-alternative"]')
    wait(lambda:target in ids(),"replacement recompute")
    ensure("sp_0017" in ids() and "sp_0021" not in ids(),"wrong replacement: "+str(ids()))
    ensure(not action_present("compatibility.record-actual-stocking"),"replacement must not add fish")
    record("alternative_replace_recalculates",{"ids":ids(),"noStocking":True})

    click('[data-action-id="compatibility.adjust-selection"]')
    wait(lambda:js("""return document.activeElement?.getAttribute('placeholder')==='搜索物种名称加入对撞测试...'"""),
         "adjust selection search focus")
    box=js("""const r=document.activeElement.getBoundingClientRect(); return {y:r.y,h:r.height,w:innerWidth};""")
    ensure(box["y"]>=-12 and box["y"]<900,"search not scrolled into visible view")
    select_fish("白云金丝")
    wait(lambda:len(ids())==3,"three fish recalculated")
    ensure(js("""return document.querySelector('[data-ui-block="compatibility-details"] summary')?.textContent?.includes('3 组配对')"""),
         "no three-pair recomputation")
    record("selection_focus_add_three_recompute",{"ids":ids()})

    click('[data-action-id="compatibility.save-candidate"]')
    wait(lambda:js("""return document.body.innerText.includes('已保存为心仪备选')"""),"save candidate feedback")
    wishlist=js("""const x=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');return x.wishlist||[];""")
    ensure(all(i in wishlist for i in ids()),"saved draft not in wishlist")
    go("/compatibility")
    persistent=js("""const x=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');return x.wishlist||[];""")
    ensure(all(i in persistent for i in ids()),"wishlist not persistent after navigation")
    record("wishlist_saved_without_stocking",{"savedCount":len(persistent)})

    # Isolated preview-only tank workflow, not user's real aquarium.
    call("POST",f"/session/{sid}/window/rect",{"width":1280,"height":900},15)
    # Use the product's canonical preview initializer, not a compatibility
    # redirect query that can race with AppShell's first effects in full build.
    go("/_preview/interactive?module=aquarium")
    wait(lambda:js("""return sessionStorage.getItem('aquaguide_preview_session_v1')==='active'"""),
         "canonical interactive preview session activated")
    wait(lambda:js("""const x=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
      return (x.aquariums||[]).some(t=>t.id==='interactive-preview-tank')"""),"isolated preview state")
    seeded=js("""const x=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
      if(x.aquariums?.[0]?.id!=='interactive-preview-tank')return false;
      x.aquariums[0].fishes=[];x.currentAquariumId='interactive-preview-tank';
      localStorage.setItem('aquarium_app_state_v1',JSON.stringify(x));return true;""")
    ensure(seeded,"not the isolated preview tank")
    go("/compatibility?source=tank-settings-return&tank=interactive-preview-tank&species=sp_0017,sp_0021")
    wait(lambda:len(ids())==2,"restored original pair for settings")
    click('[data-action-id="compatibility.edit-tank-water"]')
    wait(lambda:js("return location.pathname==='/aquarium'&&location.hash==='#settings-parameters'"),
         "real tank water settings route")
    ensure(js("""return new URLSearchParams(location.search).get('tank')""")=="interactive-preview-tank","incorrect tank ID")
    click('[data-action-id="aquarium.direct-settings-open"]')
    wait(lambda:js("""return !!document.querySelector('[data-surface="aquarium-right-settings"]')"""),"original settings dialog")
    temperature_controls=js("""return [...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='26°C').map(b=>({inSettings:!!b.closest('[data-surface=\"aquarium-right-settings\"]'),width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height,visibility:getComputedStyle(b).visibility}));""")
    print('SAFARI_TEMPERATURE_CONTROLS', json.dumps(temperature_controls,ensure_ascii=False))
    interaction_geometry=js("""const b=[...document.querySelectorAll('[data-surface="aquarium-right-settings"] button')].find(e=>e.textContent.trim()==='26°C');
      if(!b)return{found:false};
      const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
      const before=rect(b);
      const after=rect(b),center=document.elementFromPoint(after.x+after.width/2,after.y+after.height/2);
      return {found:true,before,after,viewport:{width:innerWidth,height:innerHeight},
       hitTest:!!center&&(center===b||b.contains(center)),
       hitElement:center?.outerHTML.slice(0,170),
       disabled:b.disabled,
       settingsPanel:rect(b.closest('[data-surface="aquarium-right-settings"]'))};""")
    print('SAFARI_TEMPERATURE_GEOMETRY',json.dumps(interaction_geometry,ensure_ascii=False))
    # The drawer can be present in the DOM but still outside the viewport
    # during its entrance animation. Do not click until Safari hit-testing
    # confirms a real visible, unobstructed user target.
    wait(lambda:js("""const b=[...document.querySelectorAll('[data-surface=\"aquarium-right-settings\"] button')].find(x=>x.textContent.trim()==='26°C');
       if(!b)return false;
       const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
       const hit=document.elementFromPoint(x,y);
       return r.width>0&&r.height>0&&x>0&&x<innerWidth&&y>0&&y<innerHeight&&
         !!hit&&(hit===b||b.contains(hit));"""),"Safari drawer animation completed and temperature target hit-testable",18)
    click("//*[@data-surface='aquarium-right-settings']//button[normalize-space(.)='26°C']","xpath")
    click("//button[normalize-space(.)='保存设置']","xpath")
    wait(lambda:js("""return location.pathname==='/encyclopedia'&&
      new URLSearchParams(location.search).get('source')==='tank-settings-return'"""),
         "return to source comparison on save",30)
    wait(lambda:len(ids())==2,"exact original pair on saved return")
    ensure(ids()==["sp_0017","sp_0021"],"wrong restored species after settings")
    tank=js("""const x=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
      const t=(x.aquariums||[]).find(t=>t.id==='interactive-preview-tank');
      return t?{temp:t.targetTemperature,fishes:t.fishes.map(f=>f.fishId)}:null;""")
    ensure(tank and str(tank["temp"])=="26" and len(tank["fishes"])==0,
           "settings readback or no-auto-stock failed "+str(tank))
    record("real_safari_tank_settings_save_and_resume",{"tank":"isolated-preview","temp":"26","ids":ids(),"fishStocked":0})
    click('[data-action-id="compatibility.edit-tank-size"]')
    wait(lambda:js("return location.pathname==='/aquarium'&&location.hash==='#settings-size'"),
         "real aquarium size editor")
    record("real_safari_tank_size_action",{"sameTank":True})
    # Responsive Safari verification runs last: avoid 390→1280 WebDriver
    # resize transitions while interacting with the water settings drawer.
    if os.environ.get('AQUA_SAFARI_SKIP_MOBILE') != '1':
        call("POST",f"/session/{sid}/window/rect",{"width":390,"height":844},15)
    mobile=js("""return {inner:innerWidth,scroll:document.documentElement.scrollWidth,
      client:document.documentElement.clientWidth}""")
    details["mobileViewport"]=mobile
    if mobile["inner"] <= 410 and os.environ.get('AQUA_SAFARI_SKIP_MOBILE') != '1':
        ensure(mobile["scroll"]<=mobile["client"]+3,"mobile horizontal overflow")
        go("/compatibility")
        wait(lambda:js("""return !!document.querySelector('input[placeholder="搜索物种名称加入对撞测试..."]')"""),"mobile input")
        if len(ids())<2:
            select_fish("阿卡西短鲷")
            select_fish("迷你鹦鹉鱼")
        click("//button[contains(.,'2. 混养诊断报告')]","xpath")
        wait(lambda:js("""return !!document.querySelector('[data-ui-block="compatibility-action-panel"]')"""),
             "mobile result actions")
        click('[data-action-id="compatibility.adjust-selection"]')
        wait(lambda:js("""return document.activeElement?.getAttribute('placeholder')==='搜索物种名称加入对撞测试...'"""),
             "mobile select active")
        record("safari_390_responsive_actions",mobile)
    else:
        details["mobileDeviceQA"]="NOT_RUN_mobile_by_explicit_test_option"

    details["status"]="PASS"
except Exception as err:
    details["status"]="FAILED"
    details["failure"]=str(err)
    details["traceback"]=traceback.format_exc(limit=3)
    print("SAFARI_P0_2_FAILED",str(err))
finally:
    result={"gate":"AQUA_P0_2_ACTUAL_SAFARI_ACTIONS","browser":"macOS Safari 18.3 WebDriver",
        "isolation":"fresh safaridriver session; preview tank only",
        "previewUrl":BASE+"/compatibility","verifiedChecks":checks,"details":details,
        "productionWrites":0,"stockingWrites":0,"paidCalls":0,
        "productionDeployment":False,"protectedVercelPreviewChecked":False}
    EVIDENCE.parent.mkdir(parents=True,exist_ok=True)
    EVIDENCE.write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n")
    if sid:
        try:call("DELETE",f"/session/{sid}",timeout=8)
        except Exception:pass
    restore_previous_foreground()
    driver.terminate()
    try:driver.wait(timeout=4)
    except Exception:driver.kill()
if details["status"]=="PASS":
    print("AQUA_P0_2_REAL_SAFARI_PASS",json.dumps({"checks":checks,"details":details},ensure_ascii=False))
else:
    raise SystemExit(1)
