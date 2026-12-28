import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const q='我缸里那只小精灵鱼白天一直贴着玻璃，晚上却躲起来，这是生病了吗？';
const browser=await chromium.launch({headless:true});
const errors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('http://127.0.0.1:3132/care?focus=ask',{waitUntil:'domcontentloaded',timeout:60000});
 await page.getByRole('button',{name:/^(Search symptoms|症状搜索)$/}).first().click({timeout:30000});
 const input=page.locator('#care-qa-question');
 await input.waitFor({state:'visible',timeout:30000});
 await input.fill(q);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:140000});
 const answer=await page.locator('[data-care-qa-result]').innerText();
 if(!/小精灵鱼/.test(answer)||!/玻璃|躲/.test(answer))throw Error('ANSWER_DID_NOT_RESPOND_TO_NOVEL_QUESTION');
 if(/本次没有生成完整回答|无法提供回答/.test(answer))throw Error('ANSWER_FALLBACK_INSTEAD_OF_MODEL');
 mkdirSync('evals/aquarium-qa',{recursive:true});
 const shot='evals/aquarium-qa/AQUA_M0_UNSEEN_CITATION_REPAIR_REACT_390_20261109.png';
 await page.screenshot({path:shot,fullPage:true});
 const out={question:q,answer:answer.slice(0,2500),errors,shot};
 writeFileSync('evals/aquarium-qa/AQUA_M0_UNSEEN_CITATION_REPAIR_REACT_20261109.json',JSON.stringify(out,null,2));
 console.log('UNSEEN_REACT_TECH_PASS',JSON.stringify({answer:answer.slice(0,900),errors,shot}));
}finally{await browser.close();}
