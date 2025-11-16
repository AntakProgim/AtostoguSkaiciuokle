
import React from 'react';
import { CalculationResult } from '../types';
import { formatDateLT } from '../utils/dateUtils';
import { Download, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface Props {
  result: CalculationResult;
}

export const ResultSummary: React.FC<Props> = ({ result }) => {
  const handleExport = () => {
    let content = `ATOSTOGŲ SKAIČIAVIMO ATASKAITA\n`;
    content += `Sugeneruota: ${new Date().toLocaleString('lt-LT')}\n\n`;
    
    content += `--- LIKUČIAI PO ATOSTOGŲ ---\n`;
    result.balanceSummaries.forEach(b => {
      content += `[${b.type}] ${b.periodStart} - ${b.periodEnd}: Liko ${b.remaining.toFixed(2)} iš ${b.originalTotal.toFixed(2)}\n`;
    });
    content += `VISO LIKO: ${result.totalRemaining.toFixed(2)} d.d.\n\n`;

    content += `--- PANAUDOJIMO DETALĖS ---\n`;
    result.logs.forEach(log => {
      if (log.balanceId === 'unpaid') {
        content += `! TRŪKUMAS: Prašymui (${log.requestType}) ${log.requestPeriod.start}-${log.requestPeriod.end} pritrūko ${log.daysDeducted} d.d.\n`;
      } else {
        content += `Prašymas (${log.requestType}) ${log.requestPeriod.start} - ${log.requestPeriod.end} nurašė ${log.daysDeducted} d. iš periodo ${log.balancePeriod.start} - ${log.balancePeriod.end} (${log.balanceType})\n`;
      }
    });
    
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "atostogu_ataskaita.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          3. Rezultatai
        </h2>
        <button 
          onClick={handleExport}
          className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Download size={16} /> Atsisiųsti .txt
        </button>
      </div>

      {/* Alert Banner */}
      {result.unpaidDays > 0 && (
        <div className="bg-red-50 border-2 border-red-500 p-6 mb-8 rounded-xl shadow-md flex flex-col sm:flex-row items-start gap-4 animate-pulse sm:animate-none">
            <div className="bg-red-100 p-3 rounded-full text-red-600 flex-shrink-0">
              <AlertTriangle size={32} strokeWidth={2.5} />
            </div>
            <div className="flex-1">
                <h3 className="text-xl font-bold text-red-800 mb-2">Dėmesio: Atostogų likučio nepakanka!</h3>
                <p className="text-red-700 mb-3 text-lg leading-relaxed">
                    Pagal įvestus duomenis, jums trūksta atostogų dienų norimam laikotarpiui padengti.
                </p>
                <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-lg border border-red-200">
                  <span className="font-medium">Trūkumas:</span>
                  <span className="text-xl font-extrabold text-red-600">{result.unpaidDays.toFixed(2)} d.d.</span>
                </div>
            </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <span className="text-sm text-blue-600 font-semibold uppercase tracking-wide">Panaudota</span>
          <div className="text-3xl font-bold text-blue-900 mt-1">{result.totalUsed.toFixed(2)} <span className="text-base font-normal text-blue-700">d.d.</span></div>
        </div>
        <div className={`p-4 rounded-lg border ${result.unpaidDays > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
           {result.unpaidDays > 0 ? (
             <>
                <span className="text-sm text-red-600 font-semibold uppercase tracking-wide flex items-center gap-1"><AlertCircle size={14}/> Trūkumas</span>
                <div className="text-3xl font-bold text-red-900 mt-1">{result.unpaidDays.toFixed(2)} <span className="text-base font-normal text-red-700">d.d.</span></div>
             </>
           ) : (
             <>
                <span className="text-sm text-green-600 font-semibold uppercase tracking-wide flex items-center gap-1"><CheckCircle2 size={14}/> Balansas OK</span>
                <div className="text-sm text-green-800 mt-2 font-medium">Atostogų dienų užtenka</div>
             </>
           )}
        </div>
        <div className="bg-slate-100 p-4 rounded-lg border border-slate-200">
          <span className="text-sm text-slate-600 font-semibold uppercase tracking-wide">Likutis</span>
          <div className="text-3xl font-bold text-slate-900 mt-1">{result.totalRemaining.toFixed(2)} <span className="text-base font-normal text-slate-700">d.d.</span></div>
        </div>
      </div>

      {/* Remaining Balances Table */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Likučiai po atostogų</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-medium">
              <tr>
                <th className="px-4 py-2 rounded-l-lg">Tipas</th>
                <th className="px-4 py-2">Periodas</th>
                <th className="px-4 py-2">Pradinis</th>
                <th className="px-4 py-2 text-right rounded-r-lg">Liko</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.balanceSummaries.map(b => (
                <tr key={b.balanceId} className={b.remaining === 0 ? 'opacity-50' : ''}>
                  <td className="px-4 py-3 font-medium text-slate-700">{b.type}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDateLT(b.periodStart)} — {formatDateLT(b.periodEnd)}</td>
                  <td className="px-4 py-3 text-slate-600">{b.originalTotal}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-800">{b.remaining.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
