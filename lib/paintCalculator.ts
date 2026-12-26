export interface TonnageCategory {
  id: string;
  label: string;
  factorM2PerTon: number;
  tons: number;
  defaultLfPct: number;
}

export interface LayerInput {
  layerOrder: 1 | 2 | 3;
  productName: string;
  ralShade: string;
  volumeSolidsPct: number;
  densityKgPerL: number;
  dftMicrons: number;
  thinningPct: number;
  manualLfPct: number;
  packSizeLiters: number;
  thinnerPackLiters: number;
  paintPricePerLiter: number;
  thinnerPricePerLiter: number;
}

export interface LayerResult extends LayerInput {
  activeLfPct: number;
  deadVolumeUscatLPerM2: number;
  wftUndilutedMicrons: number;
  wftDilutedMicrons: number;
  theoreticalCoverageM2PerL: number;
  theoreticalConsumptionLPerM2: number;
  practicalConsumptionLPerM2: number;
  exactPaintLiters: number;
  setsToOrder: number;
  orderedPaintLiters: number;
  orderedPaintKg: number;
  exactThinnerLiters: number;
  thinnerCansToOrder: number;
  orderedThinnerLiters: number;
  paintCost: number;
  thinnerCost: number;
  totalLayerCost: number;
}

export const DEFAULT_TONNAGE_GRID: TonnageCategory[] = [
  { id: 'cat1', label: '1. Europrofile mari (HEA/HEB/IPE 300-600+)', factorM2PerTon: 13, tons: 0, defaultLfPct: 16 },
  { id: 'cat2', label: '2. Europrofile medii (HEA/HEB/IPE 160-280)', factorM2PerTon: 21, tons: 0, defaultLfPct: 21 },
  { id: 'cat3', label: '3. Europrofile mici & Corniere (80-140)', factorM2PerTon: 34, tons: 0, defaultLfPct: 27 },
  { id: 'cat4', label: '4. Țeavă rectangulară groasă (6-12 mm)', factorM2PerTon: 20, tons: 0, defaultLfPct: 19 },
  { id: 'cat5', label: '5. Țeavă rectangulară medie (3-5 mm)', factorM2PerTon: 38, tons: 0, defaultLfPct: 28 },
  { id: 'cat6', label: '6. Țeavă subțire / Tablă (1,5-2,5 mm)', factorM2PerTon: 65, tons: 0, defaultLfPct: 38 },
];

export function calculateTonnageMetrics(grid: TonnageCategory[], siteCorrectionPct: number) {
  let totalTons = 0;
  let totalSurfaceM2 = 0;
  let weightedLfNumerator = 0;

  for (const item of grid) {
    const area = item.tons * item.factorM2PerTon;
    totalTons += item.tons;
    totalSurfaceM2 += area;
    weightedLfNumerator += area * item.defaultLfPct;
  }

  const avgFactorM2PerTon = totalTons > 0 ? totalSurfaceM2 / totalTons : 0;
  const weightedLfPct =
    totalSurfaceM2 > 0
      ? weightedLfNumerator / totalSurfaceM2 + siteCorrectionPct
      : 20 + siteCorrectionPct;

  return { totalTons, totalSurfaceM2, avgFactorM2PerTon, weightedLfPct };
}

