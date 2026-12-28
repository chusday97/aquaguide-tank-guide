import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base=process.env.COMPATIBILITY_PREVIEW_URL || 'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const failures=[];
const visit=async(width,height)=>{
 const context=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
 const page=await context.newPage();page.setDefaultTimeout(30000);
 page.on('pageerror',e=>failures.push({width,error:e.message}));
 await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded'});
 await page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor();
 return {context,page};
};
const pick=async(page,name)=>{
 const search=page.getByPlaceholder('搜索物种名称加入对撞测试...');
 await search.fill(name);
 await page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first().click();
};
const checkCards=async(page)=>{
 const basics=page.locator('[data-ui-block="compatibility-species-basics"]:visible');await basics.waitFor();
 const cards=basics.locator('[data-ui-block="compatibility-species-basic-card"]');
 assert.equal(await cards.count(),3);
 const rule=page.locator('[data-ui-block="compatibility-simple-result"]:visible');await rule.waitFor();
 const top=await basics.boundingBox(),below=await rule.boundingBox();
 assert.ok(top && below && top.y+top.height<=below.y+2,'basic cards must PRECEDE the verdict');
 const read=async(id,field)=>basics.locator('[data-species-id="'+id+'"] [data-species-field="'+field+'"]').innerText();
 assert.match(await read('sp_0434','temperature'),/18–22°C/);
 assert.doesNotMatch(await read('sp_0434','temperature'),/14-22/);
 assert.match(await read('sp_0434','gh'),/5–19 dGH/);
 assert.match(await read('sp_0436','gh'),/9–19 dGH/);
 assert.match(await read('sp_0431','gh'),/1–2 dGH/);
 assert.match(await read('sp_0436','environment'),/淡水 \/ 汽水/);
 assert.match(await read('sp_0434','temperament'),/温和 · 群游/);
 assert.equal(await rule.locator('h2').innerText(),'不建议一起养');
 return {basics,cards,rule};
};
try{
 const d=await visit(1280,900);
 for(const name of ['白云金丝','孔雀鱼','红绿灯'])await pick(d.page,name);
 let {cards,rule}=await checkCards(d.page);
 console.log('AQUA_SPECIES_BASE_INFO_BEFORE_THREE_FISH_VERDICT_DESKTOP_PASS',
  JSON.stringify({cards:await cards.count(),verdict:await rule.locator('h2').innerText()}));
 await d.page.locator('[data-action-id="compatibility.remove-major-conflict"]').click();
 assert.equal(await cards.count(),2,'removal should update overview immediately');
 assert.equal(await cards.locator('[data-species-id="sp_0431"]').count(),0);
 assert.match(await rule.innerText(),/2 种鱼的整体混养结果/);
 console.log('AQUA_SPECIES_BASE_INFO_REMOVE_SYNC_PASS');
 await d.context.close();

 const p=await visit(1280,850);
 await pick(p.page,'迷你鹦鹉鱼');
 const parrot=p.page.locator('[data-ui-block="compatibility-species-basic-card"][data-species-id="sp_0021"]:visible');
 await parrot.waitFor();
 assert.match(await parrot.innerText(),/身份待核/);
 assert.match(await parrot.locator('[data-species-field="gh"]').innerText(),/待核验/);
 assert.match(await parrot.locator('[data-species-field="temperature"]').innerText(),/参考/);
 console.log('AQUA_UNREVIEWED_MINI_PARROT_BASIC_FACTS_CAUTIOUS_PASS');
 await p.context.close();

 const m=await visit(390,844);
 for(const name of ['白云金丝','孔雀鱼','红绿灯'])await pick(m.page,name);
 await m.page.getByRole('button',{name:/查看诊断/}).last().click();
 const mobile=await checkCards(m.page);
 const overflow=await m.page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(overflow.scroll<=overflow.width+3,'390px horizontal overflow '+JSON.stringify(overflow));
 assert.equal(await mobile.cards.count(),3);
 assert.equal(await mobile.rule.locator('[data-ui-block="compatibility-details"]').getAttribute('open'),null);
 console.log('AQUA_SPECIES_BASE_INFO_MOBILE_390_BEFORE_VERDICT_PASS',JSON.stringify(overflow));
 await m.context.close();
 assert.deepEqual(failures,[]);
 console.log('AQUA_COMPATIBILITY_BASIC_INFO_THEN_VERDICT_REAL_BROWSER_PASS');
}finally{await browser.close();}
