import { Droplets, ExternalLink } from 'lucide-react';
import type { Fish } from '../../types';
import { buildSpeciesWaterMaintenancePlan } from '../../services/encyclopedia/species-water-maintenance.service';

export function SpeciesWaterMaintenanceGuide({ fish, isEn }: { fish: Fish; isEn: boolean }) {
  const guide = buildSpeciesWaterMaintenancePlan(fish);
  const reviewed = guide.conditions.filter(x => x.evidence === 'reviewed').length;
  const cited = guide.conditions.filter(x => x.evidence === 'publisher_reference').length;
  return (
    <section data-species-water-maintenance={guide.speciesId}
      data-species-water-identity-held={String(guide.identityHeld)}
      className="rounded-[14px] border border-sky-200/80 bg-[#F5FAFC] p-3 sm:p-4 shadow-2xs">
      <div className="flex items-start gap-2">
        <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-[#16667D]" aria-hidden="true" />
        <div className="min-w-0">
          <h4 className="text-[13px] font-bold leading-relaxed text-slate-900">
            {isEn ? `How to maintain water for ${fish.scientificName || fish.name}` : `${fish.name}的水质怎么维护`}
          </h4>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-600">
            {isEn
              ? 'A practical husbandry routine for this species. The conditions below distinguish reviewed values from publisher-only references.'
              : '按这条鱼的条件安排日常养护，不是单纯记录鱼缸检测数据。已审核范围与来源建议分开显示。'}
          </p>
        </div>
      </div>

      {guide.identityHeld && (
        <p data-species-water-identity-warning className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-900">
          {isEn
            ? 'The exact variety / trade identity is not confirmed. Do not apply a parent species’ temperature, pH, GH or salinity as this fish’s verified targets.'
            : '当前品系／商品身份仍待核实。不能把原种或相近种的水温、pH、GH、盐度当成这条鱼已经确认的养护目标。'}
        </p>
      )}

      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-600">
        <span>{isEn ? `Reviewed conditions: ${reviewed}` : `已审核条件 ${reviewed} 项`}</span>
        <span>{isEn ? `Attributed references: ${cited}` : `来源参考 ${cited} 项`}</span>
        <span>{isEn ? 'Unconfirmed values are not filled in.' : '缺失的数值不猜测、不补默认值'}</span>
      </div>

      {guide.specialTip && (
        <div data-species-water-special-tip={guide.specialTip.id}
          className="mt-2.5 rounded-lg border-l-[3px] border-teal-600 bg-white px-3 py-2.5">
          <p className="text-[11.5px] font-bold text-slate-900">
            {isEn ? 'Especially important for this species' : '这条鱼特别要注意'}
            <span className="ml-1 font-medium text-teal-900">
              · {isEn ? guide.specialTip.titleEn : guide.specialTip.titleZh}
            </span>
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
            {isEn ? guide.specialTip.detailEn : guide.specialTip.detailZh}
          </p>
          <a href={guide.specialTip.sourceUrl} target="_blank" rel="noopener noreferrer"
            data-species-water-special-source
            className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-sky-800 underline underline-offset-2">
            {isEn ? 'Reviewed environment source' : '已审环境依据'} · {guide.specialTip.sourcePublisher}
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {guide.steps.map(step => (
          <div key={step.key} data-water-maintenance-step={step.key}
            className="min-w-0 rounded-[10px] border border-slate-200/80 bg-white p-3">
            <h5 className="text-[11.5px] font-bold text-slate-900">
              {isEn ? step.titleEn : step.titleZh}
            </h5>
            <p className="mt-1 text-[11px] leading-[1.65] text-slate-700">
              {isEn ? step.detailEn : step.detailZh}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-sky-100 pt-2 text-[10px] text-slate-600">
        <span>{isEn ? 'General care guidance:' : '通用维护依据：'}</span>
        {guide.waterType === 'freshwater' ? (
          <a href="https://ornamentalfish.org/what-we-do/advice-information/care-sheets/caresheets-tropical-freshwater-fish/how-to-set-up-and-look-after-a-freshwater-tank-aquarium/"
            target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-sky-800 underline underline-offset-2">
            OATA · 淡水 <ExternalLink className="h-2.5 w-2.5" />
          </a>
        ) : (
          <a href="https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish"
            target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-sky-800 underline underline-offset-2">
            Merck · 水族管理 <ExternalLink className="h-2.5 w-2.5" />
          </a>
        )}
        <a href="https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium"
          target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-sky-800 underline underline-offset-2">
          RSPCA <ExternalLink className="h-2.5 w-2.5" />
        </a>
        {guide.sources.map(source => (
          <a key={source.url} data-species-water-source={source.publisher} href={source.url}
            target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-sky-800 underline underline-offset-2">
            {source.publisher} <ExternalLink className="h-2.5 w-2.5" />
          </a>
        ))}
      </div>
    </section>
  );
}