export function calculateLayer(
  input: LayerInput,
  activeSurfaceM2: number,
  rzMicrons: number,
  lfMode: 'auto' | 'manual',
  weightedLfPct: number
): LayerResult {
  const activeLfPct = lfMode === 'auto' ? weightedLfPct : input.manualLfPct;

  if (input.dftMicrons <= 0 || input.volumeSolidsPct <= 0) {
    return {
      ...input,
      activeLfPct,
      deadVolumeUscatLPerM2: 0,
      wftUndilutedMicrons: 0,
      wftDilutedMicrons: 0,
      theoreticalCoverageM2PerL: 0,
      theoreticalConsumptionLPerM2: 0,
      practicalConsumptionLPerM2: 0,
      exactPaintLiters: 0,
      setsToOrder: 0,
      orderedPaintLiters: 0,
      orderedPaintKg: 0,
      exactThinnerLiters: 0,
      thinnerCansToOrder: 0,
      orderedThinnerLiters: 0,
      paintCost: 0,
      thinnerCost: 0,
      totalLayerCost: 0,
    };
  }

  const deadVolumeUscatLPerM2 = input.layerOrder === 1 ? rzMicrons / 1500 : 0;
  const wftUndilutedMicrons = (input.dftMicrons * 100) / input.volumeSolidsPct;
  const wftDilutedMicrons = wftUndilutedMicrons * (1 + input.thinningPct / 100);
  const theoreticalCoverageM2PerL = (input.volumeSolidsPct * 10) / input.dftMicrons;

  const theoreticalConsumptionLPerM2 =
    input.dftMicrons / (input.volumeSolidsPct * 10) +
    deadVolumeUscatLPerM2 / (input.volumeSolidsPct / 100);

  const practicalConsumptionLPerM2 =
    theoreticalConsumptionLPerM2 / (1 - activeLfPct / 100);

  const exactPaintLiters = activeSurfaceM2 * practicalConsumptionLPerM2;

  const setsToOrder =
    exactPaintLiters > 0 && input.packSizeLiters > 0
      ? Math.ceil(exactPaintLiters / input.packSizeLiters)
      : 0;
  const orderedPaintLiters = setsToOrder * input.packSizeLiters;
  const orderedPaintKg = orderedPaintLiters * input.densityKgPerL;

  const exactThinnerLiters = orderedPaintLiters * (input.thinningPct / 100);
  const thinnerCansToOrder =
    exactThinnerLiters > 0 && input.thinnerPackLiters > 0
      ? Math.ceil(exactThinnerLiters / input.thinnerPackLiters)
      : 0;
  const orderedThinnerLiters = thinnerCansToOrder * input.thinnerPackLiters;

  const paintCost = orderedPaintLiters * input.paintPricePerLiter;
  const thinnerCost = orderedThinnerLiters * input.thinnerPricePerLiter;
  const totalLayerCost = paintCost + thinnerCost;

  return {
    ...input,
    activeLfPct,
    deadVolumeUscatLPerM2,
    wftUndilutedMicrons,
    wftDilutedMicrons,
    theoreticalCoverageM2PerL,
    theoreticalConsumptionLPerM2,
    practicalConsumptionLPerM2,
    exactPaintLiters,
    setsToOrder,
    orderedPaintLiters,
    orderedPaintKg,
    exactThinnerLiters,
    thinnerCansToOrder,
    orderedThinnerLiters,
    paintCost,
    thinnerCost,
    totalLayerCost,
  };
}
export interface CatalogProduct {
  id: string;
  name: string;
  coat_type: 'primer' | 'intermediate' | 'topcoat' | 'dtm';
  volume_solids: number;
  density: number;
  dft_min: number;
  dft_max: number;
  max_thinning_pct: number;
  pack_size_liters: number;
  price_per_liter: number;
}

export const SHERWIN_PRODUCTS: CatalogProduct[] = [
  {
    id: 'sw-eg-phosphate',
    name: 'Macropoxy® EG Phosphate N',
    coat_type: 'primer',
    volume_solids: 62,
    density: 1.6,
    dft_min: 20,
    dft_max: 80,
    max_thinning_pct: 5,
    pack_size_liters: 18.7,
    price_per_liter: 12.5,
  },
  {
    id: 'sw-eg1-mio',
    name: 'Macropoxy® EG-1 Plus (MIO)',
    coat_type: 'intermediate',
    volume_solids: 69,
    density: 1.5,
    dft_min: 80,
    dft_max: 160,
    max_thinning_pct: 5,
    pack_size_liters: 20.0,
    price_per_liter: 14.0,
  },
  {
    id: 'sw-eg1-mio-free',
    name: 'Macropoxy® EG-1 Plus (MIO-free)',
    coat_type: 'intermediate',
    volume_solids: 70,
    density: 1.4,
    dft_min: 80,
    dft_max: 160,
    max_thinning_pct: 5,
    pack_size_liters: 20.0,
    price_per_liter: 14.0,
  },
  {
    id: 'sw-acrolon-eg5',
    name: 'Acrolon® EG-5',
    coat_type: 'topcoat',
    volume_solids: 61,
    density: 1.3,
    dft_min: 60,
    dft_max: 80,
    max_thinning_pct: 5,
    pack_size_liters: 23.0,
    price_per_liter: 16.5,
  },
  {
    id: 'sw-acrolon-pur',
    name: 'Acrolon® PUR Color Plus',
    coat_type: 'dtm',
    volume_solids: 65,
    density: 1.2,
    dft_min: 60,
    dft_max: 160,
    max_thinning_pct: 3,
    pack_size_liters: 25.0,
    price_per_liter: 17.5,
  },
];

