import type { EvidenceSourceDto } from '../../packages/contracts/src';

export type HardscapeProvenanceScope =
  | 'exact_trade_material'
  | 'material_class'
  | 'product_family'
  | 'layout_concept';

export type HardscapeProvenanceRecord = {
  speciesId: string;
  scope: HardscapeProvenanceScope;
  sourceIds: string[];
  note: string;
  reviewedAt: string;
};

export const hardscapeProvenanceSources: Record<string, EvidenceSourceDto> = {
  'hardscape-seiryu-ganiaqua': {
    id: 'hardscape-seiryu-ganiaqua',
    title: 'Seiryu Ryuoh Stones',
    publisher: 'Gani Aqua',
    url: 'https://www.ganiaqua.com/product/Seiryu-Ryuoh-Stones.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-ohko-ada': {
    id: 'hardscape-ohko-ada',
    title: 'Layout Materials - Stones: Ohko stone',
    publisher: 'Aqua Design Amano',
    url: 'https://www.adana.co.jp/en/contents/products/materials/detail01.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-lava-taiheiyo': {
    id: 'hardscape-lava-taiheiyo',
    title: 'Power House Lava Rock Series',
    publisher: 'Taiheiyo Materials Corporation',
    url: 'https://www.taiheiyo-m.co.jp/en/water_purification_material/powerhouse/product/lava/index.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-driftwood-ada': {
    id: 'hardscape-driftwood-ada',
    title: 'Layout Materials - Driftwood',
    publisher: 'Aqua Design Amano',
    url: 'https://www.adana.co.jp/en/contents/products/materials/detail02.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-azalea-root-ganiaqua': {
    id: 'hardscape-azalea-root-ganiaqua',
    title: 'Single Branch Aquarium Root / Azalea Root',
    publisher: 'Gani Aqua',
    url: 'https://www.ganiaqua.com/product/Single-Branch-Aquarium-Root.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-aquasoil-ada': {
    id: 'hardscape-aquasoil-ada',
    title: 'Aqua Soil series',
    publisher: 'Aqua Design Amano',
    url: 'https://www.adana.co.jp/jp/contents/products/na_substrate/detail02.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-cosmetic-sand-ada': {
    id: 'hardscape-cosmetic-sand-ada',
    title: 'Substrate System - Cosmetic Sand',
    publisher: 'Aqua Design Amano',
    url: 'https://www.adana.co.jp/en/contents/products/na_substrate/detail03.html',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-iwagumi-ada': {
    id: 'hardscape-iwagumi-ada',
    title: 'ADA Layout Material: Ishi',
    publisher: 'Aqua Design Amano / Aqua Journal',
    url: 'https://www.adana.co.jp/en/aquajournal/ada-layout-material-ishi/',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
  'hardscape-bonsai-amtra': {
    id: 'hardscape-bonsai-amtra',
    title: 'AMTRA Oriental Wind - Bonsai Wood',
    publisher: 'AMTRA',
    url: 'https://amtra.net/en/prodotti/acquarium/sands-and-decorations/wood/amtra-oriental-wind-1/',
    sourceType: 'curated_husbandry',
    reviewStatus: 'reviewed',
  },
};

const hardscapeProvenance: Record<string, HardscapeProvenanceRecord> = {
  sp_0343: {
    speciesId: 'sp_0343',
    scope: 'exact_trade_material',
    sourceIds: ['hardscape-seiryu-ganiaqua'],
    note: 'Source establishes Seiryu/Ryuoh stone as an aquarium hardscape trade material. It does not create biological husbandry fields.',
    reviewedAt: '2026-10-25',
  },
  sp_0344: {
    speciesId: 'sp_0344',
    scope: 'exact_trade_material',
    sourceIds: ['hardscape-ohko-ada'],
    note: 'ADA directly documents Ohko stone as a layout material. This is provenance for the hardscape object, not a fish Compatibility claim.',
    reviewedAt: '2026-10-25',
  },
  sp_0345: {
    speciesId: 'sp_0345',
    scope: 'material_class',
    sourceIds: ['hardscape-lava-taiheiyo'],
    note: 'Source supports aquarium lava rock as a material class. Natural pieces vary by origin; no exact-rock chemistry is inferred.',
    reviewedAt: '2026-10-25',
  },
  sp_0346: {
    speciesId: 'sp_0346',
    scope: 'material_class',
    sourceIds: ['hardscape-driftwood-ada'],
    note: 'ADA documents driftwood as aquarium layout material. This does not identify a botanical wood species for a generic driftwood catalog object.',
    reviewedAt: '2026-10-25',
  },
  sp_0347: {
    speciesId: 'sp_0347',
    scope: 'exact_trade_material',
    sourceIds: ['hardscape-azalea-root-ganiaqua'],
    note: 'Source directly documents Azalea Root as aquarium hardscape. No unsupported botanical or water-chemistry value is promoted.',
    reviewedAt: '2026-10-25',
  },
  sp_0352: {
    speciesId: 'sp_0352',
    scope: 'product_family',
    sourceIds: ['hardscape-aquasoil-ada'],
    note: 'ADA directly documents Aqua Soil as planted-aquarium substrate. Catalog entry is treated as a product family, not an exact SKU.',
    reviewedAt: '2026-10-25',
  },
  sp_0353: {
    speciesId: 'sp_0353',
    scope: 'material_class',
    sourceIds: ['hardscape-cosmetic-sand-ada'],
    note: 'ADA documents natural aquarium sand used as substrate/cosmetic sand and river-bed styling. Generic River Sand is not equated to a specific ADA SKU.',
    reviewedAt: '2026-10-25',
  },
  sp_0422: {
    speciesId: 'sp_0422',
    scope: 'material_class',
    sourceIds: ['hardscape-lava-taiheiyo'],
    note: 'Source establishes aquarium lava rock material; the catalog plate form is not treated as a verified manufacturer SKU.',
    reviewedAt: '2026-10-25',
  },
  sp_0423: {
    speciesId: 'sp_0423',
    scope: 'layout_concept',
    sourceIds: ['hardscape-iwagumi-ada', 'hardscape-seiryu-ganiaqua'],
    note: 'Sources establish Iwagumi as a stone-layout concept and Seiryu/Ryuoh as an aquarium stone material. They do not verify a packaged set SKU.',
    reviewedAt: '2026-10-25',
  },
  sp_0424: {
    speciesId: 'sp_0424',
    scope: 'product_family',
    sourceIds: ['hardscape-bonsai-amtra'],
    note: 'Source documents bonsai-style wood assembled for freshwater aquascaping. Catalog entry is treated as a product class, not an exact SKU.',
    reviewedAt: '2026-10-25',
  },
  sp_0425: {
    speciesId: 'sp_0425',
    scope: 'product_family',
    sourceIds: ['hardscape-cosmetic-sand-ada'],
    note: 'ADA directly documents cosmetic sand for aquarium/planted-aquarium layout. “ADA-style” catalog wording is not treated as an ADA-branded SKU claim.',
    reviewedAt: '2026-10-25',
  },
};

export const getHardscapeProvenance = (speciesId: string) => hardscapeProvenance[speciesId];

export const getHardscapeProvenanceAudit = () => ({
  speciesIds: Object.keys(hardscapeProvenance),
  records: Object.values(hardscapeProvenance),
  sources: Object.values(hardscapeProvenanceSources),
});
