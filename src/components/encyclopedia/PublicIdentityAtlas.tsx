import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Fish as FishIcon, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../../services/api/api-client';
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export type PublicIdentitySpecies = {
  catalogKey: string;
  name: string;
  scientificName: string;
  category: string;
  sourceUrl: string;
  sourcePublisher: string;
  sourceLicense: string;
  identityEvidenceStatus: 'taxonomy_source_exact_not_catalog_identity_review' | 'taxonomy_source_exact_catalog_identity_reviewed';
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

export const normalizePublicIdentitySearch = (text: string) =>
  text.trim().toLocaleLowerCase().replace(/\s+/g, ' ');

/**
 * Identity-only public references are permitted in the visual encyclopedia,
 * but never become Fish objects or Domain/stocking candidates. A 14-row
 * private draft catalog must not pass this public-review gate.
 */
export const isPublicIdentitySpecies = (row: PublicIdentitySpecies): boolean => {
  if (!row || typeof row !== 'object') return false;
  if (!/^sp_[0-9]{4,}$/.test(row.catalogKey)
    || !row.name?.trim() || !row.scientificName?.trim() || !row.category?.trim()
    || row.identityOnlyPublished !== true
    || row.catalogIdentityReviewStatus !== 'reviewed'
    || row.identityEvidenceStatus !== 'taxonomy_source_exact_catalog_identity_reviewed'
    || row.householdCareReviewStatus !== 'not_reviewed'
    || row.compatibilityReadiness !== 'insufficient_data'
    || row.canAddToTank !== false
    || row.canRecommendCompatibility !== false
    || row.sourcePublisher !== 'GBIF Backbone Taxonomy'
    || row.sourceLicense !== 'CC BY 4.0'
    || !/^https:\/\/www\.gbif\.org\/species\/[0-9]+$/.test(row.sourceUrl)) return false;

  const source = 'https://www.fishbase.se/summary/' + row.scientificName.replace(/ /g, '-') + '.html';
  return (row.reviewedTemperature === null || (
      Number.isFinite(row.reviewedTemperature?.minC)
      && Number.isFinite(row.reviewedTemperature?.maxC)
      && row.reviewedTemperature.minC >= 15 && row.reviewedTemperature.maxC <= 35
      && row.reviewedTemperature.minC <= row.reviewedTemperature.maxC
      && row.reviewedTemperature.sourcePublisher === 'FishBase'
      && row.reviewedTemperature.sourceLicense === 'CC BY-NC 4.0'
      && row.reviewedTemperature.confidence === 'medium'
      && row.reviewedTemperature.sourceUrl === source
    ))
    && (row.reviewedPh === null || (
      Number.isFinite(row.reviewedPh?.min) && Number.isFinite(row.reviewedPh?.max)
      && row.reviewedPh.min >= 3 && row.reviewedPh.max <= 9
      && row.reviewedPh.min <= row.reviewedPh.max
      && row.reviewedPh.sourcePublisher === 'FishBase'
      && row.reviewedPh.sourceLicense === 'CC BY-NC 4.0'
      && row.reviewedPh.confidence === 'medium'
      && row.reviewedPh.sourceUrl === source
    ));
};

export function usePublicIdentitySpecies() {
  const [species, setSpecies] = useState<PublicIdentitySpecies[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<{ items: PublicIdentitySpecies[] }>('/species-identity-references', {
      authenticated: false,
      signal: controller.signal,
    }).then(response => {
      if (controller.signal.aborted) return;
      const seen = new Set<string>();
      const accepted = (Array.isArray(response.items) ? response.items : []).filter(row => {
        if (!isPublicIdentitySpecies(row) || seen.has(row.catalogKey)) return false;
        seen.add(row.catalogKey);
        return true;
      });
      setSpecies(accepted);
    }).catch(() => {
      // The reviewed core catalog remains available when the supplementary API fails.
      if (!controller.signal.aborted) setSpecies([]);
    });
    return () => controller.abort();
  }, []);

  return species;
}

