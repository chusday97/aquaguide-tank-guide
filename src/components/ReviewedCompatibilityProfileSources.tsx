import { useMemo, useSyncExternalStore } from 'react';
import { HouseholdSourceReferencePanel } from './encyclopedia/HouseholdSourceReferencePanel';
import type { EvidenceSourceDto } from '../../packages/contracts/src';
import type { ReviewedCompatibilityProfile } from '../data/compatibilityEvidence';
import {
  getRuntimeCompatibilityEvidenceRevision,
  getRuntimeReviewedCompatibilityProfile,
  subscribeRuntimeCompatibilityEvidence,
} from '../data/runtimeCompatibilityEvidence';

type ReviewedCitation = Pick<EvidenceSourceDto, 'id' | 'title' | 'publisher' | 'url' | 'reviewStatus'>;

/**
 * Only a directly reviewed Compatibility profile can supply its own source
 * references. These do not certify temperature, pH, GH, or other individual
 * care fields; those decisions remain in the separate Field Authority.
 */
export const selectReviewedCompatibilityProfileCitations = (
  profile: Pick<ReviewedCompatibilityProfile, 'reviewStatus' | 'citations'> | null | undefined,
): ReviewedCitation[] => {
  if (!profile || profile.reviewStatus !== 'reviewed') return [];
  const seen = new Set<string>();
  return profile.citations.filter(source => {
    if (source.reviewStatus !== 'reviewed'
      || typeof source.id !== 'string' || !source.id.trim()
      || typeof source.url !== 'string' || !source.url.startsWith('https://')
      || seen.has(source.id)) return false;
    seen.add(source.id);
    return true;
  });
};

export function ReviewedCompatibilityProfileSources({
  speciesId,
  locale = 'zh-CN',
}: {
  speciesId: string;
  locale?: 'zh-CN' | 'en';
}) {
  const revision = useSyncExternalStore(
    subscribeRuntimeCompatibilityEvidence,
    getRuntimeCompatibilityEvidenceRevision,
    () => 0,
  );
  const citations = useMemo(
    () => selectReviewedCompatibilityProfileCitations(
      speciesId ? getRuntimeReviewedCompatibilityProfile(speciesId) : null,
    ),
    [speciesId, revision],
  );

  if (citations.length === 0) return <HouseholdSourceReferencePanel speciesId={speciesId} isEn={locale === 'en'} />;
  const english = locale === 'en';
  return (
    <>
      <HouseholdSourceReferencePanel speciesId={speciesId} isEn={english} />
    <section
      data-aqua-reviewed-compatibility-profile-sources={speciesId}
      className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs"
      aria-label={english ? 'Reviewed compatibility profile sources' : '已审核混养档案来源'}
    >
      <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#8C8A80] mb-2">
        {english ? 'REVIEWED COMPATIBILITY SOURCES' : '已审核混养档案来源'}
      </h4>
      <p className="mb-3 text-xs leading-relaxed text-[#5C5B52]">
        {english
          ? 'These references support the reviewed compatibility profile. They do not individually approve temperature, pH, GH or tank-size values.'
          : '以下引用支持已审核的混养档案，不代表水温、pH、GH、鱼缸容量等养护字段已逐项批准。'}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {citations.slice(0, 6).map(source => (
          <a
            key={source.id}
            href={source.url}
            target="_blank"
            rel="noreferrer"
            title={source.title}
            className="inline-flex min-h-8 items-center rounded-full border border-[#DCD8CD] bg-[#FAF8F2] px-3 py-1 text-[11px] text-[#5C5B52] hover:border-[#1F201D] hover:text-[#1F201D]"
          >
            {source.publisher || source.title}
          </a>
        ))}
      </div>
    </section>
    </>
  );
}
