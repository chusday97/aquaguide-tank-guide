import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Captured from actual mobile Care page on 2026-10-29, not assumed from Chinese
// keyword patterns. Regression covers symptom-specific sourced text, no treatment
// or source-review promotion. Final warnings should be short, relevant and actionable.
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
  [
    "care_11",
    "en",
    [
      "If erosion continues toward the fin base",
      "culture and susceptibility testing"
    ],
    [
      "Condition worsens suddenly",
      "gasping at the surface"
    ]
  ],
  [
    "care_11",
    "zh",
    [
      "若鳍缘持续向内腐蚀",
      "培养和药敏"
    ],
    [
      "鱼浮头或水面聚集",
      "少量换入"
    ]
  ],
  [
    "care_14",
    "en",
    [
      "If cloudiness persists or becomes bilateral",
      "culture and susceptibility testing"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_14",
    "zh",
    [
      "若混浊持续不退",
      "培养和药敏"
    ],
    [
      "状态突然变差"
    ]
  ],
  [
    "care_15",
    "en",
    [
      "If water conditions are within the species",
      "skin or gill wet mounts"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_15",
    "zh",
    [
      "如果水质已处于该物种正常范围",
      "皮肤/鳃湿片"
    ],
    [
      "少量换入等温除氯水"
    ]
  ],
  [
    "care_23",
    "en",
    [
      "If lesions persist, spread, ulcerate, or hemorrhage",
      "fresh wet mount or scrape"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_23",
    "zh",
    [
      "病灶持续、扩散或伴随溃疡",
      "湿片/刮片"
    ],
    [
      "鱼浮头或水面聚集"
    ]
  ],
  [
    "care_27",
    "en",
    [
      "If both eyes are affected",
      "aquatic-veterinary examination"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_27",
    "zh",
    [
      "若双眼同时突出",
      "湿片、培养"
    ],
    [
      "再决定是否药浴"
    ]
  ],
  [
    "care_31",
    "en",
    [
      "If water quality is stable but fry continue",
      "Do not default to salt"
    ],
    [
      "Condition worsens suddenly"
    ]
  ],
  [
    "care_31",
    "zh",
    [
      "如果水质已稳定但幼鱼仍持续夹尾",
      "不要因为怀疑三代虫就默认加盐"
    ],
    [
      "少量换入等温除氯水"
    ]
  ]
];
const browser=await chromium.launch({headless:true});
try{
 for(const [id,locale,required,forbidden] of cases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+(locale==='en'?'/care/':'/zh/care/')+id,{waitUntil:'domcontentloaded',timeout:20000});
   const next=page.getByRole('button',{name:/^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/});
   await next.waitFor({timeout:15000});
   for(let i=0;i<3;i++)await next.click();
   const warning=page.locator('[data-care-step-warning]');
   assert.equal(await warning.count(),1,id+' '+locale+': missing recheck warning');
   const text=await warning.innerText();
   for(const phrase of required)assert.ok(text.includes(phrase),id+' '+locale+': missing canonical recheck text: '+phrase+'; actual '+text.slice(0,500));
   for(const phrase of forbidden)assert.ok(!text.includes(phrase),id+' '+locale+': inappropriate generic/treatment warning: '+phrase);
   if(locale==='en')assert.doesNotMatch(text,/[\u3400-\u9fff]/,id+' English warning must not leak Chinese');
   assert.deepEqual(errors,[],id+' '+locale+' page errors');
   console.log('PASS warning '+id+' '+locale);
  }finally{await page.close()}
 }
 console.log('CARE_BILINGUAL_6_WARNING_BROWSER=PASS (12/12)');
}finally{await browser.close()}
