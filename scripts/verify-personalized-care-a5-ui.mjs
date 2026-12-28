import assert from 'node:assert/strict';
const {chromium,webkit}=await import(process.argv[2]||'playwright');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:3135';
const stamp=new Date(Date.now()-3600000).toISOString();
const resident=(id,q)=>({id:'r-'+id,fishId:id,quantity:q,entryDate:stamp,batches:[{id:'b-'+id,quantity:q,entryDate:stamp,lifeStage:'adult',reproductiveState:'normal',stateUpdatedAt:stamp}]});
const tank=(id,name,fishes)=>({id,name,fishes,startedAt:stamp,startedAtSource:'user',dimensions:{length:'150',width:'50',height:'50'},waterType:'Freshwater',targetTemperature:'25',equipment:{filter:'海绵过滤',heater:true}});
const state={version:1,currentAquariumId:'a5-tank',aquariums:[tank('a5-tank','A5测试缸',[resident('sp_0443',6),resident('sp_0014',4)]),tank('a5-other','A5隔离缸',[resident('sp_0443',6)])],wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],careEvents:[],riskReminderState:{},onboarding:{version:1,status:'completed',goal:'build_tank',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},updatedAt:stamp};
const reports=[];
for(const [label,engine,viewport] of [['desktop-chromium',chromium,{width:1280,height:900}],['mobile-webkit',webkit,{width:390,height:844}]]){
 let browser;
 try{
 browser=await engine.launch({headless:true});
 const ctx=await browser.newContext({viewport,locale:'zh-CN',...(label.includes('mobile')?{isMobile:true,hasTouch:true}:{} )});
 const page=await ctx.newPage();page.setDefaultTimeout(18000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(saved=>{if(!localStorage.getItem('aquarium_app_state_v1'))localStorage.setItem('aquarium_app_state_v1',JSON.stringify(saved));localStorage.setItem('aquaguide_locale','zh-CN');},state);
 await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:40000});
 const openCare=page.getByTestId('open-personalized-care');
 const closeCare=async()=>{const desktopClose=page.getByRole('button',{name:'关闭侧栏',exact:true});if(await desktopClose.isVisible())await desktopClose.click();else await page.getByRole('button',{name:'关闭',exact:true}).filter({visible:true}).last().click();await page.getByTestId('tank-personalized-care').waitFor({state:'hidden'});};
 await openCare.click();
 const panel=page.getByTestId('tank-personalized-care');
 await panel.waitFor({state:'visible'});console.log(label+' panel visible');
 const temp=panel.locator('[data-care-kind=measure_temperature]');
 await temp.getByRole('spinbutton').fill('24.5');
 await temp.getByRole('button',{name:'保存实测',exact:true}).click();
 await panel.getByTestId('care-temperature-recorded').waitFor();assert.match(await panel.getByTestId('care-temperature-recorded').innerText(),/24.5/);
 const feeding=panel.locator('[data-care-kind=feeding_access]');
 const panda=feeding.locator('[data-feedback-species=sp_0443]');
 const bronze=feeding.locator('[data-feedback-species=sp_0014]');
 await panda.getByRole('button',{name:'观察到正常摄食'}).click();
 await panda.getByTestId('care-feedback-status').waitFor();
 assert.equal(await bronze.getByTestId('care-feedback-status').count(),0);
 await bronze.getByRole('button',{name:'观察到异常'}).click();
 await bronze.getByText('已记录异常 · 需要复查',{exact:true}).waitFor();
 const rows=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')).careEvents.filter(e=>e.sourceType==='personalized_care_feedback'));
 assert.equal(rows.length,3);assert.ok(rows.every(r=>r.aquariumId==='a5-tank'&&!r.isInferred));
 await page.reload({waitUntil:'domcontentloaded'});await openCare.click();await panel.getByTestId('care-temperature-recorded').waitFor();
 await panda.getByTestId('care-feedback-status').waitFor();await bronze.getByTestId('care-feedback-status').waitFor();
 // Existing roster, not a second navigation system.
 await closeCare();
 const rosterButton=page.locator('button[title="查看缸内在养名册"]').filter({visible:true}).first();
 await rosterButton.click();
 const roster=page.getByRole('dialog').filter({hasText:'缸内在养名册'});await roster.waitFor({state:'visible'});
 const details=roster.locator('details').filter({hasText:'专属养护'}).first();
 await details.locator('summary').click();
 const speciesPanel=details.getByTestId('species-personalized-care');await speciesPanel.waitFor();
 assert.ok(await speciesPanel.getByTestId('care-feedback-status').count()>0);
 await speciesPanel.getByRole('button',{name:'撤回记录',exact:true}).first().click();
 await speciesPanel.getByRole('button',{name:'观察到正常摄食',exact:true}).waitFor();
 // Close via existing mobile back or desktop dialog close.
 const back=roster.getByRole('button',{name:'返回',exact:true});
 if(await back.isVisible())await back.click();else await page.keyboard.press('Escape');
 await roster.waitFor({state:'hidden'});
 await openCare.click();
 await temp.getByRole('button',{name:'撤回记录',exact:true}).click();
 await temp.getByRole('spinbutton').waitFor();
 assert.equal(await panel.getByTestId('care-temperature-recorded').count(),0);
 await closeCare();await openCare.click();await panel.waitFor({state:'visible'});await closeCare();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 assert.deepEqual(errors,[]);
 reports.push({label,pass:true});
 console.log(label+' PASS save, species isolation, concern, reload, roster, undo, close, overflow');
 await ctx.close();
 }catch(e){reports.push({label,pass:false,error:String(e).slice(0,1500)});console.error(label+' FAIL '+String(e).slice(0,1500));}
 finally{await browser?.close();}
}
console.log(JSON.stringify(reports));if(reports.some(r=>!r.pass))process.exitCode=1;
