import React from 'react';
import { TonnageCategory } from '@/lib/paintCalculator';
import { Scale } from 'lucide-react';

interface Props {
  grid: TonnageCategory[];
  setGrid: React.Dispatch<React.SetStateAction<TonnageCategory[]>>;
  totalTons: number;
  avgFactor: number;
}

export function TonnageTable({ grid, setGrid, totalTons, avgFactor }: Props) {
  const updateRow = (idx: number, field: 'factorM2PerTon' | 'tons' | 'defaultLfPct', val: number) => {
    setGrid((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  };

  return (
    <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <div className="flex flex-wrap justify-between items-center mb-3 gap-2">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Scale className="w-5 h-5 text-blue-600" />
          <span>2. Grilă Tone → Suprafață & Masivitate</span>
        </h2>
        <span className="text-xs text-slate-600">
          Total: <strong>{totalTons.toFixed(2)} t</strong> | Medie:{' '}
          <strong>{avgFactor.toFixed(1)} m²/t</strong>
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-xs uppercase">
            <tr>
              <th className="p-2">Categorie Profil</th>
              <th className="p-2 text-center">m²/t</th>
              <th className="p-2 text-center">Tone</th>
              <th className="p-2 text-right">Suprafață (m²)</th>
              <th className="p-2 text-center">LF (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grid.map((row, idx) => (
              <tr key={row.id}>
                <td className="p-2 font-medium">{row.label}</td>
                <td className="p-2 text-center">
                  <input
                    type="number"
                    value={row.factorM2PerTon}
                    onChange={(e) => updateRow(idx, 'factorM2PerTon', Number(e.target.value))}
                    className="w-16 text-center border rounded py-1"
                  />
                </td>
                <td className="p-2 text-center">
                  <input
                    type="number"
                    step="0.1"
                    value={row.tons}
                    onChange={(e) => updateRow(idx, 'tons', Number(e.target.value))}
                    className="w-20 text-center border border-amber-400 bg-amber-50 rounded py-1 font-bold"
                  />
                </td>
                <td className="p-2 text-right font-semibold">
                  {(row.tons * row.factorM2PerTon).toFixed(1)} m²
                </td>
                <td className="p-2 text-center">
                  <input
                    type="number"
                    value={row.defaultLfPct}
                    onChange={(e) => updateRow(idx, 'defaultLfPct', Number(e.target.value))}
                    className="w-16 text-center border rounded py-1"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
