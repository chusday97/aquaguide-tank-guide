import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const binary=process.env.AQUA_CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await chromium.launch({headless:true,executablePath:binary});
let passed=0;
try {
  for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
    const c=await b.newContext({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile',serviceWorkers:'block'});
    await c.addInitScript(()=>{
      const a={id:'qa-tank',name:'QA鱼缸',fishes:[{id:'qa-fish',fishId:'sp_0001',quantity:1,entryDate:'2026-11-01',batches:[{id:'qa-batch',quantity:1,entryDate:'2026-11-01',lifeStage:'adult',reproductiveState:'normal',stateUpdatedAt:'2026-11-01'}]}],waterType:'Freshwater',targetTemperature:'25',dimensions:{length:'100',width:'45',height:'45'}};
      const state={version:1,currentAquariumId:a.id,aquariums:[a],wishlist:[],deceasedRecords:[],onboarding:{version:1,status:'completed',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-22'};
      localStorage.setItem('aquarium_app_state_v1',JSON.stringify(state));
      localStorage.setItem('aquaguide_locale','zh-CN');
    });
    await c.route('**/*',r=>{
      const u=r.request().url();
      return (u.startsWith(base)&&r.request().method()==='GET')||u.startsWith('data:')||u.startsWith('blob:')?r.continue():r.abort();
    });
    for (const kind of ['settings','roster','eco']) {
      const page=await c.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      try {
        await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:30000});
        await page.locator('.aquarium-stage-3d-backdrop').waitFor({state:'attached',timeout:32000});
        await page.evaluate(()=>{window.__qaScene=document.querySelector('.aquarium-stage-3d-backdrop')});
        const btn=kind==='settings'?page.getByRole('button',{name:'编辑鱼缸资料'}).first()
          :kind==='roster'?page.getByRole('button',{name:/缸内名册|在养名册|查看缸内/}).first()
          :page.getByRole('button',{name:/生态档案/}).first();
        await btn.waitFor({state:'visible',timeout:17000});await btn.click();
        const panel=kind==='eco'?page.locator('[data-collection-side-drawer]').first()
          :page.locator('[data-dialog-surface]').filter({visible:true}).last();
        await panel.waitFor({state:'visible',timeout:15000});
        await page.waitForTimeout(1100);
        const r=await panel.boundingBox();
        assert.ok(r);
        assert.ok(Math.abs(r.x+r.width-width)<=4);
        if(name==='desktop') assert.ok(r.x>width*.4&&r.y<=3);
        else assert.ok(r.y>height*.20&&r.height>=height*.69&&r.height<=height*.75);
        assert.ok(await page.evaluate(()=>document.querySelector('.aquarium-stage-3d-backdrop')===window.__qaScene));
        if(kind==='eco') {
          const text=await panel.innerText();
          assert.ok(text.includes('负荷评估')&&text.includes('待核实'));
          assert.ok(text.includes('不代表允许补鱼'));
          assert.ok(!text.includes('AUDIT PASS')&&!text.includes('把该物种调整到至少'));
        }
        const close=kind==='eco'?page.getByRole('button',{name:'关闭侧栏'}):panel.locator('[data-slot="dialog-close"]').first();
        if(await close.count()&&await close.isVisible())await close.click();
        else await panel.getByRole('button',{name:/返回/}).first().click();
        await panel.waitFor({state:'hidden',timeout:10000});
        assert.ok(await page.evaluate(()=>document.querySelector('.aquarium-stage-3d-backdrop')===window.__qaScene));
        const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')));
        assert.equal(saved.aquariums[0].fishes[0].quantity,1);
        assert.equal(new URL(page.url()).pathname,'/aquarium');
        assert.deepEqual(errors,[]);
        passed++;
        console.log('AQUA_DRAWER_STABLE_PASS',JSON.stringify({name,kind,x:Math.round(r.x),height:Math.round(r.height)}));
      } finally {await page.close()}
    }
    await c.close();
  }
} finally {await b.close()}
assert.equal(passed,6);
console.log('AQUA_DRAWER_3D_SIX_PASS',passed);
