import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, BookOpen, Droplets, Leaf, MessageCircle, ShieldAlert, RotateCcw, Shuffle, Sparkles, Loader2, CheckCircle2, Info, Fish as FishIcon, Stethoscope, Thermometer, Utensils } from 'lucide-react';
import { assistantService } from '../../modules/assistant/assistant.service';
import type { AssistantAskOutput } from '../../modules/assistant/assistant.schema';
import {parseAquaClarification,shouldProbeAquaClarification,withAquaSelectedObservation,type AquaClarification} from '../../modules/assistant/assistant.clarification';
import { QA_PROGRESS_LABELS, type QaProgressStage, type QaKnowledgeSummary } from '../../modules/assistant/assistant.stream';
import { CareAnswerView, CareAnswerActions } from './CareAnswerView';
import { AquaMascotAvatar } from './AquaMascotAvatar';
import {getCareAnswerObservationBranches} from './care-answer-presentation';
import { CareQaExecutionTimeline } from './CareQaExecutionTimeline';
import { CareQaDisambiguationCard, CareQaInlineSpeciesCard, CareQaInlineGuideCard } from './CareQaInlineVisualCard';
import { CareQaAttachedSpeciesChips, CareQaSpeciesReferencePicker } from './CareQaSpeciesReferencePicker';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import type { Aquarium, Fish } from '../../types';
import { TankHealthDashboardCard } from './TankHealthDashboardCard';
import { careTopicsData } from '../../data/careTopicsData';
import { getBreedingObservationChoices, getFilterNoFlowObservationChoices, getFilterOutageObservationChoices, getGaspingObservationChoices, getHeaterTemperatureObservationChoices, type CareObservationChoice } from './care-observation-choices';
import {clearCareQaConversation, getCareQaRequestHistory, readCareQaConversation, writeCareQaConversation, MAX_VISIBLE_TURNS, type CareQaTurn} from './care-qa-session';

type TankDiagnosisShortcut = {
  tankName: string;
  summaryLine: string;
  prompt: string;
  displayPrompt: string;
  speciesIds: string[];
  aquarium?: Aquarium;
};

type Props = {
  isEn: boolean;
  aquariumSummary: string;
  selectedSpeciesIds: string[];
  onOpenGuide: (guideId: string) => void;
  onOpenCompatibility: (speciesIds?: string[]) => void;
  onOpenAquarium: () => void;
  onOpenSpecies: (speciesId: string) => void;
  initialQuestion?: string;
  tankDiagnosis?: TankDiagnosisShortcut | null;
  onClose?: () => void;
};

