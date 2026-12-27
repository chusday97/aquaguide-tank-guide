/**
 * Aqua M2 scoped product/field-review priority list · 2026-11-29
 * 60 UNIQUE biological species (binomials); 248 other catalog fish are paused
 * for NEW M2 evidence work, never deleted from the overall catalog or tanks.
 *
 * Product/editorial prioritization, NOT a statistically measured popularity
 * ranking and NOT scientific authority/compatibility approval.
 *
 * Keep only one representative catalog object per biological species; selected
 * Betta, goldfish and gourami trade varieties do not authorize other variants.
 * Old 30-item launch cohort remains historical and is not overwritten.
 */
export const AQUA_M2_FOCUS_60_TARGET = 60;
export const AQUA_M2_CATALOG_FISH_TARGET = 308;
export const AQUA_M2_NON_FOCUS_FISH_TARGET = 248;
export const AQUA_M2_FOCUS_60_GROUPS = {
  community: ['sp_0431', 'sp_0432', 'sp_0433', 'sp_0468', 'sp_0469', 'sp_0010', 'sp_0012', 'sp_0439', 'sp_0434', 'sp_0435', 'sp_0020', 'sp_0112', 'sp_0115', 'sp_0362', 'sp_0218', 'sp_0062', 'sp_0470', 'sp_0472', 'sp_0473', 'sp_0134', 'sp_0135', 'sp_0467', 'sp_0471', 'sp_0113', 'sp_0133'],
  livebearer: ['sp_0436', 'sp_0011', 'sp_0437', 'sp_0438'],
  bottom: ['sp_0443', 'sp_0014', 'sp_0053', 'sp_0052', 'sp_0013', 'sp_0045', 'sp_0126', 'sp_0441', 'sp_0121'],
  labyrinth_betta: ['sp_0444', 'sp_0445', 'sp_0015', 'sp_0258', 'sp_0059', 'sp_0043'],
  cichlid: ['sp_0446', 'sp_0447', 'sp_0448', 'sp_0017', 'sp_0449', 'sp_0450', 'sp_0451', 'sp_0054', 'sp_0057', 'sp_0058'],
  goldfish: ['sp_0162'],
  marine: ['sp_0452', 'sp_0023', 'sp_0024', 'sp_0187', 'sp_0025'],
} as const;

export type AquaM2Focus60Group = keyof typeof AQUA_M2_FOCUS_60_GROUPS;
export const AQUA_M2_FOCUS_60_IDS: readonly string[] =
  Object.values(AQUA_M2_FOCUS_60_GROUPS).flat();
export const AQUA_M2_FOCUS_60_ID_SET: ReadonlySet<string> =
  new Set(AQUA_M2_FOCUS_60_IDS);
export const isAquaM2Focus60Fish = (speciesId: string): boolean =>
  AQUA_M2_FOCUS_60_ID_SET.has(speciesId);
export const selectAquaM2Focus60Items = <T extends { speciesId: string }>(
  items: readonly T[],
): T[] => items.filter(item => isAquaM2Focus60Fish(item.speciesId));

if (AQUA_M2_FOCUS_60_ID_SET.size !== AQUA_M2_FOCUS_60_TARGET
  || AQUA_M2_FOCUS_60_IDS.length !== AQUA_M2_FOCUS_60_TARGET) {
  throw new Error('AQUA_M2_FOCUS_60_NOT_EXACT_OR_DUPLICATED');
}
