import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpenCheck, Loader2, Save, Send, ShieldCheck } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../components/common/ToastProvider';
import { fishData } from '../data/fishData';
import { isAquaM2Focus60Fish } from '../data/aquaM2Focus60';
import { type ReviewedCompatibilityProfile, type ReviewedPairRule, type ReviewedStageRiskProfile } from '../data/compatibilityEvidence';
import { getRuntimeCompatibilityEvidenceAudit, hydrateReviewedCompatibilityEvidence } from '../data/runtimeCompatibilityEvidence';
import { AquaGuideApiError } from '../services/api/api-client';
import { isLocalBusinessAdminMode } from '../services/admin/local-business-admin.store';
import type { OperationsTaskReturnContext } from '../services/admin/operations-work-item.service';
import {
  compatibilityAdminService,
  type CompatibilityFieldReviewInbox,
  type CompatibilityM2FieldReviewBatch,
  type AdminCompatibilityPairRuleRevision,
  type AdminCompatibilityProfileRevision,
} from '../services/admin/compatibility-admin.service';

const confidenceLabel = { high: '高', medium: '中', low: '低', unknown: '未知' } as const;
const verdictLabel = { compatible: '可混养', caution: '谨慎混养', not_recommended: '不建议', insufficient_data: '信息不足' } as const;
const revisionStatusLabel = {
  draft: 'Draft', pending_review: '待审核', approved: '已批准', rejected: '已驳回', published: '已发布', superseded: '已替代',
} as const;
const revisionStatusClass = {
  draft: 'border-slate-200 bg-slate-50 text-slate-700',
  pending_review: 'border-amber-200 bg-amber-50 text-amber-800',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-red-200 bg-red-50 text-red-800',
  published: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  superseded: 'border-slate-200 bg-slate-50 text-slate-500',
} as const;
const verdictClass = {
  compatible: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  caution: 'border-amber-200 bg-amber-50 text-amber-800',
  not_recommended: 'border-red-200 bg-red-50 text-red-800',
  insufficient_data: 'border-slate-200 bg-slate-50 text-slate-700',
} as const;

