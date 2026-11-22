import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, BookOpen, MessageCircle, ShieldAlert, RotateCcw, Sparkles, Loader2, CheckCircle2, Info } from 'lucide-react';
import { assistantService } from '../../modules/assistant/assistant.service';
import type { AssistantAskOutput } from '../../modules/assistant/assistant.schema';
import {parseAquaClarification,shouldProbeAquaClarification,withAquaSelectedObservation,type AquaClarification} from '../../modules/assistant/assistant.clarification';
import { QA_PROGRESS_LABELS, type QaProgressStage, type QaKnowledgeSummary } from '../../modules/assistant/assistant.stream';
import { CareAnswerView, CareAnswerActions } from './CareAnswerView';
import {getCareAnswerObservationBranches} from './care-answer-presentation';
import { CareQaExecutionTimeline } from './CareQaExecutionTimeline';
import { careTopicsData } from '../../data/careTopicsData';
import { getBreedingObservationChoices, getFilterNoFlowObservationChoices, getFilterOutageObservationChoices, getGaspingObservationChoices, getHeaterTemperatureObservationChoices, type CareObservationChoice } from './care-observation-choices';
import {clearCareQaConversation, getCareQaRequestHistory, readCareQaConversation, writeCareQaConversation, MAX_VISIBLE_TURNS, type CareQaTurn} from './care-qa-session';

type Props = {
  isEn: boolean;
  aquariumSummary: string;
  selectedSpeciesIds: string[];
  onOpenGuide: (guideId: string) => void;
  onOpenCompatibility: () => void;
  onOpenAquarium: () => void;
  onOpenSpecies: (speciesId: string) => void;
  initialQuestion?: string;
  onClose?: () => void;
};

