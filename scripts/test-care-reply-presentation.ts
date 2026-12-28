import assert from 'node:assert/strict';
import { parseCareAnswer, distinctCareActions, splitCareEmphasis } from '../src/components/care/care-answer-presentation';
const output=parseCareAnswer('结论：先加强供氧。\n\n原因：\n• 溶氧不足或水质异常可能引起浮头（care:care_09:summary）。\n\n下一步：\n• 保持过滤和气泵运行（care:care_09:immediate:3）。\n• 尽快检查氨、亚硝酸盐和水温。\n\n追问：水温是多少？');
assert.equal(output.conclusion,'先加强供氧。');
assert.equal(output.reasons.length,1);
assert.ok(!output.reasons[0].includes('care:care_'),'source identity should remain internal');
assert.equal(output.steps.length,2);
assert.match(output.steps[0],/过滤和气泵运行/);
assert.match(output.steps[1],/检查氨、亚硝酸盐和水温/);
assert.equal(output.followUp,'水温是多少？');
const plain=parseCareAnswer('问答服务暂时不可用，请重试。');
assert.equal(plain.conclusion,'问答服务暂时不可用，请重试。');
assert.equal(plain.steps.length,0,'cannot invent next actions');
const natural='鼠鱼换缸后躲藏但吃东西时出来，可能与新环境适应有关。具体原因不能只凭躲藏确认。观察呼吸和摄食的变化，再决定是否检查水质。';
const parsedNatural=parseCareAnswer(natural);
assert.equal(parsedNatural.conclusion,'鼠鱼换缸后躲藏但吃东西时出来，可能与新环境适应有关。');
assert.deepEqual(parsedNatural.reasons,[
 '具体原因不能只凭躲藏确认。','观察呼吸和摄食的变化，再决定是否检查水质。',
]);
assert.equal(parsedNatural.unlabeled,true);
assert.deepEqual(parsedNatural.steps,[],'presentation must not invent actions');
assert.equal(parsedNatural.conclusion+parsedNatural.reasons.join(''),natural,
 'display split must preserve original model wording');
assert.deepEqual(splitCareEmphasis('先**观察呼吸**，不要凭感觉断定。'),[
 {text:'先',strong:false},{text:'观察呼吸',strong:true},{text:'，不要凭感觉断定。',strong:false},
]);
const actions=distinctCareActions([
 {type:'open_care',label:'打开',careGuideId:'care_09'},
 {type:'open_care',label:'打开',careGuideId:'care_09'},
 {type:'open_care',label:'打开',careGuideId:'care_04'},
 {type:'open_species',label:'看物种',speciesId:'sp_0021'},
 {type:'none',label:'无'},
]);
assert.deepEqual(actions.map(x=>x.type),['open_care','open_species']);
console.log('CARE_REPLY_PRESENTATION_PASS direct decision first, numbered actions, no technical IDs, optional followup, duplicate CTA suppressed');