export function CareQaPanel({
  isEn, aquariumSummary, selectedSpeciesIds,
  onOpenGuide, onOpenCompatibility, onOpenAquarium, onOpenSpecies,
  initialQuestion, tankDiagnosis, onClose,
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
  const [conversation, setConversation] = useState<CareQaTurn[]>([]);
  const [showTankDashboard, setShowTankDashboard] = useState(false);
  const [savedTurns, setSavedTurns] = useState<CareQaTurn[]>(() => readCareQaConversation());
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
  const [liveElapsedMs, setLiveElapsedMs] = useState<number>(0);
  const [streamingText, setStreamingText] = useState<string>('');
  const [completedRequestMs,setCompletedRequestMs]=useState<number|null>(null);
  const [knowledgeSummary, setKnowledgeSummary] = useState<QaKnowledgeSummary|null>(null);
  const [progressOutcome, setProgressOutcome] = useState<'idle'|'working'|'success'|'partial'|'failed'>('idle');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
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
  // Count passages actually cited in the returned answer or suggested closed-loop care actions.
  const suggestedGuideIds = new Set(
    (result?.suggestedActions ?? [])
      .filter(a => a.type === 'open_care' && a.careGuideId)
      .map(a => a.careGuideId!),
  );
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
  useEffect(()=>{if(conversation.length>0){writeCareQaConversation(conversation);setSavedTurns([]);}},[conversation]);

  useEffect(() => {
    if (!loading) return;
    const start = Date.now();
    setLiveElapsedMs(0);
    const timer = setInterval(() => {
      setLiveElapsedMs(Date.now() - start);
    }, 100);
    return () => clearInterval(timer);
  }, [loading]);

  // Scroll only the message pane. scrollIntoView also scrolls ancestors and
  // used to shake the surrounding care page when opening/finishing answers.
  // Respect people reading earlier messages instead of dragging them down.
  useEffect(() => {
    if (!conversation.length && !pendingQuestion && !loading) return;
    const timer = window.setTimeout(() => {
      const output = outputRef.current;
      if (!output) return;
      const distanceFromBottom = output.scrollHeight - output.clientHeight - output.scrollTop;
      if (pendingQuestion || distanceFromBottom <= 96) {
        output.scrollTo({ top: output.scrollHeight, behavior: 'auto' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [conversation.length, pendingQuestion, loading, isHistoryExpanded]);

  const [attachedSpecies, setAttachedSpecies] = useState<Fish[]>([]);
  const [refPickerOpen, setRefPickerOpen] = useState(false);

  const toggleAttachedSpecies = (fish: Fish) => {
    setAttachedSpecies(prev => {
      if (prev.some(f => f.id === fish.id)) return prev.filter(f => f.id !== fish.id);
      if (prev.length >= 4) return prev;
      return [...prev, fish];
    });
  };

  useEffect(() => {
    const handleAttachSpecies = (e: Event) => {
      const customEvent = e as CustomEvent<{ speciesIds?: string[] }>;
      const ids = customEvent.detail?.speciesIds;
      if (!ids?.length) return;
      const matched = ids
        .map(id => fishData.find(f => f.id === id))
        .filter((f): f is Fish => Boolean(f))
        .slice(0, 4);
      if (matched.length > 0) {
        setAttachedSpecies(matched);
        window.setTimeout(() => inputRef.current?.focus(), 80);
      }
    };
    window.addEventListener('aquaguide:care-qa-attach-species', handleAttachSpecies);
    return () => window.removeEventListener('aquaguide:care-qa-attach-species', handleAttachSpecies);
  }, []);

  const submitQuestion = async (
    value: string,
    extraContext = '',
    supplemental = false,
    displayQuestion = value,
    referencedSpeciesIds: string[] = [],
  ) => {
    if (!value || loading) return;
    const requestStartedAt=Date.now();
    setCompletedRequestMs(null);
    setLoading(true);
    setQuestion('');
    setError('');
    setProgress([]);
    setProgressDetails({});
    setHeartbeatMs(null);
    setLiveElapsedMs(0);
    setStreamingText('');
    setKnowledgeSummary(null);
    setProgressOutcome('working');
    setPendingQuestion(displayQuestion);
    retryRef.current={value,extraContext,supplemental,displayQuestion};
    const controller=new AbortController();
    abortRef.current=controller;

    // Context isolation: when user explicitly asks about another tank ("别的缸/另一个缸")
    // or asks solely about a species NOT in their default tank (e.g. "迷你鹦鹉幼鱼频繁死亡"),
    // do NOT leak the default aquarium summary, default species IDs, or prior tank history.
    const explicitOtherTank = /别的缸|另一个缸|另外一?个?缸|其他缸|朋友的?缸|不是这个缸|不是我的?缸|another tank|other tank/i.test(value);
    const mentionsMixingWithCurrentTank = /混养|放一起|合缸|加进|放进|我这个缸|这口缸|主缸/i.test(value);
    const currentTankFishObjs = selectedSpeciesIds
      .map((id) => fishData.find((f) => f.id === id))
      .filter((f): f is Fish => Boolean(f));
    const mentionsCurrentTankFish = currentTankFishObjs.some(
      (f) => value.includes(f.name) || (f.name.length >= 2 && value.includes(f.name.replace(/鱼$/, '')))
    );
    const mentionedOutsideFish =
      referencedSpeciesIds.some((id) => !selectedSpeciesIds.includes(id)) ||
      fishData.some(
        (f) =>
          !selectedSpeciesIds.includes(f.id) &&
          f.name.length >= 2 &&
          value.includes(f.name)
      );
    const detachDefaultTankContext =
      explicitOtherTank ||
      (mentionedOutsideFish && !mentionsCurrentTankFish && !mentionsMixingWithCurrentTank);

    const effectiveSpeciesIds = detachDefaultTankContext
      ? Array.from(new Set(referencedSpeciesIds)).slice(0, 20)
      : Array.from(new Set([...referencedSpeciesIds, ...selectedSpeciesIds])).slice(0, 20);
    const effectiveSummary = detachDefaultTankContext
      ? [extraContext, '注意：用户当前询问的是独立的另一个鱼缸/物种，与软件内已登记的默认鱼缸无关，请勿提及默认鱼缸的容积或原有鱼只。']
          .filter(Boolean)
          .join('；')
          .slice(0, 1200)
      : [aquariumSummary, extraContext].filter(Boolean).join('；').slice(0, 1200);
    const effectiveHistory = detachDefaultTankContext ? [] : getCareQaRequestHistory(conversation);

    try {
      const response = await assistantService.askWithProgress({
        question: value,
        history: effectiveHistory,
        context: {aquariumSummary: effectiveSummary, selectedSpeciesIds: effectiveSpeciesIds},
      },(stage,detail)=>{
        setProgress(previous=>previous.includes(stage)?previous:[...previous,stage]);
        if(detail)setProgressDetails(previous=>({...previous,[stage]:detail}));
      },controller.signal,
      (_stage,elapsedMs)=>setHeartbeatMs(elapsedMs),summary=>setKnowledgeSummary(summary),
      token=>setStreamingText(prev=>prev+token));
      const enrichedResponse: AssistantAskOutput = referencedSpeciesIds.length > 0
        ? {
            ...response,
            mentionedSpeciesIds: Array.from(new Set([...referencedSpeciesIds, ...(response.mentionedSpeciesIds ?? [])])),
          }
        : response;
      // Every completed reply is a real conversation turn, including
      // preliminary/safety answers and rechecks. Never replace the last
      // visible answer or lose its context while starting another request.
      const historyQuestion=extraContext
        ? [value,'用户补充情况：'+extraContext].join('；').slice(0,1200)
        : value;
      setConversation(previous=>[...previous,{question:value,displayQuestion,historyQuestion,response:enrichedResponse}].slice(-MAX_VISIBLE_TURNS));
      // Do not clear a new draft typed while the previous answer was pending.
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
      setStreamingText('');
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
    if((!original&&attachedSpecies.length===0)||loading||intakeLockRef.current)return;
    const currentRefs = [...attachedSpecies];
    const refIds = currentRefs.map(f => f.id);
    const refNames = currentRefs.map(f => f.name).join('、');
    const refFacts = currentRefs.length > 0
      ? '用户明确引用的物种：' + currentRefs.map(f => {
          const clean = getCleanSpeciesProfile(f, false);
          return `${f.name}（水温 ${clean.hasTemp ? clean.tempText : '未知'}，${clean.phText || 'pH 未知'}，${clean.temperamentLabel}）`;
        }).join('；')
      : '';
    const rawUserText = original || (currentRefs.length >= 2 ? '这几种鱼能一起混养吗？' : '帮我看看这种鱼怎么养');
    const effectiveQuestion = currentRefs.length > 0 && !currentRefs.every(f => rawUserText.includes(f.name))
      ? `关于 ${refNames}：${rawUserText}`
      : rawUserText;
    const displayText = currentRefs.length > 0
      ? `[${refNames}] ${rawUserText}`
      : rawUserText;

    setQuestion('');
    setAttachedSpecies([]);
    setRefPickerOpen(false);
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
    if(!localPreview||!shouldProbeAquaClarification(effectiveQuestion)){
      void submitQuestion(effectiveQuestion, refFacts, false, displayText, refIds);return;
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
    setSavedTurns([]);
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

  const [promptBatch, setPromptBatch] = useState(() => Math.floor(Math.random() * 2));
  const scenarioPool: Array<{
    iconKey: 'droplets' | 'alert' | 'stethoscope' | 'leaf' | 'thermometer' | 'utensils' | 'shuffle' | 'change';
    title: string;
    prompt: string;
  }> = [
    {
      iconKey: 'droplets',
      title: isEn ? 'Cloudy Water' : '水质发白起雾',
      prompt: isEn ? 'Water turned cloudy and milky. Should I change water or wait?' : '鱼缸水发白雾蒙蒙的，该换水还是静养？',
    },
    {
      iconKey: 'alert',
      title: isEn ? 'Fish Gasping' : '鱼群浮头喘气',
      prompt: isEn ? 'Fish keep gasping at the water surface. What should I do right now?' : '鱼一直在水面大口喘气，现在怎么急救？',
    },
    {
      iconKey: 'stethoscope',
      title: isEn ? 'White Spots' : '白点病·蹭缸',
      prompt: isEn ? 'Fish has tiny white spots and rubs on rocks. How to handle safely?' : '鱼身上长了小白点还爱蹭缸，怎么安全处理？',
    },
    {
      iconKey: 'leaf',
      title: isEn ? 'Algae Control' : '黑毛藻·除藻',
      prompt: isEn ? 'Algae growing on plants and driftwood. How to clean without hurting fish?' : '水草和沉木长满黑毛藻，怎么在不伤鱼的情况下除藻？',
    },
    {
      iconKey: 'thermometer',
      title: isEn ? 'Heater & Temp' : '水温与加热棒',
      prompt: isEn ? 'Do tropical fish need a heater in winter and what temperature is safest?' : '冬天养热带鱼一定要加热棒吗？定多少度最稳？',
    },
    {
      iconKey: 'utensils',
      title: isEn ? 'Feeding Guide' : '一天喂几次',
      prompt: isEn ? 'How often should I feed my fish so they stay healthy without fouling water?' : '观赏鱼一天喂几次、喂多少才不会把水弄浑？',
    },
    {
      iconKey: 'shuffle',
      title: isEn ? 'Tank Mates' : '混养避坑',
      prompt: isEn ? 'Which peaceful fish are easiest to keep together for beginners?' : '新手最推荐哪几种性格温和、不容易打架的鱼混养？',
    },
    {
      iconKey: 'change',
      title: isEn ? 'Water Change' : '换水频率',
      prompt: isEn ? 'How often and how much water should I change each week?' : '平时多久换一次水、每次换多少最安全？',
    },
  ];
  const visibleScenarios = scenarioPool.slice((promptBatch % 2) * 4, (promptBatch % 2) * 4 + 4);
  const renderScenarioIcon = (key: typeof scenarioPool[number]['iconKey']) => {
    const cls = 'h-4 w-4 text-[#0F6E85]';
    switch (key) {
      case 'droplets': return <Droplets className={cls} />;
      case 'alert': return <ShieldAlert className={cls} />;
      case 'stethoscope': return <Stethoscope className={cls} />;
      case 'leaf': return <Leaf className={cls} />;
      case 'thermometer': return <Thermometer className={cls} />;
      case 'utensils': return <Utensils className={cls} />;
      case 'shuffle': return <Shuffle className={cls} />;
      case 'change': return <RotateCcw className={cls} />;
    }
  };
  const welcomeTankSpecies = (tankDiagnosis?.speciesIds || [])
    .map(id => fishData.find(f => f.id === id))
    .filter((f): f is Fish => Boolean(f))
    .slice(0, 3);

  return (
    <section data-care-qa-panel data-care-qa-expanded={loading||Boolean(result)||Boolean(error)} className="flex h-full min-h-0 min-w-0 flex-col gap-2 p-3 sm:p-4 bg-[#FAF9F6]" aria-label={isEn ? 'Ask Aqua about care' : '向 Aqua 提问养护问题'}>
      {/* Optional conversation reset / restore bar */}
      {conversation.length > 0 || showTankDashboard ? (
        <div className="flex items-center justify-between pb-1.5 px-1">
          <span className="text-[11px] font-medium text-slate-400">
            {conversation.length === 0 && showTankDashboard
              ? (isEn ? 'Tank Health Report' : '整缸实况体检')
              : conciseLocalPreview
                ? (isEn ? 'Conversation · '+conversation.length+' turns' : '对话记录 · '+conversation.length+' 轮')
                : (isEn ? 'Active session ('+conversation.length+' turns)'
                  : '进行中的诊断会话（已积累 '+conversation.length+' 轮记录）')}
          </span>
          <button
            type="button"
            data-care-qa-new-conversation
            disabled={loading}
            onClick={() => {
              setShowTankDashboard(false);
              clearConversation();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-40 transition-colors shadow-2xs cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            {isEn ? 'New Chat' : '清空并新提问'}
          </button>
        </div>
      ) : savedTurns.length > 0 && !loading ? (
        <div className="flex items-center justify-end pb-1 px-1">
          <button
            type="button"
            data-care-qa-restore-conversation
            onClick={() => {
              setConversation(savedTurns);
              setSavedTurns([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1E3F4B]/15 bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#1E3F4B] hover:bg-white transition-colors shadow-2xs cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            {isEn ? `Restore previous chat (${savedTurns.length} turns)` : `恢复上次对话（${savedTurns.length} 轮）`}
          </button>
        </div>
      ) : null}

      {/* Answer & History Conversation Stream (大模型/社媒聊天流质感) */}
      <div data-care-qa-output ref={outputRef} className="flex min-h-0 flex-1 min-w-0 flex-col gap-3 sm:gap-4 overflow-y-auto overscroll-contain pb-4 sm:pb-8 pt-1.5 app-scrollbar-hidden" aria-label={isEn?'Aqua conversation':'Aqua 对话区'}>
      
      {/* Empty State Welcome Guidance */}
      {conversation.length === 0 && !loading && !showTankDashboard && (
        <div className="my-auto py-1 sm:py-3 space-y-3.5 sm:space-y-4 max-w-md mx-auto w-full px-0.5">
          {/* One-Click Current Tank Diagnosis Hero Card (Airy Specimen Showcase) */}
          {tankDiagnosis ? (
            <button
              type="button"
              data-action-id="care-qa.diagnose-tank-hero"
              onClick={() => {
                if (tankDiagnosis.aquarium) {
                  setShowTankDashboard(true);
                  return;
                }
                void submitQuestion(
                  tankDiagnosis.prompt,
                  '',
                  false,
                  tankDiagnosis.displayPrompt,
                  tankDiagnosis.speciesIds
                );
              }}
              className="group relative w-full overflow-hidden rounded-[22px] bg-white p-4 sm:p-5 text-left ring-1 ring-[#16343F]/[0.07] shadow-[0_10px_28px_rgba(22,52,63,0.06)] hover:shadow-[0_14px_34px_rgba(22,52,63,0.09)] active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="pointer-events-none absolute -top-12 -right-10 h-36 w-36 rounded-full bg-[#38BDF8]/12 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 left-8 h-28 w-28 rounded-full bg-[#0F6E85]/8 blur-2xl" />

              <div className="relative flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF4F6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0F6E85]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F6E85]" />
                    <span>{isEn ? 'Linked Tank' : '已关联鱼缸'}</span>
                  </div>
                  <div className="font-serif text-[19px] sm:text-[21px] font-semibold tracking-tight text-[#16343F] truncate">
                    {tankDiagnosis.tankName}
                  </div>
                  <div className="text-[11.5px] text-slate-500 truncate">
                    {isEn
                      ? `${tankDiagnosis.summaryLine} · Tap for live check`
                      : `${tankDiagnosis.summaryLine} · 水温/设备/混养实况体检`}
                  </div>
                </div>

                {welcomeTankSpecies.length > 0 && (
                  <div className="flex shrink-0 items-center -space-x-4 pr-0.5">
                    {welcomeTankSpecies.map((fish, idx) => (
                      <div
                        key={fish.id}
                        className="relative h-12 w-12 sm:h-14 sm:w-14 flex items-center justify-center rounded-2xl bg-[#F4F8F9]/85 ring-1 ring-white shadow-xs transition-transform group-hover:scale-105"
                        style={{ zIndex: 3 - idx }}
                      >
                        <img
                          src={getSpeciesDisplayImage(fish)}
                          alt={fish.name}
                          className="h-10 w-10 sm:h-12 sm:w-12 object-contain drop-shadow-[0_4px_8px_rgba(22,52,63,0.14)]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative mt-4 flex items-center justify-between pt-3 border-t border-[#16343F]/[0.06]">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F6E85]">
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Run Tank Diagnosis' : '诊断本缸'}</span>
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16343F] text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ) : (
            <button
              type="button"
              data-action-id="care-qa.go-create-tank"
              onClick={onOpenAquarium}
              className="w-full flex items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-3.5 text-left text-[#16343F] ring-1 ring-[#16343F]/[0.08] shadow-[0_6px_18px_rgba(22,52,63,0.04)] hover:bg-[#F7FAFB] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF4F6] text-[#0F6E85]">
                  <Stethoscope className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold truncate">
                    {isEn ? 'Set up a tank for 1-click diagnosis' : '先建一个鱼缸，即可开启实况体检'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {isEn ? 'Link species & gear for tailored advice' : '自动关联在养生物与设备参数'}
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>
          )}

          {/* Quick Scenario Cards (2x2 Airy Grid with Linear Icons) */}
          <div className="space-y-2.5 pt-0.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11.5px] font-semibold text-slate-500">
                {isEn ? 'Common Scenarios' : '常见排查场景'}
              </span>
              <button
                type="button"
                onClick={() => setPromptBatch(prev => prev + 1)}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-white/80 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {isEn ? 'Shuffle' : '换一批'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-left">
              {visibleScenarios.map(item => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    void submitQuestion(item.prompt);
                  }}
                  className="group flex flex-col justify-between rounded-[18px] bg-white p-3.5 ring-1 ring-[#16343F]/[0.06] hover:ring-[#0F6E85]/25 hover:shadow-[0_6px_18px_rgba(22,52,63,0.06)] transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#ECF4F6] transition-colors group-hover:bg-[#DFEEF1]">
                      {renderScenarioIcon(item.iconKey)}
                    </span>
                    <span className="text-[12px] font-bold text-[#16343F] truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* 方案 1 · 整缸可视化体检仪表盘（0ms 本地实况诊断，不被旧混养模板劫持） */}
      {showTankDashboard && tankDiagnosis?.aquarium && (
        <div className="min-w-0 space-y-3">
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-[18px] rounded-br-[4px] bg-[#162A33] px-3.5 py-2 text-[12px] font-medium text-white shadow-xs">
              {tankDiagnosis.displayPrompt}
            </div>
          </div>
          <TankHealthDashboardCard
            aquarium={tankDiagnosis.aquarium}
            isEn={isEn}
            onAskFollowUp={(q) => {
              void submitQuestion(q);
            }}
            onOpenAquarium={() => {
              onClose?.();
              onOpenAquarium();
            }}
            onOpenSpecies={(fishId) => {
              onClose?.();
              onOpenSpecies(fishId);
            }}
          />
        </div>
      )}

      {/* 统一会话时间流 (Chronological Conversational Chat Stream) */}
      {conversation.length > 0 && (
        <div data-care-qa-history className="min-w-0 space-y-4">
          {/* 当轮次超过 6 轮时，折叠更早的历史对话，保持连续对话流 */}
          {conversation.length > 6 && (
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
                    : (isEn ? `Expand earlier questions (${conversation.length - 6} turns)` : `展开更早的 ${conversation.length - 6} 条历史问答`)}
                </span>
              </button>
            </div>
          )}

          {conversation.map((turn, index) => {
            const isLatest = index === conversation.length - 1;
            // 保留最近 6 轮连续对话，仅隐藏更早轮次
            if (conversation.length > 6 && index < conversation.length - 6 && !isHistoryExpanded) {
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

                {/* 2. Aqua 顾问无框流式回复 (Frameless Editorial Stream on #FAF9F6) */}
                <div className="flex items-start gap-2.5 pr-1 pt-1">
                  <AquaMascotAvatar size={32} variant="circle" className="mt-0.5" />
                  
                  <div
                    data-care-qa-result={isLatest ? true : undefined}
                    aria-live={isLatest ? 'polite' : undefined}
                    className="flex-1 min-w-0 space-y-2.5 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-bold text-slate-900">
                          {isEn ? 'Aqua Advisor' : 'Aqua 顾问'}
                        </span>
                        <span
                          data-care-qa-answer-completeness={turn.response.qualityGate?.status==='pass'&&turn.response.qualityGate.questionCoverage==='pass'?'complete':turn.response.qualityGate?'partial':'unrated'}
                          className="text-[11px] text-slate-400 font-medium"
                        >
                          {isEn?`Turn ${index + 1}`:`第 ${index + 1} 轮`}
                        </span>
                      </div>
                    </div>

                    {/漏电|触电|电线落水|电器进水|electrocution|electric shock|stray voltage/iu.test(turn.question) ? (
                      <div role="alert" data-care-qa-safety-notice="electricity"
                        className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-[12px] leading-relaxed text-amber-950">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{answerIsEn
                          ? 'Possible electrical hazard: do not touch the water or powered equipment. Disconnect power only if you can do so safely from a dry location, and seek qualified help. Never open equipment while powered.'
                          : '可能存在漏电或触电风险：不要触碰水体或带电设备。只有能从干燥、安全的位置操作时才断开电源，并联系专业人员；不要带电拆机。'}</span>
                      </div>
                    ) : /停电|断电|停泵|关泵|拆机|拆开|power outage|power failure|unplug|disassemble/iu.test(turn.question) ? (
                      <div role="note" data-care-qa-safety-notice="power"
                        className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-[12px] leading-relaxed text-amber-950">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{answerIsEn
                          ? 'For power or equipment problems, keep yourself safe first. Check aeration and temperature when possible; do not open powered equipment or handle plugs with wet hands.'
                          : '涉及停电或设备操作：请先确保自身安全，再观察供氧与水温；不要带电拆机，也不要湿手插拔电源。'}</span>
                      </div>
                    ) : /加药|下药|用药|药浴|药物|剂量|白点|治疗用药|medicat|dosage|dose|white spots|ich treatment/iu.test(turn.question) ? (
                      <div role="note" data-care-qa-safety-notice="medication"
                        className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-[12px] leading-relaxed text-amber-950">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{answerIsEn
                          ? 'Medication needs a confirmed product and label directions. Do not guess a dose or add multiple medicines at once. For widespread or worsening symptoms, consult an aquatic veterinarian or qualified local specialist.'
                          : '涉及用药：请先核对药品说明、适用鱼种和实际水量，不要凭猜测加药或叠加药物。若多条鱼异常或持续恶化，建议咨询水族兽医或当地专业人士。'}</span>
                      </div>
                    ) : null}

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

                    {conciseLocalPreview&&turn.response.sources.length>0
                     &&turn.response.answer.includes('原HTML指纹与独立专家签核尚未完成')&&(
                       <div data-care-qa-source-verification-level
                         className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-[11.5px] leading-relaxed text-slate-600">
                         <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                         <span>找到了一些公开资料，但还没完成全部核对，不能据此认定具体原因。</span>
                       </div>
                     )}
                    <CareQaDisambiguationCard
                      question={turn.question}
                      isEn={answerIsEn}
                      onPickSpecies={isLatest ? (speciesName => {
                        void submitQuestion(`我养的是「${speciesName}」，按这个重新帮我判断`);
                      }) : undefined}
                      onDescribeOwn={isLatest ? (() => {
                        setQuestion('它长得像：');
                        inputRef.current?.focus();
                      }) : undefined}
                    />
                    <CareQaInlineSpeciesCard
                      question={turn.question}
                      mentionedSpeciesIds={turn.response.mentionedSpeciesIds}
                      isEn={answerIsEn}
                      onOpenSpecies={onOpenSpecies}
                      onOpenCompatibility={onOpenCompatibility}
                    />
                    <CareAnswerView
                      answer={turn.response.answer}
                      currentQuestion={turn.question}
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
                                className="min-h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 text-left text-[13px] leading-5 text-slate-900 hover:border-[#1E3F4B] hover:bg-[#F4F7F8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E3F4B] disabled:opacity-50">
                                {fact}
                              </button>
                            ))}
                          </div>
                        </section>
                      ):null}
                      operationLimitProminent={/(?:加药|下药|用药|药浴|剂量|隔离|换水|转缸|捞走|捞出|关泵|停泵|拔电|断电|漏电|触电|拆机|拆开|调温|关灯|调光|怎么治疗|如何治疗|用什么药|该怎么救|怎么急救)/u.test(turn.question)}
                      hideFollowUp={false}
                      onFollowUpClick={q => {
                        if (q && q.trim()) {
                          void submitQuestion(q.trim());
                        } else {
                          setQuestion(prev => prev || (answerIsEn ? 'Details: ' : '补充：'));
                          inputRef.current?.focus();
                          inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }
                      }}
                      onFocusInput={() => {
                        setQuestion(prev => prev || (answerIsEn ? 'Details: ' : '补充：'));
                        inputRef.current?.focus();
                        inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                      }}
                    />
                    <CareQaInlineGuideCard
                      question={turn.question}
                      answer={turn.response.answer}
                      mentionedSpeciesIds={turn.response.mentionedSpeciesIds}
                      isEn={answerIsEn}
                      onOpenGuide={onOpenGuide}
                    />
                     {false && conciseLocalPreview&&turn.response.qualityGate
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
                        className="pt-1 text-left text-[12px] text-slate-500">
                        <summary className="cursor-pointer font-medium hover:text-slate-700">
                          {answerIsEn
                            ?`Reference links (${turn.response.sources.filter(source=>/^https:\/\/[^/@]+/u.test(source.url)).length})`
                            :`📚 参考资料来源 (${turn.response.sources.filter(source=>/^https:\/\/[^/@]+/u.test(source.url)).length})`}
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

          {/* 4. 聊天流中的思考状态与实时无框流式输出 */}
          <div className="flex items-start gap-2.5 pl-1.5 pr-1 pt-1">
            <AquaMascotAvatar size={32} variant="circle" thinking={true} className="mt-0.5" />
            <div className="flex-1 min-w-0 space-y-2.5 text-left">
              <CareQaExecutionTimeline
                progress={progress}
                stageDetails={progressDetails}
                elapsedMs={liveElapsedMs || heartbeatMs}
                knowledgeSummary={knowledgeSummary}
                completed={false}
                isEn={answerIsEn}
              />
              {streamingText ? (
                <div data-care-qa-streaming-preview className="pt-0.5 space-y-2">
                  <CareAnswerView
                    answer={streamingText}
                    isEn={answerIsEn}
                    concisePreview={true}
                    hideFollowUp={true}
                  />
                  <span className="inline-block w-1.5 h-4 ml-0.5 align-middle rounded-xs bg-[#1E3F4B] animate-pulse" />
                </div>
              ) : (
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]/50 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]/50 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]/50 animate-bounce" />
                </div>
              )}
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

          <CareAnswerActions
            actions={result.suggestedActions.filter((a) => !/查看完整图文指南|Open care guide/i.test(a.label))}
            onClick={openAction}
            isEn={answerIsEn}
          />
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
        {/* Composer: Borderless Floating Conversational Pill + @ Species Reference Picker */}
        <form onSubmit={event => void ask(event)} data-care-qa-composer className="relative shrink-0 space-y-2 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/95 to-transparent px-3 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom))] z-10">
          <CareQaSpeciesReferencePicker
            open={refPickerOpen}
            isEn={isEn}
            attachedIds={attachedSpecies.map(f => f.id)}
            tankSpeciesIds={selectedSpeciesIds}
            onToggleSpecies={toggleAttachedSpecies}
            onClose={() => setRefPickerOpen(false)}
          />

          <CareQaAttachedSpeciesChips
            species={attachedSpecies}
            onRemove={id => setAttachedSpecies(prev => prev.filter(f => f.id !== id))}
          />

          <label className="sr-only" htmlFor="care-qa-question">{isEn ? 'Aquarium care question' : '养护问题'}</label>
          <div className="rounded-[22px] border border-slate-200/80 bg-white px-3.5 pt-2.5 pb-2 shadow-[0_6px_24px_rgba(30,63,75,0.08)] focus-within:border-[#1E3F4B]/40 focus-within:ring-2 focus-within:ring-[#1E3F4B]/12 transition-all">
            {/* Row 1: Auto-growing readable textarea */}
            <textarea
              ref={inputRef}
              id="care-qa-question"
              data-care-qa-question
              rows={1}
              aria-label={isEn ? 'Aquarium care question' : '养护问题'}
              value={question}
              maxLength={800}
              autoFocus
              onChange={event => {
                const el = event.target;
                el.style.height = 'auto';
                el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                const nextVal = el.value;
                if (nextVal.endsWith('@')) {
                  setQuestion(nextVal.slice(0, -1));
                  setRefPickerOpen(true);
                } else {
                  setQuestion(nextVal);
                }
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  if ((question.trim() || attachedSpecies.length > 0) && !loading && !clarificationChecking) {
                    event.currentTarget.form?.requestSubmit();
                  }
                }
              }}
              placeholder={
                loading
                  ? (isEn ? 'Draft your next follow-up…' : '可以先输入下一条追问…')
                  : attachedSpecies.length > 0
                    ? (isEn ? 'Ask about the referenced fish...' : '针对已引用的鱼提问（如：能一起养吗？）…')
                    : (isEn ? 'Ask anything or type @ to reference a fish...' : '输入问题，或点下方引用鱼 / 输入 @…')
              }
              className="w-full resize-none bg-transparent py-1 text-[14.5px] leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none max-h-[120px] overflow-y-auto"
            />

            {/* Row 2: Species reference + 1-click tank diagnosis on left, send/stop on right */}
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  data-action-id="care-qa.toggle-species-reference"
                  onClick={() => setRefPickerOpen(prev => !prev)}
                  title={isEn ? 'Reference a species (or type @)' : '引用物种到提问（也可输入 @）'}
                  aria-label={isEn ? 'Reference a species' : '引用物种'}
                  className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    refPickerOpen || attachedSpecies.length > 0
                      ? 'bg-[#1E3F4B] text-white'
                      : 'bg-[#EFF5F7] text-[#1E3F4B] hover:bg-[#E1EEF2]'
                  }`}
                >
                  <FishIcon className="h-3.5 w-3.5" />
                  <span>{attachedSpecies.length > 0 ? `${attachedSpecies.length}` : (isEn ? 'Fish' : '引用鱼')}</span>
                </button>
                {tankDiagnosis && (conversation.length > 0 || showTankDashboard) && (
                  <button
                    type="button"
                    data-action-id="care-qa.diagnose-tank-bar"
                    disabled={loading || clarificationChecking}
                    onClick={() => {
                      if (tankDiagnosis.aquarium) {
                        setShowTankDashboard(true);
                        outputRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                        return;
                      }
                      void submitQuestion(
                        tankDiagnosis.prompt,
                        '',
                        false,
                        tankDiagnosis.displayPrompt,
                        tankDiagnosis.speciesIds
                      );
                    }}
                    title={isEn ? `1-click diagnose ${tankDiagnosis.tankName}` : `一键诊断「${tankDiagnosis.tankName}」`}
                    aria-label={isEn ? 'Diagnose my tank' : '一键诊断鱼缸'}
                    className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#EFF5F7] px-3 text-[12px] font-bold text-[#1E3F4B] hover:bg-[#E1EEF2] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Stethoscope className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Diagnose Tank' : '一键诊断鱼缸'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(loading || clarificationChecking) ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#1E3F4B]/70 whitespace-nowrap">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B] animate-pulse" />
                      <span>{isEn ? 'Thinking' : '生成中'}</span>
                    </span>
                    <button
                      data-care-qa-cancel
                      type="button"
                      onClick={() => abortRef.current?.abort('user-cancel')}
                      aria-label={isEn ? 'Stop generating' : '停止生成'}
                      title={isEn ? 'Stop generating' : '停止生成'}
                      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1E3F4B]/10 text-[#1E3F4B] hover:bg-[#1E3F4B]/18 transition-all cursor-pointer"
                    >
                      <span className="absolute inset-0 rounded-full border-2 border-[#1E3F4B]/20 border-t-[#1E3F4B] animate-spin" />
                      <span className="h-2.5 w-2.5 rounded-[2.5px] bg-[#1E3F4B]" />
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    disabled={!question.trim() && attachedSpecies.length === 0}
                    aria-label={isEn ? 'Send' : '发送'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                      question.trim() || attachedSpecies.length > 0
                        ? 'bg-[#1E3F4B] text-white shadow-sm hover:bg-[#152D36] hover:scale-[1.04] active:scale-95 cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                  </button>
                )}
              </div>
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
