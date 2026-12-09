import { pendingHouseholdSpeciesIdentityCandidates } from '../../data/catalogPendingHouseholdSpecies';
import { getPendingHouseholdCareSourceReference, getPendingHouseholdExtraSourceOnlyReference, type HouseholdBehaviorSourceTag } from '../../data/catalogHouseholdCareSourceReferences';

type Props = { query: string; visible: boolean; isEn: boolean };
const normalize = (s: string) => s.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
export function hasHouseholdIdentityDraftMatch(query: string) {
  const q = normalize(query);
  return !!q && pendingHouseholdSpeciesIdentityCandidates.some(item =>
    [item.acceptedScientificName, item.candidateChineseDisplayName || '', ...item.scientificAliasesToNormalize].some(n => normalize(n).includes(q)));
}
const behaviorZh: Record<HouseholdBehaviorSourceTag, string> = {
  peaceful_timid: '温和胆小，避免过于活跃的同伴',
  peaceful_community: '性情温和，混养另需判断',
  peaceful_small_species: '温和，宜与相近体型饲养',
  shy_males_compete: '较胆小，雄鱼可能争斗',
  peaceful_group: '温和且有群居习性',
  peaceful_pair_or_small_group: '温和，偏好成对或小群',
  female_territory_crossbreed_caution: '雌鱼可能争地，与孔雀鱼杂交风险',
  territorial_pair_caution: '雄鱼有领地性，配对可能冲突',
};
const behaviorEn: Record<HouseholdBehaviorSourceTag, string> = {
  peaceful_timid: 'Peaceful but timid',
  peaceful_community: 'Peaceful; compatibility unverified',
  peaceful_small_species: 'Peaceful; similar size preferred',
  shy_males_compete: 'Shy; males may spar',
  peaceful_group: 'Peaceful and social',
  peaceful_pair_or_small_group: 'Peaceful; pair or small group',
  female_territory_crossbreed_caution: 'Females territorial; guppy hybridization risk',
  territorial_pair_caution: 'Territorial males; pairing requires care',
};
function sourceStatus(status: string, isEn: boolean) {
  if (status === 'supported') return isEn ? 'Source checked' : '来源表述已核对';
  if (status === 'partial') return isEn ? 'Reference only' : '仅作来源参考';
  return isEn ? 'Review pending' : '待独立审核';
}
/** SSO-Preview-only display of source claims from PRIVATE species identity drafts.
 * Never promotes facts to Field Authority or mixes private draft species. */