type RevisionCapability = 'loading' | 'ready' | 'unavailable';
type RequiredFact = AdminCompatibilityProfileRevision['requiredFacts'][number];
type StageRiskDraft = AdminCompatibilityProfileRevision['stageRiskRules'][number];
type DraftForm = {
  behaviorTraits: string;
  minimumGroupSize: string;
  predationTargets: string;
  confidence: 'high' | 'medium' | 'low' | 'unknown';
  requiredFacts: RequiredFact[];
  stageRiskRules: StageRiskDraft[];
};
type PairDraftForm = { verdict: 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data'; riskType: string; reason: string; mitigation: string; basis: 'species_trait' | 'pair_rule' | 'tank_condition' | 'rule_inference'; confidence: 'high' | 'medium' | 'low' | 'unknown' };

const requiredFactOptions: Array<{ value: RequiredFact; label: string }> = [
  { value: 'water', label: '水体' }, { value: 'temperature', label: '温度' }, { value: 'ph', label: 'pH' },
  { value: 'adult_size', label: '成体尺寸' }, { value: 'tank_size', label: '缸体' }, { value: 'social_behavior', label: '社会行为' },
  { value: 'territoriality', label: '领地性' }, { value: 'predation', label: '捕食' }, { value: 'breeding_behavior', label: '繁殖行为' },
];
const lifeStageOptions: Array<{ value: StageRiskDraft['youngerStages'][number]; label: string }> = [
  { value: 'fry', label: '鱼苗' }, { value: 'juvenile', label: '幼体' }, { value: 'subadult', label: '亚成体' }, { value: 'adult', label: '成体' }, { value: 'unknown', label: '未知' },
];
const toggleListValue = <T extends string>(items: T[], value: T) => items.includes(value) ? items.filter(item => item !== value) : [...items, value];

const draftFormFromRevision = (revision: AdminCompatibilityProfileRevision): DraftForm => ({
  behaviorTraits: revision.behaviorTraits.join('\n'),
  minimumGroupSize: revision.minimumGroupSize ? String(revision.minimumGroupSize) : '',
  predationTargets: revision.predationTargets.join('\n'),
  confidence: revision.confidence,
  requiredFacts: [...revision.requiredFacts],
  stageRiskRules: revision.stageRiskRules.map(rule => ({ ...rule, youngerStages: [...rule.youngerStages], olderStages: [...rule.olderStages], mitigation: [...rule.mitigation], citations: rule.citations.map(source => ({ ...source })) })),
});

const pairDraftFormFromRevision = (revision: AdminCompatibilityPairRuleRevision): PairDraftForm => ({
  verdict: revision.verdict,
  riskType: revision.riskType,
  reason: revision.reason,
  mitigation: revision.mitigation.join('\n'),
  basis: revision.basis,
  confidence: revision.confidence,
});
const compatibilityPairKey = (left: string, right: string) => [left, right].sort().join('__');

const lines = (value: string) => value.split('\n').map(item => item.trim()).filter(Boolean);
const errorText = (error: unknown) => error instanceof AquaGuideApiError ? error.message : 'Compatibility Draft 操作没有完成。';
const reviewArtifactGaps = (revision: AdminCompatibilityProfileRevision | AdminCompatibilityPairRuleRevision | null) => {
  if (!revision) return [] as string[];
  const gaps: string[] = [];
  if (!revision.impactReport?.changedFields?.length) gaps.push('Impact Check');
  if (!revision.regressionReport?.evaluatedScenarios) gaps.push('Regression');
  if (!revision.citationSnapshots.length || (revision.evidenceResolution?.length || 0) < revision.citationSnapshots.length) gaps.push('Canonical Evidence');
  if ('species' in revision && revision.stageRiskRules.some(rule => (revision.stageRiskEvidenceResolution?.[rule.ruleKey]?.length || 0) < rule.citations.length)) gaps.push('Stage Risk Evidence');
  return gaps;
};

const citationSnapshotsFromProfile = (profile: ReviewedCompatibilityProfile) => profile.citations.map(source => ({
  sourceKey: source.id,
  title: source.title,
  publisher: source.publisher,
  url: source.url,
  sourceType: source.sourceType,
  reviewStatus: source.reviewStatus,
}));

const citationSnapshotsFromStageRisk = (rule: ReviewedStageRiskProfile) => rule.citations.map(source => ({
  sourceKey: source.id, title: source.title, publisher: source.publisher, url: source.url, sourceType: source.sourceType, reviewStatus: source.reviewStatus,
}));

const citationSnapshotsFromPairRule = (rule: ReviewedPairRule) => rule.citations.map(source => ({
  sourceKey: source.id, title: source.title, publisher: source.publisher, url: source.url, sourceType: source.sourceType, reviewStatus: source.reviewStatus,
}));

export default function CompatibilityAdmin() {
  const navigate = useNavigate();
  const location = useLocation();
  const deepLinkParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const operationsReturnContext = (location.state as { operationsReturn?: OperationsTaskReturnContext } | null)?.operationsReturn || null;
  const requestedRevisionKind = deepLinkParams.get('kind');
  const requestedRevisionId = deepLinkParams.get('revision');
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [fieldReviewInbox, setFieldReviewInbox] = useState<CompatibilityFieldReviewInbox | null>(null);
  const [fieldReviewInboxError, setFieldReviewInboxError] = useState('');
  // Fetch the ORIGINAL 308-fish / 95-field review snapshot from the
  // existing authenticated admin API. Never statically bundle draft sources.
  const [m2ReviewFilter, setM2ReviewFilter] = useState<'focus60' | 'priority20' | 'all' | 'no_review' | 'reviewed_unknown' | 'draft'>('focus60');
  const [m2FullCatalogBatch, setM2FullCatalogBatch] = useState<CompatibilityM2FieldReviewBatch | null>(null);
  const [m2BatchStatus, setM2BatchStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [m2BatchError, setM2BatchError] = useState('');
  const [m2BatchRetry, setM2BatchRetry] = useState(0);
  const visibleM2Rows = useMemo(() => (m2FullCatalogBatch?.rows ?? []).filter(item => m2ReviewFilter === 'all'
    || (m2ReviewFilter === 'focus60' ? isAquaM2Focus60Fish(item.speciesId)
      : m2ReviewFilter === 'priority20' ? item.priorityCohort20 : item.lane === m2ReviewFilter)), [m2ReviewFilter, m2FullCatalogBatch]);
  useEffect(() => {
    let active = true;
    setM2BatchStatus('loading');
    setM2FullCatalogBatch(null);
    setM2BatchError('');
    compatibilityAdminService.getM2FieldReviewBatch().then(batch => {
      if (!active) return;
      if (!batch || !Array.isArray(batch.rows) || batch.rows.length !== 95 ||
          batch.summary?.directGapSlots !== 95 ||
          batch.rows.some(row => row.mayAutoApprove === true || row.mayChangePairRules === true || row.mayAddFish === true)) {
        throw new Error('ADMIN_REVIEW_BATCH_INVALID');
      }
      setM2FullCatalogBatch(batch);
      setM2BatchStatus('ready');
    }).catch(() => {
      if (!active) return;
      setM2FullCatalogBatch(null);
      setM2BatchStatus('error');
      setM2BatchError('95项审核批次暂时不可读取。请确认管理员登录状态及服务端连接；不会自动批准任何草案。');
    });
    return () => { active = false; };
  }, [m2BatchRetry]);
  useEffect(() => {
    let active = true;
    compatibilityAdminService.getFieldReviewInbox()
      .then(item => { if (active) { setFieldReviewInbox(item); setFieldReviewInboxError(''); } })
      .catch(() => { if (active) { setFieldReviewInbox(null); setFieldReviewInboxError('待审任务尚未可读取；不代表已经批准。'); } });
    return () => { active = false; };
  }, []);

  const [revisions, setRevisions] = useState<AdminCompatibilityProfileRevision[]>([]);
  const [revisionCapability, setRevisionCapability] = useState<RevisionCapability>('loading');
  const [writableCatalogKeys, setWritableCatalogKeys] = useState<string[]>([]);
  const [revisionError, setRevisionError] = useState('');
  const [selectedRevisionId, setSelectedRevisionId] = useState<string | null>(null);
  const [draftForm, setDraftForm] = useState<DraftForm | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileReviewNote, setProfileReviewNote] = useState('');
  const [isProfileReviewing, setIsProfileReviewing] = useState(false);
  const [isProfileRepairing, setIsProfileRepairing] = useState(false);
  const [isProfilePublishing, setIsProfilePublishing] = useState(false);
  const [isPublishGateRefreshing, setIsPublishGateRefreshing] = useState(false);
  const [pairRevisions, setPairRevisions] = useState<AdminCompatibilityPairRuleRevision[]>([]);
  const [pairRevisionCapability, setPairRevisionCapability] = useState<RevisionCapability>('loading');
  const [writablePairKeys, setWritablePairKeys] = useState<string[]>([]);
  const [pairRevisionError, setPairRevisionError] = useState('');
  const [selectedPairRevisionId, setSelectedPairRevisionId] = useState<string | null>(null);
  const [pairDraftForm, setPairDraftForm] = useState<PairDraftForm | null>(null);
  const [isPairSaving, setIsPairSaving] = useState(false);
  const [isPairSubmitting, setIsPairSubmitting] = useState(false);
  const [pairReviewNote, setPairReviewNote] = useState('');
  const [isPairReviewing, setIsPairReviewing] = useState(false);
  const [isPairRepairing, setIsPairRepairing] = useState(false);
  const [isPairPublishing, setIsPairPublishing] = useState(false);
  const [audit, setAudit] = useState(() => getRuntimeCompatibilityEvidenceAudit());
  const profileDeepLinkAppliedRef = useRef(false);
  const pairDeepLinkAppliedRef = useRef(false);
  const speciesById = useMemo(() => new Map(fishData.map(item => [item.id, item])), []);
  const baselineLabel = isLocalBusinessAdminMode ? 'Local baseline' : 'DB baseline';
  const publishAlignmentLabel = isLocalBusinessAdminMode ? 'Local/runtime baseline' : 'DB/runtime baseline';
  const impactLabel = isLocalBusinessAdminMode ? '本地 Impact Check' : '服务器 Impact Check';

  useEffect(() => {
    let active = true;
    compatibilityAdminService.listProfileRevisions()
      .then(workspace => {
        if (!active) return;
        setRevisions(workspace.revisions);
        setWritableCatalogKeys(workspace.writableCatalogKeys);
        setRevisionCapability('ready');
        setRevisionError('');
      })
      .catch(error => {
        if (!active) return;
        setRevisionCapability('unavailable');
        setRevisionError(errorText(error));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    compatibilityAdminService.listPairRuleRevisions()
      .then(workspace => {
        if (!active) return;
        setPairRevisions(workspace.revisions);
        setWritablePairKeys(workspace.writablePairKeys);
        setPairRevisionCapability('ready');
        setPairRevisionError('');
      })
      .catch(error => {
        if (!active) return;
        setPairRevisionCapability('unavailable');
        setPairRevisionError(errorText(error));
      });
    return () => { active = false; };
  }, []);

  const writableCatalogKeySet = useMemo(() => new Set(writableCatalogKeys), [writableCatalogKeys]);
  const activeRevisionByCatalogKey = useMemo(() => new Map(
    revisions.filter(item => ['draft', 'pending_review', 'approved'].includes(item.status)).map(item => [item.species.catalogKey, item]),
  ), [revisions]);
  const selectedRevision = revisions.find(item => item.id === selectedRevisionId) || null;
  const writablePairKeySet = useMemo(() => new Set(writablePairKeys), [writablePairKeys]);
  const activePairRevisionByKey = useMemo(() => new Map(
    pairRevisions.filter(item => ['draft', 'pending_review', 'approved'].includes(item.status)).map(item => [compatibilityPairKey(item.speciesA.catalogKey, item.speciesB.catalogKey), item]),
  ), [pairRevisions]);
  const selectedPairRevision = pairRevisions.find(item => item.id === selectedPairRevisionId) || null;
  useEffect(() => {
    if (profileDeepLinkAppliedRef.current || requestedRevisionKind !== 'profile' || !requestedRevisionId) return;
    const revision = revisions.find(item => item.id === requestedRevisionId);
    if (!revision) return;
    profileDeepLinkAppliedRef.current = true;
    setSelectedRevisionId(revision.id);
    setDraftForm(draftFormFromRevision(revision));
    setProfileReviewNote(revision.reviewNote || '');
    setRevisionError('');
  }, [requestedRevisionId, requestedRevisionKind, revisions, selectedRevisionId]);
  useEffect(() => {
    if (pairDeepLinkAppliedRef.current || requestedRevisionKind !== 'pair' || !requestedRevisionId) return;
    const revision = pairRevisions.find(item => item.id === requestedRevisionId);
    if (!revision) return;
    pairDeepLinkAppliedRef.current = true;
    setSelectedPairRevisionId(revision.id);
    setPairDraftForm(pairDraftFormFromRevision(revision));
    setPairReviewNote(revision.reviewNote || '');
    setPairRevisionError('');
  }, [pairRevisions, requestedRevisionId, requestedRevisionKind, selectedPairRevisionId]);
  useEffect(() => {
    const exactMatch = requestedRevisionKind === 'profile'
      ? selectedRevisionId === requestedRevisionId
      : requestedRevisionKind === 'pair' && selectedPairRevisionId === requestedRevisionId;
    if (!exactMatch) return;
    const testId = requestedRevisionKind === 'profile' ? 'compatibility-draft-editor' : 'compatibility-pair-draft-editor';
    window.setTimeout(() => document.querySelector(`[data-testid="${testId}"]`)?.scrollIntoView({ block: 'start' }), 0);
  }, [requestedRevisionId, requestedRevisionKind, selectedPairRevisionId, selectedRevisionId]);
  const profileReviewGaps = reviewArtifactGaps(selectedRevision);
  const pairReviewGaps = reviewArtifactGaps(selectedPairRevision);
  const profileReviewArtifactsReady = profileReviewGaps.length === 0;
  const pairReviewArtifactsReady = pairReviewGaps.length === 0;
  const profileRegressionReady = Boolean(selectedRevision?.regressionReport && selectedRevision.regressionReport.evaluatedScenarios > 0);
  const pairRegressionReady = Boolean(selectedPairRevision?.regressionReport && selectedPairRevision.regressionReport.evaluatedScenarios > 0);
  const runtimePublishReady = audit.status.source === 'reviewed-db'
    && writableCatalogKeys.length === audit.reviewedProfiles.length
    && writablePairKeys.length === audit.reviewedPairRules.length;

  const normalizedQuery = query.trim().toLowerCase();
  const profiles = audit.reviewedProfiles.filter(profile => {
    if (!normalizedQuery) return true;
    const species = speciesById.get(profile.speciesId);
    return `${profile.speciesId} ${species?.name || ''} ${species?.scientificName || ''} ${profile.behaviorTraits.join(' ')}`.toLowerCase().includes(normalizedQuery);
  });
  const pairRules = audit.reviewedPairRules.filter(rule => {
    if (!normalizedQuery) return true;
    const names = rule.speciesIds.map(id => speciesById.get(id)?.name || id).join(' ');
    return `${names} ${rule.riskType} ${rule.reason}`.toLowerCase().includes(normalizedQuery);
  });

  const selectRevision = (revision: AdminCompatibilityProfileRevision) => {
    setSelectedRevisionId(revision.id);
    setDraftForm(draftFormFromRevision(revision));
    setProfileReviewNote(revision.reviewNote || '');
    setRevisionError('');
  };

  const beginDraft = async (profile: ReviewedCompatibilityProfile) => {
    const species = speciesById.get(profile.speciesId);
    if (!species || revisionCapability !== 'ready' || !writableCatalogKeySet.has(profile.speciesId)) return;
    setIsSaving(true);
    setRevisionError('');
    try {
      const created = await compatibilityAdminService.createProfileRevision({
        catalogKey: profile.speciesId,
        behaviorTraits: profile.behaviorTraits,
        minimumGroupSize: profile.minimumGroupSize ?? null,
        predationTargets: profile.predationTargets,
        confidence: profile.confidence,
        citations: citationSnapshotsFromProfile(profile),
        requiredFacts: [...(profile.requiredFacts || [])],
        ...(profile.stockingGuidance ? { stockingGuidance: { ...profile.stockingGuidance, constraints: [...profile.stockingGuidance.constraints], evidenceIds: [...profile.stockingGuidance.evidenceIds] } } : {}),
        stageRiskRules: audit.reviewedStageRiskProfiles.filter(rule => rule.speciesId === profile.speciesId).map(rule => ({
          ruleKey: `${rule.speciesId}:${rule.riskType}`, youngerStages: [...rule.youngerStages], olderStages: [...rule.olderStages],
          verdict: rule.verdict, riskType: rule.riskType, reason: rule.reason, mitigation: [...rule.mitigation], basis: rule.basis, confidence: rule.confidence,
          citations: citationSnapshotsFromStageRisk(rule),
        })),
      });
      setRevisions(items => [created, ...items.filter(item => item.id !== created.id)]);
      selectRevision(created);
      showToast(`${species.name} Compatibility Draft 已创建`, 'success');
    } catch (error) {
      const message = errorText(error);
      setRevisionError(message);
      showToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const saveDraft = async () => {
    if (!selectedRevision || !draftForm || selectedRevision.status !== 'draft') return;
    const minimumGroupSize = draftForm.minimumGroupSize.trim() ? Number(draftForm.minimumGroupSize) : null;
    if (minimumGroupSize !== null && (!Number.isInteger(minimumGroupSize) || minimumGroupSize <= 0)) {
      setRevisionError('最低群体数量必须是正整数，或留空。');
      return;
    }
    setIsSaving(true);
    setRevisionError('');
    try {
      const updated = await compatibilityAdminService.updateProfileRevision(selectedRevision.id, selectedRevision.version, {
        behaviorTraits: lines(draftForm.behaviorTraits),
        minimumGroupSize,
        predationTargets: lines(draftForm.predationTargets),
        confidence: draftForm.confidence,
        requiredFacts: draftForm.requiredFacts,
        ...(selectedRevision.stockingGuidance ? { stockingGuidance: selectedRevision.stockingGuidance } : {}),
        stageRiskRules: draftForm.stageRiskRules,
      });
      setRevisions(items => items.map(item => item.id === updated.id ? updated : item));
      selectRevision(updated);
      showToast('Compatibility Draft 已保存', 'success');
    } catch (error) {
      const message = errorText(error);
      setRevisionError(message);
      showToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const submitDraft = async () => {
    if (!selectedRevision || selectedRevision.status !== 'draft') return;
    if (!window.confirm('提交审核后将锁定 Draft 编辑；当前 reviewed Compatibility 仍不会改变。确认继续吗？')) return;
    setIsSubmitting(true);
    setRevisionError('');
    try {
      const submitted = await compatibilityAdminService.submitProfileRevision(selectedRevision.id, selectedRevision.version);
      setRevisions(items => items.map(item => item.id === submitted.id ? submitted : item));
      selectRevision(submitted);
      showToast('Compatibility revision 已提交审核', 'success');
    } catch (error) {
      const message = errorText(error);
      setRevisionError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };


  const repairProfileReviewChecks = async () => {
    if (!selectedRevision || !['pending_review', 'approved'].includes(selectedRevision.status)) return;
    if (selectedRevision.status === 'approved' && !window.confirm('重新生成检查会撤销当前批准并回到待审核；需要重新人工批准。确认继续吗？')) return;
    setIsProfileRepairing(true);
    setRevisionError('');
    try {
      const repaired = await compatibilityAdminService.repairProfileReviewChecks(selectedRevision.id, selectedRevision.version);
      setRevisions(items => items.map(item => item.id === repaired.id ? repaired : item));
      selectRevision(repaired);
      showToast(selectedRevision.status === 'approved' ? '发布前检查已重新生成；旧批准已撤销，请重新审核' : '发布前检查已重新生成', 'success');
    } catch (error) {
      const message = errorText(error); setRevisionError(message); showToast(message, 'error');
    } finally { setIsProfileRepairing(false); }
  };

  const reviewProfileRevision = async (decision: 'approve' | 'reject') => {
    if (!selectedRevision || selectedRevision.status !== 'pending_review') return;
    if (decision === 'reject' && !profileReviewNote.trim()) { setRevisionError('驳回时必须填写审核说明。'); return; }
    setIsProfileReviewing(true); setRevisionError('');
    try {
      const reviewed = await compatibilityAdminService.reviewProfileRevision(selectedRevision.id, { version: selectedRevision.version, decision, note: profileReviewNote.trim() || undefined });
      setRevisions(items => items.map(item => item.id === reviewed.id ? reviewed : item));
      selectRevision(reviewed);
      showToast(decision === 'approve' ? 'Profile revision 已批准；尚未发布' : 'Profile revision 已驳回', 'success');
    } catch (error) {
      const message = errorText(error); setRevisionError(message); showToast(message, 'error');
    } finally { setIsProfileReviewing(false); }
  };

  const selectPairRevision = (revision: AdminCompatibilityPairRuleRevision) => {
    setSelectedPairRevisionId(revision.id);
    setPairDraftForm(pairDraftFormFromRevision(revision));
    setPairReviewNote(revision.reviewNote || '');
    setPairRevisionError('');
  };

  const beginPairDraft = async (rule: ReviewedPairRule) => {
    const key = compatibilityPairKey(rule.speciesIds[0], rule.speciesIds[1]);
    if (pairRevisionCapability !== 'ready' || !writablePairKeySet.has(key)) return;
    setIsPairSaving(true);
    setPairRevisionError('');
    try {
      const created = await compatibilityAdminService.createPairRuleRevision({
        catalogKeyA: rule.speciesIds[0], catalogKeyB: rule.speciesIds[1], verdict: rule.verdict,
        riskType: rule.riskType, reason: rule.reason, mitigation: rule.mitigation,
        basis: rule.basis, confidence: rule.confidence, citations: citationSnapshotsFromPairRule(rule),
      });
      setPairRevisions(items => [created, ...items.filter(item => item.id !== created.id)]);
      selectPairRevision(created);
      showToast('Pair Rule Draft 已创建', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairSaving(false); }
  };

  const savePairDraft = async () => {
    if (!selectedPairRevision || !pairDraftForm || selectedPairRevision.status !== 'draft') return;
    if (!pairDraftForm.riskType.trim() || !pairDraftForm.reason.trim()) {
      setPairRevisionError('Risk Type 与判断依据不能为空。'); return;
    }
    setIsPairSaving(true); setPairRevisionError('');
    try {
      const updated = await compatibilityAdminService.updatePairRuleRevision(selectedPairRevision.id, selectedPairRevision.version, {
        verdict: pairDraftForm.verdict, riskType: pairDraftForm.riskType.trim(), reason: pairDraftForm.reason.trim(),
        mitigation: lines(pairDraftForm.mitigation), basis: pairDraftForm.basis, confidence: pairDraftForm.confidence,
      });
      setPairRevisions(items => items.map(item => item.id === updated.id ? updated : item));
      selectPairRevision(updated); showToast('Pair Rule Draft 已保存', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairSaving(false); }
  };

  const submitPairDraft = async () => {
    if (!selectedPairRevision || selectedPairRevision.status !== 'draft') return;
    if (!window.confirm('提交审核后将锁定 Pair Rule Draft；当前 reviewed Pair Rule 仍不会改变。确认继续吗？')) return;
    setIsPairSubmitting(true); setPairRevisionError('');
    try {
      const submitted = await compatibilityAdminService.submitPairRuleRevision(selectedPairRevision.id, selectedPairRevision.version);
      setPairRevisions(items => items.map(item => item.id === submitted.id ? submitted : item));
      selectPairRevision(submitted); showToast('Pair Rule revision 已提交审核', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairSubmitting(false); }
  };

  const repairPairReviewChecks = async () => {
    if (!selectedPairRevision || !['pending_review', 'approved'].includes(selectedPairRevision.status)) return;
    if (selectedPairRevision.status === 'approved' && !window.confirm('重新生成 Pair 检查会撤销当前批准并回到待审核；需要重新人工批准。确认继续吗？')) return;
    setIsPairRepairing(true);
    setPairRevisionError('');
    try {
      const repaired = await compatibilityAdminService.repairPairRuleReviewChecks(selectedPairRevision.id, selectedPairRevision.version);
      setPairRevisions(items => items.map(item => item.id === repaired.id ? repaired : item));
      selectPairRevision(repaired);
      showToast(selectedPairRevision.status === 'approved' ? 'Pair 发布前检查已重新生成；旧批准已撤销，请重新审核' : 'Pair 发布前检查已重新生成', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairRepairing(false); }
  };

  const reviewPairRevision = async (decision: 'approve' | 'reject') => {
    if (!selectedPairRevision || selectedPairRevision.status !== 'pending_review') return;
    if (decision === 'reject' && !pairReviewNote.trim()) { setPairRevisionError('驳回时必须填写审核说明。'); return; }
    setIsPairReviewing(true); setPairRevisionError('');
    try {
      const reviewed = await compatibilityAdminService.reviewPairRuleRevision(selectedPairRevision.id, { version: selectedPairRevision.version, decision, note: pairReviewNote.trim() || undefined });
      setPairRevisions(items => items.map(item => item.id === reviewed.id ? reviewed : item));
      selectPairRevision(reviewed);
      showToast(decision === 'approve' ? 'Pair Rule revision 已批准；尚未发布' : 'Pair Rule revision 已驳回', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairReviewing(false); }
  };


  const refreshReviewedAuthority = async () => {
    const status = await hydrateReviewedCompatibilityEvidence(true);
    setAudit(getRuntimeCompatibilityEvidenceAudit());
    return status;
  };

  const recheckRuntimePublishGate = async () => {
    setIsPublishGateRefreshing(true);
    try {
      const status = await refreshReviewedAuthority();
      const refreshedAudit = getRuntimeCompatibilityEvidenceAudit();
      const aligned = status.source === 'reviewed-db'
        && writableCatalogKeys.length === refreshedAudit.reviewedProfiles.length
        && writablePairKeys.length === refreshedAudit.reviewedPairRules.length;
      if (aligned) showToast('Compatibility 发布资格已恢复；可以继续发布', 'success');
      else showToast(`发布仍锁定：${publishAlignmentLabel} 尚未全量对齐`, 'error');
    } finally {
      setIsPublishGateRefreshing(false);
    }
  };

  const publishProfileRevision = async () => {
    if (!selectedRevision || selectedRevision.status !== 'approved' || !runtimePublishReady) return;
    if (!window.confirm('这会把已批准 Profile revision 作为新的 reviewed Compatibility 版本发布，并立即影响后续混养判断。确认继续吗？')) return;
    setIsProfilePublishing(true); setRevisionError('');
    try {
      const published = await compatibilityAdminService.publishProfileRevision(selectedRevision.id, selectedRevision.version);
      setRevisions(items => items.map(item => item.id === published.id ? published : item));
      selectRevision(published);
      const status = await refreshReviewedAuthority();
      if (status.source !== 'reviewed-db') {
        setRevisionError('Profile 已发布，但 reviewed runtime 暂时回退到静态基线；请先恢复 Compatibility bootstrap 再继续发布。');
        showToast('Profile 已发布，但 runtime 尚未确认新 authority', 'error');
      } else showToast('Profile reviewed version 已发布', 'success');
    } catch (error) {
      const message = errorText(error); setRevisionError(message); showToast(message, 'error');
    } finally { setIsProfilePublishing(false); }
  };

  const publishPairRevision = async () => {
    if (!selectedPairRevision || selectedPairRevision.status !== 'approved' || !runtimePublishReady) return;
    if (!window.confirm('这会把已批准 Pair Rule revision 作为新的 reviewed Compatibility 版本发布，并立即影响后续混养判断。确认继续吗？')) return;
    setIsPairPublishing(true); setPairRevisionError('');
    try {
      const published = await compatibilityAdminService.publishPairRuleRevision(selectedPairRevision.id, selectedPairRevision.version);
      setPairRevisions(items => items.map(item => item.id === published.id ? published : item));
      selectPairRevision(published);
      const status = await refreshReviewedAuthority();
      if (status.source !== 'reviewed-db') {
        setPairRevisionError('Pair Rule 已发布，但 reviewed runtime 暂时回退到静态基线；请先恢复 Compatibility bootstrap 再继续发布。');
        showToast('Pair Rule 已发布，但 runtime 尚未确认新 authority', 'error');
      } else showToast('Pair Rule reviewed version 已发布', 'success');
    } catch (error) {
      const message = errorText(error); setPairRevisionError(message); showToast(message, 'error');
    } finally { setIsPairPublishing(false); }
  };

  return (
    <div className="min-h-[100dvh] bg-[#e8efec] p-3 text-ink md:p-6">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="返回管理后台" onClick={() => navigate('/admin/content', { state: operationsReturnContext ? { returnedOperationsTask: operationsReturnContext } : undefined })} className="flex h-11 w-11 shrink-0 items-center justify-center border border-slate-200 bg-white hover:bg-slate-50"><ArrowLeft className="h-5 w-5" /></button>
            <div className="min-w-0"><div className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">Compatibility Authority</div><h1 className="truncate text-xl font-black">Compatibility Admin</h1></div>
          </div>
          <span className={`rounded-full border px-3 py-1.5 text-xs font-black ${revisionCapability === 'ready' && pairRevisionCapability === 'ready' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-ink/55'}`}>
            {revisionCapability === 'loading' || pairRevisionCapability === 'loading' ? '检查 Draft storage…' : revisionCapability === 'ready' && pairRevisionCapability === 'ready' ? 'Profile / Pair Draft 已启用' : revisionCapability === 'ready' || pairRevisionCapability === 'ready' ? '部分 Draft 已启用' : '只读审核基线'}
          </span>
        </header>

        <section data-testid="compatibility-authority-note" className="mt-3 border-l-2 border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold leading-5 text-ink/55">
          reviewed Compatibility baseline 始终保持独立。Draft 与审核不会修改 runtime；只有完成 Impact、真实 Compatibility Regression、Canonical Evidence、人工批准且 {publishAlignmentLabel} 全量对齐后，才允许 versioned publish。
        </section>

        <section data-testid="compatibility-field-review-inbox" className="mt-3 bg-white px-4 py-3" aria-labelledby="compatibility-field-review-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 id="compatibility-field-review-title" className="text-sm font-black">专业字段审核 · 现有任务</h2><p className="mt-1 text-xs text-ink/55">只读审核材料。科学／记录级使用权签核前不允许 Field Authority 批准。</p></div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">待独立审核</span>
          </div>
          {fieldReviewInbox ? <div className="mt-3 space-y-3" data-testid="compatibility-field-review-real-task">
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-ink/70"><span>玻璃猫鱼 · {fieldReviewInbox.scientificName}</span><span>{fieldReviewInbox.field}: group</span><span>最低数量：未获核验</span></div>
            <div className="text-[11px] font-mono break-all text-ink/45">{fieldReviewInbox.taskId}</div>
            <div className="grid gap-2 md:grid-cols-2">{fieldReviewInbox.sources.map(source => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" className="block min-w-0 border-l-2 border-slate-200 bg-slate-50 p-3 hover:bg-slate-100">
              <div className="text-xs font-bold text-ink/80">{source.title}</div><div className="mt-1 text-[11px] text-ink/55">{source.publisher} · 原始 PDF 来源</div><div className="mt-1 break-all font-mono text-[10px] text-ink/40">SHA-256: {source.contentSha256}</div>
            </a>)}</div>
            <p className="text-xs font-semibold text-amber-800">科学签核：{fieldReviewInbox.scientificSignoff === 'pending' ? '未取得' : '未核验'} · 权利签核：{fieldReviewInbox.rightsSignoff === 'pending' ? '未取得' : '未核验'}。实验每群 5 条不能当作最低饲养数量；现阶段不产生混养许可。</p>
            <p className="text-[11px] text-ink/45">状态来自本地原审核队列，不代表 Supabase 已批准。正式字段与两鱼／三鱼网页验证均须等待独立签核。</p>
          </div> : <p role="status" className="mt-3 text-xs text-ink/55">{fieldReviewInboxError || '正在读取现有待审任务…'}</p>}
        </section>

        <section data-testid="compatibility-full-review-95" className="mt-3 bg-white px-4 py-4" aria-labelledby="compatibility-full-review-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="compatibility-full-review-title" className="text-sm font-black">专业字段 · 308 种鱼全量差分与原审核批次</h2>
              <p className="mt-1 text-xs leading-5 text-ink/55">
                308 种鱼 × 8 项核心字段共 2464 项。已审核 {m2FullCatalogBatch?.summary.reviewed ?? '—'} 项；未就绪 {m2FullCatalogBatch?.summary.unready ?? '—'} 项，其中身份 728、品系 370、直接专业缺口 95。
                下面的 95 项来自原 CatalogFieldReviews 和已校验来源，不新建 Reviewer，不因数据开放就自动批准。
                当前 M2 只对60种常规家养鱼的26个直接缺口新增审核；其余69项保留历史状态，不再作为默认新任务。
              </p>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-ink/70">
              95 项 · 无记录 61 · 原 unknown 25 · 草案 9
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="专业字段审核批次筛选" data-testid="compatibility-review-lane-filters">
            {([
              { key: 'focus60', label: '当前60种 · 26项' },
              { key: 'priority20', label: '历史优先 20 项' },
              { key: 'all', label: '全部 95 项' },
              { key: 'no_review', label: '缺证据 61 项' },
              { key: 'reviewed_unknown', label: '旧 unknown 25 项' },
              { key: 'draft', label: '待签核 9 项' },
            ] as const).map(filter => (
              <button
                key={filter.key}
                type="button"
                aria-pressed={m2ReviewFilter === filter.key}
                onClick={() => setM2ReviewFilter(filter.key)}
                data-testid={'compatibility-review-filter-' + filter.key}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${m2ReviewFilter === filter.key
                  ? 'border-slate-700 bg-slate-800 text-white'
                  : 'border-slate-200 bg-white text-ink/70 hover:bg-slate-50'}`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          {m2BatchStatus === 'loading' && <p role="status" data-testid="compatibility-review-loading" className="mt-3 text-xs text-ink/60">正在通过管理员权限读取原审核批次，不将任何草案视作已批准。</p>}
          {m2BatchStatus === 'error' && <div role="alert" data-testid="compatibility-review-load-error" className="mt-3 flex flex-wrap items-center gap-3 text-xs text-amber-800">
            <span>{m2BatchError}</span>
            <button type="button" onClick={() => setM2BatchRetry(count => count + 1)} data-testid="compatibility-review-retry" className="rounded-md border border-amber-300 px-3 py-1 font-semibold">重新加载</button>
          </div>}
          <p className="mt-3 text-xs font-semibold text-ink/60" role="status" data-testid="compatibility-review-visible-count">
            当前显示 {m2FullCatalogBatch ? visibleM2Rows.length : '—'} / 95 项 · 来源合规和科学用途独立审查，禁止自动晋级
          </p>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {visibleM2Rows.map(item => <details key={item.speciesId + '/' + item.field} data-testid="compatibility-full-review-row" className="min-w-0 border border-slate-200 bg-white px-3 py-2.5">
              <summary className="cursor-pointer text-xs font-bold leading-5 text-ink/80">
                <span className="mr-2 text-ink/45">{item.speciesId}</span>{item.commonName}
                <span className="ml-2 font-mono text-[11px] text-ink/50">{item.field}</span>
                <span className="ml-2 text-[11px] text-amber-700">{item.lane === 'draft' ? '草案待审' : item.lane === 'reviewed_unknown' ? '旧审核仍未知' : '未有字段证据'}</span>
              </summary>
              <div className="mt-2 border-t border-slate-100 pt-2 text-xs leading-5 text-ink/70">
                <p className="italic text-ink/50">{item.scientificName}</p>
                <p className="mt-1 font-semibold">下一步：{item.nextStep}</p>
                <p className="mt-1 text-[11px] text-ink/55">直接缺口 · {item.originalCitations.length} 项原引用 · {item.reviewAction} · 不代表批准</p>
                {item.sourceLinks.length > 0 && <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                  {item.sourceLinks.map(source => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" className="max-w-full break-all text-[11px] font-semibold text-blue-700 underline underline-offset-2">{source.title}</a>)}
                </div>}
                {item.unmappedOldCitationCount > 0 && <p className="mt-1 text-[11px] text-amber-700">{item.unmappedOldCitationCount} 项旧引用暂未映射为新版来源链接；仅保留原 Reviewer 引用，不冒充已获商用许可。</p>}
                {item.openCommercialSourceClaims > 0 && <p className="mt-1 text-[11px] text-ink/55">现有来源声明开放商用，但记录级权利／科学签核仍未完成，暂不可用于正式混养。</p>}
              </div>
            </details>)}
          </div>
          <p className="mt-3 text-[11px] leading-5 text-ink/50">
            本页只读分流，无批准或批量写库操作。原受保护的玻璃猫鱼 Reviewer 任务与两份论文保持不变；正式 Field Authority、混养判断与用户鱼缸操作仍使用原有权限门禁。
          </p>
        </section>

        {revisionCapability === 'unavailable' && <div role="status" className="mt-3 rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-xs font-bold leading-5 text-ink/55">Draft storage 尚未启用：{revisionError || 'Compatibility revision API / migration 不可用。'} 当前 reviewed baseline 仍可正常审计。</div>}
        {revisionCapability === 'ready' && revisionError && <div role="alert" className="mt-3 rounded-[16px] border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{revisionError}</div>}
        {pairRevisionCapability === 'unavailable' && <div role="status" className="mt-3 rounded-[16px] border border-slate-200 bg-white px-4 py-3 text-xs font-bold leading-5 text-ink/55">Pair Rule Draft storage 尚未启用：{pairRevisionError || 'Pair Rule revision API / migration 不可用。'} reviewed Pair Rules 仍可正常审计。</div>}
        {pairRevisionCapability === 'ready' && pairRevisionError && <div role="alert" className="mt-3 rounded-[16px] border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">{pairRevisionError}</div>}

        <section data-testid="compatibility-authority-summary" className="mt-3 grid grid-cols-3 border-y border-slate-200 bg-white">
          <div className="min-w-0 border-r border-slate-100 px-3 py-2.5 last:border-r-0"><div className="text-xs font-black text-ink/45">Reviewed Profiles</div><div className="mt-1 text-lg font-black">{audit.reviewedProfiles.length}</div><div className="mt-1 text-[10px] font-bold text-ink/40">{baselineLabel} {revisionCapability === 'ready' ? `${writableCatalogKeys.length}/${audit.reviewedProfiles.length}` : '—'}</div></div>
          <div className="min-w-0 border-r border-slate-100 px-3 py-2.5 last:border-r-0"><div className="text-xs font-black text-ink/45">Reviewed Pair Rules</div><div className="mt-1 text-lg font-black">{audit.reviewedPairRules.length}</div><div className="mt-1 text-[10px] font-bold text-ink/40">{baselineLabel} {pairRevisionCapability === 'ready' ? `${writablePairKeys.length}/${audit.reviewedPairRules.length}` : '—'}</div></div>
          <div className="min-w-0 border-r border-slate-100 px-3 py-2.5 last:border-r-0"><div className="text-xs font-black text-ink/45">Active Revisions</div><div className="mt-1 text-xs font-black leading-5">Profiles {revisionCapability === 'ready' ? activeRevisionByCatalogKey.size : '—'}<br/>Pair Rules {pairRevisionCapability === 'ready' ? activePairRevisionByKey.size : '—'}</div></div>
        </section>

        {selectedRevision && draftForm && <section data-testid="compatibility-draft-editor" className="mt-4 border border-slate-200 bg-white p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><div className="text-xs font-black uppercase tracking-[0.12em] text-ink/55">Behavior Profile Revision #{selectedRevision.revisionNumber}</div><h2 className="mt-1 text-lg font-black">{selectedRevision.species.name}</h2><p className="mt-1 text-xs font-bold italic text-ink/45">{selectedRevision.species.scientificName} · baseline v{selectedRevision.baseProfileVersion || '—'}</p></div>
            <span className={`rounded-full border px-3 py-1 text-xs font-black ${revisionStatusClass[selectedRevision.status]}`}>{revisionStatusLabel[selectedRevision.status]}</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Behavior traits（每行一项）</span><textarea disabled={selectedRevision.status !== 'draft'} value={draftForm.behaviorTraits} onChange={event => setDraftForm(value => value ? { ...value, behaviorTraits: event.target.value } : value)} className="min-h-[120px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold disabled:opacity-60" /></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Predation targets（每行一项）</span><textarea disabled={selectedRevision.status !== 'draft'} value={draftForm.predationTargets} onChange={event => setDraftForm(value => value ? { ...value, predationTargets: event.target.value } : value)} className="min-h-[120px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold disabled:opacity-60" /></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>最低群体数量</span><input disabled={selectedRevision.status !== 'draft'} inputMode="numeric" value={draftForm.minimumGroupSize} onChange={event => setDraftForm(value => value ? { ...value, minimumGroupSize: event.target.value } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60" placeholder="留空表示未设置" /></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Confidence</span><select disabled={selectedRevision.status !== 'draft'} value={draftForm.confidence} onChange={event => setDraftForm(value => value ? { ...value, confidence: event.target.value as DraftForm['confidence'] } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60"><option value="high">高</option><option value="medium">中</option><option value="low">低</option><option value="unknown">未知</option></select></label>
          </div>
          <section data-testid="profile-v3-authority" className="mt-4 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><div className="text-xs font-black uppercase tracking-[0.12em] text-ink/50">Compatibility v3 authority</div><p className="mt-1 max-w-3xl text-xs font-bold leading-5 text-ink/50">Required Facts 与同种生命阶段风险属于同一个 Profile revision。Draft 可编辑；提交后锁定，人工审核看到的就是最终发布内容。</p></div>
              <span className="text-[10px] font-black text-ink/35">Profile-owned · versioned</span>
            </div>
            <div className="mt-3 rounded-[14px] border border-slate-200 bg-slate-50 p-3">
              <div className="text-xs font-black text-ink/65">Required Facts</div>
              <div className="mt-2 flex flex-wrap gap-2">{requiredFactOptions.map(option => {
                const checked = draftForm.requiredFacts.includes(option.value);
                const lockedLast = checked && draftForm.requiredFacts.length === 1;
                return <label key={option.value} className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-black ${checked ? 'border-slate-400 bg-white text-ink' : 'border-slate-200 bg-slate-100 text-ink/45'}`}>
                  <input type="checkbox" disabled={selectedRevision.status !== 'draft' || lockedLast} checked={checked} onChange={() => setDraftForm(value => value ? { ...value, requiredFacts: toggleListValue(value.requiredFacts, option.value) } : value)} />{option.label}
                </label>;
              })}</div>
            </div>
            <div className="mt-3 rounded-[14px] border border-slate-200 bg-white p-3 text-xs font-bold leading-5 text-ink/55">
              <div className="font-black text-ink/65">Stocking Guidance</div>
              {selectedRevision.stockingGuidance ? <div className="mt-1">{selectedRevision.stockingGuidance.kind} · 建议数量 {selectedRevision.stockingGuidance.recommendedMin ?? '—'}–{selectedRevision.stockingGuidance.recommendedMax ?? '—'} · {selectedRevision.stockingGuidance.constraints.join('；') || '无额外约束'}</div> : <div className="mt-1">当前 reviewed baseline 未定义显式 stocking guidance；不会凭空生成安全数量。</div>}
            </div>
            <div className="mt-3 grid gap-3">
              {draftForm.stageRiskRules.length ? draftForm.stageRiskRules.map((rule, ruleIndex) => {
                const resolved = selectedRevision.stageRiskEvidenceResolution?.[rule.ruleKey]?.length || 0;
                return <article key={rule.ruleKey} data-testid="profile-stage-risk-rule" className="border border-slate-200 bg-white p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2"><div><div className="text-xs font-black text-ink/70">Stage Risk · {rule.riskType}</div><div className="mt-0.5 text-[10px] font-bold text-ink/35">{rule.ruleKey} · {rule.basis}</div></div><span className="text-[10px] font-black text-ink/40">Evidence {resolved}/{rule.citations.length}</span></div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <div><div className="text-[11px] font-black text-ink/50">Younger stages</div><div className="mt-1.5 flex flex-wrap gap-1.5">{lifeStageOptions.map(stage => { const checked = rule.youngerStages.includes(stage.value); const lockedLast = checked && rule.youngerStages.length === 1; return <label key={`young-${stage.value}`} className="flex items-center gap-1 text-[11px] font-bold"><input type="checkbox" disabled={selectedRevision.status !== 'draft' || lockedLast} checked={checked} onChange={() => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, youngerStages: toggleListValue(item.youngerStages, stage.value) } : item) } : value)} />{stage.label}</label>; })}</div></div>
                    <div><div className="text-[11px] font-black text-ink/50">Older stages</div><div className="mt-1.5 flex flex-wrap gap-1.5">{lifeStageOptions.map(stage => { const checked = rule.olderStages.includes(stage.value); const lockedLast = checked && rule.olderStages.length === 1; return <label key={`older-${stage.value}`} className="flex items-center gap-1 text-[11px] font-bold"><input type="checkbox" disabled={selectedRevision.status !== 'draft' || lockedLast} checked={checked} onChange={() => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, olderStages: toggleListValue(item.olderStages, stage.value) } : item) } : value)} />{stage.label}</label>; })}</div></div>
                    <label className="grid gap-1 text-[11px] font-black text-ink/55"><span>Verdict</span><select disabled={selectedRevision.status !== 'draft'} value={rule.verdict} onChange={event => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, verdict: event.target.value as StageRiskDraft['verdict'] } : item) } : value)} className="h-9 border border-border bg-bg px-2 text-xs font-bold disabled:opacity-60"><option value="caution">谨慎混养</option><option value="not_recommended">不建议</option></select></label>
                    <label className="grid gap-1 text-[11px] font-black text-ink/55"><span>Confidence</span><select disabled={selectedRevision.status !== 'draft'} value={rule.confidence} onChange={event => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, confidence: event.target.value as StageRiskDraft['confidence'] } : item) } : value)} className="h-9 border border-border bg-bg px-2 text-xs font-bold disabled:opacity-60"><option value="high">高</option><option value="medium">中</option><option value="low">低</option><option value="unknown">未知</option></select></label>
                    <label className="grid gap-1 text-[11px] font-black text-ink/55 md:col-span-2"><span>Reason</span><textarea disabled={selectedRevision.status !== 'draft'} value={rule.reason} onChange={event => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, reason: event.target.value } : item) } : value)} className="min-h-[88px] border border-border bg-bg px-2 py-2 text-xs font-bold leading-5 disabled:opacity-60" /></label>
                    <label className="grid gap-1 text-[11px] font-black text-ink/55 md:col-span-2"><span>Mitigation（每行一项）</span><textarea disabled={selectedRevision.status !== 'draft'} value={rule.mitigation.join('\n')} onChange={event => setDraftForm(value => value ? { ...value, stageRiskRules: value.stageRiskRules.map((item, index) => index === ruleIndex ? { ...item, mitigation: lines(event.target.value) } : item) } : value)} className="min-h-[72px] border border-border bg-bg px-2 py-2 text-xs font-bold leading-5 disabled:opacity-60" /></label>
                  </div>
                  <div className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-bold leading-5 text-ink/45">独立 Stage Risk Evidence：{rule.citations.map(source => `${source.publisher} · ${source.sourceKey}`).join('；')}</div>
                </article>;
              }) : <div data-testid="profile-stage-risk-empty" className="border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold text-ink/45">当前 Profile 没有 reviewed Stage Risk rule。</div>}
            </div>
          </section>
          <div className="mt-4 rounded-[14px] bg-bg px-3 py-3 text-xs font-bold leading-5 text-ink/55">继承 reviewed evidence：{selectedRevision.citationSnapshots.map(source => source.publisher).join(' · ')}。Canonical Evidence：{selectedRevision.evidenceResolution?.length || 0}/{selectedRevision.citationSnapshots.length}。</div>
          {selectedRevision.impactReport?.changedFields?.length ? <div data-testid="profile-impact-report" className="mt-3 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-3 text-xs font-bold leading-5 text-amber-950">{impactLabel}：baseline v{selectedRevision.impactReport.baselineVersion} → 变更 {selectedRevision.impactReport.changedFields.join('、')}。批准只改变 revision 审核状态，不会发布到 Compatibility runtime。</div> : null}
          {selectedRevision.regressionReport ? <div data-testid="profile-regression-report" className="mt-3 rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold leading-5 text-ink/65"><div>Compatibility Regression：authority seq {selectedRevision.regressionReport.authoritySequence} · 已评估 {selectedRevision.regressionReport.evaluatedScenarios} 个场景 · 结果变化 {selectedRevision.regressionReport.changedScenarios} 个。</div>{selectedRevision.regressionReport.changes.slice(0, 5).map(change => <div key={`${change.scenario}-${change.species.join('-')}`} className="mt-1 text-[11px] text-ink/50">{change.species.map(id => speciesById.get(id)?.name || id).join(' × ')} · {change.scenario}: {change.before.status} → {change.after.status}</div>)}</div> : null}
          {['pending_review', 'approved'].includes(selectedRevision.status) && !profileReviewArtifactsReady && <div data-testid="profile-review-check-repair" className="mt-3 border border-red-200 bg-red-50 px-3 py-3 text-xs font-bold leading-5 text-red-900"><div className="font-black">发布前检查不完整：{profileReviewGaps.join(' / ')}</div><p className="mt-1">重新生成只更新 Impact / Regression / Canonical Evidence，不修改 Profile 字段。{selectedRevision.status === 'approved' ? '当前旧批准会撤销并回到待审核，必须重新人工批准。' : '生成完成后再进入人工审核。'}</p><button type="button" disabled={isProfileRepairing} onClick={() => void repairProfileReviewChecks()} className="mt-2 h-9 bg-ink px-3 text-xs font-black text-white disabled:opacity-50">{isProfileRepairing ? '生成中…' : '重新生成发布前检查'}</button></div>}
          {selectedRevision.status === 'pending_review' && profileReviewArtifactsReady && <div className="mt-3 grid gap-2"><label className="grid gap-1 text-xs font-black text-ink/60"><span>审核说明（驳回必填）</span><textarea value={profileReviewNote} onChange={event => setProfileReviewNote(event.target.value)} className="min-h-[80px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold" /></label><div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={isProfileReviewing} onClick={() => void reviewProfileRevision('reject')} className="h-10 rounded-full border border-red-200 px-4 text-sm font-black text-red-700 disabled:opacity-50">驳回 revision</button><button type="button" disabled={isProfileReviewing || !profileReviewArtifactsReady} onClick={() => void reviewProfileRevision('approve')} className="h-10 rounded-full bg-amber-600 px-4 text-sm font-black text-white disabled:opacity-50">批准 revision（不发布）</button></div></div>}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {selectedRevision.status === 'draft' && <button type="button" disabled={isSaving || isSubmitting} onClick={() => void saveDraft()} className="flex h-10 items-center gap-2 rounded-full border border-slate-200 px-4 text-sm font-black text-ink/65 disabled:opacity-50">{isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}保存 Draft</button>}
            {selectedRevision.status === 'draft' && <button type="button" disabled={isSaving || isSubmitting} onClick={() => void submitDraft()} className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-black text-white disabled:opacity-50">{isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}提交审核</button>}
            {selectedRevision.status === 'approved' && runtimePublishReady && profileReviewArtifactsReady && <button type="button" disabled={isProfilePublishing} onClick={() => void publishProfileRevision()} className="flex h-10 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-black text-white disabled:opacity-50">{isProfilePublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}发布 reviewed version</button>}
            {selectedRevision.status === 'approved' && !runtimePublishReady && <div data-testid="profile-publish-gate-recheck" className="flex flex-wrap items-center justify-end gap-2 text-xs font-bold text-ink/50"><span>发布锁定：{publishAlignmentLabel} 尚未全量对齐</span><button type="button" disabled={isPublishGateRefreshing} onClick={() => void recheckRuntimePublishGate()} className="h-9 border border-slate-200 bg-white px-3 text-xs font-black text-ink/65 disabled:opacity-50">{isPublishGateRefreshing ? '检查中…' : '重新检查发布资格'}</button></div>}
          </div>
        </section>}

        {selectedPairRevision && pairDraftForm && <section data-testid="compatibility-pair-draft-editor" className="mt-4 border border-slate-200 bg-white p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><div className="text-xs font-black uppercase tracking-[0.12em] text-ink/55">Pair Rule Revision #{selectedPairRevision.revisionNumber}</div><h2 className="mt-1 text-lg font-black">{selectedPairRevision.speciesA.name} × {selectedPairRevision.speciesB.name}</h2><p className="mt-1 text-xs font-bold text-ink/45">baseline v{selectedPairRevision.baseRuleVersion || '—'} · Evidence inherited from reviewed rule</p></div>
            <span className={`rounded-full border px-3 py-1 text-xs font-black ${revisionStatusClass[selectedPairRevision.status]}`}>{revisionStatusLabel[selectedPairRevision.status]}</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Verdict</span><select disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.verdict} onChange={event => setPairDraftForm(value => value ? { ...value, verdict: event.target.value as PairDraftForm['verdict'] } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60"><option value="compatible">可混养</option><option value="caution">谨慎混养</option><option value="not_recommended">不建议</option><option value="insufficient_data">信息不足</option></select></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Risk Type</span><input disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.riskType} onChange={event => setPairDraftForm(value => value ? { ...value, riskType: event.target.value } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60" /></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Basis</span><select disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.basis} onChange={event => setPairDraftForm(value => value ? { ...value, basis: event.target.value as PairDraftForm['basis'] } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60"><option value="pair_rule">直接配对证据</option><option value="rule_inference">规则推断</option><option value="species_trait">物种特征</option><option value="tank_condition">鱼缸条件</option></select></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60"><span>Confidence</span><select disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.confidence} onChange={event => setPairDraftForm(value => value ? { ...value, confidence: event.target.value as PairDraftForm['confidence'] } : value)} className="h-11 rounded-[14px] border border-border bg-bg px-3 text-sm font-bold disabled:opacity-60"><option value="high">高</option><option value="medium">中</option><option value="low">低</option><option value="unknown">未知</option></select></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60 md:col-span-2"><span>判断依据</span><textarea disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.reason} onChange={event => setPairDraftForm(value => value ? { ...value, reason: event.target.value } : value)} className="min-h-[120px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold leading-6 disabled:opacity-60" /></label>
            <label className="grid gap-1.5 text-xs font-black text-ink/60 md:col-span-2"><span>Mitigation（每行一项）</span><textarea disabled={selectedPairRevision.status !== 'draft'} value={pairDraftForm.mitigation} onChange={event => setPairDraftForm(value => value ? { ...value, mitigation: event.target.value } : value)} className="min-h-[100px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold disabled:opacity-60" /></label>
          </div>
          <div className="mt-4 rounded-[14px] bg-bg px-3 py-3 text-xs font-bold leading-5 text-ink/55">继承 reviewed evidence：{selectedPairRevision.citationSnapshots.map(source => source.publisher).join(' · ')}。Canonical Evidence：{selectedPairRevision.evidenceResolution?.length || 0}/{selectedPairRevision.citationSnapshots.length}。</div>
          {selectedPairRevision.impactReport?.changedFields?.length ? <div data-testid="pair-impact-report" className="mt-3 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-3 text-xs font-bold leading-5 text-amber-950">{impactLabel}：baseline v{selectedPairRevision.impactReport.baselineVersion} → 变更 {selectedPairRevision.impactReport.changedFields.join('、')}。批准只改变 revision 审核状态，不会发布到 Compatibility runtime。</div> : null}
          {selectedPairRevision.regressionReport ? <div data-testid="pair-regression-report" className="mt-3 rounded-[14px] border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold leading-5 text-ink/65"><div>Compatibility Regression：authority seq {selectedPairRevision.regressionReport.authoritySequence} · 已评估 {selectedPairRevision.regressionReport.evaluatedScenarios} 个场景 · 结果变化 {selectedPairRevision.regressionReport.changedScenarios} 个。</div>{selectedPairRevision.regressionReport.changes.slice(0, 5).map(change => <div key={`${change.scenario}-${change.species.join('-')}`} className="mt-1 text-[11px] text-ink/50">{change.species.map(id => speciesById.get(id)?.name || id).join(' × ')} · {change.scenario}: {change.before.status} → {change.after.status}</div>)}</div> : null}
          {['pending_review', 'approved'].includes(selectedPairRevision.status) && !pairReviewArtifactsReady && <div data-testid="pair-review-check-repair" className="mt-3 border border-red-200 bg-red-50 px-3 py-3 text-xs font-bold leading-5 text-red-900"><div className="font-black">发布前检查不完整：{pairReviewGaps.join(' / ')}</div><p className="mt-1">重新生成只更新 Impact / Regression / Canonical Evidence，不修改 Pair Rule 字段。{selectedPairRevision.status === 'approved' ? '当前旧批准会撤销并回到待审核，必须重新人工批准。' : '生成完成后再进入人工审核。'}</p><button type="button" disabled={isPairRepairing} onClick={() => void repairPairReviewChecks()} className="mt-2 h-9 bg-ink px-3 text-xs font-black text-white disabled:opacity-50">{isPairRepairing ? '生成中…' : '重新生成发布前检查'}</button></div>}
          {selectedPairRevision.status === 'pending_review' && pairReviewArtifactsReady && <div className="mt-3 grid gap-2"><label className="grid gap-1 text-xs font-black text-ink/60"><span>Pair 审核说明（驳回必填）</span><textarea value={pairReviewNote} onChange={event => setPairReviewNote(event.target.value)} className="min-h-[80px] rounded-[14px] border border-border bg-bg px-3 py-2 text-sm font-bold" /></label><div className="flex flex-wrap justify-end gap-2"><button type="button" disabled={isPairReviewing} onClick={() => void reviewPairRevision('reject')} className="h-10 rounded-full border border-red-200 px-4 text-sm font-black text-red-700 disabled:opacity-50">驳回 Pair revision</button><button type="button" disabled={isPairReviewing || !pairReviewArtifactsReady} onClick={() => void reviewPairRevision('approve')} className="h-10 rounded-full bg-amber-600 px-4 text-sm font-black text-white disabled:opacity-50">批准 Pair revision（不发布）</button></div></div>}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {selectedPairRevision.status === 'draft' && <button type="button" disabled={isPairSaving || isPairSubmitting} onClick={() => void savePairDraft()} className="flex h-10 items-center gap-2 rounded-full border border-slate-200 px-4 text-sm font-black text-ink/65 disabled:opacity-50">{isPairSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}保存 Pair Draft</button>}
            {selectedPairRevision.status === 'draft' && <button type="button" disabled={isPairSaving || isPairSubmitting} onClick={() => void submitPairDraft()} className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-black text-white disabled:opacity-50">{isPairSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}提交 Pair 审核</button>}
            {selectedPairRevision.status === 'approved' && runtimePublishReady && pairReviewArtifactsReady && <button type="button" disabled={isPairPublishing} onClick={() => void publishPairRevision()} className="flex h-10 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-black text-white disabled:opacity-50">{isPairPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}发布 Pair reviewed version</button>}
            {selectedPairRevision.status === 'approved' && !runtimePublishReady && <div data-testid="pair-publish-gate-recheck" className="flex flex-wrap items-center justify-end gap-2 text-xs font-bold text-ink/50"><span>发布锁定：{publishAlignmentLabel} 尚未全量对齐</span><button type="button" disabled={isPublishGateRefreshing} onClick={() => void recheckRuntimePublishGate()} className="h-9 border border-slate-200 bg-white px-3 text-xs font-black text-ink/65 disabled:opacity-50">{isPublishGateRefreshing ? '检查中…' : '重新检查发布资格'}</button></div>}
          </div>
        </section>}


        <div className="mt-4 rounded-[20px] border border-white/80 bg-white p-3 shadow-sm">
          <label className="block text-xs font-black text-ink/50" htmlFor="compatibility-admin-search">搜索物种、学名、行为或风险类型</label>
          <input id="compatibility-admin-search" value={query} onChange={event => setQuery(event.target.value)} className="mt-2 h-11 w-full rounded-[14px] border border-border bg-bg px-3 text-sm font-bold outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100" placeholder="例如：孔雀鱼 / shoaling / predation" />
        </div>
        <main className="mt-4 grid min-w-0 gap-4 xl:grid-cols-2">
          <section className="min-w-0 rounded-[24px] border border-white/80 bg-white p-4 shadow-sm" aria-labelledby="compatibility-profile-title">
            <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-ink/55"/><h2 id="compatibility-profile-title" className="text-lg font-black">Species Behavior Profiles</h2></div>
            <p className="mt-1 text-xs font-bold text-ink/45">reviewed baseline + 安全 revision Draft；Draft 不替换 runtime。</p>
            <div className="mt-4 grid gap-3">{profiles.map(profile => {
              const species = speciesById.get(profile.speciesId);
              const activeRevision = activeRevisionByCatalogKey.get(profile.speciesId);
              return <article key={profile.speciesId} data-testid={`compatibility-profile-${profile.speciesId}`} className="min-w-0 rounded-[18px] border border-border bg-bg/50 p-3">
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2"><div className="min-w-0"><div className="truncate text-sm font-black">{species?.name || profile.speciesId}</div><div className="mt-0.5 truncate text-[11px] font-bold italic text-ink/45">{species?.scientificName || profile.speciesId}</div></div><span className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] font-black text-ink/60">置信度 {confidenceLabel[profile.confidence]}</span></div>
                <div className="mt-3 flex flex-wrap gap-1.5">{profile.behaviorTraits.map(trait => <span key={trait} className="rounded-full border border-slate-200 bg-white px-2 py-1 text-[10px] font-black text-slate-700">{trait}</span>)}</div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2"><div className="rounded-[12px] bg-white px-3 py-2 text-xs font-bold"><span className="text-ink/40">最低群体：</span>{profile.minimumGroupSize || '未设置'}</div><div className="rounded-[12px] bg-white px-3 py-2 text-xs font-bold"><span className="text-ink/40">捕食目标：</span>{profile.predationTargets.length ? profile.predationTargets.join('、') : '无已审核目标'}</div></div>
                <div className="mt-3 text-[11px] font-bold leading-5 text-ink/55">证据 {profile.citations.length} 项：{profile.citations.map(source => source.publisher).join(' · ')}</div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-[10px] font-black text-ink/40">reviewed baseline</span>
                  {revisionCapability === 'ready' && activeRevision && <button type="button" onClick={() => selectRevision(activeRevision)} className="h-9 rounded-full border border-slate-200 bg-white px-3 text-xs font-black text-ink/65">打开 {revisionStatusLabel[activeRevision.status]}</button>}
                  {revisionCapability === 'ready' && !activeRevision && writableCatalogKeySet.has(profile.speciesId) && <button type="button" disabled={isSaving} onClick={() => void beginDraft(profile)} className="h-9 rounded-full bg-ink px-3 text-xs font-black text-white disabled:opacity-50">创建 Profile Draft</button>}
                  {revisionCapability === 'ready' && !activeRevision && !writableCatalogKeySet.has(profile.speciesId) && <span className="text-[10px] font-bold text-ink/45">等待 {baselineLabel} 对齐</span>}
                  {revisionCapability !== 'ready' && <span className="text-[10px] font-bold text-ink/45">写入锁定</span>}
                </div>
              </article>;
            })}{profiles.length === 0 && <div className="rounded-[16px] bg-bg p-5 text-center text-sm font-bold text-ink/45">没有匹配的 Profile。</div>}</div>
          </section>

          <section className="min-w-0 rounded-[24px] border border-white/80 bg-white p-4 shadow-sm" aria-labelledby="compatibility-pair-title">
            <div className="flex items-center gap-2"><BookOpenCheck className="h-5 w-5 text-ink/55"/><h2 id="compatibility-pair-title" className="text-lg font-black">Reviewed Pair Rules</h2></div>
            <p className="mt-1 text-xs font-bold text-ink/45">reviewed baseline + 安全 Pair Rule revision Draft；Draft 不替换 runtime。</p>
            <div className="mt-4 grid gap-3">{pairRules.map(rule => {
              const left = speciesById.get(rule.speciesIds[0]);
              const right = speciesById.get(rule.speciesIds[1]);
              const key = compatibilityPairKey(rule.speciesIds[0], rule.speciesIds[1]);
              const activeRevision = activePairRevisionByKey.get(key);
              return <article key={key} className="min-w-0 rounded-[18px] border border-border bg-bg/50 p-3">
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2"><div className="min-w-0 text-sm font-black">{left?.name || rule.speciesIds[0]} <span className="text-ink/30">×</span> {right?.name || rule.speciesIds[1]}</div><span className={`rounded-full border px-2 py-1 text-[10px] font-black ${verdictClass[rule.verdict]}`}>{verdictLabel[rule.verdict]}</span></div>
                <div className="mt-2 text-[11px] font-black text-ink/55">{rule.riskType}</div>
                <p className="mt-2 break-words text-xs font-bold leading-5 text-ink/65">{rule.reason}</p>
                <div className="mt-3 rounded-[12px] bg-white px-3 py-2 text-[11px] font-bold leading-5 text-ink/55"><span className="font-black text-ink/70">缓解：</span>{rule.mitigation.join('；')}</div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-ink/45"><span>basis: {rule.basis} · confidence: {rule.confidence}</span><span>{rule.citations.length} 项 reviewed evidence</span></div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-[10px] font-black text-ink/40">reviewed baseline</span>
                  {pairRevisionCapability === 'ready' && activeRevision && <button type="button" onClick={() => selectPairRevision(activeRevision)} className="h-9 rounded-full border border-slate-200 bg-white px-3 text-xs font-black text-ink/65">打开 Pair {revisionStatusLabel[activeRevision.status]}</button>}
                  {pairRevisionCapability === 'ready' && !activeRevision && writablePairKeySet.has(key) && <button type="button" disabled={isPairSaving} onClick={() => void beginPairDraft(rule)} className="h-9 rounded-full bg-ink px-3 text-xs font-black text-white disabled:opacity-50">创建 Pair Draft</button>}
                  {pairRevisionCapability === 'ready' && !activeRevision && !writablePairKeySet.has(key) && <span className="text-[10px] font-bold text-ink/45">等待 {baselineLabel} Pair 对齐</span>}
                  {pairRevisionCapability !== 'ready' && <span className="text-[10px] font-bold text-ink/45">写入锁定</span>}
                </div>
              </article>;
            })}{pairRules.length === 0 && <div className="rounded-[16px] bg-bg p-5 text-center text-sm font-bold text-ink/45">没有匹配的 Pair Rule。</div>}</div>
          </section>
        </main>
      </div>
    </div>
  );
}