export function PublicIdentitySpeciesCard({
  item, isEn, onOpen,
}: {
  item: PublicIdentitySpecies;
  isEn: boolean;
  onOpen: () => void;
}) {
  const label = isEn ? item.scientificName : item.name;
  return (
    <article data-atlas-identity-card={item.catalogKey} data-compatibility-eligible="false"
      className="relative isolate flex h-full min-h-[350px] min-w-0 flex-col gap-2 rounded-[20px] border border-emerald-950/[0.06] bg-white p-2.5 shadow-[0_6px_20px_-2px_rgba(20,50,40,0.05)]">
      <span className="absolute left-4 top-4 z-10 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">
        {isEn ? 'Care pending' : '资料待补'}
      </span>
      <button type="button" id={`atlas-species-${item.catalogKey}`}
        data-species-card-image-area onClick={onOpen}
        aria-label={isEn ? `View ${label} profile` : `查看${label}档案`}
        className="relative flex aspect-square min-h-[150px] w-full items-center justify-center rounded-[16px] border border-teal-50 bg-gradient-to-b from-slate-50 to-teal-50/60 md:min-h-[170px]">
        <FishIcon className="h-12 w-12 text-teal-500/60" aria-hidden="true" />
        <span className="absolute bottom-3 text-[10px] font-medium text-slate-500">
          {isEn ? 'Photo pending' : '图片待补'}
        </span>
      </button>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 px-1">
        <button type="button" onClick={onOpen} className="block w-full text-left">
          <h2 className="break-words font-serif text-[13.5px] font-semibold leading-tight text-slate-800 hover:text-emerald-800">{label}</h2>
        </button>
        <p className="line-clamp-1 text-[10px] italic text-slate-500">{item.scientificName}</p>
        <p className="text-[11px] text-slate-600">{item.category}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          <span className="rounded-full bg-teal-50 px-2 py-1 text-[10px] text-teal-800">
            {item.reviewedTemperature ? `${item.reviewedTemperature.minC}–${item.reviewedTemperature.maxC}°C` : (isEn ? 'Temp pending' : '水温待补')}
          </span>
          <span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] text-sky-700">
            {item.reviewedPh ? `pH ${item.reviewedPh.min}–${item.reviewedPh.max}` : (isEn ? 'pH pending' : 'pH 待补')}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-1 pt-2">
          <span className="text-[10px] font-semibold text-slate-500">{isEn ? 'Identity reviewed' : '身份已核验'}</span>
          <button type="button" onClick={onOpen}
            className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-teal-800 hover:bg-teal-50">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />{isEn ? 'Profile' : '查看档案'}
          </button>
        </div>
      </div>
    </article>
  );
}

export function PublicIdentitySpeciesDetail({
  item, isEn, onClose,
}: {
  item: PublicIdentitySpecies;
  isEn: boolean;
  onClose: () => void;
}) {
  const fieldRows = [
    {
      key: 'temperature',
      title: isEn ? 'Temperature' : '水温',
      value: item.reviewedTemperature ? `${item.reviewedTemperature.minC}–${item.reviewedTemperature.maxC}°C` : null,
      source: item.reviewedTemperature,
    },
    {
      key: 'ph',
      title: 'pH',
      value: item.reviewedPh ? `${item.reviewedPh.min}–${item.reviewedPh.max}` : null,
      source: item.reviewedPh,
    },
    { key: 'gh', title: 'GH', value: null, source: null },
    { key: 'adult_size', title: isEn ? 'Adult size' : '成体尺寸', value: null, source: null },
    { key: 'tank_size', title: isEn ? 'Minimum tank' : '最小水体', value: null, source: null },
    { key: 'group_size', title: isEn ? 'Group size' : '群游数量', value: null, source: null },
    { key: 'temperament', title: isEn ? 'Temperament' : '性情', value: null, source: null },
  ];
  return (
    <div data-atlas-identity-detail={item.catalogKey} data-compatibility-eligible="false"
      className="flex min-h-0 flex-1 flex-col">
      <DialogHeader className="sticky top-0 z-20 flex flex-row items-center gap-3 border-b border-slate-200 bg-white/95 px-3.5 py-3 backdrop-blur-md sm:px-5">
        <button type="button" aria-label={isEn ? 'Back' : '返回'} onClick={onClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-teal-50">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <DialogTitle className="truncate text-[14px] font-bold text-slate-800">
            {isEn ? item.scientificName : item.name}
          </DialogTitle>
          <DialogDescription className="truncate text-[10px] text-slate-500">
            No.{item.catalogKey.replace('sp_', '')} · {item.scientificName}
          </DialogDescription>
        </div>
      </DialogHeader>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="rounded-xl bg-teal-50 px-3 py-3 text-[12px] text-teal-900">
          <strong>{isEn ? 'Identity reviewed · Care in progress' : '身份已审核 · 养护资料补全中'}</strong>
          <p className="mt-1 leading-relaxed">
            {isEn ? 'Reference ranges are not full tolerance or breeding conditions. Missing data cannot be used to approve stocking or compatibility.'
              : '以下数值为已有来源的家庭养护参考，并非完整耐受范围或繁殖适温。缺失数据不会作为允许入缸、混养的依据。'}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {fieldRows.map(row => (
            <div key={row.key} data-atlas-care-field={row.key}
              className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3">
              <p className="text-[11px] font-medium text-slate-500">{row.title}</p>
              <p className="mt-1 text-[14px] font-bold text-slate-800">
                {row.value || (isEn ? 'Pending' : '待补充')}
              </p>
              {row.source && (
                <a href={row.source.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-2 inline-block break-words text-[11px] font-medium text-teal-700 underline underline-offset-2">
                  FishBase · CC BY-NC 4.0 · {isEn ? 'Noncommercial only' : '仅限非商业使用'}
                </a>
              )}
            </div>
          ))}
        </div>
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h3 className="text-[12px] font-semibold text-slate-800">{isEn ? 'Identity and attribution' : '物种身份与来源'}</h3>
          <p className="mt-1 text-[12px] text-slate-600">{item.scientificName} · {item.category}</p>
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer"
            className="mt-2 inline-block break-all text-[11px] font-semibold text-teal-700 underline underline-offset-2">
            {item.sourcePublisher} · {item.sourceLicense}
          </a>
        </section>
        <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[12px] leading-relaxed text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {isEn ? 'Not available for tank stocking or compatibility evaluation until care data is complete.'
            : '关键养护数据未补齐前，暂不可添加至鱼缸或参与混养判断。'}
        </p>
      </div>
    </div>
  );
}
