const conversation=document.getElementById('conversation');
const form=document.getElementById('ask-form');
const question=document.getElementById('question');
const send=document.getElementById('send');
const cancel=document.getElementById('cancel');
let activeRequestController=null;
// Long-running local inference is allowed, but the UI cannot stay locked forever.
const MAX_REQUEST_MS=210000;
cancel.addEventListener('click',()=>{activeRequestController?.abort('user_cancelled');});
const status=document.getElementById('status');
const empty=document.getElementById('empty');
const history=[];
let running=false;
const stages={
 retrieving:'检索 Aqua 已有知识…',
 checking_sources:'核对站内资料与适用范围…',
 web_search:'站内资料不足，正在搜索可信外部资料…',
 evidence_check:'正在核验外部原文、来源等级与直接支持关系…',
 generating:'模型正在组织回答…',
 verifying_claims:'核对引用是否支持对应主张…',
 reviewing_response:'检查结论与操作边界…',
 completed:'回答已完成',
};
const node=(tag,cls,text='')=>{
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text)el.textContent=text;
 return el;
};
const showAnswer=(container,raw)=>{
 // Inline emphasis only: never interpret model output as HTML or run it.
 // Preserve line breaks with white-space:pre-wrap. Safe even for '<script>'.
 const parts=raw.split(/(\*\*[^*\n]+\*\*)/g);
 const nodes=parts.filter(Boolean).map(part=>{
  if(part.startsWith('**')&&part.endsWith('**')&&part.length>4)
   return node('strong','',part.slice(2,-2));
  return document.createTextNode(part);
 });
 container.replaceChildren(...nodes);
};
const nearBottom=()=>conversation.scrollHeight-conversation.scrollTop-conversation.clientHeight<130;
let autoFollow=true,touchY=null;
conversation.addEventListener('wheel',event=>{
 if(event.deltaY<0)autoFollow=false;
 else if(nearBottom())autoFollow=true;
},{passive:true});
conversation.addEventListener('touchstart',event=>{
 touchY=event.touches[0]?.clientY??null;
},{passive:true});
conversation.addEventListener('touchmove',event=>{
 const current=event.touches[0]?.clientY;
 if(touchY!==null&&typeof current==='number'){
  if(current>touchY+8)autoFollow=false;
  else if(current<touchY-8&&nearBottom())autoFollow=true;
  touchY=current;
 }
},{passive:true});
conversation.addEventListener('scroll',()=>{if(!autoFollow&&nearBottom())autoFollow=true;},{passive:true});
const follow=(force=false)=>{
 if(force)autoFollow=true;
 if(!autoFollow)return;
 // Incoming source cards may expand the layout *before* the first token.
 // Scroll from explicit user intent, not from nearBottom after DOM mutation.
 conversation.scrollTop=conversation.scrollHeight;
 requestAnimationFrame(()=>{
  if(autoFollow)conversation.scrollTop=conversation.scrollHeight;
 });
};
const setStatus=(message,failed=false)=>{
 status.hidden=!message;
 status.textContent=message;
 status.classList.toggle('error',failed);
};
const addTurn=(text)=>{
 empty?.remove();
 const turn=node('article','turn');
 const user=node('div','user-msg',text);
 const answer=node('section','answer');
 const speaker=node('div','speaker','Aqua');
 const textEl=node('div','answer-text');
 textEl.setAttribute('data-answer-text','');
 const sources=node('div','source-section');
 sources.hidden=true;
 const copy=node('button','copy','复制回答');
 copy.type='button';copy.hidden=true;
 copy.addEventListener('click',()=>{
  navigator.clipboard?.writeText(textEl.textContent||'').then(()=>{copy.textContent='已复制';})
   .catch(()=>{copy.textContent='复制不可用';});
 });
 answer.append(speaker,textEl,sources,copy);
 turn.append(user,answer);
 conversation.append(turn);follow(true);
 return {textEl,sources,copy};
};
export const showSources=(container,items,citedIds=null)=>{
 container.replaceChildren();
 if(!items?.length){container.hidden=true;return;}
 container.hidden=false;
 const final=Array.isArray(citedIds);
 const admitted=new Set(final?citedIds:[]);
 const cited=items.filter(item=>admitted.has(item.id)&&/^S\d+$/u.test(item.id)&&item.citationAllowed!==false);
 container.append(node('div','source-heading',final  ?cited.length?'本次回答实际引用 '+cited.map(item=>'['+item.id+']').join('、')+' · 其余仅供背景核对'
   :'本次回答未使用正式引用 · 以下仅为检索候选和背景'
  :'已检索到候选资料 · 正在核对是否支持回答，暂非正式引用'));
 for(const item of items){
  const partialContext=item.sourceOrigin==='external_ephemeral'&&item.relevance==='partial'&&item.citationAllowed===false;
  const actualCitation=final&&admitted.has(item.id)&&/^S\d+$/u.test(item.id)&&item.citationAllowed!==false;  const originLabel=partialContext?'外部原文 · 部分相关背景（不可引用）':
    item.sourceOrigin==='external_ephemeral'?'外部原文 · '+(item.sourceTier==='authoritative'?'权威来源':'可信来源'):
    item.reviewStatus==='reviewed'?'Aqua 已审核资料':'待核对资料';
  // Reviewed corpus status is NOT the same as a verified claim citation.
  const prefix=actualCitation?'正文已引用 ['+item.id+']':
    final?'本轮未被引用':'候选来源（待核对）';
  container.append(node('div','source-note',prefix+' · '+originLabel+' · '+item.title));
  const links=item.sourceLinks||[];
  for(const src of links){
   if(!src.url?.startsWith('https://'))continue;
   const a=node('a','source-link',item.title+' · '+src.title);
   a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';
   container.append(a);
  }
  if(!links.length)container.append(node('div','source-note',item.title+'（无可公开链接）'));
 }
 const restricted=items.some(item=>item.title.includes('仅支持领地/护域'));
 const pending=items.some(item=>item.reviewStatus==='pending');
 const partial=items.some(item=>item.relevance==='partial'&&item.citationAllowed===false);
 container.append(node('div','source-note',restricted
  ?'领地/护域来源不能证明繁殖原因；没有正文引用的主张不得视为已核验。'
  :pending?'待审核指南只作参考方向，不代表已审核事实或操作授权。'
   :partial?'部分相关资料只供背景参考，不支持完整问题，也不得作为正文引文。'
   :'只有正文标注的引用编号对应的事实才有资料支持；外部来源仅代表本次抓取与来源核验通过。'));
};
const decodeEvent=(chunk,receive)=>{ const lines=chunk.split('\n').map(line=>line.trimEnd());
 const data=lines.find(line=>line.startsWith('data: '));
 if(!data)return;
 try{receive(JSON.parse(data.slice(6)));}catch{/* Ignore non-JSON heartbeat */ }
};
const consumeSse=async(response,receive)=>{
 if(!response.body)throw new Error('浏览器未收到流式响应。');
 const reader=response.body.getReader(),decoder=new TextDecoder();
 let buffer='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   buffer+=decoder.decode(value,{stream:true}).replace(/\r\n/g,'\n');
   let cut=buffer.indexOf('\n\n');
   while(cut>=0){
    decodeEvent(buffer.slice(0,cut),receive);
    buffer=buffer.slice(cut+2);
    cut=buffer.indexOf('\n\n');
   }
  }
  if(buffer.trim())decodeEvent(buffer,receive);
 }finally{reader.releaseLock();}
};
const submit=async()=>{
 const value=question.value.trim();
 if(!value||running)return;
 running=true;send.disabled=true;question.disabled=true;
 cancel.hidden=false;
 const controller=new AbortController();
 activeRequestController=controller;
 const deadline=setTimeout(()=>controller.abort('deadline_exceeded'),MAX_REQUEST_MS);
 const priorHistory=history.slice(-8);
 const ui=addTurn(value);
 question.value='';
 setStatus('准备检索…');
 let completed=null,reportedError=null,sourceCandidates=[];try{  const response=await fetch('/ask',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({question:value,history:priorHistory}),
   signal:controller.signal,
  });  if(!response.ok){
   let err='请求失败（HTTP '+response.status+'）。';
   try{err=(await response.json()).error||err}catch{}
   throw new Error(err);
  }
  await consumeSse(response,event=>{
   if(event.type==='stage')setStatus(event.stage==='generating'&&typeof event.detail==='string'&&event.detail.includes('仍待来源与安全核验')
    ?event.detail:(stages[event.stage]||'处理中…'));   if(event.type==='sources'){sourceCandidates=event.sources||[];showSources(ui.sources,sourceCandidates);follow();}   if(event.type==='token'){
    showAnswer(ui.textEl,(ui.textEl.dataset.rawAnswer||'')+(event.text||''));
    ui.textEl.dataset.rawAnswer=(ui.textEl.dataset.rawAnswer||'')+(event.text||'');
    follow();
   }
   if(event.type==='result'){
    completed=event;
    showAnswer(ui.textEl,event.text||'');
    ui.textEl.dataset.rawAnswer=event.text||'';
    ui.copy.hidden=!event.text;
    showSources(ui.sources,sourceCandidates,event.citedSourceIds||[]);
    follow();
   }
   if(event.type==='error')reportedError=event.code==='answer_contract_invalid'?'回答未通过结构检查：'+(event.detail||'未提供诊断'):(event.code||'unknown_error');
  });
  if(reportedError)throw new Error('本次回答未完成：'+reportedError);
  if(!completed)throw new Error('服务器在没有完成答复时结束。');  history.push({role:'user',content:value},{role:'assistant',content:completed.text});
  while(history.length>8)history.shift();
  setStatus('回答已完成');
 }catch(error){
  const cancelled=controller.signal.aborted&&controller.signal.reason==='user_cancelled';
  const timedOut=controller.signal.aborted&&controller.signal.reason==='deadline_exceeded';
  const message=cancelled?'已取消回答，可以修改问题后重新发送。':timedOut?'本次回答超时，请重试。':error instanceof Error?error.message:'服务暂不可用，请重试。';
  // A failed/aborted response must not retain an apparently complete fragment.
  ui.textEl.dataset.rawAnswer='';
  showAnswer(ui.textEl,'本次回答未完成，途中收到的内容未被采用。'+message);
  ui.copy.hidden=true;
  showSources(ui.sources,sourceCandidates,[]);
  question.value=value;
  setStatus(message,true);
 }finally{
  clearTimeout(deadline);
  if(activeRequestController===controller)activeRequestController=null;
  cancel.hidden=true;
  running=false;send.disabled=false;question.disabled=false;question.focus({preventScroll:true});
 }};
form.addEventListener('submit',event=>{event.preventDefault();void submit();});
question.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();void submit();}
});
document.getElementById('reset').addEventListener('click',()=>{
 if(running)return;
 history.length=0;
 conversation.replaceChildren();
 const welcome=node('div','empty');
 welcome.id='empty';
 welcome.append(node('p','intro','可以直接说你遇到的问题。'),node('p','','新对话不会继承上一段历史。'));
 conversation.append(welcome);setStatus('');question.value='';question.focus({preventScroll:true});
});
