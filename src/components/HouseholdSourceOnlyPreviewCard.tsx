import { getHouseholdSourceOnlyBatchReference } from '../data/catalogHouseholdSourceOnlyBatchReferences';

type Props = { speciesId: string; catalogScientificName: string; isEn: boolean };

/** Reference-only presentation: NEVER feeds scientific approval or compatibility. */
export function HouseholdSourceOnlyPreviewCard({ speciesId, catalogScientificName, isEn }: Props) {
  const ref = getHouseholdSourceOnlyBatchReference(speciesId);
  if (!ref) return null;
  const species = catalogScientificName.trim().toLowerCase();
  const publisherTaxon = ref.scientificName.trim().toLowerCase();
  const baseOnly = ref.sourceScope === 'base_species_only' && species.startsWith(publisherTaxon + ' var.');
  if (!baseOnly && species !== publisherTaxon) return null;
  const evidenceExists = ref.sourceReview !== 'insufficient';
  const values = [
    ['temperature', isEn ? 'Temperature' : '水温', ref.values.temperature],
    ['ph', 'pH', ref.values.ph],
    ['adult_size', isEn ? 'Publisher-reported max (SL / DW)' : '来源最大体型（SL／DW）', ref.values.adult_size],
    ['tank_size', isEn ? 'Publisher-reported tank footprint / size' : '来源缸底尺寸／水体', ref.values.tank_size],
  ] as const;
  return (
    <section
      data-atlas-household-source-reference={ref.speciesId}
      data-source-applicability={baseOnly ? 'base_species_only' : 'exact_species'}
      data-field-authority-approved="false"
      data-compatibility-eligible="false"
      className="my-3 rounded-2xl border border-sky-200 bg-sky-50/75 p-3 text-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-xs">{isEn ? 'Family aquarium · Publisher reference' : '家庭养护 · 来源参考值'}</strong>
        <span className="rounded-full border border-sky-200 bg-white px-2 py-1 text-[10px] text-sky-800">
          {isEn ? 'Not scientifically approved' : '未获独立科学批准'}
        </span>
      </div>
      {baseOnly && (
        <p data-source-original-taxon-only="true" className="mt-2 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900">
          {isEn
            ? 'Base species ' + ref.scientificName + ' only; not confirmed for this variety.'
            : '仅为原种 ' + ref.scientificName + ' 的来源参考，尚未核实适用于当前改良品系。'}
          {ref.publisherScientificName && (
            <span data-source-taxonomy-alias="true" className="mt-1 block">
              {isEn
                ? 'Publisher taxon: ' + ref.publisherScientificName + '; catalog: ' + ref.scientificName
                : '来源学名：' + ref.publisherScientificName + '；图鉴学名：' + ref.scientificName}
            </span>
          )}
        </p>
      )}
      {evidenceExists ? (
        <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {values.map(([key, label, value]) => (
            <div key={key} data-source-reference-field={key} className="rounded-lg bg-white px-2 py-2">
              <dt className="text-[10px] text-slate-500">{label}</dt>
              <dd className="mt-0.5 text-xs font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 text-[11px] text-amber-900">
          {isEn ? 'Review found insufficient evidence; values are withheld.' : '现有来源证据不足，暂不展示具体数值。'}
        </p>
      )}
      <p className="mt-2 text-[11px] text-slate-600">
        {isEn
          ? 'Publisher reference only; not permission to stock fish or change compatibility decisions.'
          : '仅为来源参考，不构成安全养殖阈值、入缸或混养许可。'}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px]">
        <a href={ref.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline text-sky-800">
          {isEn ? 'Source: ' + ref.publisher : '来源：' + ref.publisher}
        </a>
        {ref.publisherLicense === 'CC BY 4.0' && ref.publisherLicenseUrl ? (
          <a href={ref.publisherLicenseUrl} target="_blank" rel="noopener noreferrer" className="underline text-slate-600">
            {isEn ? 'Publisher-declared CC BY 4.0' : '来源方声明 CC BY 4.0'}
          </a>
        ) : (
          <span data-source-rights-unverified="true" className="text-amber-900">
            {isEn ? 'Attributed facts · source reuse rights unverified' : '仅列示署名事实 · 来源转载许可未确认'}
          </span>
        )}
      </div>
    </section>
  );
}