export function HouseholdIdentityDraftReferences({ query, visible, isEn }: Props) {
  if (!visible || !normalize(query)) return null;
  const matches = pendingHouseholdSpeciesIdentityCandidates.filter(item =>
    [item.acceptedScientificName, item.candidateChineseDisplayName || '', ...item.scientificAliasesToNormalize].some(name => normalize(name).includes(normalize(query))));
  if (matches.length === 0) return null;
  return <section data-household-private-source-preview className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3 sm:p-4">
    <h3 className="text-sm font-bold text-slate-900">{isEn ? 'Private fish drafts · Care source references' : '新增鱼种身份草稿 · 家庭养护来源参考'}</h3>
    <p className="mt-1 text-xs text-slate-600">{isEn ? 'Not published or science-approved. Do not use for stocking or compatibility.' : '未公开、未获独立科学批准；不得用于入缸或混养判断。'}</p>
    <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
      {matches.map(c => {
        const r = getPendingHouseholdCareSourceReference(c.candidateKey);
        const x = getPendingHouseholdExtraSourceOnlyReference(c.candidateKey);
        return <article key={c.candidateKey} data-pending-species-candidate={c.candidateKey} data-private-identity-draft="true"
          data-compatibility-eligible="false" data-field-authority-approved="false" className="min-w-0 rounded-xl border border-sky-100 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold text-slate-900">{isEn ? c.acceptedScientificName : c.candidateChineseDisplayName || c.acceptedScientificName}</p>
              <p className="text-xs italic text-slate-600">{c.acceptedScientificName}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800">{isEn ? 'Private · Pending' : '私有草稿 · 待审核'}</span>
          </div>
          {r && <div data-household-care-reference={c.candidateKey} data-compatibility-eligible="false" className="mt-3 rounded-lg bg-sky-50/70 p-2">
            <div className="grid grid-cols-3 gap-2">
              {([
                ['temperature', isEn ? 'Temp' : '水温', String(r.temperatureC[0]) + '–' + r.temperatureC[1] + ' °C', r.temperatureSourceSupport],
                ['ph', 'pH', String(r.pH[0]) + '–' + r.pH[1], r.phSourceSupport],
                ['gh', 'GH', String(r.ghDgh[0]) + '–' + r.ghDgh[1] + ' dGH', r.ghSourceSupport],
              ] as const).map(([key,label,value,status])=><div key={key} data-care-reference-field={key} data-source-support={status} className="min-w-0 rounded bg-white p-2">
                <div className="text-[10px] text-slate-500">{label}</div><div className="break-words text-xs font-semibold">{value}</div>
                <div className="text-[10px] text-slate-500">{sourceStatus(status,isEn)}</div>
              </div>)}
            </div>
            <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[11px] font-medium text-teal-800 underline">
              {isEn ? 'Seriously Fish original source' : 'Seriously Fish 原始来源（非科学批准）'}
            </a>
          </div>}
          {x && <section data-household-care-extra-reference={c.candidateKey} data-extra-source-review="pending"
            data-field-authority-approved="false" data-compatibility-eligible="false" className="mt-3 rounded-lg bg-slate-50 p-2">
            <h4 className="text-xs font-bold">{isEn ? 'Additional care references · Unreviewed' : '其他养护参考 · 待独立审核'}</h4>
            <dl className="mt-2 grid grid-cols-2 gap-3">
              <div data-extra-care-field="adult_size">
                <dt className="text-[10px] text-slate-500">{isEn ? 'Standard length' : '标准体长（SL）'}</dt>
                <dd className="text-xs font-semibold">{x.adultStandardLengthMm===null ? (isEn?'Unknown':'未知') : (x.adultStandardLengthMm/10).toFixed(1)+' cm'}</dd>
                <p className="text-[10px] text-slate-500">{isEn ? 'Excludes tail' : '非含尾鳍总长'}</p>
              </div>
              <div data-extra-care-field="tank_size">
                <dt className="text-[10px] text-slate-500">{isEn ? 'Source footprint' : '来源建议缸底尺寸'}</dt>
                <dd className="text-xs font-semibold">{x.suggestedTankBaseCm ? x.suggestedTankBaseCm[0]+' × '+x.suggestedTankBaseCm[1]+' cm' : (isEn?'Not stated':'未给出统一尺寸')}</dd>
                <p className="text-[10px] text-amber-800">{isEn ? 'Minimum liters unapproved' : '最低升数未核定'}</p>
                {x.publisherExampleTankLiters!==null && <p className="text-[10px] text-slate-600">
                  {isEn ? 'Example only: approx. '+x.publisherExampleTankLiters+' L' : '来源配对/群养示例约 '+x.publisherExampleTankLiters+' L（非最低值）'}
                </p>}
              </div>
              <div data-extra-care-field="group_size">
                <dt className="text-[10px] text-slate-500">{isEn?'Group size':'群游及社交数量'}</dt>
                <dd className="text-xs font-semibold">{x.explicitGroupMinimumCount===null ? (isEn?'Exact minimum unknown':'最低数量待核实') : (isEn?'Source at least ':'来源建议至少 ')+x.explicitGroupMinimumCount+(isEn?'':' 尾')}</dd>
                {x.suggestedGroupCount!==null && <p className="text-[10px] text-slate-600">{isEn?'Source favors ':'来源更建议约 '}{x.suggestedGroupCount}{isEn?'+':' 尾及以上'}</p>}
              </div>
              <div data-extra-care-field="behavior">
                <dt className="text-[10px] text-slate-500">{isEn?'Behavior':'性格与行为'}</dt>
                <dd className="text-xs font-semibold">{isEn?behaviorEn[x.behaviorTag]:behaviorZh[x.behaviorTag]}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[10px] text-slate-600">{isEn?'Publisher reference only. Footprint and example liters are not safe minimum volume, and no entry is eligible for stocking.':'仅是来源方参考，缸底尺寸和示例升数不是已批准最低缸容；不得据此判断混养或入缸。'}</p>
          </section>}
          <a href={c.identitySourceCandidates[0]?.url} target="_blank" rel="noopener noreferrer"
            className="mt-2 inline-block break-all text-[11px] text-sky-700 underline">
            {isEn ? 'Taxonomy source · Not scientific approval' : '物种身份来源 · 非科学批准'}
          </a>
        </article>;
      })}
    </div>
  </section>;
}
