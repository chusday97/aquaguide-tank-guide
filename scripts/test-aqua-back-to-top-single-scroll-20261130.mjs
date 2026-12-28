import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const BASE=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
try{
  for(const width of [1280,390]){
    const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push({width,message:e.message}));
    await page.goto(BASE+'/compatibility',{waitUntil:'domcontentloaded'});
    const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
    await input.waitFor();
    for(const name of ['白云金丝','孔雀鱼','红绿灯']){
      await input.fill(name);
      await page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first().click();
    }
    if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
    await page.evaluate(()=>{
      window.__scrollCommands=[];
      const nativeElement=Element.prototype.scrollTo;
      Element.prototype.scrollTo=function(...args){
        window.__scrollCommands.push({target:this.tagName,cls:String(this.className||'').slice(0,50),args:args[0]});
        return nativeElement.apply(this,args);
      };
      const nativeWindow=window.scrollTo;
      window.scrollTo=function(...args){
        window.__scrollCommands.push({target:'window',args:args[0]});
        return nativeWindow.apply(this,args);
      };
      const desktop=document.querySelector('.desktop-workspace-scroll');
      if(desktop&&desktop.getClientRects().length>0)desktop.scrollTop=1000;
      else document.scrollingElement.scrollTop=1000;
      window.__scrollCommands=[];
    });
    const top=page.getByTestId('back-to-top-button');
    await top.waitFor({state:'visible'});
    const before=await page.evaluate(()=>({
      windowY:window.scrollY,
      desktopY:document.querySelector('.desktop-workspace-scroll')?.scrollTop||0
    }));
    await top.click();
    await page.waitForTimeout(850);
    const after=await page.evaluate(()=>({
      windowY:window.scrollY,
      desktopY:document.querySelector('.desktop-workspace-scroll')?.scrollTop||0,
      commands:window.__scrollCommands
    }));
    assert.equal(after.commands.length,1,'Back-to-top must issue only ONE scroll command');
    assert.equal(after.commands[0].args?.top,0);
    assert.ok(before.desktopY>180||before.windowY>180);
    assert.ok(after.desktopY<8&&after.windowY<8,'must reach the top without competing animations');
    assert.equal(after.commands[0].target,width===1280?'MAIN':'HTML');
    console.log('AQUA_SINGLE_SCROLL_ROOT_NO_JITTER_PASS',JSON.stringify({width,before,after}));
    await context.close();
  }
  assert.deepEqual(errors,[]);
  console.log('AQUA_BACK_TO_TOP_DESKTOP_MOBILE_SINGLE_SCROLL_PASS');
}finally{await browser.close();}