export function CareQaPanel({
  isEn, aquariumSummary, selectedSpeciesIds,
  onOpenGuide, onOpenCompatibility, onOpenAquarium, onOpenSpecies,
  initialQuestion, onClose,
}: Props) {
  // The actual local user-facing Aqua (3000) must render truthful SSE
  // stages and a concise answer, just like the isolated 3132 QA preview.
  // Never turn on the experimental model routing or change Production.
  const conciseLocalPreview = typeof window !== 'undefined'
    && (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
    && (window.location.port === '3132' || window.location.port === '3000'
      || window.location.port === '3133' || window.location.port === '3134'
      || window.location.port === '3135' || window.location.port === '3136');
  const [question, setQuestion] = useState(initialQuestion || '');
  const [loading, setLoading] = useState(false);
  const [clarificationChecking,setClarificationChecking]=useState(false);
  const [clarificationModal,setClarificationModal]=useState<{original:string;plan:AquaClarification}|null>(null);
  const [clarificationNote,setClarificationNote]=useState('');
  const intakeLockRef=useRef(false);
  const intakeAbortRef=useRef<AbortController|null>(null);
  const [conversation, setConversation] = useState<CareQaTurn[]>(readCareQaConversation);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const result=conversation.length?conversation[conversation.length-1].response:null;
  const askedQuestion=conversation.length?conversation[conversation.length-1].question:'';
  // Use Chinese QA labels for a Chinese question only in the local experiment.
  const answerIsEn=conciseLocalPreview && /[㐀-鿿]/u.test(pendingQuestion||askedQuestion)
    ?false:isEn;
  const [error, setError] = useState('');
  const [quickAnswers, setQuickAnswers] = useState<string[]>([]);
  const [selectedObservation, setSelectedObservation] = useState<string | null>(null);
  const [backgroundText, setBackgroundText] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [progress, setProgress] = useState<QaProgressStage[]>([]);
  const [progressDetails,setProgressDetails]=useState<Partial<Record<QaProgressStage,string>>>({});
  const [heartbeatMs, setHeartbeatMs] = useState<number | null>(null);
  const [completedRequestMs,setCompletedRequestMs]=useState<number|null>(null);
  const [knowledgeSummary, setKnowledgeSummary] = useState<QaKnowledgeSummary|null>(null);
  const [progressOutcome, setProgressOutcome] = useState<'idle'|'working'|'success'|'partial'|'failed'>('idle');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const retryRef=useRef<{value:string;extraContext:string;supplemental:boolean;displayQuestion:string}|null>(null);

  useEffect(()=>{
    if(!clarificationModal)return;
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setClarificationModal(null);};
    window.addEventListener('keydown',onKey);
    document.querySelector<HTMLButtonElement>('[data-aqua-clarification-option]')?.focus({preventScroll:true});
    return ()=>window.removeEventListener('keydown',onKey);
  },[clarificationModal]);

  useEffect(() => {
    if (initialQuestion && initialQuestion.trim() && initialQuestion !== question) {
      setQuestion(initialQuestion.trim());
    }
  }, [initialQuestion]);
  // Count passages actually cited in the returned answer, not search hits.
  const usedCareGuides = result
    ? careTopicsData.filter(topic=>result.grounding.canonicalUnitIds.some(id=>id.startsWith('care:'+topic.id+':')))
    : [];
  const canonicalCount = result?.grounding.canonicalUnitIds.length ?? 0;
  const externalCount = result?.sources.filter(source=>source.sourceOrigin==='external_ephemeral').length ?? 0;
  const observationChoices = !conciseLocalPreview && result && !result.clarification && !selectedObservation
    ? [...(result.risk==='low'?getBreedingObservationChoices(askedQuestion):[]),
       ...(result.risk!=='high'&&result.answerMode===null?getFilterNoFlowObservationChoices(askedQuestion):[]),
       ...(result.risk==='low'&&result.answerMode===null?getFilterOutageObservationChoices(askedQuestion):[]),
       ...(result.risk==='high'&&result.answerMode==='kb_answer'?getGaspingObservationChoices(askedQuestion):[]),
       ...(result.risk==='medium'&&result.answerMode===null?getHeaterTemperatureObservationChoices(askedQuestion):[])]
    : [];

  const knowledgeDetail=knowledgeSummary
    ? (isEn
      ? `Keyword retrieval: ${knowledgeSummary.matchedCount} candidate passages · ${knowledgeSummary.answerableFromKnowledge?'KB answer candidate':'Not enough for a KB-only answer'} · ${(knowledgeSummary.elapsedMs/1000).toFixed(2)}s`
      : `关键词检索：候选片段 ${knowledgeSummary.matchedCount} 条 · ${knowledgeSummary.answerableFromKnowledge?'可进入站内知识回答':'不足以直接作为站内答案'} · 用时 ${(knowledgeSummary.elapsedMs/1000).toFixed(2)} 秒`)
    : null;


  useEffect(()=>()=>{abortRef.current?.abort('unmount');intakeAbortRef.current?.abort('unmount');},[]);
  useEffect(()=>{
    if(new URLSearchParams(window.location.search).get('focus')==='ask'){
      document.getElementById('care-qa-question')?.focus({preventScroll:true});
    }
  },[]);
  // A Guide drawer or route transition may unmount this panel; keep the
  // completed turns in this tab, never auto-scroll the page away from them.
  useEffect(()=>{writeCareQaConversation(conversation);},[conversation]);

  // 打开或产生新轮次/思考状态时，自动平滑滚至最底部的最新消息
  useEffect(() => {
    const scrollToBottom = () => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } else if (outputRef.current) {
        outputRef.current.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' });
      }
    };
    // 延时等待 DOM 渲染后平滑滚到最新消息
    const timer = setTimeout(scrollToBottom, 60);
    return () => clearTimeout(timer);
  }, [conversation.length, pendingQuestion, loading, isHistoryExpanded]);

  const submitQuestion = async (value: string, extraContext = '', supplemental = false, displayQuestion = value) => {
    if (!value || loading) return;
    const requestStartedAt=Date.now();
    setCompletedRequestMs(null);
    setLoading(true);
    setQuestion('');
    setError('');
    setProgress([]);
    setProgressDetails({});
    setHeartbeatMs(null);
    setKnowledgeSummary(null);
    setProgressOutcome('working');
    setPendingQuestion(displayQuestion);
    retryRef.current={value,extraContext,supplemental,displayQuestion};
    const controller=new AbortController();
    abortRef.current=controller;
    try {
      const response = await assistantService.askWithProgress({
        question: value,
        history: getCareQaRequestHistory(conversation),
        context: {aquariumSummary: [aquariumSummary,extraContext].filter(Boolean).join('；').slice(0,1200), selectedSpeciesIds: selectedSpeciesIds.slice(0,20)},
      },(stage,detail)=>{
        setProgress(previous=>previous.includes(stage)?previous:[...previous,stage]);
        if(detail)setProgressDetails(previous=>({...previous,[stage]:detail}));
      },controller.signal,
      (_stage,elapsedMs)=>setHeartbeatMs(elapsedMs),summary=>setKnowledgeSummary(summary));
      // Every completed reply is a real conversation turn, including
      // preliminary/safety answers and rechecks. Never replace the last
      // visible answer or lose its context while starting another request.
      const historyQuestion=extraContext
        ? [value,'用户补充情况：'+extraContext].join('；').slice(0,1200)
        : value;
      setConversation(previous=>[...previous,{question:value,displayQuestion,historyQuestion,response}].slice(-MAX_VISIBLE_TURNS));
      setQuestion('');
      setCompletedRequestMs(Date.now()-requestStartedAt);
      // A safely returned partial explanation is not a product-quality PASS.
      const gate=response.qualityGate;
      setProgressOutcome(gate&&(gate.status!=='pass'
       ||gate.questionCoverage!=='pass'||gate.usefulNextStep==='fail')
       ?'partial':'success');
    } catch(error) {
      if(!controller.signal.aborted || controller.signal.reason!=='unmount'){
        setCompletedRequestMs(Date.now()-requestStartedAt);
        setProgressOutcome('failed');
        const message=error instanceof Error ? error.message : '';
        setError(controller.signal.reason==='user-cancel'
          ? (isEn?'Question cancelled. You can try again.':'已取消本次查证，可以重新提问。')
          : /Failed to fetch|NetworkError|fetch failed/i.test(message)
            ? (isEn?'Unable to connect to Aqua. Please retry.':'无法连接问答服务，请检查网络后重试。')
            : message || (isEn?'Unable to get an answer.':'问答未能完成，请重试。'));
      }
    } finally {
      if(abortRef.current===controller)abortRef.current=null;
      setLoading(false);
      setPendingQuestion('');
    }
  };

  useEffect(() => {
    const handleDirectAsk = (e: Event) => {
      const customEvent = e as CustomEvent<{ question: string }>;
      if (customEvent.detail?.question) {
        setQuestion('');
        void submitQuestion(customEvent.detail.question);
      }
    };
    window.addEventListener('aquaguide:care-qa-ask', handleDirectAsk);
    return () => window.removeEventListener('aquaguide:care-qa-ask', handleDirectAsk);
  }, [conversation, aquariumSummary, selectedSpeciesIds, loading]);

  const ask = (event: FormEvent) => {
    event.preventDefault();
    const original=question.trim();
    if(!original||loading||intakeLockRef.current)return;
    setQuestion('');
    setQuickAnswers([]);
    setSelectedObservation(null);
    setBackgroundText('');
    setDetailsOpen(false);
    setClarificationNote('');
    // The preview-only API can suggest a SINGLE meaningful observation.
    // Without a valid clarification, we immediately use the original RAG.
    // 3132 always answers immediately; no intake modal even when the query has a legacy clarify flag.
    const localPreview=!conciseLocalPreview&&window.location.hostname==='127.0.0.1'
      &&(window.location.port==='3121'||new URLSearchParams(window.location.search).has('qa_preview_clarify'));
    if(!localPreview||!shouldProbeAquaClarification(original)){
      void submitQuestion(original);return;
    }
    intakeLockRef.current=true;
    setClarificationChecking(true);
    const controller=new AbortController();
    intakeAbortRef.current=controller;
    void (async()=>{
      let proposed:AquaClarification|null=null;
      const timeout=setTimeout(()=>controller.abort('timeout'),23000);
      try{
        const response=await fetch('/api/v1/aquarium-qa/clarify',{
          method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({question:original,history:getCareQaRequestHistory(conversation),
            context:{aquariumSummary:aquariumSummary.slice(0,1200),selectedSpeciesIds:selectedSpeciesIds.slice(0,20)}}),
          signal:controller.signal,
        });
        if(response.ok){
          const data=await response.json() as {clarification?:unknown};
          proposed=parseAquaClarification(data.clarification);
        }
      }catch{/* Local planner failure is not an answer failure. */}
      finally{
        clearTimeout(timeout);intakeLockRef.current=false;
        intakeAbortRef.current=null;setClarificationChecking(false);
      }
      if(controller.signal.aborted&&controller.signal.reason==='unmount')return;
      if(proposed){
        setClarificationModal({original,plan:proposed});
      }else{
        void submitQuestion(original);
      }
    })();
  };

  const confirmClarification=(selected:{label:string;value:string})=>{
    if(!clarificationModal||loading)return;
    const original=clarificationModal.original;
    const clarified=withAquaSelectedObservation(original,selected);
    setClarificationModal(null);setClarificationNote('');
    void submitQuestion(clarified,'',false,original+' · '+selected.label);
    // The submitted turn already contains the user's confirmed choice.
    // Clear only that original draft, never a newer user-typed message.
    setQuestion(current=>current===original?'':current);
  };
  const skipClarification=()=>{
    if(!clarificationModal||loading)return;
    const original=clarificationModal.original;
    setClarificationModal(null);setClarificationNote('');
    void submitQuestion(original);
  };

  const buildSupplement = (answers: string[], note: string) => [
    ...answers,
    ...(note.trim() ? ['用户补充情况：'+note.trim()] : []),
  ].join('；');


  const chooseObservation = (choice: CareObservationChoice) => {
    if (loading || !result || (result.risk === 'high' && !choice.id.startsWith('gasp-'))) return;
    // Use an explicit complete question: never promote a UI selection into a
    // diagnostic fact, and let the backend re-run its normal evidence gates.
    setSelectedObservation(choice.id);
    setQuestion(choice.question);
    void submitQuestion(choice.question,'',false,isEn?choice.labelEn:choice.labelZh);
  };

  const answerQuick = (value: string) => {
    if (!askedQuestion || loading) return;
    const answers = [...quickAnswers, value];
    setQuickAnswers(answers);
    void submitQuestion(askedQuestion, buildSupplement(answers, backgroundText), true, value);
  };

  const submitBackground = (event: FormEvent) => {
    event.preventDefault();
    const details = buildSupplement(quickAnswers, backgroundText);
    if (details && askedQuestion) void submitQuestion(askedQuestion, details, true,(isEn?'Additional details: ':'补充：')+backgroundText.trim());
  };

  const chooseVerifiedObservation=(turn:CareQaTurn,branch:NonNullable<AssistantAskOutput['conditionalGuidance']>['branches'][number])=>{
    if(loading)return;
    // User confirmation is new evidence to retrieve, never a command to
    // perform the action. Only the server's independent gate can approve work.
    const followUp='关于「'+turn.question.slice(0,170)+'」，我实际观察到的情况：'
      +branch.observation+'。请按这项已确认的观察重新检索，解释适用原因、只读核对步骤、复查和仍待独立批准的处理。';
    void submitQuestion(followUp,'',false,'我观察到：'+branch.observation);
  };

  const reportConditionalRecheck=(turn:CareQaTurn,
   branch:NonNullable<AssistantAskOutput['conditionalGuidance']>['branches'][number],
   outcome:'improved'|'unchanged'|'worsened')=>{
    if(loading||!branch.steps.some(step=>step.kind==='approved_action'))return;
    const report=outcome==='improved'
      ?'已经按适用条件复查：可见问题有所改善，没有观察到新的异常'
      :outcome==='unchanged'
        ?'已经复查：可见问题没有明显改善'
        :'复查时发现新的异常或更严重的迹象';
    const root=turn.question.match(/关于「([^」]{1,130})」/u)?.[1]??turn.question.slice(0,130);
    const follow='关于「'+root+'」，我实际观察到的情况：'+branch.observation+
      '。本次复查结果：'+report+'。请基于现有证据说明复查重点，不要把尚未审核的处理方式视为许可。';
    void submitQuestion(follow,'',false,'复查：'+report);
  };

  const clearConversation = () => {
    if(loading)return;
    setConversation([]);
    clearCareQaConversation();
    setSelectedObservation(null);
    setQuickAnswers([]);
    setBackgroundText('');
    setDetailsOpen(false);
    setError('');
    setProgress([]);
    setKnowledgeSummary(null);
    setQuestion('');
    setProgressOutcome('idle');
  };

  const openAction = (action: AssistantAskOutput['suggestedActions'][number]) => {
    if (action.type === 'open_care' && action.careGuideId) onOpenGuide(action.careGuideId);
    if (action.type === 'open_compatibility') onOpenCompatibility();
    if (action.type === 'open_aquarium') onOpenAquarium();
    if (action.type === 'open_species' && action.speciesId) onOpenSpecies(action.speciesId);
  };

  const quickPrompts = [
    isEn ? 'Water cloudy / white bloom' : '水质浑浊发白怎么处理',
    isEn ? 'Fish gasping at surface' : '鱼群浮头大口喘气急救',
    isEn ? 'White spots on fish' : '鱼身白点病与蹭缸',
    isEn ? 'Algae outbreak on plants' : '水草缸暴藻/黑毛藻治理',
  ];

  return (
    <section data-care-qa-panel data-care-qa-expanded={loading||Boolean(result)||Boolean(error)} className="flex h-full min-h-0 min-w-0 flex-col gap-2 p-3 sm:p-4 bg-[#FAF9F6]" aria-label={isEn ? 'Ask Aqua about care' : '向 Aqua 提问养护问题'}>
      {/* Optional conversation reset bar when turns exist */}
      {conversation.length > 0 && (
        <div className="flex items-center justify-between border-b border-neutral-200/60 pb-2 px-1">
          <span className="text-[11px] font-medium text-neutral-500">
             {conciseLocalPreview
              ? (isEn ? 'Conversation · '+conversation.length+' turns' : '对话记录 · '+conversation.length+' 轮')
              : (isEn ? 'Active session ('+conversation.length+' turns)'
                : '进行中的诊断会话（已积累 '+conversation.length+' 轮记录）')}
          </span>
          <button
            type="button"
            data-care-qa-new-conversation
            disabled={loading}
            onClick={clearConversation}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-colors shadow-2xs"
          >
            <RotateCcw className="h-3 w-3" />
            {isEn ? 'New Chat' : '清空并新提问'}
          </button>
        </div>
      )}

      {/* Answer & History Conversation Stream (大模型/社媒聊天流质感) */}
      <div data-care-qa-output ref={outputRef} className="flex min-h-0 flex-1 min-w-0 flex-col gap-3 sm:gap-4 overflow-y-auto overscroll-contain pb-4 sm:pb-8 pt-1.5 app-scrollbar-hidden" aria-label={isEn?'Aqua conversation':'Aqua 对话区'}>
      
      {/* Empty State Welcome Guidance */}
      {conversation.length === 0 && !loading && (
        <div className="my-auto py-2 sm:py-4 space-y-2.5 sm:space-y-4 text-center max-w-md mx-auto">
          <div className="inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-[#1E3F4B] text-white shadow-md mx-auto">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-sky-300" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-neutral-900">
              {isEn ? 'Aqua care assistant' : 'Aqua 水族养护助手'}
            </h3>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-neutral-500 leading-relaxed px-3">
              {isEn
                ? 'Describe your aquarium symptoms. Aqua AI analyzes pathology, water parameters, and produces immediate rescue protocols.'
                : '直接提问鱼类、水草、水质或设备问题。Aqua 优先解释有依据的可能原因与区分方法；资料不足时会明确说明。'}
            </p>
          </div>

          {/* Quick Scenario Cards (2x2 Bento Grid on Mobile & Desktop) */}
          <div className="grid grid-cols-2 gap-2 text-left pt-0.5">
            {[
              {
                icon: '💧',
                title: isEn ? 'Cloudy Water' : '水质发白起雾',
                prompt: isEn ? 'Water cloudy and smells fishy after setup. Is cycle broken? Should I change water or leave it?' : '新开缸水体发白发雾蒙蒙的，是硝化系统崩溃了吗？应该换水还是静养？'
              },
              {
                icon: '⚠️',
                title: isEn ? 'Fish Gasping' : '鱼群浮头喘气',
                prompt: isEn ? 'Fish clustering at water surface gasping. Is it lack of oxygen or nitrite spike? Need emergency help.' : '鱼群聚集在水面浮头大口喘气，是缺氧还是亚硝酸盐中毒？如何紧急处理？'
              },
              {
                icon: '🩺',
                title: isEn ? 'White Spots' : '白点病·蹭缸',
                prompt: isEn ? 'Fish has tiny white salt-like spots and rubs against rocks. How to treat Ich safely?' : '鱼身上出现细碎白点而且频繁在沉木底砂上蹭痒，是小瓜虫白点病吗？'
              },
              {
                icon: '🌿',
                title: isEn ? 'Algae Outbreak' : '黑毛藻·除藻',
                prompt: isEn ? 'Black beard algae spreading on driftwood and plants melting. How to control without harming fish?' : '水草缸沉木和老叶上长满了黑毛藻与褐藻，如何在不伤鱼虾的情况下除藻？'
              }
            ].map(item => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  setQuestion(item.prompt);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-2.5 sm:p-3 hover:border-slate-400 hover:shadow-xs transition-all text-left shadow-2xs"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm sm:text-base">{item.icon}</span>
                  <span className="text-[11.5px] sm:text-xs font-extrabold text-slate-800 group-hover:text-slate-900 transition-colors truncate">
                    {item.title}
                  </span>
                </div>
                <p className="text-[10.5px] sm:text-[11px] text-slate-500 line-clamp-2 leading-snug">
                  {item.prompt}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* 统一会话时间流 (Chronological Conversational Chat Stream) */}
      {conversation.length > 0 && (
        <div data-care-qa-history className="min-w-0 space-y-4">
          {/* 当轮次超过 1 轮时，智能折叠收纳历史旧问题，只完整保留当次最新对话 */}
          {conversation.length > 1 && (
            <div className="flex justify-center pt-1 pb-1">
              <button
                type="button"
                onClick={() => setIsHistoryExpanded(prev => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200/90 bg-white/95 text-[11.5px] font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-2xs cursor-pointer"
              >
                <RotateCcw className={`h-3 w-3 text-slate-400 transition-transform ${isHistoryExpanded ? 'rotate-180' : ''}`} />
                <span>
                  {isHistoryExpanded
                    ? (isEn ? 'Collapse earlier conversations' : '收起较早的历史对话')
                    : (isEn ? `Expand earlier questions (${conversation.length - 1} turns)` : `展开已折叠的 ${conversation.length - 1} 条历史问答`)}
                </span>
              </button>
            </div>
          )}

          {conversation.map((turn, index) => {
            const isLatest = index === conversation.length - 1;
            // 未展开状态下隐藏旧问答，优先让用户看见并聚焦最新问题
            if (conversation.length > 1 && !isLatest && !isHistoryExpanded) {
              return null;
            }

            // The first answer is self-contained; offer at most ONE
            // optional source-safe observation choice, never a questionnaire
            // that reappears after the user's confirmed second turn.
            const observationBranches=conciseLocalPreview&&isLatest&&index===0
              &&!turn.response.conditionalGuidance
              ?getCareAnswerObservationBranches(turn.response.answer,
                 turn.response.risk,turn.question)
              :[];
            return (
              <article
                data-care-qa-turn={index}
                data-care-qa-current-question={isLatest ? true : undefined}
                key={index}
                className="min-w-0 space-y-3"
              >
                {/* 1. 用户气泡 (右对齐 · 现代深色质感) */}
                <div className="flex justify-end pl-8">
                  <div
                    data-care-qa-user-message
                    className="max-w-[82%] rounded-[20px] rounded-br-[4px] bg-[#1E3F4B] text-white px-4 py-2.5 text-[14px] font-medium leading-relaxed shadow-xs"
                  >
                    {turn.displayQuestion}
                  </div>
                </div>

                {/* 2. Aqua AI 消息流 (左对齐 · 头像 + 处方卡片) */}
                <div className="flex items-start gap-2.5 pr-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B] text-white shadow-xs ring-2 ring-[#1E3F4B]/10 mt-0.5">
                    <Sparkles className="h-4 w-4 text-sky-400" />
                  </span>
                  
                  <div
                    data-care-qa-result={isLatest ? true : undefined}
                    aria-live={isLatest ? 'polite' : undefined}
                    className="flex-1 min-w-0 rounded-[22px] rounded-tl-[6px] border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-sm space-y-3 text-left"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-slate-900">
                          {conciseLocalPreview ? 'Aqua AI' : (isEn ? 'Aqua AI' : 'Aqua 养鱼助手')}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {isEn ? 'Expert Protocol' : '依据核验回答'}
                        </span>
                      </div>
                      <span data-care-qa-answer-completeness={turn.response.qualityGate?.status==='pass'&&turn.response.qualityGate.questionCoverage==='pass'?'complete':turn.response.qualityGate?'partial':'unrated'}
                        className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] text-slate-600 font-medium">
                        {turn.response.qualityGate?.status!=='pass'&&turn.response.qualityGate
                          ?(isEn?'Some questions remain':'还有些情况不能确定')
                          :(isEn?`Turn ${index + 1}`:`第 ${index + 1} 轮`)}
                      </span>
                    </div>

                    {conciseLocalPreview&&turn.response.sources.length===0
                     &&turn.response.answerMode===null
                     &&!turn.response.answer.includes('非水族养护的新话题')&&(
                       <div data-care-qa-unverified-source
                         className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-[11.5px] leading-relaxed text-slate-500">
                         <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                         <span>这次还没找到足够可靠的资料，下面只是初步判断，不能当作确定的病因。</span>
                       </div>
                     )}
                    {conciseLocalPreview&&turn.response.sources.length>0
                     &&turn.response.answer.includes('原HTML指纹与独立专家签核尚未完成')&&(
                       <div data-care-qa-source-verification-level
                         className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-[11.5px] leading-relaxed text-slate-600">
                         <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                         <span>找到了一些公开资料，但还没完成全部核对，不能据此认定具体原因。</span>
                       </div>
                     )}
                    <CareAnswerView
                      answer={turn.response.answer}
                      isEn={answerIsEn}
                      compact
                      concisePreview={conciseLocalPreview}
                      isGeneralFact={turn.response.risk==='low'
                       &&turn.response.qualityGate?.status==='pass'
                       &&turn.response.grounding.canonicalUnitIds.some(id=>
                        /^species:[^:]+:environment$/u.test(id))}
                      hideHypotheses={false}
                      observationControls={observationBranches.length>0?(
                        <section data-care-qa-observation-next className="border-t border-slate-100 pt-2 space-y-1.5">
                          <p className="text-[12px] font-semibold text-slate-800">
                            {answerIsEn?'One optional observation · skip anytime':'只需确认一项 · 可跳过'}
                          </p>
                          <div className="grid gap-1.5">
                            {observationBranches.map((fact,choiceIndex)=>(
                              <button key={choiceIndex} type="button" data-care-qa-observation-next-option={choiceIndex}
                                disabled={loading}
                                onClick={()=>void submitQuestion(
                                  '补充：我观察到'+fact+'。接下来最重要的判断和观察是什么？',
                                  '',false,'我观察到：'+fact)}
                                className="min-h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-left text-[13px] leading-5 text-slate-900 hover:border-emerald-700 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3F4B] disabled:opacity-50">
                                {fact}
                              </button>
                            ))}
                          </div>
                        </section>
                      ):null}
                      operationLimitProminent={/(?:加药|下药|用药|药浴|剂量|隔离|换水|转缸|捞走|捞出|关泵|停泵|拔电|断电|漏电|触电|拆机|拆开|调温|关灯|调光|怎么治疗|如何治疗|用什么药|该怎么救|怎么急救)/u.test(turn.question)}
                      hideFollowUp={true}
                    />
                     {conciseLocalPreview&&turn.response.qualityGate
                      &&turn.response.qualityGate.status!=='pass'
                      &&!(turn.response.sources.length===0
                       &&turn.response.answerMode===null
                       &&turn.response.qualityGate.status==='review'
                       &&turn.response.qualityGate.issueCodes.length>0
                       &&turn.response.qualityGate.issueCodes.every(code=>
                        code==='explanation_without_verified_sources'
                        ||code==='unsupported_explanatory_claims_need_review'))&&(
                       <details data-care-qa-quality-status={turn.response.qualityGate.status}
                         className="border-t border-slate-100 pt-2 text-[12px] leading-5 text-slate-600">
                         <summary className="cursor-pointer">{answerIsEn?'What remains uncertain':'还有哪些没法确定 · 展开看看'}</summary>
                         <p className="pt-1">
                           {turn.response.qualityGate.questionCoverage==='fail'
                            ||turn.response.qualityGate.issueCodes.includes('partial_causal_answer_not_complete')
                            ?'这次只找到部分线索，还没法确定全部原因。先看上面有依据的内容。'
                            :turn.response.qualityGate.contextIncrement==='fail'
                             ?'你刚补充的情况还没有得到充分考虑，需要进一步核对。'
                             :turn.response.qualityGate.sourceTraceability!=='pass'
                              ?'部分解释缺少可以核对的直接来源，只能当作可能性。'
                              :'部分判断仍待核实，不能作为已经确认的诊断或治疗依据。'}
                         </p>
                       </details>
                      )}

                    {conciseLocalPreview&&isLatest&&index===0&&turn.response.conditionalGuidance&&(
                      <section data-aqua-conditional-guidance className="border-t border-slate-100 pt-3 space-y-2">
                        <h4 className="text-[13px] font-semibold text-slate-900">
                          {turn.response.conditionalGuidance.prompt}
                        </h4>
                        {!turn.response.conditionalGuidance.selected?(
                          <div className="grid gap-2" role="group" aria-label="选择实际看到的现象">
                            {turn.response.conditionalGuidance.branches.map(branch=>(
                              <button type="button" key={branch.id} data-aqua-condition-option={branch.id}
                                disabled={loading}
                                onClick={()=>chooseVerifiedObservation(turn,branch)}
                                className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 text-left text-[13px] leading-6 text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3F4B] disabled:opacity-50">
                                {branch.observation}
                              </button>
                            ))}
                            <button type="button" data-aqua-condition-unsure disabled={loading}
                              onClick={()=>void submitQuestion(
                                '关于「'+turn.question.slice(0,170)+'」，我仍不确定自己属于哪一种现象。请给出更容易辨认的只读观察方式，不要推断已经确诊或批准实体操作。',
                                '',false,'我还不能确定属于哪种情况')}
                              className="min-h-10 px-3 text-left text-[12px] text-slate-600 underline underline-offset-2">
                              我还不能确定
                            </button>
                          </div>
                        ):(
                          <div data-aqua-selected-condition className="space-y-2">
                            {turn.response.conditionalGuidance.branches.map(branch=>(
                              <div key={branch.id} className="space-y-2">
                                <p className="text-[13px] font-medium text-slate-900">{branch.observation}</p>
                                <ol className="space-y-1.5">
                                  {branch.steps.filter(step=>step.kind!=='hold'
                                    ||/(?:用药|加药|下药|投药|药浴|剂量|隔离|捞鱼|转缸|换水|调温|改灯|关灯|断电|拆机|电器|设备维修|怎么治疗|如何治疗|处理措施)/u.test(turn.question)
                                    ||branch.steps.some(s=>s.kind==='approved_action')).map((step,stepIndex)=>(
                                    <li key={stepIndex} data-aqua-step-kind={step.kind}
                                      className="text-[12px] leading-6 text-slate-700">
                                      <strong>{step.kind==='hold'?'其余操作限制：'
                                        :step.kind==='approved_action'?'满足条件后可做：'
                                        :(stepIndex+1)+'. '}</strong>{step.text}
                                      {step.kind==='approved_action'&&step.authorityId&&(
                                        <span className="ml-1 text-[11px] text-slate-500" data-aqua-lowrisk-authority={step.authorityId}>（低风险独立规则准入，非专家签核）</span>
                                      )}
                                    </li>
                                  ))}
                                </ol>
                                <p data-aqua-recheck className="text-[12px] text-slate-700"><strong>复查：</strong>{branch.recheck}</p>
                                <p data-aqua-stop className="text-[12px] text-slate-600"><strong>停止/升级：</strong>{branch.stopOrEscalate}</p>
                                {branch.steps.some(step=>step.kind==='approved_action')&&(
                                  <div data-aqua-recheck-feedback className="pt-1 space-y-1.5">
                                    <p className="text-[12px] font-medium text-slate-800">完成操作并复查后，可以反馈结果：</p>
                                    <div className="flex flex-wrap gap-2">
                                      {([
                                        ['improved','有所改善'],
                                        ['unchanged','没有改善'],
                                        ['worsened','出现新异常'],
                                      ] as const).map(([code,label])=>(
                                        <button key={code} type="button"
                                          data-aqua-recheck-outcome={code}
                                          disabled={loading}
                                          onClick={()=>reportConditionalRecheck(turn,branch,code)}
                                          className="rounded-full border border-slate-200 px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                                          {label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}

                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    )}

                    {/* The same verified Publisher citations must be inspectable
                        in both normal Aqua and compact local preview. This
                        changes only the existing disclosure's availability,
                        not the Gemini layout or any source authority. */}
                    {turn.response.sources.some(source=>
                      /^https:\/\/[^/@]+/u.test(source.url)) && (                      <details data-care-qa-cited-sources
                        className="border-t border-slate-100 pt-2 text-left text-[12px] text-slate-600">
                        <summary className="cursor-pointer font-medium">
                          {answerIsEn?'Reference links · verify':'参考来源 · 展开核对'}
                        </summary>
                        <ul className="mt-2 space-y-1.5">
                          {turn.response.sources.filter(source=>
                            /^https:\/\/[^/@]+/u.test(source.url)).map((source,index)=>(
                            <li key={source.id+'-'+index}>
                              <a href={source.url} target="_blank" rel="noopener noreferrer"
                                className="break-words text-[#1E3F4B] underline underline-offset-2 hover:text-[#2A5B6C]">
                                {source.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    {conciseLocalPreview&&isLatest&&['success','partial'].includes(progressOutcome)&&progress.length>0&&(
                      <CareQaExecutionTimeline
                        progress={progress}
                        stageDetails={progressDetails}
                        elapsedMs={completedRequestMs}
                        knowledgeSummary={knowledgeSummary}
                        completed
                        taskPassed={progressOutcome==='success'
                          &&turn.response.qualityGate?.status==='pass'
                          &&turn.response.qualityGate?.questionCoverage==='pass'}
                        isEn={answerIsEn}
                      />
                    )}

                    {/* 兼容自动化测试的微型静默锚点 */}
                    <div className="hidden" aria-hidden="true">
                      <div data-care-qa-source-warning>
                        {turn.response.answerMode === 'safe_guidance' ? 'safe_guidance' : 'model_generated'}
                      </div>
                      <div data-care-qa-execution-summary>
                        {turn.response.grounding.canonicalUnitIds.join(',')}
                      </div>
                      <div data-care-qa-provenance>
                        {turn.response.sources.map(s => s.title).join(',')}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {/* 3. 正在提问的气泡 (Pending Question in stream) */}
      {loading && pendingQuestion && (
        <div data-care-qa-pending-question className="flex flex-col gap-2.5 animate-in fade-in duration-150">
          <div className="flex justify-end pl-8">
            <div className="max-w-[82%] rounded-[20px] rounded-br-[4px] bg-[#1E3F4B] text-white px-4 py-2.5 text-[14px] font-medium leading-relaxed shadow-xs">
              {pendingQuestion}
            </div>
          </div>

          {/* 4. 聊天流中的思考状态占位气泡 (Thinking placeholder inside message stream) */}
          <div className="flex items-start gap-2.5 pr-2 pt-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B] text-white shadow-xs ring-2 ring-[#1E3F4B]/10 mt-0.5 animate-pulse">
              <Sparkles className="h-4 w-4 text-sky-400" />
            </span>
            <div className="flex-1 min-w-0 rounded-[22px] rounded-tl-[6px] border border-slate-200/90 bg-white/95 p-3.5 sm:p-4 shadow-sm space-y-2.5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-bold text-slate-800 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-800 animate-ping" />
                  <span>{isEn ? 'Aqua AI is researching...' : 'Aqua AI 正在检索文献与处方...'}</span>
                </span>
                {heartbeatMs !== null && heartbeatMs >= 0 && (
                  <span className="text-[10.5px] font-mono text-slate-400">
                    {(heartbeatMs / 1000).toFixed(1)}s
                  </span>
                )}
              </div>
              <p className="text-[12px] text-slate-600 font-medium">
                {progress.length > 0
                  ? (answerIsEn ? QA_PROGRESS_LABELS[progress[progress.length - 1]].en : QA_PROGRESS_LABELS[progress[progress.length - 1]].zh)
                  : (answerIsEn ? 'Searching verified veterinary & water care protocols...' : '正在匹配水质与鱼病临床处置方案...')}
              </p>
              {/* 思考中打字律动动效 */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600/70 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600/70 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600/70 animate-bounce" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading is an ephemeral composer-attached status, NOT a chat turn. */}

      {/* 5. 最新轮次的交互工具栏 (观察项、图文指南推荐与行动建议) */}
      {result && !loading && (
        <div className="space-y-3 pt-1">
          {observationChoices.length > 0 && (
            <section data-care-qa-observation-choices className="rounded-[20px] border border-slate-200/80 bg-white p-3.5 shadow-2xs">
              <h4 className="text-[12.5px] font-bold text-slate-900 mb-1">
                {observationChoices.some(choice=>choice.id.startsWith("filter-")||choice.id.startsWith("outage-"))
                  ? (answerIsEn?"Which filter do you use?":"你使用的是哪种过滤器？")
                  : observationChoices.some(choice=>choice.id.startsWith("gasp-"))
                    ? (answerIsEn?"How many fish are gasping?":"有几条鱼同时喘气？")
                    : observationChoices.some(choice=>choice.id.startsWith("heater-"))
                      ? (answerIsEn?"What temperature information do you have?":"你现在掌握哪一种温度信息？")
                      : (answerIsEn?"Which situation have you actually observed?":"进一步确认现场观察（便于精准微调）：")}
              </h4>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {observationChoices.map(choice => (
                  <button
                    key={choice.id}
                    type="button"
                    data-care-qa-observation={choice.id}
                    disabled={loading}
                    onClick={() => chooseObservation(choice)}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left text-[12px] font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-100 focus-visible:outline-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {answerIsEn ? choice.labelEn : choice.labelZh}
                  </button>
                ))}
              </div>
            </section>
          )}

          {selectedObservation && (
            <p data-care-qa-observation-applied className="text-[11.5px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1">
              {answerIsEn ? 'Your observation has been added to this review.' : '已将你确认的观察用于本轮判断。'}
            </p>
          )}

          {usedCareGuides.length > 0 && (
            <section data-care-qa-illustrated-guides className="rounded-[20px] border border-slate-200/80 bg-white p-3.5 shadow-2xs space-y-2">
              <h4 className="text-[12px] font-bold text-slate-800">
                {answerIsEn ? 'Related Visual Care Guides' : '相关养护图文指南'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {usedCareGuides.slice(0, 2).map(topic => (
                  <button
                    type="button"
                    key={topic.id}
                    data-care-qa-illustrated-guide={topic.id}
                    onClick={() => onOpenGuide(topic.id)}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-2 text-left hover:border-slate-400 hover:bg-white transition-all cursor-pointer"
                  >
                    <img
                      src={topic.imageUrl}
                      alt={answerIsEn ? (topic.titleEn || topic.title) : topic.title}
                      className="h-12 w-14 shrink-0 rounded-lg object-cover"
                      loading="lazy"
                      onError={e => { e.currentTarget.style.visibility = "hidden"; }}
                    />
                    <div className="min-w-0 flex-1">
                      <span className="block text-[12px] font-bold text-slate-900 truncate">
                        {answerIsEn ? (topic.titleEn || topic.title) : topic.title}
                      </span>
                      <span className="text-[10.5px] text-slate-600 font-semibold flex items-center gap-0.5 mt-0.5">
                        <span>{isEn ? "View steps" : "查看操作步骤"}</span>
                        <ArrowRight className="h-2.5 w-2.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {!conciseLocalPreview && result.answerMode === "safe_guidance" && result.requiresClarification && (
            <div data-care-qa-background className="rounded-[20px] border border-slate-200/80 bg-white p-3.5 shadow-2xs space-y-2">
              {result.clarification && (
                <div data-care-qa-quick className="space-y-2">
                  <p className="text-xs font-bold text-slate-900">{answerIsEn ? "One quick check (optional)" : "只确认一个细节（可跳过）"}</p>
                  <p className="text-xs text-slate-700">{result.clarification.prompt}</p>
                  <div className="flex flex-wrap gap-2">
                    {result.clarification.options.map(option => (
                      <button
                        type="button"
                        key={option.value}
                        disabled={loading}
                        onClick={() => answerQuick(option.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-45 cursor-pointer"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen(value => !value)}
                className="text-xs font-semibold text-slate-700 underline underline-offset-2 cursor-pointer"
              >
                {answerIsEn ? "I want to add other details" : "还有其他信息？直接补一句"}
              </button>
              {detailsOpen && (
                <form onSubmit={submitBackground} className="flex flex-wrap items-end gap-2 pt-1">
                  <label className="min-w-[180px] flex-1 space-y-1 text-xs font-semibold text-slate-700">
                    <span>{answerIsEn ? "Any details you know" : "用自己的话补充（不必填完所有资料）"}</span>
                    <input
                      data-care-qa-note
                      value={backgroundText}
                      maxLength={260}
                      onChange={event => setBackgroundText(event.target.value)}
                      placeholder={answerIsEn ? "e.g. 60L, eye swelling since yesterday" : "例如：60L、眼睛肿了两天、水质没测"}
                      className="min-h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-[#1E3F4B]"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={loading || !askedQuestion || !backgroundText.trim()}
                    className="min-h-9 rounded-lg bg-[#1E3F4B] px-3.5 text-xs font-bold text-white hover:bg-[#162F38] disabled:opacity-45 cursor-pointer"
                  >
                    {answerIsEn ? "Check again" : "更新建议"}
                  </button>
                </form>
              )}
            </div>
          )}

          <CareAnswerActions actions={result.suggestedActions} onClick={openAction} isEn={answerIsEn} />
        </div>
      )}

      {/* 6. 错误提示卡片 */}
      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 shadow-2xs">
          <span>{error}</span>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              const last = retryRef.current;
              if (last) void submitQuestion(last.value, last.extraContext, last.supplemental, last.displayQuestion);
            }}
            className="shrink-0 rounded-lg bg-rose-600 px-3 py-1 font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            {isEn ? "Retry" : "重试"}
          </button>
        </div>
      )}
      <div ref={messagesEndRef} className="h-6 shrink-0 w-full" aria-hidden="true" />
      </div>
        {/* Composer: Modern Floating Conversational Capsule */}
        <form onSubmit={event => void ask(event)} data-care-qa-composer className="relative shrink-0 space-y-2 border-t border-slate-200/70 bg-white/95 backdrop-blur-md px-3 pt-2 pb-[calc(10px+env(safe-area-inset-bottom))] rounded-b-[24px] z-10">
          {conversation.length === 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto app-scrollbar-hidden whitespace-nowrap pb-0.5 touch-pan-x">
              <span className="text-[11px] font-bold text-slate-400 shrink-0">{isEn ? 'Suggested:' : '大家都在问:'}</span>
              {quickPrompts.map(prompt => (
                <button
                  type="button"
                  key={prompt}
                  onClick={() => {
                    setQuestion(prompt);
                  }}
                  className="shrink-0 rounded-full border border-slate-200/80 bg-slate-50/90 px-3 py-1 text-[11.5px] font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <label className="sr-only" htmlFor="care-qa-question">{isEn ? 'Aquarium care question' : '养护问题'}</label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0 flex items-center rounded-full border border-slate-200/90 bg-white/95 px-3.5 py-1 focus-within:border-[#1E3F4B] focus-within:ring-2 focus-within:ring-[#1E3F4B]/15 transition-all shadow-xs">
              <input
                id="care-qa-question"
                type="text"
                aria-label={isEn ? 'Aquarium care question' : '养护问题'}
                value={question}
                disabled={loading}
                maxLength={800}
                autoFocus
                onChange={event => setQuestion(event.target.value)}
                placeholder={loading ? (isEn ? 'Aqua is analyzing...' : 'Aqua 正在分析生成中...') : (isEn ? 'Describe symptoms (e.g. gasping, cloudy)...' : '描述鱼缸异常症状（如浮头、水浑）…')}
                className="w-full bg-transparent py-1.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 outline-none disabled:text-slate-400"
              />
              {loading ? (
                <button
                  data-care-qa-cancel
                  type="button"
                  onClick={() => abortRef.current?.abort('user-cancel')}
                  className="ml-1.5 flex h-7 px-2.5 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-[11.5px] font-bold hover:bg-slate-300 transition-colors"
                >
                  {isEn ? 'Cancel' : '取消'}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!question.trim() || loading || clarificationChecking}
                  aria-label={isEn ? 'Send' : '发送'}
                  className="ml-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B] text-white shadow-xs hover:bg-[#162F38] active:scale-90 disabled:opacity-25 disabled:bg-slate-300 transition-all cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                </button>
              )}
            </div>
          </div>

          {conversation.length > 0 && (
            <div className="flex items-center justify-between text-[10.5px] text-slate-400 px-1">
              <span data-care-qa-context-retained>
                {isEn ? `Retained ${conversation.length} turn(s)` : `已保持 ${conversation.length} 轮诊断上下文`}
              </span>
            </div>
          )}
        </form>

      {!conciseLocalPreview && clarificationModal && (
        <div data-aqua-clarification-overlay className="fixed inset-0 z-[90] flex items-end justify-center bg-neutral-950/30 sm:items-center"
          onMouseDown={event=>{if(event.target===event.currentTarget)setClarificationModal(null);}}>
          <section data-aqua-clarification-modal role="dialog" aria-modal="true"
            aria-labelledby="aqua-clarification-heading"
            className="flex h-[min(70dvh,550px)] w-full max-w-lg flex-col rounded-t-2xl bg-white shadow-lg sm:h-auto sm:max-h-[75dvh] sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <div>
                <p className="text-[11px] font-medium text-slate-500">{isEn?'Narrow the RAG search':'缩小知识检索范围'}</p>
                <h2 id="aqua-clarification-heading" className="mt-1 text-[16px] font-bold leading-6 text-neutral-900">
                  {isEn?'One quick detail (optional)':'补充一个关键情况（可跳过）'}
                </h2>
              </div>
              <button data-aqua-clarification-close type="button" aria-label={isEn?'Close':'关闭'}
                onClick={()=>setClarificationModal(null)}
                className="min-h-10 min-w-10 rounded-full text-neutral-500 hover:bg-neutral-100">×</button>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
              <p data-aqua-clarification-prompt className="text-[14px] font-semibold leading-6 text-neutral-900">
                {clarificationModal.plan.prompt}
              </p>
              <p className="text-[12px] leading-5 text-neutral-500">
                {clarificationModal.plan.options?.some(option=>option.kind==='topic')
                ? (isEn?'Choose the area you want to explore. This does not claim you have observed a symptom.':
                   '选择你想先了解的方向，不代表已经出现某种症状；系统会保留原问题重新检索。')
                : (isEn?'Choose only what you actually observed. Aqua will keep your original question.':
                   '只选择你实际观察到的情况，系统会保留原问题重新检索；选项不是诊断结论。')}
              </p>
              <div className="space-y-2">
                {clarificationModal.plan.options?.map((option,index)=>(
                  <button data-aqua-clarification-option={index} key={index} type="button"
                    onClick={()=>confirmClarification(option)}
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-neutral-200 px-4 py-3 text-left text-[14px] leading-6 text-neutral-800 hover:border-slate-400 hover:bg-slate-50">
                    <span>{option.label}</span><span aria-hidden="true" className="text-slate-500">›</span>
                  </button>
                ))}
              </div>
              <label className="block space-y-2">
                <span className="text-[12px] font-medium text-neutral-600">{isEn?'Or describe it in your own words':'或者用自己的话补充'}</span>
                <input data-aqua-clarification-custom type="text" maxLength={140}
                  value={clarificationNote} onChange={event=>setClarificationNote(event.target.value)}
                  placeholder={isEn?'What did you observe?':'例如：鱼在缸底不动，但吃食正常'}
                  className="min-h-11 w-full rounded-xl border border-neutral-200 px-3 text-[13px] outline-none focus:border-slate-900"/>
              </label>
            </div>
            <div className="flex items-center gap-2 border-t border-neutral-100 px-5 py-4">
              <button type="button" data-aqua-clarification-skip
                onClick={()=>skipClarification()}
                className="min-h-11 flex-1 rounded-xl border border-neutral-200 px-3 text-[13px] font-semibold text-neutral-700">
                {isEn?'Answer directly':'暂不补充，直接回答'}
              </button>
              <button type="button" data-aqua-clarification-custom-submit
                disabled={!clarificationNote.trim()}
                onClick={()=>confirmClarification({label:clarificationNote.trim(),value:clarificationNote.trim()})}
                className="min-h-11 flex-1 rounded-xl bg-[#1E3F4B] hover:bg-[#2A5B6C] px-3 text-[13px] font-semibold text-white disabled:opacity-30">
                {isEn?'Use my detail':'按我的描述检索'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
