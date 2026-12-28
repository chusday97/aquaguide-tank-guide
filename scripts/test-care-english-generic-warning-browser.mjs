import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({headless:true});
try {
 // care_10 is no longer a generic-warning case: the scoped safety test
// separately requires its canonical diagnostic uncertainty to be visible.
for (const id of ['care_02','care_19']) {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  await page.goto('http://127.0.0.1:3000/care?topic='+id,{waitUntil:'domcontentloaded',timeout:20000});
  const next=page.getByRole('button',{name:'Done · Next',exact:true});
  await next.waitFor({timeout:18000});
  for(let i=0;i<3;i++) await next.click();
  const warning=page.locator('[data-care-step-warning]');
  assert.equal(await warning.count(),1,id+' observation warning should exist');
  const body=await warning.innerText();
  assert.match(body,/Continue handling if/);
  assert.match(body,/Condition worsens suddenly/);
  assert.doesNotMatch(body,/[\u3400-\u9fff]/,'English generic warning must not contain Chinese: '+id);
  console.log('PASS English generic Care warning '+id);
  await page.close();
 }
} finally {await browser.close();}
