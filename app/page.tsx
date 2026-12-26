'use client';

import React, { useState, useMemo } from 'react';
import {
  DEFAULT_TONNAGE_GRID,
  SHERWIN_PRODUCTS,
  TonnageCategory,
  LayerInput,
  calculateTonnageMetrics,
  calculateLayer,
} from '@/lib/paintCalculator';
import { TonnageTable } from '@/components/TonnageTable';
import { LayerCard } from '@/components/LayerCard';
import { AppHeader, ProjectSummary } from '@/components/ProjectHeaderAndSummary';
import { Printer } from 'lucide-react';

export default function PaintCalculatorPage() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'manual'>('calculator');
  const [projectName, setProjectName] = useState('Hală Metalică');
  const [clientName, setClientName] = useState('');
  const [surfaceMode, setSurfaceMode] = useState<'direct' | 'tonnage'>('tonnage');
  const [directSurfaceM2, setDirectSurfaceM2] = useState<number>(500);
  const [tonnageGrid, setTonnageGrid] = useState<TonnageCategory[]>(DEFAULT_TONNAGE_GRID);

  const [rzMicrons, setRzMicrons] = useState<number>(60);
  const [lfMode, setLfMode] = useState<'auto' | 'manual'>('auto');
  const [siteCorrectionPct, setSiteCorrectionPct] = useState<number>(0);
  const [currency, setCurrency] = useState<string>('EUR');

  const [layers, setLayers] = useState<(LayerInput & { productId: string })[]>([
    {
      layerOrder: 1, productId: 'sw-eg-phosphate', productName: 'Macropoxy® EG Phosphate N', ralShade: 'RAL 7005',
      volumeSolidsPct: 62, densityKgPerL: 1.6, dftMicrons: 80, thinningPct: 5, manualLfPct: 20,
      packSizeLiters: 18.7, thinnerPackLiters: 20, paintPricePerLiter: 12.5, thinnerPricePerLiter: 4.5,
    },
    {
      layerOrder: 2, productId: 'sw-eg1-mio', productName: 'Macropoxy® EG-1 Plus (MIO)', ralShade: 'DB 703',
      volumeSolidsPct: 69, densityKgPerL: 1.5, dftMicrons: 120, thinningPct: 5, manualLfPct: 20,
      packSizeLiters: 20, thinnerPackLiters: 20, paintPricePerLiter: 14.0, thinnerPricePerLiter: 4.5,
    },
    {
      layerOrder: 3, productId: 'sw-acrolon-eg5', productName: 'Acrolon® EG-5', ralShade: 'RAL 7016',
      volumeSolidsPct: 61, densityKgPerL: 1.3, dftMicrons: 60, thinningPct: 5, manualLfPct: 20,
      packSizeLiters: 23, thinnerPackLiters: 20, paintPricePerLiter: 16.5, thinnerPricePerLiter: 4.5,
    },
  ]);

  const tonnageMetrics = useMemo(() => calculateTonnageMetrics(tonnageGrid, siteCorrectionPct), [tonnageGrid, siteCorrectionPct]);
  const activeSurfaceM2 = surfaceMode === 'direct' ? directSurfaceM2 : tonnageMetrics.totalSurfaceM2;
  const layerResults = useMemo(
    () => layers.map((l) => calculateLayer(l, activeSurfaceM2, rzMicrons, lfMode, tonnageMetrics.weightedLfPct)),
    [layers, activeSurfaceM2, rzMicrons, lfMode, tonnageMetrics.weightedLfPct]
  );

  const totals = useMemo(() => {
    const totalDft = layerResults.reduce((acc, l) => acc + (l.dftMicrons > 0 ? l.dftMicrons : 0), 0);
    const totalPaintLiters = layerResults.reduce((acc, l) => acc + l.orderedPaintLiters, 0);
    const totalThinnerLiters = layerResults.reduce((acc, l) => acc + l.orderedThinnerLiters, 0);
    const totalCost = layerResults.reduce((acc, l) => acc + l.totalLayerCost, 0);
    return { totalDft, totalPaintLiters, totalThinnerLiters, totalCost, costPerM2: activeSurfaceM2 > 0 ? totalCost / activeSurfaceM2 : 0 };
  }, [layerResults, activeSurfaceM2]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      <AppHeader activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-7xl mx-auto px-4 mt-6 space-y-6">
        {activeTab === 'calculator' ? (
          <>
            <section className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <h2 className="font-bold">1. Date Proiect & Suprafață</h2>
                <button
                  onClick={() => window.print()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Printează / Salvează PDF
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
                <input placeholder="Proiect" value={projectName} onChange={(e) => setProjectName(e.target.value)} className="border rounded p-2" />
                <input placeholder="Client" value={clientName} onChange={(e) => setClientName(e.target.value)} className="border rounded p-2" />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">Rz (μm):</span>
                  <input type="number" value={rzMicrons} onChange={(e) => setRzMicrons(Number(e.target.value))} className="border border-amber-400 bg-amber-50 rounded p-2 w-full font-bold" />
                </div>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border rounded p-2 bg-white">
                  <option value="EUR">EUR (€)</option>
                  <option value="RON">RON (lei)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t">
                <select value={surfaceMode} onChange={(e) => setSurfaceMode(e.target.value as 'direct' | 'tonnage')} className="border border-blue-300 bg-blue-50 rounded p-2 text-sm font-semibold">
                  <option value="direct">1. Suprafață cunoscută (m²)</option>
                  <option value="tonnage">2. Estimare din tonaj (Tone → m²)</option>
                </select>
                {surfaceMode === 'direct' ? (
                  <input type="number" value={directSurfaceM2} onChange={(e) => setDirectSurfaceM2(Number(e.target.value))} className="border border-amber-400 bg-amber-50 rounded p-2 text-sm font-bold" />
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold whitespace-nowrap">Corecție LF (%):</span>
                    <input type="number" value={siteCorrectionPct} onChange={(e) => setSiteCorrectionPct(Number(e.target.value))} className="border border-amber-400 bg-amber-50 rounded p-2 w-full text-sm font-bold" />
                  </div>
                )}
                <div className="bg-slate-900 text-white rounded-lg p-2.5 flex justify-between items-center">
                  <div>
                    <div className="text-[11px] text-slate-400">Suprafață Activă</div>
                    <div className="text-lg font-bold text-emerald-400">{activeSurfaceM2.toFixed(1)} m²</div>
                  </div>
                  <select value={lfMode} onChange={(e) => setLfMode(e.target.value as 'auto' | 'manual')} className="bg-slate-800 text-xs text-amber-300 border border-slate-700 rounded p-1">
                    <option value="auto">LF Auto ({tonnageMetrics.weightedLfPct.toFixed(1)}%)</option>
                    <option value="manual">LF Manual</option>
                  </select>
                </div>
              </div>
            </section>

            {surfaceMode === 'tonnage' && (
              <TonnageTable grid={tonnageGrid} setGrid={setTonnageGrid} totalTons={tonnageMetrics.totalTons} avgFactor={tonnageMetrics.avgFactorM2PerTon} />
            )}

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {layers.map((layer, idx) => {
                const titles = ['Strat 1 — Grund', 'Strat 2 — Intermediar', 'Strat 3 — Finisaj'];
                return (
                  <LayerCard
                    key={layer.layerOrder}
                    title={titles[idx]}
                    layer={layer}
                    res={layerResults[idx]}
                    products={SHERWIN_PRODUCTS}
                    rzMicrons={rzMicrons}
                    lfMode={lfMode}
                    currency={currency}
                    onSelectProduct={(id) => {
                      const prod = SHERWIN_PRODUCTS.find((p) => p.id === id);
                      if (!prod) return;
                      setLayers((prev) => prev.map((l, i) => i === idx ? {
                        ...l, productId: prod.id, productName: prod.name, volumeSolidsPct: prod.volume_solids,
                        densityKgPerL: prod.density, dftMicrons: prod.dft_max, thinningPct: prod.max_thinning_pct,
                        packSizeLiters: prod.pack_size_liters, paintPricePerLiter: prod.price_per_liter,
                      } : l));
                    }}
                    onUpdateField={(field, val) => setLayers((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: val } : l)))}
                  />
                );
              })}
            </section>

            <ProjectSummary totals={totals} currency={currency} />
          </>
        ) : (
          <section className="bg-white rounded-xl border p-6 space-y-3 text-sm">
            <h2 className="text-lg font-bold">Manual Formule (ISO 12944 / FROSIO)</h2>
            <p><strong>1. Dead Volume (Strat 1):</strong> DV_uscat [L/m²] = Rz [μm] / 1500</p>
            <p><strong>2. WFT umed diluat:</strong> (DFT × 100 / VS%) × (1 + Diluție% / 100)</p>
            <p><strong>3. Consum practic (ISO):</strong> Consum_teoretic / (1 - LF% / 100)</p>
            <p><strong>4. Rotunjire ambalaje:</strong> CEILING(Necesar_L / Capacitate_Set_L)</p>
          </section>
        )}
      </main>
    </div>
  );
}
