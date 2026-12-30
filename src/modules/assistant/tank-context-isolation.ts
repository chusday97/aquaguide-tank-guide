import type { Fish } from '../../types';

export type TankContextIsolationInput = Readonly<{
  question: string;
  aquariumSummary?: string;
  selectedSpeciesIds?: readonly string[];
  referencedSpeciesIds?: readonly string[];
  speciesCatalog: readonly Pick<Fish, 'id' | 'name'>[];
  extraContext?: string;
}>;

export type TankContextIsolationResult = Readonly<{
  detached: boolean;
  effectiveSummary: string;
  effectiveSpeciesIds: string[];
}>;

const EXPLICIT_OTHER_TANK_REGEX =
  /别的缸|另一个缸|另外一?个?缸|其他缸|朋友的?缸|不是这个缸|不是我的?缸|another tank|other tank/i;

const MIXING_WITH_CURRENT_TANK_REGEX =
  /混养|放一起|合缸|加进|放进|我这个缸|这口缸|主缸/i;

const DETACHED_SUMMARY_NOTE =
  '注意：用户当前询问的是独立的另一个鱼缸/物种，与软件内已登记的默认鱼缸无关，请勿提及默认鱼缸的容积或原有鱼只。';

/**
 * Shared client+server deterministic tank context isolation rule.
 * Prevents the user's saved default aquarium from leaking into questions about
 * "another tank" or single-species care issues outside the default tank.
 */
export function resolveEffectiveAquariumContext(
  input: TankContextIsolationInput,
): TankContextIsolationResult {
  const question = String(input.question || '');
  const selectedIds = input.selectedSpeciesIds ?? [];
  const referencedIds = input.referencedSpeciesIds ?? [];
  const extraContext = String(input.extraContext || '').trim();
  const baseSummary = String(input.aquariumSummary || '').trim();

  const explicitOtherTank = EXPLICIT_OTHER_TANK_REGEX.test(question);
  const mentionsMixingWithCurrentTank = MIXING_WITH_CURRENT_TANK_REGEX.test(question);

  const selectedSet = new Set(selectedIds);
  const currentTankFishObjs = input.speciesCatalog.filter((f) => selectedSet.has(f.id));
  const mentionsCurrentTankFish = currentTankFishObjs.some(
    (f) => question.includes(f.name) || (f.name.length >= 2 && question.includes(f.name.replace(/鱼$/, ''))),
  );
  const mentionedOutsideFish =
    referencedIds.some((id) => !selectedSet.has(id))
    || input.speciesCatalog.some(
      (f) => !selectedSet.has(f.id) && f.name.length >= 2 && question.includes(f.name),
    );

  const detached =
    explicitOtherTank
    || (mentionedOutsideFish && !mentionsCurrentTankFish && !mentionsMixingWithCurrentTank);

  if (detached) {
    const effectiveSummary = [extraContext, DETACHED_SUMMARY_NOTE]
      .filter(Boolean)
      .join('；')
      .slice(0, 1200);
    return {
      detached: true,
      effectiveSummary,
      effectiveSpeciesIds: Array.from(new Set(referencedIds)).slice(0, 20),
    };
  }

  return {
    detached: false,
    effectiveSummary: [baseSummary, extraContext].filter(Boolean).join('；').slice(0, 1200),
    effectiveSpeciesIds: Array.from(new Set([...referencedIds, ...selectedIds])).slice(0, 20),
  };
}
