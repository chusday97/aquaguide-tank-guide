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
  identityEvidenceStatus: 'taxonomy_source_exact_not_catalog_identity_review';
  catalogIdentityReviewStatus: 'not_reviewed';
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
      const accepted = (data.items || []).filter(row =>
        /^sp_[0-9]{4,}$/.test(row.catalogKey)
        && row.identityEvidenceStatus === 'taxonomy_source_exact_not_catalog_identity_review'
        && row.catalogIdentityReviewStatus === 'not_reviewed'
        && row.householdCareReviewStatus === 'not_reviewed'
        && row.compatibilityReadiness === 'insufficient_data'
        && row.canAddToTank === false
        && row.canRecommendCompatibility === false
        && /^https:\/\/www\.gbif\.org\/species\/[0-9]+$/.test(row.sourceUrl)
      );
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

  if (!visible || visibleItems.length === 0) return null;

  return (
    <section
      data-public-taxonomy-references
      aria-label={isEn ? 'Taxonomy-name references awaiting independent review' : '分类学名称参考（待独立审核）'}
      className="mt-4 rounded-[18px] border border-sky-200 bg-sky-50/70 p-3 sm:p-4"
    >
      <h3 className="text-[14px] font-black text-slate-800">
        {isEn ? 'New taxonomy-name references' : '新收录名称参考'} · {visibleItems.length}
      </h3>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
        {isEn
          ? 'GBIF taxon names are source-matched, but Aqua identity review and household-care facts are not approved. These are not complete fish cards and cannot be added to a tank or used for compatibility.'
          : '已匹配 GBIF 分类学来源，但 Aqua 目录身份及家庭养护条件尚未独立审核。这不是完整鱼卡，暂不可加入鱼缸或参与混养判断。'}
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {visibleItems.map(item => (
          <article
            key={item.catalogKey}
            data-public-taxonomy-reference={item.catalogKey}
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
              <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                {isEn ? 'Care data pending' : '养护待补充'}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-slate-600">
              {isEn ? 'Temperature · pH · GH · tank size · behavior: not reviewed'
                : '水温 · pH · GH · 缸容 · 性格：尚无审核结论'}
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
