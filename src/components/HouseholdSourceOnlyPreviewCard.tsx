import { getHouseholdSourceOnlyBatchReference } from '../data/catalogHouseholdSourceOnlyBatchReferences';

type Props = { speciesId: string; catalogScientificName: string; isEn: boolean };
// Frozen T1 identity-ready freshwater display shortlist for this isolated Preview.
// Not a Field Authority or compatibility approval; records on identity hold are excluded.
const previewIdentityReadySourceIds = new Set<string>(["sp_0010","sp_0011","sp_0012","sp_0013","sp_0014","sp_0015","sp_0016","sp_0017","sp_0018","sp_0019","sp_0020","sp_0026","sp_0037","sp_0038","sp_0039","sp_0040","sp_0041","sp_0042","sp_0043","sp_0044","sp_0045","sp_0046","sp_0048","sp_0049","sp_0050","sp_0051","sp_0052","sp_0053","sp_0054","sp_0057","sp_0058","sp_0059","sp_0060","sp_0061","sp_0062","sp_0063","sp_0064","sp_0065","sp_0066","sp_0067","sp_0068","sp_0103","sp_0104","sp_0105","sp_0106","sp_0107","sp_0108","sp_0109","sp_0111","sp_0112","sp_0113","sp_0114","sp_0115","sp_0116","sp_0117","sp_0118","sp_0119","sp_0120","sp_0121","sp_0122","sp_0123","sp_0125","sp_0126","sp_0128","sp_0129","sp_0130","sp_0131","sp_0132","sp_0133","sp_0134","sp_0135","sp_0136","sp_0137","sp_0138","sp_0139","sp_0140","sp_0143","sp_0144","sp_0146","sp_0149","sp_0150","sp_0151","sp_0152","sp_0153","sp_0155","sp_0156","sp_0157","sp_0161","sp_0168","sp_0169","sp_0171","sp_0172","sp_0174","sp_0176","sp_0177","sp_0178","sp_0180","sp_0181","sp_0196","sp_0197","sp_0198","sp_0199","sp_0200","sp_0201","sp_0202","sp_0203","sp_0207","sp_0209","sp_0213","sp_0214","sp_0215","sp_0216","sp_0218","sp_0221","sp_0223","sp_0224","sp_0229","sp_0231","sp_0233","sp_0234","sp_0236","sp_0237","sp_0240","sp_0242","sp_0252","sp_0253","sp_0254","sp_0258","sp_0259","sp_0260","sp_0261","sp_0262","sp_0266","sp_0267","sp_0272","sp_0283","sp_0284","sp_0289","sp_0290","sp_0291","sp_0292","sp_0293","sp_0295","sp_0338","sp_0348","sp_0349","sp_0350","sp_0351","sp_0361","sp_0362","sp_0363","sp_0364","sp_0385","sp_0386","sp_0387","sp_0388","sp_0389","sp_0390","sp_0391","sp_0395","sp_0407","sp_0408","sp_0411","sp_0419","sp_0426","sp_0431","sp_0432","sp_0433","sp_0434","sp_0435","sp_0436","sp_0437","sp_0438","sp_0439","sp_0440","sp_0441","sp_0442","sp_0443","sp_0444","sp_0445","sp_0446","sp_0447","sp_0448","sp_0449","sp_0450","sp_0451","sp_0458","sp_0467","sp_0468","sp_0469","sp_0470","sp_0471","sp_0472","sp_0473","sp_0475"]);


/**
 * Preview-only, publisher-attributed source card.
 * Field presence is independent. No Field Authority or T2 compatibility imports.
 * Only exact catalog taxa and explicit original-species contexts display facts.
 * Other uncertain genus/trade/hybrid identities must not acquire care thresholds.
 */
