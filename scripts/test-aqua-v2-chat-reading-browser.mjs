import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const base=process.env.AQUA_V2_BROWSER_BASE??'http://127.0.0.1:4178';
const browser=await chromium.launch({headless:true});
const answer='**初步判断：** 应先围绕用户描述的问题解释已知信息，不能把待审核的资料写成已验证的病因。\n\n**可能原因：**\n'+
 Array.from({length:20},(_,i)=>'- **情况'+(i+1)+'：** 这是用于测量长回答滚动位置的文本，不构成实际养护建议。').join('\n')+
 '\n\n**怎么区分：** 观察与原问题最有关的一个现象。';
const sse=event=>'event: '+event.type+'\ndata: '+JSON.stringify(event)+'\n\n';
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:800}});
  const pageErrors=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  const currentHtml=readFileSync('scripts/aqua-v2-preview.html','utf8');
  await page.route(base+'/',async route=>route.fulfill({status:200,contentType:'text/html',body:currentHtml}));
  await page.addInitScript((reply)=>{
    const native=window.fetch.bind(window);
    window.fetch=(input,init)=>{
      if(typeof input!=='string'||!input.includes('/api/shadow-stream'))return native(input,init);
      const chunks=[];
      const encode=event=>'event: '+event.type+'\ndata: '+JSON.stringify(event)+'\n\n';
      chunks.push(encode({type:'stage',stage:'retrieving'}));
      chunks.push(encode({type:'sources',sources:[]}));
      chunks.push(encode({type:'context',guides:[{knowledgeId:'care:care_19:summary',title:'清洗过滤器滤材',reviewStatus:'pending',authority:'non_authoritative'}]}));
      chunks.push(encode({type:'stage',stage:'generating'}));
      for(let i=0;i<reply.length;i+=85)chunks.push(encode({type:'token',text:reply.slice(i,i+85)}));
      chunks.push(encode({type:'result',mode:'general_unverified',text:reply,citedSourceIds:[],provisionalGuideIds:['care:care_19:summary']}));
      let index=0;
      const stream=new ReadableStream({start(controller){
        const tick=()=>{
          if(index===chunks.length){controller.close();return}
          controller.enqueue(new TextEncoder().encode(chunks[index++]));
          setTimeout(tick,14);
        };tick();
      }});
      return Promise.resolve(new Response(stream,{status:200,headers:{'content-type':'text/event-stream'}}));
    };
  },answer);
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:12000});
  const pane=page.locator('#messages');
  const send=async(q)=>{await page.locator('#question').fill(q);await page.locator('#send').click()};
  await send('滤桶的出水很小，为什么？');
  await page.locator('.turn.bot .meta').getByText(/参考待核验指南/).waitFor({timeout:16000});
  const result=await page.evaluate(()=>{
    const m=document.querySelector('#messages'),bot=document.querySelector('.turn.bot');
    const r=m.getBoundingClientRect(),b=bot.getBoundingClientRect();
    return {paneScrollable:m.scrollHeight>m.clientHeight+80,paneTop:r.top,botTop:b.top,
      browserScroll:window.scrollY,composerBottom:document.querySelector('.composerwrap').getBoundingClientRect().bottom,
      pageHeight:innerHeight};
  });
  console.log('CHAT_SCROLL_FIRST '+width+' '+JSON.stringify(result));
  assert.ok(result.paneScrollable,'messages need their own scrollpane, not document');
  assert.ok(result.botTop>=result.paneTop-12&&result.botTop<result.paneTop+180,'new exchange must be readable from the start');
  assert.ok(Math.abs(result.composerBottom-result.pageHeight)<15,'composer must remain visible');
  await send('补充一下，这里不是过滤棉堵塞');
  await page.locator('.turn.bot').nth(1).locator('.meta').getByText(/参考待核验指南/).waitFor({timeout:16000});
  const second=await page.evaluate(()=>{
    const m=document.querySelector('#messages'),turns=[...m.querySelectorAll('.exchange')];
    const r=m.getBoundingClientRect(),b=turns.at(-1)?.getBoundingClientRect();
    return {turnCount:turns.length,latestTop:b?.top,paneTop:r.top,scrollTop:m.scrollTop};
  });
  console.log('CHAT_SCROLL_FOLLOWUP '+width+' '+JSON.stringify(second));
  assert.equal(second.turnCount,2,'preserve previous full conversation turns');
  assert.ok(second.latestTop>=second.paneTop-12&&second.latestTop<second.paneTop+80,'follow-up starts at top, not bottom of long answer');
  // The user can scroll back to an older reply WHILE the next answer is
  // streaming. New chunks must never hijack that manual reading position.
  await send('第三个追问：我想先读上一轮的解释');
  await pane.locator('.exchange').nth(2).waitFor({timeout:6000});
  await page.waitForTimeout(100);
  await pane.evaluate(el=>{el.scrollTop=0});
  await pane.locator('.turn.bot').nth(2).locator('.meta').getByText(/参考待核验指南/).waitFor({timeout:16000});
  const manualTop=await pane.evaluate(el=>el.scrollTop);
  assert.ok(manualTop<=5,'new streaming chunks must not steal scroll from someone reading history');
  console.log('CHAT_SCROLL_MANUAL_READING_PRESERVED '+width+' '+manualTop);
  assert.deepEqual(pageErrors,[]);
  await page.close();
 }
 console.log('CHAT_SCROLL_LAYOUT_BROWSER_PASS_390_1280');
}finally{await browser.close()}
