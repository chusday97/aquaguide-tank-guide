import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const BASE=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const begin=async(route,width)=>{
  const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
  const page=await context.newPage();page.setDefaultTimeout(25000);
  page.on('pageerror',e=>errors.push({route,width,error:e.message}));
  await page.addInitScript(()=>{
    window.__inputAudit={scrollIntoView:[],focusEvents:[]};
    const original=Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView=function(...args){
      window.__inputAudit.scrollIntoView.push({id:this.id,options:args[0]||null});
      return original.apply(this,args);
    };
  });
  await page.goto(BASE+route,{waitUntil:'domcontentloaded'});
  return {page,context};
};
const typeAndCheck=async(page,locator,term,{expectNoScroll=false}={})=>{
  await locator.waitFor({state:'visible'});
  await locator.click();
  const start=await locator.evaluate(el=>{
    const qa=window.__inputAudit;
    qa.focusEvents=[];
    const ref=el;
    ref.addEventListener('blur',()=>qa.focusEvents.push('blur'));
    new MutationObserver(()=>{if(!document.contains(ref))qa.focusEvents.push('remount')}).observe(document.body,{childList:true,subtree:true});
    return {scrollY,boxY:Math.round(el.getBoundingClientRect().top),scrollerScroll:document.querySelector('.desktop-workspace-scroll')?.scrollTop||0};
  });
  for(const char of term)await page.keyboard.insertText(char);
  const actual=await locator.inputValue();
  const end=await locator.evaluate(el=>({
    focused:document.activeElement===el,scrollY,boxY:Math.round(el.getBoundingClientRect().top),
    scrollerScroll:document.querySelector('.desktop-workspace-scroll')?.scrollTop||0,
    unexpectedFocus:window.__inputAudit.focusEvents,
    smoothScrollCalls:window.__inputAudit.scrollIntoView.filter(x=>x.options?.behavior==='smooth').length,
  }));
  assert.equal(actual,term,'typing dropped characters: expected '+term+', got '+actual);
  assert.equal(end.focused,true,'input must stay focused after each sequence');
  assert.deepEqual(end.unexpectedFocus,[],'input must not blur/remount');
  if(expectNoScroll){
    assert.equal(end.smoothScrollCalls,0,'search focus must not trigger a second smooth-scroll');
    assert.equal(end.scrollerScroll,start.scrollerScroll,'typing must not move workspace scrollbar');
  }
  return {typed:actual,scrollerMoved:end.scrollerScroll-start.scrollerScroll,smoothScrollCalls:end.smoothScrollCalls};
};
try{
  for(const width of [1280,390]){
    const {page,context}=await begin('/encyclopedia?mode=browse',width);
    const searchButton=page.getByRole('button',{name:'搜索',exact:true}).first();
    await searchButton.waitFor({state:'visible'});
    await searchButton.click();
    const input=page.locator('#atlas-toolbar input:visible').first();
    assert.equal(await input.evaluate(el=>document.activeElement===el),true,
      'atlas search must focus synchronously when opened; no 100-ms race');
    const first=await typeAndCheck(page,input,'孔雀鱼',{expectNoScroll:true});
    await searchButton.click();await searchButton.click();
    assert.equal(await input.evaluate(el=>document.activeElement===el),true);
    await input.fill('');
    const again=await typeAndCheck(page,input,'迷你鹦鹉鱼',{expectNoScroll:true});
    console.log('AQUA_ATLAS_SEARCH_FOCUS_JITTER_PASS',JSON.stringify({width,first,again}));
    await context.close();
  }
  {
    const {page,context}=await begin('/search',1280);
    const typed=await typeAndCheck(page,page.locator('input[role="combobox"]'),'红绿灯');
    console.log('AQUA_GLOBAL_SEARCH_INPUT_PASS',JSON.stringify(typed));await context.close();
  }
  {
    const {page,context}=await begin('/care',1280);
    const typed=await typeAndCheck(page,page.getByPlaceholder(/^搜索 34 篇养护指南/),'白点病');
    console.log('AQUA_CARE_GUIDE_SEARCH_INPUT_PASS',JSON.stringify(typed));await context.close();
  }
  {
    const {page,context}=await begin('/compatibility',390);
    const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
    for(const fish of ['白云金丝','孔雀鱼']){
      await input.fill(fish);
      await page.getByRole('button',{name:new RegExp('^'+fish+'\\s+.*选入对撞')}).first().click();
    }
    const typed=await typeAndCheck(page,input,'迷你鹦鹉鱼');
    console.log('AQUA_COMPATIBILITY_SEARCH_AFTER_TWO_SELECTED_PASS',JSON.stringify(typed));
    await context.close();
  }
  assert.deepEqual(errors,[],'React client exceptions');
  console.log('AQUA_CROSS_PAGE_INPUT_FOCUS_JITTER_REGRESSION_PASS');
}finally{await browser.close();}
