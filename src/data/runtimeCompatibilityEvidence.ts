import { apiRequest } from '../services/api/api-client';
import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS } from '../../packages/contracts/src/index';
// Match the existing DEV-only Local Business Admin guard without importing its store.
const isLocalBusinessAdminMode = import.meta.env?.DEV === true && import.meta.env.VITE_ADMIN_LOCAL_MODE === 'true';
import { loadGitRuntimeAuthoritySnapshot } from './gitRuntimeAuthority';
import {
  applyReviewedCompatibilityBootstrap,
  getRuntimeCompatibilityEvidenceAudit,
  getRuntimeCompatibilityStatus,
  getRuntimeReviewedCompatibilityProfile,
  getRuntimeReviewedPairRule,
  resetRuntimeCompatibilityEvidence,
  resetRuntimeCompatibilityEvidenceForTest,
  type CompatibilityBootstrapResponse,
} from './runtimeCompatibilityRegistry';

export {
  applyReviewedCompatibilityBootstrap,
  getRuntimeCompatibilityEvidenceAudit,
  getRuntimeCompatibilityStatus,
  getRuntimeReviewedCompatibilityProfile,
  getRuntimeReviewedPairRule,
  resetRuntimeCompatibilityEvidenceForTest,
};

// Notify mounted calculators only when the reviewed authority changes.
let evidenceRevision = 0;
let hydrationRequestId = 0;
const evidenceListeners = new Set<() => void>();
export const getRuntimeCompatibilityEvidenceRevision = () => evidenceRevision;
export const subscribeRuntimeCompatibilityEvidence = (listener: () => void) => {
  evidenceListeners.add(listener);
  return () => { evidenceListeners.delete(listener); };
};
const publishEvidenceChange = () => {
  evidenceRevision += 1;
  for (const listener of evidenceListeners) listener();
};
/** Append only newly approved DB profiles; never silently supersede Git. */
export const mergeNewReviewedDbProfiles = (
  gitBaseline: CompatibilityBootstrapResponse,
  dbPayload: CompatibilityBootstrapResponse,
): CompatibilityBootstrapResponse | null => {
  if (gitBaseline.authority !== 'reviewed-git' || dbPayload.authority !== 'reviewed-db') return null;
  const gitProfiles = new Map(gitBaseline.profiles.map(profile => [profile.catalogKey, profile]));
  const dbProfiles = new Map(dbPayload.profiles.map(profile => [profile.catalogKey, profile]));
  const pairKey = (ids: readonly string[]) => [...ids].sort().join('__');
  const gitPairs = new Set(gitBaseline.pairRules.map(pair => pairKey(pair.catalogKeys)));
  const dbPairs = new Set(dbPayload.pairRules.map(pair => pairKey(pair.catalogKeys)));
  if (gitProfiles.size !== gitBaseline.profiles.length
    || dbProfiles.size !== dbPayload.profiles.length
    || gitPairs.size !== gitBaseline.pairRules.length
    || dbPairs.size !== dbPayload.pairRules.length
    || dbPairs.size !== gitPairs.size
    || [...gitPairs].some(key => !dbPairs.has(key))
    || [...gitProfiles].some(([key, profile]) => {
      const next = dbProfiles.get(key);
      return !next || next.version < profile.version;
    })) return null;
  const additions = dbPayload.profiles.filter(profile => !gitProfiles.has(profile.catalogKey));
  if (!additions.every(profile => profile.reviewStatus === 'reviewed'
    && Number.isInteger(profile.version) && profile.version >= 1
    && profile.citations.length > 0
    && profile.citations.every(source => source.reviewStatus === 'reviewed'
      && source.url.startsWith('https://'))
    && GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS.every(fact => profile.requiredFacts.includes(fact))
    && profile.stageRiskRules.every(rule => rule.reviewStatus === 'reviewed'
      && rule.citations.length > 0
      && rule.citations.every(source => source.reviewStatus === 'reviewed')))) return null;
  if (!additions.length && !dbPayload.fieldAuthorities?.length) return null;
  return {
    ...gitBaseline,
    profiles: [...gitBaseline.profiles, ...additions],
    ...(dbPayload.fieldAuthorities?.length ? { fieldAuthorities: dbPayload.fieldAuthorities } : {}),
  };
};



export const hydrateReviewedCompatibilityEvidence = async (fresh = false) => {
  const requestId = ++hydrationRequestId;
  try {
    if (isLocalBusinessAdminMode) {
      const { localCompatibilityAdminStore } = await import('../services/admin/local-compatibility-admin.store');
      const payload = await localCompatibilityAdminStore.getBootstrap();
      if (requestId !== hydrationRequestId) return getRuntimeCompatibilityStatus();
      const status = applyReviewedCompatibilityBootstrap(payload);
      publishEvidenceChange();
      return status;
    }
    const gitSnapshot = await loadGitRuntimeAuthoritySnapshot(fresh);
    if (requestId !== hydrationRequestId) return getRuntimeCompatibilityStatus();
    const path = fresh ? `/compatibility-bootstrap?fresh=${Date.now()}` : '/compatibility-bootstrap';
    if (gitSnapshot?.generatedAt && gitSnapshot.compatibility) {
      // Preserve Git's existing reviewed profiles and PairRules. Admit only
      // independently approved NEW DB profiles after exact superset checks.
      const gitBaseline = gitSnapshot.compatibility;
      const gitStatus = applyReviewedCompatibilityBootstrap(gitBaseline);
      publishEvidenceChange();

      const mergeReviewedFields = async () => {
        try {
          // Public startup has already returned; allow a slow verified response
          // without delaying the first screen or losing it to the old 5s abort.
          const dbPayload = await apiRequest<CompatibilityBootstrapResponse>(path, {
            authenticated: false, signal: AbortSignal.timeout(12000),
          });
          if (requestId !== hydrationRequestId) return getRuntimeCompatibilityStatus();
          const candidate = mergeNewReviewedDbProfiles(gitBaseline, dbPayload);
          if (candidate) {
            const merged = applyReviewedCompatibilityBootstrap(candidate);
            if (merged.source === 'static-fallback') {
              const restored = applyReviewedCompatibilityBootstrap(gitBaseline);
              publishEvidenceChange();
              return restored;
            }
            publishEvidenceChange();
            return merged;
          }
        } catch {
          // Never turn a DB/network failure into missing scientific facts.
        }
        return getRuntimeCompatibilityStatus();
      };

      // Publish-gate refreshes still await fresh evidence; public startup
      // displays the already reviewed Git snapshot immediately.
      if (fresh) return await mergeReviewedFields();
      void mergeReviewedFields();
      return gitStatus;
    }

    // Preserve the original bounded DB-first path if no reviewed Git snapshot.
    const payload = await apiRequest<CompatibilityBootstrapResponse>(path, {
      authenticated: false, signal: AbortSignal.timeout(5000),
    });
    if (requestId !== hydrationRequestId) return getRuntimeCompatibilityStatus();
    const status = applyReviewedCompatibilityBootstrap(payload);
    publishEvidenceChange();
    return status;
  } catch {
    if (requestId === hydrationRequestId) {
      resetRuntimeCompatibilityEvidence('reviewed_db_unavailable');
      publishEvidenceChange();
    }
    return getRuntimeCompatibilityStatus();
  }
};
