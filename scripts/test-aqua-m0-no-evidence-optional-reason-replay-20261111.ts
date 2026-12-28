import assert from 'node:assert/strict';
import {auditAquaGeneralFallback,renderAquaGeneralFallback,salvageAquaGeneralFallback}
 from './aqua-rag-m0-general-model-fallback';
const q='我的10加仑鱼缸开了四周，水反复发浑，两次换水后又浑，怎么判断？';
const intent={task:'diagnosis' as const,subjectQuote:'水反复发浑',
 target:'区分浑浊原因',searchTerms:['浑浊']};
const validated={
 task:'diagnosis',questionAnchor:'水反复发浑',
 directAnswer:'仅凭这次水反复发浑，还不能确定真正的原因。',
 explanation:'',nextCheck:'观察水体是均匀发白还是主要有悬浮颗粒。',followUp:null,
};
const audit=auditAquaGeneralFallback(JSON.stringify(validated),q,intent);
assert.equal(audit.approved,true);
assert.doesNotMatch(renderAquaGeneralFallback(audit.draft!),/原因：/u);
assert.match(renderAquaGeneralFallback(audit.draft!),/下一步：/u);
assert.equal(auditAquaGeneralFallback(JSON.stringify({...validated,nextCheck:null}),q,intent).approved,false);
const bad={
 ...validated,directAnswer:'反复浑水通常源于硝化系统未稳定，要停止换水。',
 nextCheck:'观察水体浑浊物的形态：是悬浮颗粒还是絮状沉淀。',
};
const reject=auditAquaGeneralFallback(JSON.stringify(bad),q,intent);
assert.equal(reject.approved,false);
const rescued=salvageAquaGeneralFallback(JSON.stringify(bad),q,intent);
assert.equal(rescued.approved,true,'safe check may survive an unsafe causal Qwen draft');
const rendered=renderAquaGeneralFallback(rescued.draft!);
assert.match(rendered,/仅凭「水反复发浑」还不能确定具体原因/u);
assert.match(rendered,/观察水体浑浊物的形态/u);
assert.doesNotMatch(rendered,/硝化系统未稳定|停止换水|原因：/u);
assert.equal(salvageAquaGeneralFallback(JSON.stringify({...bad,nextCheck:'直接添加除藻剂。'}),q,intent).approved,false);// Exact shape observed in a real Qwen attempt which previously reached
// V2_PREVIEW_FAILED. The later 'or add fish' clause must be discarded.
const realQwenRepair={...bad,
 directAnswer:'新缸运行四周后换水仍浑浊，可能源于硝化系统尚未稳定、生物负载与水体体积不匹配，或存在物理性悬浮物未沉降；在未确认浑浊物具体形态前无法断定单一成因。',
 nextCheck:'核对近期是否更换过滤棉或添加新鱼/蛙，回顾已有记录中浑浊物的视觉特征（如颗粒状、絮状或油膜），并确认过滤泵与生化滤材的当前运行状态。',
};
const recovered=salvageAquaGeneralFallback(JSON.stringify(realQwenRepair),q,intent);
assert.equal(recovered.approved,true,'frozen real Qwen cloudy water repair must produce bounded answer');
assert.match(renderAquaGeneralFallback(recovered.draft!),/核对近期是否更换过滤棉/u);
assert.doesNotMatch(renderAquaGeneralFallback(recovered.draft!),/硝化系统尚未稳定|添加新鱼|原因：/u);
// Real cross-domain case: the model invents unsourced mechanisms, but its
// read-only observation has a fronted time/light qualifier. Strip the qualifier
// rather than return a generic 500 or accept the unreviewed biological claim.
const qualifierHeavy={...bad,
 directAnswer:'新缸运行四周仍浑浊，通常源于硝化系统未稳定，当前水体生物负载已超载，立即停止换水。',
 nextCheck:'静置24小时后，在光线充足处观察水体是否出现白色悬浮颗粒、缸壁是否有白色菌膜，以及鱼只游动姿态是否呆滞。'
};
const boundedReal=salvageAquaGeneralFallback(JSON.stringify(qualifierHeavy),q,intent);
assert.equal(boundedReal.approved,true,'read-only observation after an unsourced time qualifier must survive');
const boundedText=renderAquaGeneralFallback(boundedReal.draft!);
assert.match(boundedText,/观察水体是否出现白色悬浮颗粒/u);
assert.doesNotMatch(boundedText,/静置24小时|硝化系统未稳定|超载|立即停止换水/u);
console.log('AQUA_EMPTY_CAUSE_SOURCE_GAP_DYNAMIC_READONLY_RECOVERY_PASS',{safe:rendered,sourceCount:0,expertSignoff:false});
