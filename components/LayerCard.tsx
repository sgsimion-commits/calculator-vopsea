import React from 'react';
import { LayerInput, LayerResult } from '@/lib/paintCalculator';

export interface DbProduct {
  id: string;
  name: string;
  coat_type: string;
  volume_solids: number;
  density: number;
  dft_min: number;
  dft_max: number;
  max_thinning_pct: number;
  pack_size_liters: number;
  price_per_liter: number;
}

interface Props {
  title: string;
  layer: LayerInput & { productId: string };
  res: LayerResult;
  products: DbProduct[];
  rzMicrons: number;
  lfMode: 'auto' | 'manual';
  currency: string;
  onSelectProduct: (id: string) => void;
  onUpdateField: <K extends keyof LayerInput>(field: K, val: LayerInput[K]) => void;
}

export function LayerCard({
  title,
  layer,
  res,
  products,
  rzMicrons,
  lfMode,
  currency,
  onSelectProduct,
  onUpdateField,
}: Props) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="bg-slate-800 text-white px-4 py-3 flex justify-between items-center">
        <span className="font-bold text-sm">{title}</span>
        <span className="text-xs bg-slate-700 px-2 py-0.5 rounded text-amber-300">
          {layer.dftMicrons > 0 ? `${layer.dftMicrons} μm` : 'Inactiv'}
        </span>
      </div>

      <div className="p-4 space-y-3 text-xs flex-1">
        <div>
          <label className="block font-semibold text-slate-600 mb-1">Produs din Catalog</label>
          <select
            value={layer.productId}
            onChange={(e) => onSelectProduct(e.target.value)}
            className="w-full rounded border border-slate-300 p-2 text-sm bg-white"
          >
            <option value="">-- Alege produs --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (VS {p.volume_solids}% | Set {p.pack_size_liters}L)
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-slate-600 mb-1">Nuanță RAL</label>
            <input
              type="text"
              value={layer.ralShade}
              onChange={(e) => onUpdateField('ralShade', e.target.value)}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-1">VS (%)</label>
            <input
              type="number"
              value={layer.volumeSolidsPct}
              onChange={(e) => onUpdateField('volumeSolidsPct', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">DFT (μm)</label>
            <input
              type="number"
              value={layer.dftMicrons}
              onChange={(e) => onUpdateField('dftMicrons', Number(e.target.value))}
              className="w-full rounded border border-amber-400 bg-amber-50 p-1.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-1">Diluție (%)</label>
            <input
              type="number"
              value={layer.thinningPct}
              onChange={(e) => onUpdateField('thinningPct', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-1">Set Vopsea (L)</label>
            <input
              type="number"
              step="0.1"
              value={layer.packSizeLiters}
              onChange={(e) => onUpdateField('packSizeLiters', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-1">Bidon Diluant (L)</label>
            <select
              value={layer.thinnerPackLiters}
              onChange={(e) => onUpdateField('thinnerPackLiters', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm bg-white"
            >
              <option value={20}>20 L</option>
              <option value={25}>25 L</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-600 mb-1">Preț Vopsea ({currency}/L)</label>
            <input
              type="number"
              step="0.1"
              value={layer.paintPricePerLiter}
              onChange={(e) => onUpdateField('paintPricePerLiter', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-slate-600 mb-1">Preț Diluant ({currency}/L)</label>
            <input
              type="number"
              step="0.1"
              value={layer.thinnerPricePerLiter}
              onChange={(e) => onUpdateField('thinnerPricePerLiter', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
        </div>

        {lfMode === 'manual' && (
          <div>
            <label className="block text-slate-600 mb-1">Loss Factor Manual (%)</label>
            <input
              type="number"
              value={layer.manualLfPct}
              onChange={(e) => onUpdateField('manualLfPct', Number(e.target.value))}
              className="w-full rounded border p-1.5 text-sm"
            />
          </div>
        )}

        <div className="pt-2 border-t space-y-1 bg-slate-50 p-2.5 rounded-lg">
          {layer.layerOrder === 1 && (
            <div className="flex justify-between">
              <span>Dead Volume (Rz {rzMicrons}μm):</span>
              <strong>{res.deadVolumeUscatLPerM2.toFixed(4)} L/m²</strong>
            </div>
          )}
          <div className="flex justify-between">
            <span>WFT umed diluat:</span>
            <strong className="text-blue-700">{res.wftDilutedMicrons.toFixed(0)} μm</strong>
          </div>
          <div className="flex justify-between">
            <span>LF aplicat:</span>
            <strong>{res.activeLfPct.toFixed(1)}%</strong>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Necesar exact:</span>
            <span>{res.exactPaintLiters.toFixed(1)} L</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-blue-800 pt-1 border-t">
            <span>Comandă Vopsea:</span>
            <span>
              {res.setsToOrder} seturi ({res.orderedPaintLiters.toFixed(1)} L)
            </span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Comandă Diluant:</span>
            <span>
              {res.thinnerCansToOrder} bidoane ({res.orderedThinnerLiters} L)
            </span>
          </div>
          <div className="flex justify-between text-sm font-bold text-emerald-700 pt-1 border-t">
            <span>Cost Strat:</span>
            <span>
              {res.totalLayerCost.toFixed(2)} {currency}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}