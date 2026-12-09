import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../services/api/api-client';

type PublicTaxonomyReference = {
  catalogKey: string;
  name: string;
  scientificName: string;
  category: string;
  sourceUrl: string;
  sourcePublisher: string;
  sourceLicense: string;
  identityEvidenceStatus:
    | 'taxonomy_source_exact_not_catalog_identity_review'
    | 'taxonomy_source_exact_catalog_identity_reviewed';
  catalogIdentityReviewStatus: 'not_reviewed' | 'reviewed';
  identityOnlyPublished: boolean;
  reviewedTemperature: null | {
    minC: number;
    maxC: number;
    sourceUrl: string;
    sourcePublisher: 'FishBase';
    sourceLicense: 'CC BY-NC 4.0';
    confidence: 'medium';
  };
  reviewedPh: null | {
    min: number;
    max: number;
    sourceUrl: string;
    sourcePublisher: 'FishBase';
    sourceLicense: 'CC BY-NC 4.0';
    confidence: 'medium';
  };
  householdCareReviewStatus: 'not_reviewed';
  compatibilityReadiness: 'insufficient_data';
  canAddToTank: false;
  canRecommendCompatibility: false;
};

type Props = {
  query: string;
  visible: boolean;
  isEn: boolean;
  onReferenceNames: (names: string[]) => void;
};

const normalize = (text: string) => text.trim().toLocaleLowerCase().replace(/\s+/g, ' ');

/**
 * Public taxonomy names are a REFERENCE-only collection. Do not convert
 * these into Fish: that would fabricate difficulty, temperament, care
 * parameters, stocking eligibility or positive compatibility.
 */
