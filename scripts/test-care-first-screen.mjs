import fs from 'node:fs';
// Updated product decision 2026-10-31: Care is a browsable illustrated
// knowledge hierarchy, not a second interactive diagnosis/stepper flow.
// Runtime browser tests additionally prove that the old controls aren't rendered.
const source=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
const checks=[
 [source.includes('data-care-first-screen'), 'detail must retain actionable first-screen text'],
 [source.includes('data-care-static-guide'), 'all articles must render a readable guide'],
 [source.includes('data-care-static-step'), 'all current guide steps should be visible'],
 [source.includes('showInteractiveCareGuideModules = false'), 'old diagnosis and stepper UI must stay disabled'],
 [source.includes('isCareGuideStepImageApprovedForDisplay(topic.id,index)'), 'retired unsafe illustrations must remain hidden'],
 [source.includes('data-care-action-execution-status'), 'source execution-review state must remain visible'],
 [source.includes('getProcedureObservation(topic)'), 'post-action observation should be maintained'],
 [source.includes('careGuide.avoidActions.slice(0,2)'), 'read-only guide still shows warnings'],
 [source.includes('data-care-references'), 'source links remain available'],
 [source.includes('className="h-[64px] w-[64px] shrink-0'), 'mobile cover must remain secondary to instructions'],
];
const failed=checks.filter(([ok])=>!ok);
if(failed.length){for(const [,why] of failed)console.error('FAIL:',why);process.exit(1);}
console.log('CARE_READONLY_FIRST_SCREEN=PASS static steps, source gate, withheld images, warning and references');
