import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true});
const report='evals/aquarium-qa/AQUA_SECOND_SOURCED_REPLY_FIRST_DIVERGENCE_20261111.json';
const details:any[]=[];let phase='init';
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const pageErrors:string[]=[];
 page.on('pageerror',x=>{pageErrors.push(x.message);console.log('BROWSER_ERROR',x.message.slice(0,500))});
 page.on('console',x=>{if(x.type()==='error')console.log('BROWSER_CONSOLE',x.text().slice(0,500))});
 page.on('response',x=>{if(x.url().includes('3135/api/v1/aquarium-qa/ask/stream'))console.log('SSE_RESPONSE',x.status(),x.url())});
 await page.route('**/*',route=>{
  const url=route.request().url();
  return /^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:')
   ?route.continue():route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded'});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click();
 await panel.waitFor();
 const qs=[
 '我的20加仑鱼缸放好水、过滤和加热棒运行了5天。网上说必须等三四周才放鱼，是不是只看天数就够了？',
 '那我现在要核对什么，才能知道氮循环是不是建立了？',
 ];
 for(let n=0;n<2;n++){
  phase='submit_'+n;
  await page.locator('#care-qa-question').fill(qs[n]);
  const pending=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream');
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const response=await pending;
  console.log('HTTP_'+n,response.status(),'history',response.request().postDataJSON().history.length);
  for(let t=0;t<8;t++){
   await page.waitForTimeout(1300);
   const state=await page.evaluate(()=>{
    let panel=document.querySelector('[data-care-qa-panel]') as HTMLElement|null;
    return{
     count:document.querySelectorAll('[data-care-qa-turn]').length,
     progress:document.querySelector('[data-care-qa-progress]')?.textContent?.slice(0,170)||null,
     pending:document.querySelector('[data-care-qa-pending-question]')?.textContent||null,
     last:document.querySelector('[data-care-qa-result]')?.textContent?.slice(0,900)||null,
     errors:panel?.textContent?.slice(-450)||null,
     submit:document.querySelector('[data-care-qa-composer] button[type=submit]')?.getAttribute('disabled'),
     input: (document.querySelector('#care-qa-question') as HTMLInputElement|null)?.value,
    }
   });
   details.push({phase,n,t,time:t*1300,state,pageErrors:[...pageErrors]});
   writeFileSync(report,JSON.stringify({phase,n,details},null,2));
   console.log('STATE',n,t,JSON.stringify({count:state.count,progress:state.progress?.slice(0,90),
    pending:state.pending?.slice(0,70),last:state.last?.slice(0,130),submit:state.submit,pageErrors}));
   if(state.count===n+1&&!state.pending&&!state.progress)break;
  }
  await page.screenshot({path:report.replace('.json','_turn'+(n+1)+'.png'),fullPage:false});
 }
}finally{await browser.close();}