export function HouseholdSourceOnlyPreviewCard({ speciesId, catalogScientificName, isEn }: Props) {
  const ref = getHouseholdSourceOnlyBatchReference(speciesId);
  if (!previewIdentityReadySourceIds.has(speciesId) || !ref || !/^[a-f0-9]{64}$/.test(ref.sourcePageSHA256)) return null;

  const catalogTaxon = catalogScientificName.trim().toLowerCase();
  const sourceTaxon = ref.scientificName.trim().toLowerCase();
  const baseOnly = ref.sourceScope === 'base_species_only' &&
    (catalogTaxon === sourceTaxon || catalogTaxon.startsWith(sourceTaxon + ' var.'));
  const exact = (ref.sourceScope === 'exact_species' || !ref.sourceScope) && catalogTaxon === sourceTaxon;
  if (!baseOnly && !exact) return null;

  const rows: Array<[string, string, string | undefined]> = [
    ['temperature', isEn ? 'Temperature' : '水温', ref.values.temperature],
    ['ph', 'pH', ref.values.ph],
    ['gh', isEn ? 'GH (publisher reference)' : 'GH（来源参考）', ref.values.gh],
    ['adult_size', ref.publisher === 'FishBase'
      ? (isEn ? 'Source maximum length (TL/SL), not typical captive size' : '来源最大体长（TL／SL，非典型家养体长）')
      : (isEn ? 'Publisher reported adult / maximum length' : '来源成体／最大体长'), ref.values.adult_size],
    ['tank_size', isEn ? 'Publisher tank footprint / size' : '来源缸体尺寸／水体', ref.values.tank_size],
    ['group_size', isEn ? 'Publisher group recommendation' : '群体数量（来源参考）', ref.values.group_size],
    ['temperament', isEn ? 'Publisher behaviour' : '行为（来源参考）', ref.values.temperament],
  ];
  const present = rows.filter((row): row is [string, string, string] =>
    typeof row[2] === 'string' && row[2].trim().length > 0);
  const evidenceExists = ref.sourceReview !== 'insufficient';
  if (evidenceExists && present.length === 0) return null;

  return (
    <section
      data-atlas-household-source-reference={ref.speciesId}
      data-source-review={ref.sourceReview}
      data-source-reference-field-count={present.length}
      data-source-applicability={baseOnly ? 'base_species_only' : 'exact_species'}
      data-field-authority-approved="false"
      data-compatibility-eligible="false"
      className="my-3 rounded-2xl border border-sky-200 bg-sky-50/75 p-3 text-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-xs">
          {ref.publisher === 'FishBase' && present.length === 1 && !!ref.values.adult_size
            ? (isEn ? 'Species records · Publisher maximum length' : '物种资料 · 来源最大体长记录')
            : (isEn ? 'Family aquarium · Publisher reference' : '家庭养护 · 来源参考值')}
        </strong>
        <span className="rounded-full border border-sky-200 bg-white px-2 py-1 text-[10px] text-sky-800">
          {isEn ? 'Not scientifically approved' : '未获独立科学批准'}
        </span>
      </div>
      {baseOnly && (
        <p data-source-original-taxon-only="true" className="mt-2 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900">
          {isEn
            ? 'Base species ' + ref.scientificName + ' only; not verified for this variety. Not a cultivar-specific safe range.'
            : '仅为原种 ' + ref.scientificName + ' 的来源参考，未核实适用于当前改良品系，不能当作该品系的养护阈值。'}
        </p>
      )}
      {ref.sourceContextNote && (
        <p data-source-context-note="true" className="mt-2 text-[11px] leading-relaxed text-slate-600">
          {ref.sourceContextNote}
        </p>
      )}
      {evidenceExists ? (
        <>
          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {present.map(([key, label, value]) => (
              <div key={key} data-source-reference-field={key} className="min-w-0 rounded-lg bg-white px-2 py-2">
                <dt className="text-[10px] text-slate-500">{label}</dt>
                <dd className="mt-0.5 break-words text-xs font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {present.length < 4 && (
            <p data-source-partial-fields-note="true" className="mt-2 text-[11px] leading-relaxed text-slate-600">
              {isEn
                ? 'Only ' + present.length + ' sourced field(s) shown; other fields are unavailable, not zero or a safe stocking rule.'
                : '仅展示来源中实际记录的 ' + present.length + ' 项；其他字段待补，不代表零值，也不构成入缸或混养许可。'}
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-[11px] text-amber-900">
          {isEn ? 'Review found insufficient evidence; values are withheld.' : '现有来源证据不足，暂不展示具体数值。'}
        </p>
      )}
      <p className="mt-2 text-[11px] text-slate-600">
        {isEn
          ? 'Publisher reference only; not a stocking or compatibility permission.'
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
            {isEn ? 'Attributed facts only; reuse rights unverified' : '仅列示署名事实 · 来源转载许可未确认'}
          </span>
        )}
      </div>
    </section>
  );
}
