
import React from 'react';
import { CalculationResult } from '../types';
import { formatDateLT } from '../utils/dateUtils';
import { Download, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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

  const nemokamosExcess = result.nemokamosExcessDays || 0;
  const generalShortfall = result.unpaidDays - nemokamosExcess;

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

      {/* Alert Banners Container */}
      <div className="space-y-4 mb-8">
        <AnimatePresence>
          {/* General Unpaid Days Banner */}
          {generalShortfall > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                boxShadow: ["0px 0px 0px rgba(239, 68, 68, 0)", "0px 0px 15px rgba(239, 68, 68, 0.3)", "0px 0px 0px rgba(239, 68, 68, 0)"]
              }}
              transition={{ 
                opacity: { duration: 0.4 },
                x: { duration: 0.4 },
                boxShadow: { repeat: Infinity, duration: 2, ease: "easeInOut" }
              }}
              className="bg-red-50 border-2 border-red-500 p-6 rounded-xl shadow-md flex flex-col sm:flex-row items-start gap-4 relative overflow-hidden"
            >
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
                      <span className="text-xl font-extrabold text-red-600">{generalShortfall.toFixed(2)} d.d.</span>
                    </div>
                </div>
                <motion.div 
                  animate={{ opacity: [0.1, 0.3, 0.1] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -mr-16 -mt-16"
                />
            </motion.div>
          )}

          {/* Nemokamos Excess Banner */}
          {nemokamosExcess > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                boxShadow: ["0px 0px 0px rgba(239, 68, 68, 0)", "0px 0px 15px rgba(239, 68, 68, 0.3)", "0px 0px 0px rgba(239, 68, 68, 0)"]
              }}
              transition={{ 
                opacity: { duration: 0.4, delay: 0.1 },
                x: { duration: 0.4, delay: 0.1 },
                boxShadow: { repeat: Infinity, duration: 2.2, ease: "easeInOut" }
              }}
              className="bg-red-50 border-2 border-red-500 p-6 rounded-xl shadow-md flex flex-col sm:flex-row items-start gap-4 relative overflow-hidden"
            >
                <div className="bg-red-100 p-3 rounded-full text-red-600 flex-shrink-0">
                  <AlertCircle size={32} strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-800 mb-2">Dėmesio: Viršytas 14 d. nemokamų atostogų limitas!</h3>
                    <p className="text-red-700 mb-3 text-lg leading-relaxed">
                        Pagal Darbo kodeksą, per metus suteikiama iki 14 kalendorinių dienų nemokamų atostogų, kurios įskaitomos į darbo stažą kasmetinėms atostogoms gauti. Viršijus šį limitą, perteklinės dienos neįskaitomos.
                    </p>
                    <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-lg border border-red-200">
                      <span className="font-medium">Viršyta:</span>
                      <span className="text-xl font-extrabold text-red-600">{nemokamosExcess.toFixed(2)} d.d.</span>
                    </div>
                </div>
                <motion.div 
                  animate={{ opacity: [0.1, 0.3, 0.1] }}
                  transition={{ repeat: Infinity, duration: 3.2 }}
                  className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -mr-16 -mt-16"
                />
            </motion.div>
          )}

          {/* Expired Days Banner */}
          {result.expiredDays && result.expiredDays > 0 && (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                boxShadow: ["0px 0px 0px rgba(239, 68, 68, 0)", "0px 0px 15px rgba(239, 68, 68, 0.3)", "0px 0px 0px rgba(239, 68, 68, 0)"]
              }}
              transition={{ 
                opacity: { duration: 0.4, delay: 0.2 },
                x: { duration: 0.4, delay: 0.2 },
                boxShadow: { repeat: Infinity, duration: 2.5, ease: "easeInOut" }
              }}
              className="bg-red-50 border-2 border-red-500 p-6 rounded-xl shadow-md flex flex-col sm:flex-row items-start gap-4 relative overflow-hidden"
            >
                <div className="bg-red-100 p-3 rounded-full text-red-600 flex-shrink-0">
                  <AlertTriangle size={32} strokeWidth={2.5} />
                </div>
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-red-800 mb-2">Dėmesio: Yra anuliuotų atostogų dienų!</h3>
                    <p className="text-red-700 mb-3 text-lg leading-relaxed">
                        Pagal Lietuvos Darbo kodeksą, nepanaudotos kasmetinės atostogos anuliuojamos po 3 metų. Papildomos atostogos galioja tik einamaisiais metais.
                    </p>
                    <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-4 py-2 rounded-lg border border-red-200">
                      <span className="font-medium">Anuliuota:</span>
                      <span className="text-xl font-extrabold text-red-600">{result.expiredDays.toFixed(2)} d.d.</span>
                    </div>
                </div>
                <motion.div 
                  animate={{ opacity: [0.1, 0.3, 0.1] }}
                  transition={{ repeat: Infinity, duration: 3.5 }}
                  className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -mr-16 -mt-16"
                />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <span className="text-sm text-blue-600 font-semibold uppercase tracking-wide">Panaudota</span>
          <div className="text-3xl font-bold text-blue-900 mt-1">{result.totalUsed.toFixed(2)} <span className="text-base font-normal text-blue-700">d.d.</span></div>
        </div>
        <div className={`p-4 rounded-lg border ${generalShortfall > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
           {generalShortfall > 0 ? (
             <>
                <span className="text-sm text-red-600 font-semibold uppercase tracking-wide flex items-center gap-1"><AlertCircle size={14}/> Trūkumas</span>
                <div className="text-3xl font-bold text-red-900 mt-1">{generalShortfall.toFixed(2)} <span className="text-base font-normal text-red-700">d.d.</span></div>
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
                <th className="px-4 py-2">Panaudota</th>
                <th className="px-4 py-2 text-right rounded-r-lg">Liko</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.balanceSummaries.map(b => (
                <tr key={b.balanceId} className={b.isExpired ? 'bg-amber-50' : b.remaining === 0 ? 'opacity-50' : ''}>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {b.type}
                    {b.warning && (
                      <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                        <AlertCircle size={10} /> {b.warning}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDateLT(b.periodStart)} — {formatDateLT(b.periodEnd)}</td>
                  <td className="px-4 py-3 text-slate-600">{b.originalTotal.toFixed(2)}</td>
                  <td className="px-4 py-3 text-slate-600">{(b.originalTotal - b.remaining).toFixed(2)}</td>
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
