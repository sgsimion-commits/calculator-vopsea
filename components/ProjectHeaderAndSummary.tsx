import React from 'react';
import { Calculator, BookOpen, Save, Layers, Package } from 'lucide-react';

interface HeaderProps {
  activeTab: 'calculator' | 'manual';
  setActiveTab: (t: 'calculator' | 'manual') => void;
}

export function AppHeader({ activeTab, setActiveTab }: HeaderProps) {
  return (
    <header className="bg-slate-900 text-white p-4 shadow">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-6 h-6 text-blue-400" />
          <h1 className="font-bold text-lg">Calculator Consum Vopsea Industrială</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-3 py-1.5 rounded text-sm flex items-center gap-1.5 ${
              activeTab === 'calculator' ? 'bg-blue-600' : 'bg-slate-800'
            }`}
          >
            <Calculator className="w-4 h-4" /> Calculator
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`px-3 py-1.5 rounded text-sm flex items-center gap-1.5 ${
              activeTab === 'manual' ? 'bg-blue-600' : 'bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Manual Formule
          </button>
        </div>
      </div>
    </header>
  );
}

interface SummaryProps {
  totals: {
    totalDft: number;
    totalPaintLiters: number;
    totalThinnerLiters: number;
    totalCost: number;
    costPerM2: number;
  };
  currency: string;
}

export function ProjectSummary({ totals, currency }: SummaryProps) {
  return (
    <section className="bg-slate-900 text-white rounded-xl p-5">
      <h2 className="font-bold flex items-center gap-2 mb-3">
        <Package className="w-5 h-5 text-emerald-400" /> Centralizator Total Proiect
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
        <div className="bg-slate-800 p-3 rounded-lg">
          <div className="text-xs text-slate-400">DFT Total</div>
          <div className="text-lg font-bold">{totals.totalDft} μm</div>
        </div>
        <div className="bg-slate-800 p-3 rounded-lg">
          <div className="text-xs text-slate-400">Total Vopsea</div>
          <div className="text-lg font-bold text-blue-400">{totals.totalPaintLiters.toFixed(1)} L</div>
        </div>
        <div className="bg-slate-800 p-3 rounded-lg">
          <div className="text-xs text-slate-400">Total Diluant</div>
          <div className="text-lg font-bold text-amber-300">{totals.totalThinnerLiters} L</div>
        </div>
        <div className="bg-slate-800 p-3 rounded-lg">
          <div className="text-xs text-slate-400">Cost / m²</div>
          <div className="text-lg font-bold">{totals.costPerM2.toFixed(2)} {currency}</div>
        </div>
        <div className="bg-emerald-600 p-3 rounded-lg col-span-2 md:col-span-1">
          <div className="text-xs text-emerald-100">COST TOTAL</div>
          <div className="text-xl font-extrabold">{totals.totalCost.toFixed(2)} {currency}</div>
        </div>
      </div>
    </section>
  );
}

export function SaveButton({ saving, onClick }: { saving: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1.5"
    >
      <Save className="w-4 h-4" /> {saving ? 'Se salvează...' : 'Salvează în Supabase'}
    </button>
  );
}
