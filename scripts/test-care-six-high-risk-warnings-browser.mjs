import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Failure-first 2026-10-29 390px bilingual audit: 6 high-risk conditions
// were being flattened into generic or inappropriate automatic actions.
// This checks source-authored condition + matching review step; NOT clinical signoff.
const testCases=[
  [
    "care_22",
    "en",
    [
      "If water conditions are back within the species' normal range yet clamping",
      "aquatic veterinarian"
    ],
    [
      "Condition worsens suddenly",
      "automatic water change"
    ]
  ],
  [
    "care_22",
    "zh",
    [
      "若水质已恢复到该物种正常范围而夹鳍趴底仍持续",
      "水生动物兽医"
    ],
    [
      "浮头或呼吸急促：先增加供氧",
      "少量换入等温除氯水"
    ]
  ],
  [
    "care_24",
    "en",
    [
      "If stringy feces recur with persistent anorexia",
      "Choose targeted treatment only after"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_24",
    "zh",
    [
      "若白色细丝便反复出现并伴随持续拒食",
      "只有在检查支持具体病原"
    ],
    [
      "鱼浮头或水面聚集"
    ]
  ],
  [
    "care_28",
    "en",
    [
      "If key water parameters are back within the species' normal range",
      "Do not keep layering salt"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_28",
    "zh",
    [
      "如果关键水质已经恢复到该物种正常范围",
      "不要继续叠加盐"
    ],
    [
      "少量换入等温除氯水"
    ]
  ],
  [
    "care_30",
    "en",
    [
      "If abnormal buoyancy persists, recurs",
      "contact an aquatic veterinarian"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_30",
    "zh",
    [
      "若异常持续、反复、无法正常上浮下潜",
      "水生动物兽医评估鱼鳔"
    ],
    [
      "少量换入等温除氯水"
    ]
  ],
  [
    "care_32",
    "en",
    [
      "If wasting persists, appetite declines",
      "wet mounts"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_32",
    "zh",
    [
      "若消瘦持续、进食下降",
      "湿片、直接观察、组织学"
    ],
    [
      "状态突然变差"
    ]
  ],
  [
    "care_33",
    "en",
    [
      "Do not create a temperature swing",
      "Confirm heater, filtration, and aeration"
    ],
    [
      "Condition worsens suddenly",
      "Raise temperature to induce labor"
    ]
  ],
  [
    "care_33",
    "zh",
    [
      "不要人为制造温差或按固定比例换水来催产",
      "确认加热、过滤和供氧正常"
    ],
    [
      "少量换入等温除氯水",
      "升温催产"
    ]
  ]
];
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
try{
 for(const [id,locale,required,forbidden] of testCases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  try{
   await page.goto(base+(locale==='en'?'/care/':'/zh/care/')+id,{waitUntil:'domcontentloaded',timeout:19000});
   const next=page.getByRole('button',{name:/^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/});
   await next.waitFor({timeout:17000});
   for(let i=0;i<3;i++)await next.click();
   const warning=page.locator('[data-care-step-warning]');
   assert.equal(await warning.count(),1,id+locale+' one warning');
   const text=await warning.innerText();
   for(const phrase of required)assert.ok(text.includes(phrase),id+' '+locale+' missing exact canonical text '+phrase+'; actual='+text.slice(0,700));
   for(const phrase of forbidden)assert.ok(!text.includes(phrase),id+' '+locale+' forbidden generic/wrong treatment '+phrase);
   if(locale==='en')assert.doesNotMatch(text,/[\u3400-\u9fff]/,id+' mixed-language warning');
   assert.deepEqual(errors,[],id+' page errors');
   console.log('PASS '+id+' '+locale);
  }finally{await page.close()}
 }
 console.log('CARE_SIX_NEW_HIGH_RISK_WARNING_BROWSER=PASS 12/12');
}finally{await browser.close()}
