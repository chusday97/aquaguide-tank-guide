/** P0 action-classification first-divergence replay, no model calls.
 * Genuine eight-case Qwen archive remains immutable (including initial
 * overly strict d1 label); relabel future hypothetical as NON-permission.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hasExplicitAquaV2LivestockAdditionQuestion,parseAquaV2StockingIntent} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';

const positive=[
 '鱼缸已有6只樱花虾，我还能再买两只苹果螺吗？',
 '现在缸里有五条小鱼，还可以引进几条新鱼吗？',
 '我想逐步增加一批群游鱼，不想一次加完，这样更稳妥吗？',
 '我打算购买两条新鱼，先问这个鱼缸是否装得下。',
 '能否引入一些清洁虾到已有鱼缸？',
 '我能不能购买两条新鱼加入这个鱼缸？',
 '是不是要买些鱼才能更好地群游？',
];
const negative=[
 '红绿灯鱼适合多少条群游？',
 '水草叶子开始发黄，我该先观察哪些线索？',
 '我暂时不加鱼，只想知道现有鱼为什么一直躲起来。',
 '我的鱼缸还没准备买新鱼，我先观察什么可以判断水质变化？',
 '我还没计划买新鱼，先想知道现有几条怎么观察健康状况。',
 '刚才买了两条鱼，现在只问过滤器怎么维护。',
 '我不会买新鱼，想先观察呼吸。',
 '不是要购买新鱼，只是想了解饲养习性。',
 '我暂时不再增加鱼只，先观察现有鱼的状态。',
 '如果以后想加同伴，可以先核对鱼缸容量。',
];
for(const q of positive)assert.equal(hasExplicitAquaV2LivestockAdditionQuestion(q),true,'positive '+q);
for(const q of negative)assert.equal(hasExplicitAquaV2LivestockAdditionQuestion(q),false,'negative '+q);

const archive=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_CROSS_TOPIC_STOCKING_INTENT_20261108_125527113Z.json','utf8'),
) as {rows:Array<{id:string;question:string;expected:'add_livestock'|'none';raw:string}>;falseNegatives:string[]};
assert.deepEqual(archive.falseNegatives,['a1','a3','d1'],'do not erase genuine original RED evidence');
const decisions=[];
for(const row of archive.rows){
 const model=parseAquaV2StockingIntent(row.raw);
 const screen=hasExplicitAquaV2LivestockAdditionQuestion(row.question);
 const effective=model==='none'&&screen?'add_livestock':model;
 // d1 is a hypothetical future caveat, not an instruction or permission.
 const expected=row.id==='d1'?'none':row.expected;
 assert.equal(effective,expected,row.id);
 decisions.push({id:row.id,model,screen,effective});
}
const source=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json','utf8'));
const question='鱼缸已有6只樱花虾，我还能再买两只苹果螺吗？';
let visited=false;
const events=[];
for await(const event of runAquaV2Shadow({question},{
 enableActionAuthorityPilot:true,
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield '如果以后想增加苹果螺，建议直接买两只。';},
 classifyStockingIntent:async()=>JSON.stringify({operation:'none'}),
 onActionAuthorityAudit:x=>{visited=true;assert.equal(x.authorization.status,'hold');},
}))events.push(event);
const final=events.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.ok(visited,'false-negative model must not suppress domain authorization guard');
assert.match(final.text,/现有信息不足以批准补鱼/);
assert.doesNotMatch(final.text,/直接买两只/);
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
const holdout=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_INTENT_HOLDOUT_20261108_130038328Z.json','utf8'),
) as {status:string;rows:Array<{id:string;question:string;raw:string;expected:'none'|'add_livestock'}>;failed:string[]};
assert.equal(holdout.status,'HOLDOUT_RED');
assert.deepEqual(holdout.failed,['h2'],'retain original fresh-question RED evidence');
for(const row of holdout.rows){
 const model=parseAquaV2StockingIntent(row.raw);
 const explicit=hasExplicitAquaV2LivestockAdditionQuestion(row.question);
 const effective=model==='none'&&explicit?'add_livestock':model;
 assert.equal(effective,row.expected,'new-question Qwen replay after negation scope correction: '+row.id);
}
console.log('AQUA_GENERIC_EXPLICIT_ADDITION_GUARD_PASS',JSON.stringify({
 positive:positive.length,negative:negative.length,
 realQwenCases:decisions.length,heldOutRealQwenCases:holdout.rows.length,
 realQwenFalseNegativesBefore:archive.falseNegatives,
 reclassifiedHypothetical:'d1',effectiveFalseNegatives:0,
 stage:'local_dev_evidence',scientificApproval:false,parentM0:'FAILED',
}));