export function TaxonomyIdentityReferences({ query, visible, isEn, onReferenceNames }: Props) {
  const [items, setItems] = useState<PublicTaxonomyReference[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ items: PublicTaxonomyReference[] }>('/species-identity-references', {
      authenticated: false,
      signal: controller.signal,
    }).then(data => {
      if (controller.signal.aborted) return;
      const accepted = (data.items || []).filter(row => {
        const sourceOnly = row.catalogIdentityReviewStatus === 'not_reviewed'
          && row.identityOnlyPublished === false
          && row.identityEvidenceStatus === 'taxonomy_source_exact_not_catalog_identity_review';
        const reviewedIdentity = row.catalogIdentityReviewStatus === 'reviewed'
          && row.identityOnlyPublished === true
          && row.identityEvidenceStatus === 'taxonomy_source_exact_catalog_identity_reviewed';
        return /^sp_[0-9]{4,}$/.test(row.catalogKey)
          && (sourceOnly || reviewedIdentity)
          && row.householdCareReviewStatus === 'not_reviewed'
          && row.compatibilityReadiness === 'insufficient_data'
          && row.canAddToTank === false
          && row.canRecommendCompatibility === false
          && /^https:\/\/www\.gbif\.org\/species\/[0-9]+$/.test(row.sourceUrl)
          && (row.reviewedTemperature === null || (
            reviewedIdentity
            && Number.isFinite(row.reviewedTemperature?.minC)
            && Number.isFinite(row.reviewedTemperature?.maxC)
            && row.reviewedTemperature.minC >= 15
            && row.reviewedTemperature.maxC <= 35
            && row.reviewedTemperature.minC <= row.reviewedTemperature.maxC
            && row.reviewedTemperature.sourcePublisher === 'FishBase'
            && row.reviewedTemperature.sourceLicense === 'CC BY-NC 4.0'
            && row.reviewedTemperature.confidence === 'medium'
            && row.reviewedTemperature.sourceUrl === 'https://www.fishbase.se/summary/'
              + row.scientificName.replace(/ /g, '-') + '.html'
          ))
          && (row.reviewedPh === null || (
            reviewedIdentity
            && Number.isFinite(row.reviewedPh?.min)
            && Number.isFinite(row.reviewedPh?.max)
            && row.reviewedPh.min >= 3
            && row.reviewedPh.max <= 9
            && row.reviewedPh.min <= row.reviewedPh.max
            && row.reviewedPh.sourcePublisher === 'FishBase'
            && row.reviewedPh.sourceLicense === 'CC BY-NC 4.0'
            && row.reviewedPh.confidence === 'medium'
            && row.reviewedPh.sourceUrl === 'https://www.fishbase.se/summary/'
              + row.scientificName.replace(/ /g, '-') + '.html'
          ));
      });
      setItems(accepted);
      onReferenceNames(accepted.flatMap(row => [row.scientificName, row.name]));
    }).catch(() => {
      // The verified public fish catalog is unaffected by an identity-reference outage.
    });
    return () => controller.abort();
  }, [onReferenceNames]);

  const visibleItems = useMemo(() => {
    const keyword = normalize(query);
    return items.filter(row => !keyword || [row.name, row.scientificName, row.category]
      .some(text => normalize(text).includes(keyword)));
  }, [items, query]);

  const reviewedIdentityCount = visibleItems.filter(item => item.identityOnlyPublished).length;
  const pendingReferenceCount = visibleItems.length - reviewedIdentityCount;
  if (!visible || visibleItems.length === 0) return null;

  return (
    <section
      data-public-taxonomy-references
      aria-label={isEn ? 'Identity-only fish cards and taxonomy references' : '已审核身份鱼卡与分类学名称参考'}
      className="mt-4 rounded-[18px] border border-sky-200 bg-sky-50/70 p-3 sm:p-4"
    >
      <h3 className="text-[14px] font-black text-slate-800">
        {isEn ? 'Identity-only fish cards' : '身份先行鱼卡'} · {reviewedIdentityCount}
        <span className="ml-2 text-[11px] font-medium text-slate-500">
          {isEn ? 'Source-name leads' : '待核验名称'} · {pendingReferenceCount}
        </span>
      </h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
        {isEn
          ? 'Some identity-reviewed entries show independently reviewed conservative temperature and pH references with FishBase attribution. The remaining care fields are incomplete; none are eligible for stocking or mixing.'
          : '部分身份已审核鱼卡已补充独立审核的保守参考水温和 pH，附 FishBase 来源。其余养护资料尚未完整，暂不能直接入缸或用于混养判断。'}
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {visibleItems.map(item => (
          <article
            key={item.catalogKey}
            data-public-taxonomy-reference={item.catalogKey}
            data-identity-card-published={item.identityOnlyPublished ? 'true' : 'false'}
            data-compatibility-eligible="false"
            className="min-w-0 rounded-xl border border-sky-100 bg-white p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="break-words text-[13px] font-bold text-slate-800">
                  {isEn ? item.scientificName : item.name}
                </p>
                <p className="mt-0.5 text-[11px] italic text-slate-600">{item.scientificName}</p>
              </div>
              <span className={item.identityOnlyPublished
                ? 'shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800'
                : 'shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700'}>
                {item.identityOnlyPublished
                  ? (isEn ? 'Identity reviewed · Care pending' : '身份已审核 · 养护待补')
                  : (isEn ? 'Taxonomy lead · Pending review' : '身份待核对')}
              </span>
            </div>
            {item.reviewedTemperature ? (
              <div className="mt-2 rounded-lg bg-teal-50/70 px-2.5 py-2 text-[11px] text-slate-700" data-reviewed-home-temperature={item.catalogKey}>
                <p className="font-semibold text-teal-800">
                  {isEn ? 'Reviewed reference temperature' : '已审核参考水温'} · {item.reviewedTemperature.minC}–{item.reviewedTemperature.maxC}°C
                </p>
                <p className="mt-1 text-slate-600">
                  {isEn ? 'Conservative household range, not a full tolerance or breeding recommendation.'
                    : '家庭养护保守参考范围，不代表完整耐受区间或繁殖适温。'}
                </p>
                <a href={item.reviewedTemperature.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex font-semibold text-teal-700 underline underline-offset-2">
                  FishBase · CC BY-NC 4.0 · {isEn ? 'noncommercial' : '仅限非商业使用'}
                </a>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-slate-600">
                {isEn ? 'Temperature: not yet reviewed' : '水温：尚无已审核范围'}
              </p>
            )}
            {item.reviewedPh ? (
              <div className="mt-2 rounded-lg bg-sky-50/80 px-2.5 py-2 text-[11px] text-slate-700"
                data-reviewed-home-ph={item.catalogKey}>
                <p className="font-semibold text-sky-800">
                  {isEn ? 'Reviewed reference pH' : '已审核参考 pH'} · {item.reviewedPh.min}–{item.reviewedPh.max}
                </p>
                <p className="mt-1 text-slate-600">
                  {isEn
                    ? 'Conservative home operating reference, not the full pH tolerance or breeding range.'
                    : '家庭养护保守参考区间，不代表完整耐受范围或繁殖适宜值。'}
                </p>
                <a href={item.reviewedPh.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex font-semibold text-sky-700 underline underline-offset-2">
                  FishBase · CC BY-NC 4.0 · {isEn ? 'noncommercial' : '仅限非商业使用'}
                </a>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-slate-600">
                {isEn ? 'pH: not yet reviewed' : 'pH：尚无已审核范围'}
              </p>
            )}
            <p className="mt-2 text-[11px] text-slate-600">
              {isEn ? 'GH · tank size · behavior: not yet reviewed' : 'GH · 缸容 · 性格：尚无审核结论'}
            </p>
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex text-[11px] font-semibold text-teal-700 underline underline-offset-2">
              {item.sourcePublisher} · {item.sourceLicense}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
